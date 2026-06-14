import { Locale } from "./i18n";

const KEYS = {
  DDR: "bloom_ddr",
  LOCALE: "bloom_locale",
};

export function saveDdr(date: Date): void {
  localStorage.setItem(KEYS.DDR, date.toISOString());
}

export function getDdr(): Date | null {
  const val = localStorage.getItem(KEYS.DDR);
  return val ? new Date(val) : null;
}

export function clearDdr(): void {
  localStorage.removeItem(KEYS.DDR);
}

export function saveLocale(locale: Locale): void {
  localStorage.setItem(KEYS.LOCALE, locale);
}

export function getLocale(): Locale {
  return (localStorage.getItem(KEYS.LOCALE) as Locale) || "en";
}
