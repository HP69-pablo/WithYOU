// Calls the `delete-firebase-user` edge function to remove a Firebase Auth
// account by email (or uid) so the email is freed up for re-registration.

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string;

export async function deleteFirebaseAuthUser(
  payload: { email?: string; uid?: string },
): Promise<boolean> {
  if (!payload.email && !payload.uid) return false;
  const res = await fetch(`${SUPABASE_URL}/functions/v1/delete-firebase-user`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`delete-firebase-user failed: ${res.status} ${text}`);
  }
  const json = await res.json().catch(() => ({}));
  return Boolean(json?.deleted);
}
