// Loads the FULL patient dossier across every Firestore collection that
// references the patient. Used to feed the AI synthesis with a 360° view.
//
// Inputs:
//   - linkedPatientId: the users-collection id (used by consultations,
//     appointments, mentalHealthAssessments, birthPrepAssessments,
//     consultationRecords, and the `users` profile itself).
//
// Output: a PatientDossier with every list sorted desc by date.

import { doc, getDoc } from "firebase/firestore";
import { db } from "./firebase";
import {
  getConsultationNotes,
  getAppointments,
  getMentalHealthAssessments,
  getBirthPrepAssessments,
} from "./staffService";
import { listConsultationRecords } from "./consultationService";
import {
  UserProfile,
  ConsultationNote,
  Appointment,
  MentalHealthAssessment,
  BirthPrepAssessment,
} from "./types";
import { ConsultationRecord } from "./consultationTypes";

export interface PatientDossier {
  profile: UserProfile | null;
  consultations: ConsultationNote[];
  consultationRecords: ConsultationRecord[];
  mentalHealthAssessments: MentalHealthAssessment[];
  birthPrepAssessments: BirthPrepAssessment[];
  appointments: Appointment[];
}

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try {
    return await p;
  } catch (e) {
    console.warn("dossierLoader: fetch failed", e);
    return fallback;
  }
}

async function loadProfile(uid: string): Promise<UserProfile | null> {
  try {
    const snap = await getDoc(doc(db, "users", uid));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<UserProfile, "id">) };
  } catch (e) {
    console.warn("dossierLoader: profile load failed", e);
    return null;
  }
}

export async function loadFullDossier(
  linkedPatientId: string | undefined,
): Promise<PatientDossier> {
  if (!linkedPatientId) {
    return {
      profile: null,
      consultations: [],
      consultationRecords: [],
      mentalHealthAssessments: [],
      birthPrepAssessments: [],
      appointments: [],
    };
  }

  const [
    profile,
    consultations,
    consultationRecords,
    mentalHealthAssessments,
    birthPrepAssessments,
    allAppointments,
  ] = await Promise.all([
    loadProfile(linkedPatientId),
    safe(getConsultationNotes(linkedPatientId), []),
    safe(listConsultationRecords(linkedPatientId), []),
    safe(getMentalHealthAssessments(linkedPatientId), []),
    safe(getBirthPrepAssessments(linkedPatientId), []),
    // appointments collection isn't filtered server-side in the helper —
    // pull all and filter client-side for this patient.
    safe(getAppointments(), []),
  ]);

  const appointments = allAppointments.filter(
    (a) => a.patientId === linkedPatientId,
  );

  return {
    profile,
    consultations,
    consultationRecords,
    mentalHealthAssessments,
    birthPrepAssessments,
    appointments,
  };
}
