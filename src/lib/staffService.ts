import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  getDocs,
  collection,
  query,
  addDoc,
  orderBy,
  where,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { StaffProfile, StaffRole, UserProfile, PregnancyData, MedicalRecord, ConsultationNote, Appointment, MentalHealthAssessment, BirthPrepAssessment } from "./types";

// --- Staff Auth ---

export async function registerStaff(
  email: string,
  password: string,
  name: string,
  role: StaffRole
): Promise<StaffProfile> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const profile: StaffProfile = {
    id: cred.user.uid,
    email: cred.user.email ?? email,
    name,
    role,
    approved: true,
    createdAt: new Date().toISOString(),
  };
  const { id, ...toStore } = profile;
  await setDoc(doc(db, "staff", cred.user.uid), toStore);
  return profile;
}

export async function loginStaff(email: string, password: string): Promise<StaffProfile> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  const snap = await getDoc(doc(db, "staff", cred.user.uid));
  if (!snap.exists()) throw new Error("No staff account found");
  const d = snap.data() as any;
  return {
    id: cred.user.uid,
    email: d.email ?? "",
    name: d.name ?? "",
    role: d.role,
    approved: d.approved ?? true,
    wilaya: d.wilaya ?? "",
    sectors: Array.isArray(d.sectors) ? d.sectors : [],
    createdAt: d.createdAt ?? new Date().toISOString(),
  };
}

export async function logoutStaff(): Promise<void> {
  await signOut(auth);
}

export async function getStaffProfile(uid: string): Promise<StaffProfile | null> {
  const snap = await getDoc(doc(db, "staff", uid));
  if (!snap.exists()) return null;
  const d = snap.data() as any;
  return {
    id: uid,
    email: d.email ?? "",
    name: d.name ?? "",
    role: d.role,
    approved: d.approved ?? true,
    wilaya: d.wilaya ?? "",
    sectors: Array.isArray(d.sectors) ? d.sectors : [],
    createdAt: d.createdAt ?? new Date().toISOString(),
  };
}

export async function updateStaffCoverage(
  uid: string,
  data: { wilaya: string; sectors: string[] }
): Promise<void> {
  await setDoc(doc(db, "staff", uid), data, { merge: true });
}

// --- Patients ---

/**
 * Returns all app users that have a pregnancy document in `pregnancies/{uid}`.
 * Used by appointment scheduling and the protocol "New file" picker — i.e.
 * pregnant women who signed up but may not yet have an issued protocol file.
 * (Does NOT require `profileCompleted` since some flows store data only in
 * the pregnancies doc.)
 */
export async function getPregnancyPatients(): Promise<(UserProfile & { pregnancy?: PregnancyData })[]> {
  const usersSnap = await getDocs(collection(db, "users"));
  const out: (UserProfile & { pregnancy?: PregnancyData })[] = [];

  for (const userDoc of usersSnap.docs) {
    const data = userDoc.data();
    let pregnancy: any = undefined;
    try {
      const pregSnap = await getDoc(doc(db, "pregnancies", userDoc.id));
      if (pregSnap.exists()) {
        pregnancy = { id: pregSnap.id, ...pregSnap.data() };
      }
    } catch {
      /* ignore */
    }
    if (!pregnancy) continue; // only users with a pregnancy

    out.push({
      id: userDoc.id,
      email: data.email ?? "",
      name: data.name ?? "",
      age: data.age ?? null,
      wilaya: data.wilaya ?? "",
      sector: data.sector ?? "",
      address: data.address ?? "",
      language: data.language ?? "fr",
      profileCompleted: data.profileCompleted ?? false,
      phone: data.phone ?? "",
      createdAt: data.createdAt ?? "",
      pregnancy,
    } as any);
  }

  return out;
}

export async function getAllPatients(): Promise<(UserProfile & { pregnancy?: PregnancyData })[]> {
  const usersSnap = await getDocs(collection(db, "users"));
  const patients: (UserProfile & { pregnancy?: PregnancyData })[] = [];

  for (const userDoc of usersSnap.docs) {
    const data = userDoc.data();
    const patient: any = {
      id: userDoc.id,
      email: data.email ?? "",
      name: data.name ?? "",
      age: data.age ?? null,
      wilaya: data.wilaya ?? "",
      sector: data.sector ?? "",
      address: data.address ?? "",
      language: data.language ?? "fr",
      profileCompleted: data.profileCompleted ?? false,
      phone: data.phone ?? "",
      createdAt: data.createdAt ?? "",
    };

    try {
      const pregSnap = await getDoc(doc(db, "pregnancies", userDoc.id));
      if (pregSnap.exists()) {
        patient.pregnancy = { id: pregSnap.id, ...pregSnap.data() } as any;
      }
    } catch {
      // pregnancy data may not exist
    }

    if (patient.profileCompleted) {
      patients.push(patient);
    }
  }

  return patients;
}

