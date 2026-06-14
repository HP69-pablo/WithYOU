import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db, googleProvider } from "./firebase";
import { UserProfile, PregnancyData } from "./types";

function profileFromFirestore(id: string, data: any): UserProfile {
  return {
    id,
    email: data.email ?? "",
    name: data.name ?? "",
    age: data.age ?? null,
    wilaya: data.wilaya ?? "",
    sector: data.sector ?? "",
    address: data.address ?? "",
    language: data.language ?? "fr",
    profileCompleted: data.profileCompleted ?? false,
    phone: data.phone ?? "",
    createdAt: data.createdAt ?? new Date().toISOString(),
  };
}

async function ensureProfile(firebaseUser: FirebaseUser, name?: string): Promise<UserProfile> {
  const ref = doc(db, "users", firebaseUser.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    return profileFromFirestore(firebaseUser.uid, snap.data());
  }
  const profile: UserProfile = {
    id: firebaseUser.uid,
    email: firebaseUser.email ?? "",
    name: name || firebaseUser.displayName || "",
    age: null,
    wilaya: "",
    language: "fr",
    profileCompleted: false,
    createdAt: new Date().toISOString(),
  };
  const { id, ...toStore } = profile;
  await setDoc(ref, toStore);
  return profile;
}

export async function registerUser(email: string, password: string, name: string): Promise<UserProfile> {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  return ensureProfile(cred.user, name);
}

export async function loginUser(email: string, password: string): Promise<UserProfile> {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return ensureProfile(cred.user);
}

export async function loginWithGoogle(): Promise<UserProfile> {
  const cred = await signInWithPopup(auth, googleProvider);
  return ensureProfile(cred.user);
}

export async function logoutUser(): Promise<void> {
  await signOut(auth);
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      unsub();
      if (!firebaseUser) return resolve(null);
      try {
        const profile = await ensureProfile(firebaseUser);
        resolve(profile);
      } catch {
        resolve(null);
      }
    });
  });
}

export async function updateUserProfile(userId: string, updates: Partial<Omit<UserProfile, "id" | "email" | "createdAt">>): Promise<UserProfile> {
  const ref = doc(db, "users", userId);
  await updateDoc(ref, updates as any);
  const snap = await getDoc(ref);
  return profileFromFirestore(userId, snap.data());
}

// --- Pregnancy Data ---

export async function savePregnancyData(data: Omit<PregnancyData, "id" | "createdAt">): Promise<PregnancyData> {
  const ref = doc(db, "pregnancies", data.userId);
  const existing = await getDoc(ref);
  const createdAt = existing.exists()
    ? existing.data().createdAt ?? new Date().toISOString()
    : new Date().toISOString();

  await setDoc(ref, {
    ...data,
    createdAt,
  });

  return { id: ref.id, ...data, createdAt };
}

export async function getPregnancyData(userId: string): Promise<PregnancyData | null> {
  const ref = doc(db, "pregnancies", userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as PregnancyData;
}

export { onAuthStateChanged, auth };
