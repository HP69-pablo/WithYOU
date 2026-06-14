// Catalog of Algerian wilayas → sectors (communes / districts).
//
// This is a SCAFFOLD: a few wilayas are filled with real sectors as examples,
// the rest are listed with empty sector arrays so the UI keeps working.
// Replace the empty arrays with the official sector lists when the data
// file is ready (drop-in, no schema change required).
//
// Keep entries in the same order as src/lib/types.ts WILAYAS for consistency.

export interface WilayaSectors {
  /** Official wilaya name as used in WILAYAS (src/lib/types.ts). */
  wilaya: string;
  /** Communes / districts inside the wilaya. */
  sectors: string[];
}

export const WILAYA_SECTORS: WilayaSectors[] = [
  { wilaya: "Adrar", sectors: [] },
  { wilaya: "Chlef", sectors: [] },
  { wilaya: "Laghouat", sectors: [] },
  { wilaya: "Oum El Bouaghi", sectors: [] },
  { wilaya: "Batna", sectors: [] },
  { wilaya: "Béjaïa", sectors: [] },
  { wilaya: "Biskra", sectors: [] },
  { wilaya: "Béchar", sectors: [] },
  {
    wilaya: "Blida",
    sectors: [
      "Blida",
      "Boufarik",
      "Larbaa",
      "Bougara",
      "Ouled Yaïch",
      "Mouzaïa",
      "Beni Mered",
    ],
  },
  { wilaya: "Bouira", sectors: [] },
  { wilaya: "Tamanrasset", sectors: [] },
  { wilaya: "Tébessa", sectors: [] },
  { wilaya: "Tlemcen", sectors: [] },
  { wilaya: "Tiaret", sectors: [] },
  { wilaya: "Tizi Ouzou", sectors: [] },
  {
    wilaya: "Alger",
    sectors: [
      "Alger Centre",
      "Bab El Oued",
      "Hussein Dey",
      "El Harrach",
      "Bir Mourad Raïs",
      "Bouzareah",
      "Dar El Beïda",
      "Draria",
      "Rouïba",
      "Birtouta",
      "Chéraga",
      "Zéralda",
    ],
  },
  { wilaya: "Djelfa", sectors: [] },
  { wilaya: "Jijel", sectors: [] },
  { wilaya: "Sétif", sectors: [] },
  { wilaya: "Saïda", sectors: [] },
  { wilaya: "Skikda", sectors: [] },
  { wilaya: "Sidi Bel Abbès", sectors: [] },
  { wilaya: "Annaba", sectors: [] },
  { wilaya: "Guelma", sectors: [] },
  {
    wilaya: "Constantine",
    sectors: [
      "Constantine",
      "Hamma Bouziane",
      "Didouche Mourad",
      "El Khroub",
      "Aïn Smara",
      "Zighoud Youcef",
    ],
  },
  { wilaya: "Médéa", sectors: [] },
  { wilaya: "Mostaganem", sectors: [] },
  { wilaya: "M'Sila", sectors: [] },
  { wilaya: "Mascara", sectors: [] },
  { wilaya: "Ouargla", sectors: [] },
  {
    wilaya: "Oran",
    sectors: [
      "Oran",
      "Bir El Djir",
      "Es Sénia",
      "Arzew",
      "Aïn El Türck",
      "Bethioua",
      "Gdyel",
    ],
  },
  { wilaya: "El Bayadh", sectors: [] },
  { wilaya: "Illizi", sectors: [] },
  { wilaya: "Bordj Bou Arréridj", sectors: [] },
  { wilaya: "Boumerdès", sectors: [] },
  { wilaya: "El Tarf", sectors: [] },
  { wilaya: "Tindouf", sectors: [] },
  { wilaya: "Tissemsilt", sectors: [] },
  { wilaya: "El Oued", sectors: [] },
  { wilaya: "Khenchela", sectors: [] },
  { wilaya: "Souk Ahras", sectors: [] },
  { wilaya: "Tipaza", sectors: [] },
  { wilaya: "Mila", sectors: [] },
  { wilaya: "Aïn Defla", sectors: [] },
  { wilaya: "Naâma", sectors: [] },
  { wilaya: "Aïn Témouchent", sectors: [] },
  { wilaya: "Ghardaïa", sectors: [] },
  { wilaya: "Relizane", sectors: [] },
  { wilaya: "Timimoun", sectors: [] },
  { wilaya: "Bordj Badji Mokhtar", sectors: [] },
  { wilaya: "Ouled Djellal", sectors: [] },
  { wilaya: "Béni Abbès", sectors: [] },
  { wilaya: "In Salah", sectors: [] },
  { wilaya: "In Guezzam", sectors: [] },
  { wilaya: "Touggourt", sectors: [] },
  { wilaya: "Djanet", sectors: [] },
  { wilaya: "El M'Ghair", sectors: [] },
  { wilaya: "El Meniaa", sectors: [] },
];

export function getSectorsFor(wilaya: string): string[] {
  return WILAYA_SECTORS.find((w) => w.wilaya === wilaya)?.sectors ?? [];
}

/**
 * Proximity score between a midwife and a patient, lower = closer.
 *  0 → same wilaya AND same sector (or midwife covers patient's sector)
 *  1 → same wilaya, different sector
 *  2 → different wilaya
 *  3 → unknown (missing data on either side)
 */
export function proximityScore(
  midwife: { wilaya?: string; sectors?: string[] } | null | undefined,
  patient: { wilaya?: string; sector?: string } | null | undefined
): number {
  if (!midwife?.wilaya || !patient?.wilaya) return 3;
  if (midwife.wilaya !== patient.wilaya) return 2;
  // Same wilaya
  if (!patient.sector) return 1;
  if (midwife.sectors && midwife.sectors.length > 0) {
    return midwife.sectors.includes(patient.sector) ? 0 : 1;
  }
  return 1;
}