export async function getPatientById(patientId: string): Promise<(UserProfile & { pregnancy?: PregnancyData }) | null> {
  const snap = await getDoc(doc(db, "users", patientId));
  if (!snap.exists()) return null;
  const data = snap.data();
  const patient: any = {
    id: patientId,
    email: data.email ?? "",
    name: data.name ?? "",
    age: data.age ?? null,
    wilaya: data.wilaya ?? "",
    sector: data.sector ?? "",
    address: data.address ?? "",
    language: data.language ?? "fr",
    profileCompleted: data.profileCompleted ?? false,
    phone: data.phone ?? "",
    createdAt: data.createdAt ?? "",
  };

  try {
    const pregSnap = await getDoc(doc(db, "pregnancies", patientId));
    if (pregSnap.exists()) {
      patient.pregnancy = { id: pregSnap.id, ...pregSnap.data() } as any;
    }
  } catch {
    // ignore
  }

  return patient;
}

// --- Medical Records ---

export async function getMedicalRecord(patientId: string): Promise<MedicalRecord | null> {
  const snap = await getDoc(doc(db, "medicalRecords", patientId));
  if (!snap.exists()) return null;
  return { id: patientId, ...snap.data() } as MedicalRecord;
}

export async function saveMedicalRecord(patientId: string, record: Partial<MedicalRecord>, staffId: string): Promise<void> {
  const ref = doc(db, "medicalRecords", patientId);
  await setDoc(ref, {
    ...record,
    updatedAt: new Date().toISOString(),
    updatedBy: staffId,
  }, { merge: true });
}

// --- Consultation Notes ---

export async function getConsultationNotes(patientId: string): Promise<ConsultationNote[]> {
  const q = query(
    collection(db, "consultations"),
    where("patientId", "==", patientId),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as ConsultationNote));
}

export async function addConsultationNote(note: Omit<ConsultationNote, "id">): Promise<void> {
  await addDoc(collection(db, "consultations"), note);
}

// --- Appointments ---

export async function getAppointments(): Promise<Appointment[]> {
  const q = query(collection(db, "appointments"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Appointment));
}

export async function createAppointment(appt: Omit<Appointment, "id">): Promise<void> {
  const ref = await addDoc(collection(db, "appointments"), appt);
  // Fire-and-forget: notify the patient (in-app inbox + push)
  try {
    const { ensureAppointmentNotification } = await import("./notificationService");
    await ensureAppointmentNotification({ id: ref.id, ...appt });
  } catch (e) {
    console.warn("appointment notification failed", e);
  }
}

export async function updateAppointmentStatus(apptId: string, status: "completed" | "missed"): Promise<void> {
  const ref = doc(db, "appointments", apptId);
  await setDoc(ref, { status, updatedAt: new Date().toISOString() }, { merge: true });
}

// --- Mental Health Assessments ---
//
// Historical note: the mental-health test UI (MentalHealthModule + the patient
// MentalHealthTest page) writes to the `mental_health_tests` collection with
// the legacy field shape: { userId, date, level, alertTriggered }.
// The canonical `MentalHealthAssessment` interface uses `patientId / createdAt
// / riskLevel / clinicalAlert`. This reader queries BOTH collections, normalises
// the legacy shape, and merges + sorts client-side so the clinical overview
// always sees every assessment, regardless of which screen filled it.

function normalizeMentalDoc(id: string, d: any): MentalHealthAssessment {
  return {
    id,
    patientId: d.patientId ?? d.userId ?? "",
    staffId: d.staffId ?? "",
    staffName: d.staffName ?? "",
    answers: Array.isArray(d.answers) ? d.answers : [],
    totalScore: typeof d.totalScore === "number" ? d.totalScore : 0,
    riskLevel: (d.riskLevel ?? d.level ?? "normal") as MentalHealthAssessment["riskLevel"],
    clinicalAlert: Boolean(d.clinicalAlert ?? d.alertTriggered ?? false),
    alertReason: d.alertReason,
    createdAt: d.createdAt ?? d.date ?? new Date(0).toISOString(),
  };
}

export async function getMentalHealthAssessments(patientId: string): Promise<MentalHealthAssessment[]> {
  // Query both collections WITHOUT orderBy to avoid composite-index failures;
  // we sort client-side. Each query uses the field name that collection writes.
  const [legacySnap, canonicalSnap] = await Promise.all([
    getDocs(
      query(collection(db, "mental_health_tests"), where("userId", "==", patientId)),
    ).catch(() => ({ docs: [] as any[] })),
    getDocs(
      query(collection(db, "mentalHealthAssessments"), where("patientId", "==", patientId)),
    ).catch(() => ({ docs: [] as any[] })),
  ]);
  const all = [
    ...legacySnap.docs.map((d: any) => normalizeMentalDoc(d.id, d.data())),
    ...canonicalSnap.docs.map((d: any) => normalizeMentalDoc(d.id, d.data())),
  ];
  return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function saveMentalHealthAssessment(assessment: Omit<MentalHealthAssessment, "id">): Promise<void> {
  await addDoc(collection(db, "mentalHealthAssessments"), assessment);
}

// --- Birth Preparation Assessments ---

export async function getBirthPrepAssessments(patientId: string): Promise<BirthPrepAssessment[]> {
  // No orderBy → no composite index requirement; sort client-side.
  const q = query(
    collection(db, "birthPrepAssessments"),
    where("patientId", "==", patientId),
  );
  const snap = await getDocs(q);
  const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as BirthPrepAssessment));
  return list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function saveBirthPrepAssessment(assessment: Omit<BirthPrepAssessment, "id">): Promise<void> {
  await addDoc(collection(db, "birthPrepAssessments"), assessment);
}
