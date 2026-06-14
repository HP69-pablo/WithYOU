// Edge function: summarize-psych
// Generates a concise psychological-state summary for a patient after the
// midwife saves a protocol visit. Uses Lovable AI Gateway (no user API key
// required). Returns strict JSON: { status, summary }.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are a clinical documentation assistant for midwives in Algeria.
You receive the data captured during a protocol antenatal visit: optional
psychological scales (EPDS, PHQ-9, GAD-2/7, Whooley, WDEQ-A), the midwife's
clinical decision and notes, important notes, free-text observations, the
gestational stage and any prior mental-health history.

Your task: produce a SHORT psychological-state synthesis for the patient file.

Rules:
- You are NOT diagnosing. Synthesize only what is in the input.
- Reply in the same language as the "language" field (fr | en | ar). Default fr.
- Never invent facts. If data is sparse, lean on notes/decision/history.
- Flag any critical item (suicidal ideation, EPDS Q10, panic) clearly.
- Keep the summary 1–3 sentences, plain prose, no bullet points.
- ALWAYS return a best-effort status — use "unknown" ONLY if there is literally
  no scale, no note, no decision and no history to reason from.

Status mapping (your judgment, based on all available signals):
- "stable"   = scales negative / no concerns in notes
- "moderate" = at least one positive scale, vulnerability cues in notes, or watchful decision
- "high"     = high-risk scale totals OR any critical/red-alert cue (suicidal ideation, severe distress, urgent referral)
- "unknown"  = truly no input to evaluate

Return STRICT JSON, no prose around it:
{
  "status": "stable" | "moderate" | "high" | "unknown",
  "summary": string
}`;

interface ScaleResultIn {
  scale: string;
  total?: number;
  positive?: boolean;
  severity?: string;
  criticalItem?: number;
  answers?: number[];
}

interface RequestBody {
  stage?: string;
  language?: string;
  scales?: Record<string, ScaleResultIn>;
  decision?: string;
  decisionNote?: string;
  importantNotes?: string;
  freeNotes?: string;
  mentalHealthHistory?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_API_KEY) {
      return new Response(
        JSON.stringify({ error: "GROQ_API_KEY is not configured" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const body = (await req.json()) as RequestBody;
    const language = body.language ?? "fr";

    // Compact, model-friendly payload
    const compact = {
      language,
      stage: body.stage,
      decision: body.decision,
      decisionNote: body.decisionNote,
      importantNotes: body.importantNotes,
      freeNotes: body.freeNotes,
      mentalHealthHistory: body.mentalHealthHistory,
      scales: body.scales
        ? Object.fromEntries(
            Object.entries(body.scales).map(([k, v]) => [
              k,
              {
                total: v?.total,
                positive: v?.positive,
                severity: v?.severity,
                criticalItem: v?.criticalItem,
              },
            ]),
          )
        : {},
    };

    const gatewayRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: JSON.stringify(compact) },
          ],
        }),
      },
    );

    if (!gatewayRes.ok) {
      const text = await gatewayRes.text();
      console.error("AI gateway error", gatewayRes.status, text);
      return new Response(
        JSON.stringify({
          error: `AI gateway failed [${gatewayRes.status}]`,
          detail: text,
        }),
        {
          status: gatewayRes.status === 429 || gatewayRes.status === 402
            ? gatewayRes.status
            : 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        },
      );
    }

    const data = await gatewayRes.json();
    const raw = data?.choices?.[0]?.message?.content ?? "{}";
    let parsed: { status?: string; summary?: string };
    try {
      parsed = JSON.parse(raw);
    } catch {
      return new Response(
        JSON.stringify({ error: "Model returned invalid JSON", raw }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const status =
      parsed.status && ["stable", "moderate", "high", "unknown"].includes(parsed.status)
        ? parsed.status
        : "unknown";
    const summary = typeof parsed.summary === "string" ? parsed.summary.trim() : "";

    return new Response(JSON.stringify({ status, summary }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("summarize-psych error", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
