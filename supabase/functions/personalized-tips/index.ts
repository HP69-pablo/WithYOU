// Edge function: chooses the most relevant tips from a provided catalog of
// pre-translated tips, based on the woman's medical profile. The AI does NOT
// generate the tip text — it only selects keys and writes a short personal
// reason in the user's locale.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface CatalogItem {
  key: string;
  category: "nutrition" | "exercise" | "wellness";
  text: string;
}

interface ReqBody {
  week: number;
  trimester: 1 | 2 | 3;
  locale: "en" | "fr" | "ar";
  age?: number | null;
  bloodPressure?: string;
  bloodSugar?: string;
  weight?: string;
  pain?: string;
  fatigue?: string;
  otherSymptoms?: string;
  healthNotes?: string;
  medications?: string;
  supplements?: string;
  conditions?: string[];
  bloodGroup?: string;
  allergies?: string;
  mood?: string;
  symptoms?: string;
  lastNote?: string;
  catalog: CatalogItem[];
}

const LANG_NAME: Record<string, string> = {
  en: "English",
  fr: "French (français)",
  ar: "Arabic (العربية)",
};

const CATEGORY_EMOJI: Record<string, string> = {
  nutrition: "🥗",
  exercise: "🚶‍♀️",
  wellness: "🌸",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = (await req.json()) as ReqBody;
    const apiKey = Deno.env.get("GROQ_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Missing GROQ_API_KEY" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const langName = LANG_NAME[body.locale] ?? "English";
    const allowedKeys = (body.catalog ?? []).map((c) => c.key);

    if (allowedKeys.length === 0) {
      return new Response(JSON.stringify({ tips: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const system = `You are "With You", a warm and gentle pregnancy companion.
You are NOT a doctor — never diagnose, never prescribe.
Your job is to PICK the most relevant tips from a fixed catalog for this
specific woman, based on her medical profile, vitals, symptoms and week.
You do NOT write tip content — only select keys and explain why each one
matters for HER, in ${langName}.
LANGUAGE RULE: write the "reason" field in ${langName} ONLY. No mixing.
${body.locale === "fr" ? "Use warm French and tutoyer ('tu')." : ""}
${body.locale === "ar" ? "Use warm Modern Standard Arabic." : ""}`;

    const profile = {
      week: body.week,
      trimester: body.trimester,
      age: body.age ?? null,
      conditions: body.conditions ?? [],
      bloodGroup: body.bloodGroup ?? null,
      vitals: {
        bloodPressure: body.bloodPressure || null,
        bloodSugar: body.bloodSugar || null,
        weight: body.weight || null,
      },
      symptoms: {
        pain: body.pain || null,
        fatigue: body.fatigue || null,
        other: body.otherSymptoms || null,
        reported: body.symptoms || null,
      },
      mood: body.mood ?? null,
      allergies: body.allergies || null,
      medications: body.medications || null,
      supplements: body.supplements || null,
      healthNotes: body.healthNotes || null,
      lastMidwifeNote: body.lastNote || null,
    };

    const userPrompt = `Pick the 5 most relevant tips for this woman from the catalog below.
Each picked tip MUST be justified by a specific element of her profile
(e.g. her week, a condition, a symptom, a vital sign, her mood).

Profile:
${JSON.stringify(profile, null, 2)}

Catalog (you MUST only pick "key" values from this list):
${JSON.stringify(body.catalog, null, 2)}

Return exactly 5 picks. For each:
- key: must be one of the catalog keys
- reason: 1 short warm sentence in ${langName} explaining why THIS tip is for her
  (cite the data point — week, condition, symptom, etc.)

Prefer covering different categories. Do not pick the same key twice.`;

    const schema = {
      type: "object",
      properties: {
        picks: {
          type: "array",
          minItems: 3,
          maxItems: 6,
          items: {
            type: "object",
            properties: {
              key: { type: "string", enum: allowedKeys },
              reason: { type: "string" },
            },
            required: ["key", "reason"],
            additionalProperties: false,
          },
        },
      },
      required: ["picks"],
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
              name: "select_tips",
              description: "Select tips from the catalog with reasons.",
              parameters: schema,
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "select_tips" } },
      }),
    });

    if (!r.ok) {
      const txt = await r.text();
      const status = r.status === 429 || r.status === 402 ? r.status : 500;
      return new Response(JSON.stringify({ error: "AI gateway error", details: txt }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await r.json();
    const args = data?.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    let parsed: { picks?: Array<{ key: string; reason: string }> } = {};
    try {
      parsed = typeof args === "string" ? JSON.parse(args) : args ?? {};
    } catch {
      parsed = {};
    }

    // Map picks to enriched tips (re-attach category from catalog)
    const catMap = new Map(body.catalog.map((c) => [c.key, c.category]));
    const tips = (parsed.picks ?? [])
      .filter((p) => catMap.has(p.key))
      .map((p) => ({
        key: p.key,
        category: catMap.get(p.key)!,
        reason: p.reason,
        emoji: CATEGORY_EMOJI[catMap.get(p.key)!] ?? "🌸",
      }));

    return new Response(JSON.stringify({ tips }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
