import { differenceInDays, addDays, format } from "date-fns";

export interface PregnancyInfo {
  currentWeek: number;
  currentDay: number;
  trimester: 1 | 2 | 3;
  dueDate: Date;
  daysRemaining: number;
  progressPercent: number;
  gestationalAge: string;
}

export function calculatePregnancy(ddr: Date): PregnancyInfo {
  const today = new Date();
  const totalDays = differenceInDays(today, ddr);
  const currentWeek = Math.floor(totalDays / 7);
  const currentDay = totalDays % 7;
  const dueDate = addDays(ddr, 280);
  const daysRemaining = Math.max(0, differenceInDays(dueDate, today));
  const progressPercent = Math.min(100, Math.max(0, (totalDays / 280) * 100));

  let trimester: 1 | 2 | 3 = 1;
  if (currentWeek >= 28) trimester = 3;
  else if (currentWeek >= 14) trimester = 2;

  return {
    currentWeek: Math.max(0, Math.min(42, currentWeek)),
    currentDay: Math.max(0, currentDay),
    trimester,
    dueDate,
    daysRemaining,
    progressPercent,
    gestationalAge: `${currentWeek}W ${currentDay}D`,
  };
}

export function formatDueDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function formatDdrDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function getExpectedSeason(dueDate: Date): "spring" | "summer" | "autumn" | "winter" {
  const month = dueDate.getMonth(); // 0-indexed
  if (month >= 2 && month <= 4) return "spring";
  if (month >= 5 && month <= 7) return "summer";
  if (month >= 8 && month <= 10) return "autumn";
  return "winter";
}

export function getExpectedDayOfWeek(dueDate: Date): number {
  return dueDate.getDay(); // 0=Sunday
}

export function getRemainingWeeksAndDays(daysRemaining: number): { weeks: number; days: number } {
  return { weeks: Math.floor(daysRemaining / 7), days: daysRemaining % 7 };
}

export const FRUIT_SIZES: Record<number, string> = {
  4: "🫐 Poppy seed",
  5: "🍎 Apple seed",
  6: "🫘 Lentil",
  7: "🫐 Blueberry",
  8: "🫘 Kidney bean",
  9: "🍇 Grape",
  10: "🫒 Olive",
  11: "🍓 Strawberry",
  12: "🍋 Lime",
  13: "🍋 Lemon",
  14: "🍑 Peach",
  15: "🍊 Orange",
  16: "🥑 Avocado",
  17: "🫑 Pear",
  18: "🫑 Bell pepper",
  19: "🥭 Mango",
  20: "🍌 Banana",
  21: "🥕 Carrot",
  22: "🌽 Corn",
  23: "🥭 Large mango",
  24: "🌽 Ear of corn",
  25: "🥦 Cauliflower",
  26: "🥬 Lettuce",
  27: "🥒 Cucumber",
  28: "🍆 Eggplant",
  29: "🎃 Butternut squash",
  30: "🥥 Coconut",
  31: "🍍 Pineapple",
  32: "🎃 Squash",
  33: "🍈 Honeydew melon",
  34: "🍈 Cantaloupe",
  35: "🍈 Honeydew",
  36: "🥬 Romaine lettuce",
  37: "🥬 Swiss chard",
  38: "🎃 Pumpkin",
  39: "🍉 Mini watermelon",
  40: "🍉 Watermelon",
};

export const WEEKLY_TIPS: Record<number, { title: string; body: string }> = {
  4: { title: "Implantation", body: "Your baby is implanting into the uterine wall. You might notice light spotting." },
  5: { title: "Heart begins to form", body: "The tiny heart tube is forming and will soon start beating!" },
  6: { title: "Heartbeat detectable", body: "A heartbeat may be visible on ultrasound this week." },
  7: { title: "Brain development", body: "The brain is growing rapidly, generating about 100 new cells per minute." },
  8: { title: "Tiny fingers forming", body: "Fingers and toes are starting to form. Baby is about the size of a kidney bean." },
  9: { title: "Essential organs", body: "All essential organs have begun forming. Baby is starting to move!" },
  10: { title: "End of embryonic period", body: "Baby is now officially a fetus. Vital organs are formed and starting to function." },
  12: { title: "End of first trimester", body: "Congratulations! You've completed your first trimester. Risk of miscarriage drops significantly." },
  14: { title: "Second trimester begins", body: "Welcome to the second trimester! Many women feel more energetic now." },
  16: { title: "Baby can hear", body: "Your baby may start responding to sounds. Try talking or playing music!" },
  20: { title: "Halfway there!", body: "You're halfway through your pregnancy! You may feel baby's first kicks." },
  24: { title: "Viability milestone", body: "Baby has reached viability. Their lungs are developing surfactant." },
  28: { title: "Third trimester", body: "Welcome to the third trimester! Baby's eyes can open and close." },
  32: { title: "Practice breathing", body: "Baby is practicing breathing movements and gaining weight rapidly." },
  36: { title: "Almost full term", body: "Baby is considered early term. They're getting into position for birth." },
  37: { title: "Full term!", body: "Your baby is now considered full term. They could arrive any day!" },
  40: { title: "Due date!", body: "Today is your estimated due date. Remember, only 5% of babies arrive exactly on time." },
};
