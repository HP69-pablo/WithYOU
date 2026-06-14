// Edge function: summarize-fiche
// Calls Groq (llama-3.3-70b-versatile) to produce a clinical-grade synthesis of
// the assembled fiche de liaison + the FULL patient dossier (consultations,
// structured records, mental-health & birth-prep tests, appointments, profile).
// Output is structured JSON. The API key never reaches the browser.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are a clinical documentation assistant for midwives in Algeria.
You are given the COMPLETE patient dossier:
  - the assembled fiche (identity, antecedents, every protocol visit, education progress, scale results, red alerts)
  - free-text consultation notes
  - structured antenatal consultation records by gestational phase (T1, T2, T3, prelabor, postpartum)
  - every mental-health 15-question assessment with totals and risk level
  - every birth-preparation 11-item checklist with prep level
  - the appointment history (scheduled / completed / missed)
  - the linked patient profile when present (DDR, support, wilaya, sector, language)

Your job is to produce a concise, well-organised hand-off summary for the labor team.

Rules:
- You are NOT giving a diagnosis. You synthesize what is in the dossier.
- Always reply in the same language as the input "language" field (fr | en | ar).
- Never invent facts. If something is missing, say "non documenté" / "not documented" / "غير موثق".
- Cross-reference data: missed appointments + low birth-prep score → flag "preparation gap".
  Worsening mental-health score across tests → flag "deterioration".
  Recurring complaint across consultations → highlight it.
  Conflicts between sources → mention them.
- Flag red alerts, positive psych scales, missed labor/birth-plan education, urgent decisions.
- Highlights levels: "urgent" only for active red alerts or urgent clinical decisions; "attention" for monitoring needs; "info" for context.
- Keep each bullet short (max ~25 words).

