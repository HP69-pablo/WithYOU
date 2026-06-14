// Firestore service for the structured antenatal consultation records and checklist progress.

import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";
import { ConsultationRecord, ChecklistProgress, GestationalPhase } from "./consultationTypes";

// Recursively strip `undefined` values — Firestore rejects them.
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((v) => stripUndefined(v)) as unknown as T;
  }
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      out[k] = stripUndefined(v);
    }
    return out as T;
  }
  return value;
}

// --- Consultation records ---

export async function listConsultationRecords(patientId: string): Promise<ConsultationRecord[]> {
  // Avoid composite index by skipping orderBy in the query.
  const snap = await getDocs(
    query(collection(db, "consultationRecords"), where("patientId", "==", patientId)),
  );
  const list = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultationRecord, "id">) }));
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return list;
}

export async function saveConsultationRecord(
  data: Omit<ConsultationRecord, "id" | "createdAt" | "updatedAt">,
  existingId?: string,
): Promise<string> {
  const now = new Date().toISOString();
  // If updating an explicit existing draft, merge in place. Otherwise create a
  // brand-new auto-id doc so each completed visit is preserved in the history.
  if (existingId) {
    const ref = doc(db, "consultationRecords", existingId);
    const existing = await getDoc(ref);
    const payload = existing.exists()
      ? { ...data, updatedAt: now }
      : { ...data, createdAt: now, updatedAt: now };
    await setDoc(ref, stripUndefined(payload), { merge: true });
    return existingId;
  }
  const ref = await addDoc(
    collection(db, "consultationRecords"),
    stripUndefined({ ...data, createdAt: now, updatedAt: now }),
  );
  return ref.id;
}

export async function getConsultationRecordByPhase(
  patientId: string,
  phase: GestationalPhase,
): Promise<ConsultationRecord | null> {
  // Return the most recent record for this (patient, phase), if any.
  const q = await getDocs(
    query(
      collection(db, "consultationRecords"),
      where("patientId", "==", patientId),
      where("phase", "==", phase),
    ),
  );
  if (q.empty) return null;
  const docs = q.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ConsultationRecord, "id">) }));
  docs.sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  return docs[0];
}

// --- Checklist progress (one document per patient) ---

export async function getChecklistProgress(patientId: string): Promise<ChecklistProgress | null> {
  const snap = await getDoc(doc(db, "checklistProgress", patientId));
  if (!snap.exists()) return null;
  return snap.data() as ChecklistProgress;
}

export async function saveChecklistProgress(
  patientId: string,
  items: ChecklistProgress["items"],
  staffId: string,
): Promise<void> {
  await setDoc(
    doc(db, "checklistProgress", patientId),
    stripUndefined({
      patientId,
      items,
      updatedAt: new Date().toISOString(),
      updatedBy: staffId,
    } satisfies ChecklistProgress),
    { merge: true },
  );
}
