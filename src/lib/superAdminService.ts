// Super-admin (app owner) data tools. NOT exposed to regular staff.
// Access is gated client-side by a hardcoded credential check in AdminLogin
// and a sessionStorage flag. Backend security still lives in Firestore rules.

import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "./firebase";

export const SUPERADMIN_FLAG = "withyou.superadmin";

export function isSuperAdmin(): boolean {
  try {
    return sessionStorage.getItem(SUPERADMIN_FLAG) === "1";
  } catch {
    return false;
  }
}

export function setSuperAdmin(on: boolean) {
  try {
    if (on) sessionStorage.setItem(SUPERADMIN_FLAG, "1");
    else sessionStorage.removeItem(SUPERADMIN_FLAG);
  } catch { /* ignore */ }
}

export interface AdminUserRow {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  wilaya?: string;
  sector?: string;
  createdAt?: string;
  hasPregnancy?: boolean;
}

export interface AdminStaffRow {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  wilaya?: string;
  sectors?: string[];
  createdAt?: string;
}

export async function listAllUsers(): Promise<AdminUserRow[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      name: data.name as string | undefined,
      email: data.email as string | undefined,
      phone: data.phone as string | undefined,
      wilaya: data.wilaya as string | undefined,
      sector: data.sector as string | undefined,
      createdAt: data.createdAt as string | undefined,
      hasPregnancy: Boolean(data.pregnancy),
    };
  });
}

export async function listAllStaff(): Promise<AdminStaffRow[]> {
  const snap = await getDocs(collection(db, "staff"));
  return snap.docs.map((d) => {
    const data = d.data() as Record<string, unknown>;
    return {
      id: d.id,
      name: data.name as string | undefined,
      email: data.email as string | undefined,
      role: data.role as string | undefined,
      wilaya: data.wilaya as string | undefined,
      sectors: Array.isArray(data.sectors) ? (data.sectors as string[]) : [],
      createdAt: data.createdAt as string | undefined,
    };
  });
}

/** All collections the super-admin can read/clean. */
export const TRACKED_COLLECTIONS = [
  "users",
  "staff",
  "pregnancies",
  "appointments",
  "consultationRecords",
  "consultations",
  "mentalHealthAssessments",
  "mental_health_tests",
  "birthPrepAssessments",
  "protocolPatientFiles",
  "protocolAssessments",
  "protocolAlerts",
] as const;

/** Live counts for the dashboard. */
export async function getCollectionCounts(): Promise<Record<string, number>> {
  const cols = TRACKED_COLLECTIONS;
  const out: Record<string, number> = {};
  await Promise.all(
    cols.map(async (c) => {
      try {
        const snap = await getDocs(collection(db, c));
        out[c] = snap.size;
      } catch {
        out[c] = 0;
      }
    }),
  );
  return out;
}

async function deleteWhere(colName: string, field: string, value: string) {
  const snap = await getDocs(
    query(collection(db, colName), where(field, "==", value)),
  );
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  return snap.size;
}

/**
 * Cascade-delete a patient user and everything tied to them across the app.
 * Returns per-collection counts so the UI can confirm what was wiped.
 * Note: this only removes Firestore data. The Firebase Auth account itself
 * must be removed from the Auth console (no client-side admin SDK).
 */
export async function cascadeDeleteUser(userId: string): Promise<Record<string, number>> {
  const result: Record<string, number> = {};

  // Read the profile up-front so we know which email to remove from Firebase Auth.
  let email: string | undefined;
  try {
    const profSnap = await getDoc(doc(db, "users", userId));
    if (profSnap.exists()) {
      email = (profSnap.data() as { email?: string }).email?.toLowerCase();
    }
  } catch { /* ignore */ }

  // Find their protocol files first so we can sweep nested assessments/alerts.
  const filesSnap = await getDocs(
    query(collection(db, "protocolPatientFiles"), where("linkedPatientId", "==", userId)),
  );
  const fileIds = filesSnap.docs.map((d) => d.id);
  result.protocolPatientFiles = filesSnap.size;

  let assessments = 0;
  let alerts = 0;
  for (const fid of fileIds) {
    assessments += await deleteWhere("protocolAssessments", "patientFileId", fid);
    alerts += await deleteWhere("protocolAlerts", "patientFileId", fid);
  }
  await Promise.all(filesSnap.docs.map((d) => deleteDoc(d.ref)));
  result.protocolAssessments = assessments;
  result.protocolAlerts = alerts;

  // Flat collections keyed by patientId.
  result.appointments = await deleteWhere("appointments", "patientId", userId);
  result.consultationRecords = await deleteWhere("consultationRecords", "patientId", userId);
  result.consultations = await deleteWhere("consultations", "patientId", userId);
  result.mentalHealthAssessments = await deleteWhere("mentalHealthAssessments", "patientId", userId);
  result.mental_health_tests = await deleteWhere("mental_health_tests", "patientId", userId);
  result.birthPrepAssessments = await deleteWhere("birthPrepAssessments", "patientId", userId);

  // The user profile itself.
  try {
    const ref = doc(db, "users", userId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
      result.users = 1;
    } else {
      result.users = 0;
    }
  } catch {
    result.users = 0;
  }

  // Finally, remove the Firebase Auth account so the email is freed.
  result.authDeleted = 0;
  if (email) {
    try {
      const { deleteFirebaseAuthUser } = await import("./deleteAuthUser");
      const ok = await deleteFirebaseAuthUser({ email });
      result.authDeleted = ok ? 1 : 0;
    } catch { result.authDeleted = 0; }
  }

  return result;
}