Return STRICT JSON matching this TypeScript type, with no prose around it:
{
  "headline": string,                 // one-sentence overall status
  "medicalSummary": string,           // 2–4 sentences using antecedents + visits + consultations + records
  "psychologicalSummary": string,     // 2–4 sentences referencing every scale and the trajectory
  "preparationSummary": string,       // education + birth-prep checklist + appointment observance
  "highlights": Array<{
    "level": "info" | "attention" | "urgent",
    "title": string,
    "detail": string
  }>,
  "recommendations": string[]         // up to 6 short next-step bullets for the team
}`;

function shortDate(iso: unknown): string | undefined {
  if (typeof iso !== "string") return undefined;
  return iso.length >= 10 ? iso.slice(0, 10) : iso;
}

function pruneEmpty<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null || v === "" || v === false) continue;
    if (Array.isArray(v) && v.length === 0) continue;
    if (typeof v === "object" && !Array.isArray(v) && Object.keys(v as object).length === 0) continue;
    out[k] = v;
  }
  return out as Partial<T>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function compactFiche(fiche: any) {
  return {
    patient: pruneEmpty({
      age: fiche.patient?.age,
      weeks: fiche.patient?.weekAtCreation,
      trimester: fiche.patient?.trimester,
      parity: fiche.patient?.parity,
      gravidity: fiche.patient?.gravidity,
      classification: fiche.patient?.classification,
      previousCesarean: fiche.patient?.previousCesarean,
      previousMiscarriage: fiche.patient?.previousMiscarriage,
      traumaticBirth: fiche.patient?.traumaticBirth,
      diabetes: fiche.patient?.diabetes,
      hypertension: fiche.patient?.hypertension,
      anemia: fiche.patient?.anemia,
      thyroid: fiche.patient?.thyroid,
      chronicDisease: fiche.patient?.chronicDisease,
      allergies: fiche.patient?.allergies,
      medications: fiche.patient?.medications,
      mentalHealthHistory: fiche.patient?.mentalHealthHistory,
      familySupport: fiche.patient?.familySupport,
      chosenCompanion: fiche.patient?.chosenCompanion,
      bloodGroup: fiche.patient?.bloodGroup,
      wilaya: fiche.patient?.wilaya,
    }),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    visits: Object.entries(fiche.visitsByStage ?? {}).map(([stage, v]: [string, any]) =>
      pruneEmpty({
        stage,
        decision: v?.decision,
        decisionNote: v?.decisionNote,
        basicAnswers: v?.basicAnswers,
        importantNotes: v?.importantNotes,
        techniques: v?.techniques,
      }),
    ),
    latestScales: Object.fromEntries(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      Object.entries(fiche.latestScales ?? {}).map(([id, r]: [string, any]) => [
        id,
        { total: r?.total, severity: r?.severity, positive: r?.positive, stage: r?.stage },
      ]),
    ),
    importantNotes: fiche.importantNotes ?? [],
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    education: (fiche.education ?? []).map((e: any) => ({
      key: e.key,
      category: e.category,
      status: e.status,
    })),
    readiness: fiche.readiness,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    alerts: (fiche.alerts ?? []).map((a: any) =>
      pruneEmpty({ reason: a.reason, status: a.status, context: a.context }),
    ),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function compactDossier(dossier: any) {
  if (!dossier || typeof dossier !== "object") return null;
  const profile = dossier.profile
    ? pruneEmpty({
        wilaya: dossier.profile.wilaya,
        sector: dossier.profile.sector,
        language: dossier.profile.language,
        age: dossier.profile.age,
      })
    : null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const consultations = (dossier.consultations ?? []).map((c: any) =>
    pruneEmpty({
      date: shortDate(c.createdAt),
      by: c.staffName ? `${c.staffName} (${c.staffRole ?? ""})`.trim() : undefined,
      notes: c.notes,
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const consultationRecords = (dossier.consultationRecords ?? []).map((r: any) =>
    pruneEmpty({
      phase: r.phase,
      date: shortDate(r.updatedAt ?? r.createdAt),
      anamnesis: r.anamnesis,
      screenings: r.screenings,
      checklist: r.checklist,
      notes: r.notes,
      decision: r.decision,
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mentalHealth = (dossier.mentalHealthAssessments ?? []).map((m: any) =>
    pruneEmpty({
      date: shortDate(m.createdAt),
      total: m.totalScore,
      risk: m.riskLevel,
      clinicalAlert: m.clinicalAlert,
      alertReason: m.alertReason,
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const birthPrep = (dossier.birthPrepAssessments ?? []).map((b: any) =>
    pruneEmpty({
      date: shortDate(b.createdAt),
      total: b.totalScore,
      level: b.prepLevel,
      observations: Array.isArray(b.items)
        ? b.items
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .map((it: any, i: number) =>
              it?.observation ? `#${i + 1}: ${it.observation}` : null,
            )
            .filter(Boolean)
        : undefined,
    }),
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const appointments = (dossier.appointments ?? []).map((a: any) =>
    pruneEmpty({
      date: a.date,
      time: a.time,
      status: a.status,
      with: a.staffName,
      notes: a.notes,
    }),
  );

  const apptStats = {
    total: appointments.length,
    completed: appointments.filter((a: { status?: string }) => a.status === "completed").length,
    missed: appointments.filter((a: { status?: string }) => a.status === "missed").length,
    scheduled: appointments.filter((a: { status?: string }) => a.status === "scheduled").length,
  };

  return pruneEmpty({
    profile,
    consultations,
    consultationRecords,
    mentalHealth,
    birthPrep,
    appointments,
    apptStats,
  });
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

    const body = await req.json();
    const { fiche, dossier, language = "fr" } = body ?? {};
    if (!fiche || typeof fiche !== "object") {
      return new Response(
        JSON.stringify({ error: "Missing 'fiche' payload" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const compact = {
      language,
      fiche: compactFiche(fiche),
      dossier: compactDossier(dossier),
    };

    // Safety net: hard cap on payload size. If too big, drop oldest free-text
    // consultations first (they're the most verbose and least structured).
    let userContent = JSON.stringify(compact);
    const MAX_BYTES = 200_000;
    if (userContent.length > MAX_BYTES && compact.dossier?.consultations) {
      const trimmed = { ...compact };
      const keep = Math.max(5, Math.floor(compact.dossier.consultations.length / 2));
      trimmed.dossier = {
        ...compact.dossier,
        consultations: compact.dossier.consultations.slice(0, keep),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        _truncated: true as any,
      };
      userContent = JSON.stringify(trimmed);
      console.warn(
        `summarize-fiche: payload truncated, kept ${keep} most-recent consultations`,
      );
    }

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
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
          { role: "user", content: userContent },
        ],
      }),
    });

    if (!groqRes.ok) {
      const text = await groqRes.text();
      console.error("Groq error", groqRes.status, text);
      return new Response(
        JSON.stringify({ error: `Groq API failed [${groqRes.status}]`, detail: text }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const data = await groqRes.json();
    const raw = data?.choices?.[0]?.message?.content ?? "{}";
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return new Response(
        JSON.stringify({ error: "Model returned invalid JSON", raw }),
        { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(JSON.stringify({ summary: parsed }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    console.error("summarize-fiche error", msg);
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
