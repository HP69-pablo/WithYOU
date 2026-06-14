// Firestore-backed registry of sectors per wilaya.
// Whenever a midwife (or patient) types a custom sector, it is pushed here
// so other users can pick it from a dropdown next time.
//
// Doc shape: wilayaSectors/{wilayaName} = { sectors: string[] }

import { doc, getDoc, getDocs, collection, setDoc, arrayUnion } from "firebase/firestore";
import { db } from "./firebase";
import { getSectorsFor, WILAYA_SECTORS } from "./wilayaSectors";
import { WILAYAS } from "./types";

const cache: Record<string, string[]> = {};

export async function getSharedSectors(wilaya: string): Promise<string[]> {
  if (!wilaya) return [];
  if (cache[wilaya]) return cache[wilaya];
  try {
    const snap = await getDoc(doc(db, "wilayaSectors", wilaya));
    const remote = snap.exists() ? ((snap.data() as any).sectors as string[]) ?? [] : [];
    cache[wilaya] = remote;
    return remote;
  } catch {
    return [];
  }
}

/** Returns the merged, deduplicated, sorted list of static + shared sectors. */
export async function getMergedSectors(wilaya: string): Promise<string[]> {
  const [shared] = await Promise.all([getSharedSectors(wilaya)]);
  const staticOnes = getSectorsFor(wilaya);
  const merged = Array.from(new Set([...staticOnes, ...shared].map((s) => s.trim()).filter(Boolean)));
  merged.sort((a, b) => a.localeCompare(b));
  return merged;
}

/** Push new sectors to the shared registry (skips ones already in the static catalog). */
export async function addSharedSectors(wilaya: string, sectors: string[]): Promise<void> {
  if (!wilaya) return;
  const staticOnes = new Set(getSectorsFor(wilaya));
  const fresh = Array.from(
    new Set(
      sectors
        .map((s) => s.trim())
        .filter((s) => s && !staticOnes.has(s))
    )
  );
  if (fresh.length === 0) return;
  try {
    await setDoc(
      doc(db, "wilayaSectors", wilaya),
      { sectors: arrayUnion(...fresh), updatedAt: new Date().toISOString() },
      { merge: true }
    );
    cache[wilaya] = Array.from(new Set([...(cache[wilaya] ?? []), ...fresh]));
    allCatalogPromise = null; // bust catalog so new entries appear immediately
    console.log("[sharedSectors] saved", wilaya, fresh);
  } catch (e) {
    console.error("[sharedSectors] save FAILED — likely Firestore rules block /wilayaSectors", e);
  }
}

/** Convenience: ensure the (wilaya, sector) pair is in the registry. */
export async function ensureSectorRegistered(wilaya: string, sector: string): Promise<void> {
  if (!wilaya || !sector) return;
  await addSharedSectors(wilaya, [sector]);
}

/** Normalize a wilaya name for matching: strip diacritics, lowercase, drop
 * non-alphanumerics. Lets "Medea" match "Médéa", "Ghardaefa" match "Ghardaïa". */
function normWilaya(s: string): string {
  return (s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

/** Strip stray surrounding quotes/whitespace from a sector string. */
function cleanSector(s: string): string {
  return (s ?? "")
    .trim()
    .replace(/^["'`«»“”‘’]+|["'`«»“”‘’]+$/g, "")
    .trim();
}

const NORM_TO_CANONICAL: Record<string, string> = (() => {
  const m: Record<string, string> = {};
  for (const w of WILAYAS) m[normWilaya(w)] = w;
  return m;
})();

/** Load every wilaya's merged sector list once (static catalog + Firestore registry
 * + any sectors stored on user / patient-file documents). */
let allCatalogPromise: Promise<{ wilaya: string; sectors: string[] }[]> | null = null;
export function getAllWilayaSectors(): Promise<{ wilaya: string; sectors: string[] }[]> {
  if (allCatalogPromise) return allCatalogPromise;
  allCatalogPromise = (async () => {
    const remoteMap: Record<string, Set<string>> = {};
    const add = (w?: string, s?: string) => {
      const canonical = NORM_TO_CANONICAL[normWilaya(w ?? "")];
      const sector = cleanSector(s ?? "");
      if (!canonical || !sector) return;
      (remoteMap[canonical] ??= new Set()).add(sector);
    };

    // 1) Dedicated registry
    try {
      const snap = await getDocs(collection(db, "wilayaSectors"));
      snap.forEach((d) => {
        const data = d.data() as any;
        const arr = Array.isArray(data?.sectors) ? data.sectors : [];
        arr.forEach((s: string) => add(d.id, s));
      });
    } catch (e) {
      console.warn("[sharedSectors] could not load registry", e);
    }

    // 2) Sectors typed by patients on their profile
    try {
      const snap = await getDocs(collection(db, "users"));
      snap.forEach((d) => {
        const data = d.data() as any;
        add(data?.wilaya, data?.sector);
      });
    } catch (e) {
      console.warn("[sharedSectors] could not scan users", e);
    }

    // 3) Sectors recorded on midwife-managed patient files
    try {
      const snap = await getDocs(collection(db, "protocolPatientFiles"));
      snap.forEach((d) => {
        const data = d.data() as any;
        add(data?.wilaya, data?.sector);
      });
    } catch (e) {
      console.warn("[sharedSectors] could not scan patientFiles", e);
    }

    return WILAYAS.map((w) => {
      const remote = Array.from(remoteMap[w] ?? []);
      const merged = Array.from(
        new Set(
          [...getSectorsFor(w), ...remote]
            .map((s) => cleanSector(s))
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b));
      cache[w] = remote;
      return { wilaya: w, sectors: merged };
    });
  })();
  return allCatalogPromise;
}

/** Force the next getAllWilayaSectors() to re-fetch from Firestore. */
export function invalidateSectorsCatalog() {
  allCatalogPromise = null;
}