/**
 * Cascade-delete a staff account. Their authored appointments are removed too
 * to keep patient timelines consistent.
 */
export async function cascadeDeleteStaff(staffId: string): Promise<Record<string, number>> {
  const result: Record<string, number> = {};

  // Grab the email before we delete the staff doc so we can clear Auth too.
  let email: string | undefined;
  try {
    const profSnap = await getDoc(doc(db, "staff", staffId));
    if (profSnap.exists()) {
      email = (profSnap.data() as { email?: string }).email?.toLowerCase();
    }
  } catch { /* ignore */ }

  result.appointments = await deleteWhere("appointments", "staffId", staffId);
  try {
    const ref = doc(db, "staff", staffId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
      result.staff = 1;
    } else {
      result.staff = 0;
    }
  } catch {
    result.staff = 0;
  }

  result.authDeleted = 0;
  if (email) {
    try {
      const { deleteFirebaseAuthUser } = await import("./deleteAuthUser");
      const ok = await deleteFirebaseAuthUser({ email });
      result.authDeleted = ok ? 1 : 0;
    } catch { result.authDeleted = 0; }
  }

  return result;
}

// ────────────────────────────────────────────────────────────────────────────
// Generic inspect / clean tools (super-admin only).

export interface RawDoc {
  id: string;
  data: Record<string, unknown>;
}

/** Read every doc of a tracked collection. Use sparingly. */
export async function listCollectionRaw(name: string): Promise<RawDoc[]> {
  const snap = await getDocs(collection(db, name));
  return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }));
}

/** Delete a single document by id. */
export async function deleteDocById(colName: string, id: string): Promise<void> {
  await deleteDoc(doc(db, colName, id));
}

/** Wipe every document in a collection. Returns count removed. */
export async function clearCollection(colName: string): Promise<number> {
  const snap = await getDocs(collection(db, colName));
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  return snap.size;
}

/** Records linked to a single patient, grouped per collection (for granular delete UI). */
export async function getUserLinkedRecords(
  userId: string,
): Promise<Record<string, RawDoc[]>> {
  const out: Record<string, RawDoc[]> = {};

  const byPatientId = [
    "appointments",
    "consultationRecords",
    "consultations",
    "mentalHealthAssessments",
    "mental_health_tests",
    "birthPrepAssessments",
  ];

  await Promise.all(
    byPatientId.map(async (c) => {
      try {
        const snap = await getDocs(
          query(collection(db, c), where("patientId", "==", userId)),
        );
        out[c] = snap.docs.map((d) => ({
          id: d.id,
          data: d.data() as Record<string, unknown>,
        }));
      } catch {
        out[c] = [];
      }
    }),
  );

  // Protocol files keyed by linkedPatientId, plus their nested assessments/alerts.
  try {
    const files = await getDocs(
      query(
        collection(db, "protocolPatientFiles"),
        where("linkedPatientId", "==", userId),
      ),
    );
    out.protocolPatientFiles = files.docs.map((d) => ({
      id: d.id,
      data: d.data() as Record<string, unknown>,
    }));

    const fileIds = files.docs.map((d) => d.id);
    const collectNested = async (col: string) => {
      const rows: RawDoc[] = [];
      for (const fid of fileIds) {
        const snap = await getDocs(
          query(collection(db, col), where("patientFileId", "==", fid)),
        );
        snap.docs.forEach((d) =>
          rows.push({ id: d.id, data: d.data() as Record<string, unknown> }),
        );
      }
      out[col] = rows;
    };
    await collectNested("protocolAssessments");
    await collectNested("protocolAlerts");
  } catch {
    out.protocolPatientFiles ??= [];
    out.protocolAssessments ??= [];
    out.protocolAlerts ??= [];
  }

  // Pregnancy doc (id === userId)
  try {
    const pSnap = await getDoc(doc(db, "pregnancies", userId));
    out.pregnancies = pSnap.exists()
      ? [{ id: pSnap.id, data: pSnap.data() as Record<string, unknown> }]
      : [];
  } catch {
    out.pregnancies = [];
  }

  return out;
}

