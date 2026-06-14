// Firestore service for the National Protocol module.
// All collections are namespaced under "protocol*" to avoid clashing with existing data.

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";
import { db } from "./firebase";
import {
  ProtocolPatientFile,
  VisitAssessment,
  RedAlert,
  FicheDeLiaison,
} from "./protocolTypes";

// --- Patient files ---

export async function listPatientFiles(): Promise<ProtocolPatientFile[]> {
  const snap = await getDocs(query(collection(db, "protocolPatientFiles"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProtocolPatientFile, "id">) }));
}

export async function getPatientFile(id: string): Promise<ProtocolPatientFile | null> {
  const snap = await getDoc(doc(db, "protocolPatientFiles", id));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<ProtocolPatientFile, "id">) };
}

/** Find a protocol patient file that was linked to a given app patient id, if any. */
export async function getPatientFileByLinkedPatient(
  linkedPatientId: string,
): Promise<ProtocolPatientFile | null> {
  const snap = await getDocs(
    query(
      collection(db, "protocolPatientFiles"),
      where("linkedPatientId", "==", linkedPatientId),
    ),
  );
  if (snap.empty) return null;
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProtocolPatientFile, "id">) }));
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return list[0];
}

export async function createPatientFile(
  data: Omit<ProtocolPatientFile, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const now = new Date().toISOString();
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) clean[k] = v;
  }
  const ref = await addDoc(collection(db, "protocolPatientFiles"), {
    ...clean,
    createdAt: now,
    updatedAt: now,
  });

  // Also write a staff-issued/verified snapshot of the profile in a separate
  // collection. This marks the profile as officially issued by a midwife/doctor
  // (so we don't trust raw user-entered names later) and stores the
  // staff-verified identity at issue time.
  try {
    const issuedPayload: Record<string, unknown> = {
      ...clean,
      protocolFileId: ref.id,
      issuedBy: (clean as any).createdBy ?? null,
      issuedAt: now,
      verified: true,
      source: "staff_issued",
    };
    if ((clean as any).linkedPatientId) {
      // Deterministic doc id when linked to an app profile, so re-issuing
      // updates the same record instead of duplicating.
      await setDoc(
        doc(db, "issuedPatientProfiles", String((clean as any).linkedPatientId)),
        issuedPayload,
        { merge: true }
      );
    } else {
      await setDoc(doc(db, "issuedPatientProfiles", ref.id), issuedPayload, { merge: true });
    }
  } catch (err) {
    console.error("[protocolService] Failed to write issuedPatientProfiles:", err);
  }

  // Standalone files (no linked app account): also write a shadow
  // `users/{fileId}` + `pregnancies/{fileId}` doc so the staff Patient Profile
  // page (which reads from those collections) works for these files too.
  if (!(clean as any).linkedPatientId) {
    try {
      const d = clean as any;
      await setDoc(
        doc(db, "users", ref.id),
        {
          email: "",
          name: d.fullName ?? "",
          age: d.age ?? null,
          wilaya: d.wilaya ?? "",
          sector: d.sector ?? "",
          address: "",
          language: "fr",
          profileCompleted: true,
          phone: d.phone ?? "",
          createdAt: now,
          standaloneFile: true,
          protocolFileId: ref.id,
        },
        { merge: true }
      );
      if (d.ddr) {
        await setDoc(
          doc(db, "pregnancies", ref.id),
          {
            ddr: d.ddr,
            numberOfPregnancies: d.gravidity ?? 1,
            previousCesarean: !!d.previousCesarean,
            previousMiscarriage: !!d.previousMiscarriage,
            chronicDisease: d.chronicDisease ?? "",
            createdAt: now,
            updatedAt: now,
            standaloneFile: true,
            protocolFileId: ref.id,
          },
          { merge: true }
        );
      }
    } catch (err) {
      console.error("[protocolService] Failed to write shadow user/pregnancy:", err);
    }
  }

  return ref.id;
}

export async function updateIssuedProfile(
  protocolFileId: string,
  linkedPatientId: string | undefined,
  patch: Partial<ProtocolPatientFile> & { issuedBy?: string }
): Promise<void> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) clean[k] = v;
  }
  const docId = linkedPatientId || protocolFileId;
  await setDoc(
    doc(db, "issuedPatientProfiles", docId),
    { ...clean, protocolFileId, updatedAt: new Date().toISOString(), verified: true, source: "staff_issued" },
    { merge: true }
  );
}

