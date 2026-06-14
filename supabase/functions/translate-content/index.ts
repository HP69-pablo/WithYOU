// Translates arbitrary structured text to the user's locale via Groq.
// Used for the week-by-week pregnancy guide which is authored in English.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const LANG_NAME: Record<string, string> = {
  en: "English",
  fr: "French (français)",
  ar: "Arabic (العربية)",
};

interface ReqBody {
  locale: "en" | "fr" | "ar";
  // Arbitrary JSON of strings to translate. Keys/structure preserved, values translated.
  payload: unknown;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { locale, payload } = (await req.json()) as ReqBody;
    if (locale === "en" || !payload) {
      return new Response(JSON.stringify({ result: payload }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY", result: payload }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const langName = LANG_NAME[locale] ?? "English";

    const system = `You are a precise translator for a warm pregnancy companion app.
Translate every STRING VALUE in the provided JSON to ${langName}.
Preserve the JSON structure, keys, arrays, numbers, booleans and nulls exactly.
${locale === "fr" ? "Use natural warm French. Tutoyer ('tu')." : ""}
${locale === "ar" ? "Use natural warm Modern Standard Arabic." : ""}
Do not add or remove fields. Do not translate emojis or numbers. Reply ONLY with JSON.`;

    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: `Translate the string values in this JSON to ${langName}. Return the same shape wrapped under "result":\n${JSON.stringify(
              { result: payload }
            )}`,
          },
        ],
      }),
    });

    if (!r.ok) {
      const txt = await r.text();
      return new Response(JSON.stringify({ error: "Groq error", details: txt, result: payload }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const data = await r.json();
    const content = data?.choices?.[0]?.message?.content ?? "{}";
    let parsed: any = {};
    try {
      parsed = JSON.parse(content);
    } catch {
      parsed = { result: payload };
    }
    return new Response(JSON.stringify({ result: parsed.result ?? payload }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
