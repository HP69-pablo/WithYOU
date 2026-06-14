// Edge function: generates a personalized daily reassurance + physical change + suggestion
// for the pregnant user based on her week, trimester, latest mood/symptoms and last midwife note.
// Uses Lovable AI Gateway. No client API key required.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ReqBody {
  week: number;
  trimester: 1 | 2 | 3;
  locale: "en" | "fr" | "ar";
  mood?: string;        // e.g. "happy" | "tired" | "sick" | "anxious" | "calm"
  symptoms?: string;    // free text from latest checkin
  lastNote?: string;    // latest midwife consultation note (short)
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
    const { week, trimester, locale, mood, symptoms, lastNote } = body;

    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const langName = LANG_NAME[locale] ?? "English";

    const system = `You are "With You" — a warm, gentle pregnancy companion for women in Algeria.
You are NOT a doctor. Provide informational, reassuring, non-diagnostic content only.
CRITICAL LANGUAGE RULE: You MUST write EVERY field of the JSON response in ${langName} ONLY.
Do NOT mix languages. Do NOT use English unless the requested language is English.
${locale === "ar" ? "Use Modern Standard Arabic with proper diacritics where helpful." : ""}
${locale === "fr" ? "Use natural, warm French. Tutoyer the user (use 'tu')." : ""}
Tone: short, warm, hopeful, simple sentences. Avoid medical jargon. Never give a diagnosis,
prescription, or instruction to take medicine. If the user reports a danger sign,
gently encourage her to contact her midwife or doctor.`;

    const userPrompt = `Pregnancy week: ${week} (trimester ${trimester}).
Current mood: ${mood ?? "unknown"}.
Recent symptoms / how she feels: ${symptoms ?? "none reported"}.
Latest midwife note: ${lastNote ?? "none"}.

Generate ONE short personalized daily message with:
- physicalChange: 1–2 sentences about a normal physical change happening this week
- reassurance: 1 short warm reassuring sentence tailored to her mood/symptoms
- suggestion: 1 simple, actionable, non-medical self-care suggestion
- emoji: a single emoji that matches the overall tone

Keep each field under 200 characters. Reply ONLY with JSON.`;

    const schema = {
      type: "object",
      properties: {
        physicalChange: { type: "string" },
        reassurance: { type: "string" },
        suggestion: { type: "string" },
        emoji: { type: "string" },
      },
      required: ["physicalChange", "reassurance", "suggestion", "emoji"],
      additionalProperties: false,
    };

    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: system },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "emit_daily_tip",
              description: "Emit the personalized daily tip.",
              parameters: schema,
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "emit_daily_tip" } },
      }),
    });

    if (!r.ok) {
      const txt = await r.text();
      const status = r.status === 429 || r.status === 402 ? r.status : 500;
      return new Response(JSON.stringify({ error: "Groq error", details: txt }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await r.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    let parsed: Record<string, string> = {};
    try {
      parsed = typeof args === "string" ? JSON.parse(args) : args ?? {};
    } catch {
      parsed = {};
    }

    return new Response(JSON.stringify(parsed), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
