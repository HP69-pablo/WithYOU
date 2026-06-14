// Strips characters that don't belong in the target locale text, defending
// against models that hallucinate CJK / Hangul / Kana glyphs inside Arabic
// or Latin output.

const STRIP_GLOBAL =
  /[\u3040-\u309F\u30A0-\u30FF\u31F0-\u31FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF\u3000-\u303F]/g;

const STRIP_BY_LOCALE: Record<string, RegExp> = {
  ar: /[\u3040-\u309F\u30A0-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/g,
  fr: /[\u0600-\u06FF\u3040-\u309F\u30A0-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/g,
  en: /[\u0600-\u06FF\u3040-\u309F\u30A0-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF]/g,
};

export function sanitizeAIText(text: unknown, locale: string = "en"): string {
  if (typeof text !== "string") return "";
  const re = STRIP_BY_LOCALE[locale] ?? STRIP_GLOBAL;
  return text
    .replace(re, "")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([,.;:!?،؛])/g, "$1")
    .trim();
}
