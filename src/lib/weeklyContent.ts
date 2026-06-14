// Weekly content data layer.
// Each week 4..40 has: size emoji, size label key, baby key, mother key, action key.
// Translations for the keys live in src/lib/i18n.ts.

export interface WeeklyContent {
  week: number;
  emoji: string;
  sizeKey: string;   // e.g. "week.4.size"
  babyKey: string;   // baby development note
  motherKey: string; // mother's body note
  actionKey: string; // what to do today
}

const RANGE = Array.from({ length: 37 }, (_, i) => i + 4); // 4..40

// Emojis per week. Falls back to nearest lower week.
const EMOJI: Record<number, string> = {
  4: "🫐", 5: "🌱", 6: "🫘", 7: "🫐", 8: "🫘", 9: "🍇", 10: "🫒",
  11: "🍓", 12: "🍋", 13: "🍋", 14: "🍑", 15: "🍊", 16: "🥑", 17: "🍐",
  18: "🫑", 19: "🥭", 20: "🍌", 21: "🥕", 22: "🌽", 23: "🥭", 24: "🌽",
  25: "🥦", 26: "🥬", 27: "🥒", 28: "🍆", 29: "🎃", 30: "🥥", 31: "🍍",
  32: "🎃", 33: "🍈", 34: "🍈", 35: "🍈", 36: "🥬", 37: "🥬", 38: "🎃",
  39: "🍉", 40: "🍉",
};

export const WEEKLY_CONTENT: WeeklyContent[] = RANGE.map((w) => ({
  week: w,
  emoji: EMOJI[w] ?? "🌸",
  sizeKey: `week.${w}.size`,
  babyKey: `week.${w}.baby`,
  motherKey: `week.${w}.mother`,
  actionKey: `week.${w}.action`,
}));

export function getWeeklyContent(currentWeek: number): WeeklyContent {
  // Clamp to valid range
  const w = Math.max(4, Math.min(40, currentWeek || 4));
  return WEEKLY_CONTENT.find((c) => c.week === w) ?? WEEKLY_CONTENT[0];
}

// Today message: short supportive line, bucketed by stage.
// Returns translation key.
export function getTodayMessageKey(currentWeek: number): string {
  if (currentWeek < 4) return "today.msg.veryEarly";
  if (currentWeek < 8) return "today.msg.early1";
  if (currentWeek < 13) return "today.msg.early2";
  if (currentWeek < 20) return "today.msg.mid1";
  if (currentWeek < 28) return "today.msg.mid2";
  if (currentWeek < 34) return "today.msg.late1";
  if (currentWeek < 38) return "today.msg.late2";
  return "today.msg.almost";
}