export async function updatePatientFile(id: string, patch: Partial<ProtocolPatientFile>): Promise<void> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== undefined) clean[k] = v;
  }
  const now = new Date().toISOString();
  await updateDoc(doc(db, "protocolPatientFiles", id), { ...clean, updatedAt: now });

  // Mirror identity edits into the issued snapshot so staff-corrected names
  // (e.g. fixing fake user-entered names) are preserved as the verified version.
  try {
    const linkedId = (patch as any).linkedPatientId as string | undefined;
    const docId = linkedId || id;
    await setDoc(
      doc(db, "issuedPatientProfiles", docId),
      { ...clean, protocolFileId: id, updatedAt: now, verified: true, source: "staff_issued" },
      { merge: true }
    );
  } catch (err) {
    console.error("[protocolService] Failed to mirror update to issuedPatientProfiles:", err);
  }
}

// --- Visit assessments ---

export async function listAssessments(patientFileId: string): Promise<VisitAssessment[]> {
  // Avoid composite index requirement: filter only, sort client-side.
  const snap = await getDocs(
    query(
      collection(db, "protocolAssessments"),
      where("patientFileId", "==", patientFileId)
    )
  );
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<VisitAssessment, "id">) }));
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return list;
}

export async function saveAssessment(
  data: Omit<VisitAssessment, "id" | "createdAt" | "updatedAt">,
  existingId?: string
): Promise<string> {
  const now = new Date().toISOString();
  // Firestore rejects undefined values — deep-clean.
  const clean = JSON.parse(JSON.stringify(data));
  if (existingId) {
    await setDoc(doc(db, "protocolAssessments", existingId), { ...clean, updatedAt: now }, { merge: true });
    return existingId;
  }
  const ref = await addDoc(collection(db, "protocolAssessments"), { ...clean, createdAt: now, updatedAt: now });
  return ref.id;
}

/**
 * Persist the AI psychological-state synthesis on an existing assessment.
 * Called after `saveAssessment` once `summarize-psych` returns. This is the
 * canonical "État psychologique" the dashboard reads — no duplicate write
 * to legacy `mental_health_tests`.
 */
export async function updateAssessmentPsychSummary(
  assessmentId: string,
  psychSummary: NonNullable<VisitAssessment["psychSummary"]>,
): Promise<void> {
  await setDoc(
    doc(db, "protocolAssessments", assessmentId),
    { psychSummary, updatedAt: new Date().toISOString() },
    { merge: true },
  );
}

/** List every saved assessment for a linked app patient (across all stages). */
export async function listAssessmentsByLinkedPatient(
  linkedPatientId: string,
): Promise<VisitAssessment[]> {
  const file =
    (await getPatientFileByLinkedPatient(linkedPatientId)) ??
    (await getPatientFile(linkedPatientId));
  if (!file) return [];
  return listAssessments(file.id);
}

// --- Red alerts ---

export async function createRedAlert(
  data: Omit<RedAlert, "id" | "createdAt" | "status">
): Promise<string> {
  const ref = await addDoc(collection(db, "protocolAlerts"), {
    ...data,
    status: "active",
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function updateRedAlert(id: string, patch: Partial<RedAlert>): Promise<void> {
  await updateDoc(doc(db, "protocolAlerts", id), patch);
}

export function subscribeActiveAlerts(cb: (alerts: RedAlert[]) => void): Unsubscribe {
  const q = query(collection(db, "protocolAlerts"), where("status", "==", "active"));
  return onSnapshot(q, (snap) => {
    const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RedAlert, "id">) }));
    // newest first
    list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    cb(list);
  });
}

export async function listAlertsForPatient(patientFileId: string): Promise<RedAlert[]> {
  const snap = await getDocs(
    query(collection(db, "protocolAlerts"), where("patientFileId", "==", patientFileId))
  );
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RedAlert, "id">) }));
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return list;
}

// --- Fiche de liaison ---

export async function getFicheDeLiaison(patientFileId: string): Promise<FicheDeLiaison | null> {
  const snap = await getDoc(doc(db, "protocolFiches", patientFileId));
  if (!snap.exists()) return null;
  return { id: snap.id, ...(snap.data() as Omit<FicheDeLiaison, "id">) };
}

export async function saveFicheDeLiaison(
  patientFileId: string,
  data: Omit<FicheDeLiaison, "id" | "createdAt" | "updatedAt">
): Promise<void> {
  const now = new Date().toISOString();
  const existing = await getDoc(doc(db, "protocolFiches", patientFileId));
  await setDoc(
    doc(db, "protocolFiches", patientFileId),
    { ...data, createdAt: existing.exists() ? (existing.data() as any).createdAt ?? now : now, updatedAt: now },
    { merge: true }
  );
}
