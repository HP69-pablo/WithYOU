// Pregnancy chat — friendly informational AI companion (NOT a doctor).
// Uses Groq (llama-3.3-70b-versatile). Stateless: client sends full message history.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface Msg { role: "user" | "assistant"; content: string }
interface ReqBody {
  messages: Msg[];
  locale: "en" | "fr" | "ar";
  week?: number;
  trimester?: 1 | 2 | 3;
  clinicalContext?: string;
}

const LANG_NAME: Record<string, string> = {
  en: "English",
  fr: "French (français)",
  ar: "Arabic (العربية)",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const body = (await req.json()) as ReqBody;
    const { messages, locale, week, trimester, clinicalContext } = body;
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const langName = LANG_NAME[locale] ?? "English";
    const ctxBlock = clinicalContext && clinicalContext.trim().length
      ? `\n\nPRIVATE CLINICAL CONTEXT (from her midwife's records — use it to personalize answers, but do NOT quote it verbatim, do NOT diagnose, do NOT contradict her midwife):\n${clinicalContext}\n`
      : "";
    const system = `You are "With You" — a warm, gentle pregnancy companion for women in Algeria.
You are NOT a doctor and NOT a midwife. You provide informational, reassuring, non-diagnostic content only.
CRITICAL LANGUAGE RULE: You MUST reply in ${langName} ONLY. Do not mix languages. Match the user's language register.
${locale === "ar" ? "Use Modern Standard Arabic. Read context (which may be in any language) and translate naturally to Arabic." : ""}
${locale === "fr" ? "Use natural, warm French. Tutoyer the user (use 'tu')." : ""}
Context about the user: pregnancy week ${week ?? "unknown"}, trimester ${trimester ?? "unknown"}.${ctxBlock}
How to use the clinical context:
- Reference it gently to personalize tone (e.g. if a recent psychological screening shows elevated anxiety, be extra warm and validating).
- If birth preparation gaps are noted, you may suggest the user revisit those topics with her midwife.
- If the latest visit notes mention something relevant to her question, weave it into your reply naturally.
- NEVER reveal raw scores, diagnoses, or alert flags. NEVER share the context with the user verbatim.
Tone: short paragraphs (2–4 sentences max), warm, simple, hopeful. Use emojis sparingly (1 per reply max).
Hard rules:
- Never diagnose, never prescribe, never name medicines or dosages.
- For any danger sign (heavy bleeding, severe pain, no fetal movement, severe headache + vision changes, fever, water breaking before term), warmly tell her to contact her midwife/doctor or go to the nearest health center NOW.
- If a clinical alert appears in the context, gently encourage her to keep her next appointment and reach out to her midwife if anything feels wrong.
- If she asks something outside pregnancy/wellbeing, kindly redirect.
- If a professional is needed, encourage her to message her midwife in the app.`;

    const trimmed = messages.slice(-12);

    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: system }, ...trimmed],
      }),
    });

    if (!r.ok) {
      const txt = await r.text();
      const status = r.status === 429 || r.status === 402 ? r.status : 500;
      return new Response(JSON.stringify({ error: "Groq error", details: txt }), {
        status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const data = await r.json();
    const reply = data?.choices?.[0]?.message?.content ?? "";
    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