export interface OrphanReport {
  collection: string;
  id: string;
  reason: string;
  missingId: string;
}

/**
 * Find records that reference a user/file/staff that no longer exists.
 * Covers the most common drift: pregnancies left behind, appointments without
 * a patient, protocol assessments without a parent file, etc.
 */
export async function findOrphans(): Promise<OrphanReport[]> {
  const orphans: OrphanReport[] = [];

  const [userIds, staffIds, fileIds] = await Promise.all([
    getDocs(collection(db, "users")).then((s) => new Set(s.docs.map((d) => d.id))),
    getDocs(collection(db, "staff")).then((s) => new Set(s.docs.map((d) => d.id))),
    getDocs(collection(db, "protocolPatientFiles")).then(
      (s) => new Set(s.docs.map((d) => d.id)),
    ),
  ]);

  const checkPatientRef = async (colName: string) => {
    const snap = await getDocs(collection(db, colName));
    snap.docs.forEach((d) => {
      const pid = (d.data() as { patientId?: string }).patientId;
      if (pid && !userIds.has(pid)) {
        orphans.push({
          collection: colName,
          id: d.id,
          reason: "patient missing",
          missingId: pid,
        });
      }
    });
  };

  await Promise.all([
    checkPatientRef("appointments"),
    checkPatientRef("consultationRecords"),
    checkPatientRef("consultations"),
    checkPatientRef("mentalHealthAssessments"),
    checkPatientRef("mental_health_tests"),
    checkPatientRef("birthPrepAssessments"),
  ]);

  // Pregnancies: doc id === userId
  try {
    const snap = await getDocs(collection(db, "pregnancies"));
    snap.docs.forEach((d) => {
      if (!userIds.has(d.id)) {
        orphans.push({
          collection: "pregnancies",
          id: d.id,
          reason: "patient missing",
          missingId: d.id,
        });
      }
    });
  } catch { /* ignore */ }

  // Protocol files referencing a missing linkedPatientId (standalone files are allowed).
  try {
    const snap = await getDocs(collection(db, "protocolPatientFiles"));
    snap.docs.forEach((d) => {
      const data = d.data() as { linkedPatientId?: string; standaloneFile?: boolean };
      if (data.linkedPatientId && !userIds.has(data.linkedPatientId) && !data.standaloneFile) {
        orphans.push({
          collection: "protocolPatientFiles",
          id: d.id,
          reason: "patient missing",
          missingId: data.linkedPatientId,
        });
      }
    });
  } catch { /* ignore */ }

  // Protocol assessments / alerts referencing a missing file.
  const checkFileRef = async (colName: string) => {
    const snap = await getDocs(collection(db, colName));
    snap.docs.forEach((d) => {
      const fid = (d.data() as { patientFileId?: string }).patientFileId;
      if (fid && !fileIds.has(fid)) {
        orphans.push({
          collection: colName,
          id: d.id,
          reason: "file missing",
          missingId: fid,
        });
      }
    });
  };
  await Promise.all([
    checkFileRef("protocolAssessments"),
    checkFileRef("protocolAlerts"),
  ]);

  // Appointments referencing a missing staff.
  try {
    const snap = await getDocs(collection(db, "appointments"));
    snap.docs.forEach((d) => {
      const sid = (d.data() as { staffId?: string }).staffId;
      if (sid && !staffIds.has(sid)) {
        orphans.push({
          collection: "appointments",
          id: d.id,
          reason: "staff missing",
          missingId: sid,
        });
      }
    });
  } catch { /* ignore */ }

  return orphans;
}

/** Delete every orphan reported by findOrphans. Returns counts per collection. */
export async function deleteOrphans(
  reports: OrphanReport[],
): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const r of reports) {
    try {
      await deleteDoc(doc(db, r.collection, r.id));
      counts[r.collection] = (counts[r.collection] || 0) + 1;
    } catch { /* keep going */ }
  }
  return counts;
}
