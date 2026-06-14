export interface UserProfile {
  id: string;
  email: string;
  name: string;
  age: number | null;
  wilaya: string;
  /** Sector / commune inside the wilaya — used to assign the closest midwife. */
  sector?: string;
  /** Optional free-text street / neighbourhood. */
  address?: string;
  language: string;
  profileCompleted: boolean;
  phone?: string;
  createdAt: string;
}

export type StaffRole = "midwife" | "doctor";

export interface StaffProfile {
  id: string;
  email: string;
  name: string;
  role: StaffRole;
  approved: boolean;
  /** Wilaya the midwife covers. */
  wilaya?: string;
  /** Sectors / communes the midwife covers inside her wilaya. */
  sectors?: string[];
  createdAt: string;
}

export interface MedicalRecord {
  id: string;
  bloodPressure: string;
  weight: string;
  bloodSugar: string;
  healthNotes: string;
  pain: string;
  fatigue: string;
  otherSymptoms: string;
  ultrasound: string;
  bloodTests: string;
  labResults: string;
  medications: string;
  supplements: string;
  recommendations: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ConsultationNote {
  id: string;
  patientId: string;
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
  notes: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  staffId: string;
  staffName: string;
  staffRole: StaffRole;
  date: string;
  time: string;
  notes: string;
  status: "scheduled" | "completed" | "missed";
  createdAt: string;
}

export interface PregnancyData {
  id?: string;
  userId: string;
  ddr: string;
  numberOfPregnancies: number;
  previousCesarean: boolean;
  previousMiscarriage: boolean;
  chronicDisease: string;
  createdAt: string;
}

// Mental Health Assessment
export interface MentalHealthAssessment {
  id: string;
  patientId: string;
  staffId: string;
  staffName: string;
  answers: number[]; // 15 answers, 0-3 each
  totalScore: number;
  riskLevel: "normal" | "vulnerability" | "high_risk";
  clinicalAlert: boolean;
  alertReason?: string;
  createdAt: string;
}

// Birth Preparation Assessment
export interface BirthPrepAssessment {
  id: string;
  patientId: string;
  staffId: string;
  staffName: string;
  items: { checked: boolean; observation: string }[]; // 11 items
  totalScore: number;
  prepLevel: "insufficient" | "moderate" | "good";
  createdAt: string;
}

export const WILAYAS = [
  "Adrar", "Chlef", "Laghouat", "Oum El Bouaghi", "Batna", "Béjaïa", "Biskra",
  "Béchar", "Blida", "Bouira", "Tamanrasset", "Tébessa", "Tlemcen", "Tiaret",
  "Tizi Ouzou", "Alger", "Djelfa", "Jijel", "Sétif", "Saïda", "Skikda",
  "Sidi Bel Abbès", "Annaba", "Guelma", "Constantine", "Médéa", "Mostaganem",
  "M'Sila", "Mascara", "Ouargla", "Oran", "El Bayadh", "Illizi",
  "Bordj Bou Arréridj", "Boumerdès", "El Tarf", "Tindouf", "Tissemsilt",
  "El Oued", "Khenchela", "Souk Ahras", "Tipaza", "Mila", "Aïn Defla",
  "Naâma", "Aïn Témouchent", "Ghardaïa", "Relizane", "Timimoun",
  "Bordj Badji Mokhtar", "Ouled Djellal", "Béni Abbès", "In Salah",
  "In Guezzam", "Touggourt", "Djanet", "El M'Ghair", "El Meniaa"
];

export const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", ""];
