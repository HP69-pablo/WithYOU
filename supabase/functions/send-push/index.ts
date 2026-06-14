// Sends FCM HTTP v1 push notifications using the Firebase service account.
// Reads recipient tokens from Firestore: users/{uid}/fcmTokens/*
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";

interface ReqBody {
  userId: string;
  title: string;
  body: string;
  link?: string;
  data?: Record<string, string>;
}

const SERVICE_ACCOUNT_RAW = Deno.env.get("FIREBASE_SERVICE_ACCOUNT") ?? "";

function parseServiceAccount() {
  if (!SERVICE_ACCOUNT_RAW) throw new Error("FIREBASE_SERVICE_ACCOUNT not set");
  let raw = SERVICE_ACCOUNT_RAW.trim();
  // Strip surrounding quotes if the secret was pasted with quotes
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    raw = raw.slice(1, -1);
  }
  // Try direct JSON parse
  try {
    return JSON.parse(raw);
  } catch (_e) {
    // Try base64-decoded JSON (common when pasting service account as base64)
    try {
      const decoded = atob(raw);
      return JSON.parse(decoded);
    } catch (_e2) {
      // Try unescaping (e.g. \" → ")
      try {
        return JSON.parse(raw.replace(/\\"/g, '"').replace(/\\n/g, "\n"));
      } catch (e3) {
        throw new Error("FIREBASE_SERVICE_ACCOUNT is not valid JSON: " + (e3 as Error).message);
      }
    }
  }
}

// --- JWT signing for Google OAuth (RS256) ---
function base64url(bytes: Uint8Array | string): string {
  const buf = typeof bytes === "string" ? new TextEncoder().encode(bytes) : bytes;
  let s = btoa(String.fromCharCode(...buf));
  return s.replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN [^-]+-----/g, "")
    .replace(/-----END [^-]+-----/g, "")
    .replace(/\s+/g, "");
  const bin = atob(b64);
  const buf = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  return buf.buffer;
}

let cachedToken: { token: string; exp: number } | null = null;

async function getAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.token;
  const sa = parseServiceAccount();
  const now = Math.floor(Date.now() / 1000);
  const header = { alg: "RS256", typ: "JWT" };
  const claims = {
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };
  const unsigned = `${base64url(JSON.stringify(header))}.${base64url(JSON.stringify(claims))}`;
  const key = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(sa.private_key),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned))
  );
  const jwt = `${unsigned}.${base64url(sig)}`;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });
  const data = await res.json();
  if (!res.ok) throw new Error("OAuth token error: " + JSON.stringify(data));
  cachedToken = { token: data.access_token, exp: Date.now() + (data.expires_in - 60) * 1000 };
  return cachedToken.token;
}

async function fetchUserTokens(projectId: string, accessToken: string, userId: string): Promise<string[]> {
  // Firestore REST: list documents in users/{uid}/fcmTokens
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}/fcmTokens`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!res.ok) {
    console.warn("fetchUserTokens not ok", res.status, await res.text());
    return [];
  }
  const data = await res.json();
  const docs = data.documents || [];
  return docs
    .map((d: any) => d.fields?.token?.stringValue)
    .filter((t: string | undefined): t is string => !!t);
}

async function sendToToken(
  projectId: string,
  accessToken: string,
  token: string,
  title: string,
  body: string,
  data: Record<string, string>
): Promise<{ ok: boolean; status: number; invalid?: boolean }> {
  const url = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      message: {
        token,
        notification: { title, body },
        data,
        webpush: {
          fcm_options: { link: data.link || "/notifications" },
        },
      },
    }),
  });
  const text = await res.text();
  const invalid = res.status === 404 || res.status === 400 ||
    text.includes("UNREGISTERED") || text.includes("INVALID_ARGUMENT");
  return { ok: res.ok, status: res.status, invalid };
}

async function deleteToken(projectId: string, accessToken: string, userId: string, token: string) {
  const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/users/${userId}/fcmTokens/${encodeURIComponent(token)}`;
  await fetch(url, { method: "DELETE", headers: { Authorization: `Bearer ${accessToken}` } }).catch(() => {});
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = (await req.json()) as ReqBody;
    if (!body?.userId || !body?.title) {
      return new Response(JSON.stringify({ error: "userId and title required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const sa = parseServiceAccount();
    const projectId = sa.project_id;
    const accessToken = await getAccessToken();
    const tokens = await fetchUserTokens(projectId, accessToken, body.userId);
    if (tokens.length === 0) {
      return new Response(JSON.stringify({ delivered: 0, reason: "no tokens" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const data: Record<string, string> = {
      title: body.title,
      body: body.body || "",
      link: body.link || "/notifications",
      ...(body.data || {}),
    };
    let delivered = 0;
    await Promise.all(
      tokens.map(async (token) => {
        const r = await sendToToken(projectId, accessToken, token, body.title, body.body || "", data);
        if (r.ok) delivered++;
        else if (r.invalid) await deleteToken(projectId, accessToken, body.userId, token);
      })
    );
    return new Response(JSON.stringify({ delivered, total: tokens.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("send-push error:", err);
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
