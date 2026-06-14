// Pregnancy week-by-week guide content shown in the Tips section.
// Plain data; can be wired into i18n later for FR/AR.

export interface GuideField {
  label: string;
  items?: string[];
  text?: string;
}

export interface GuideEntry {
  id: string;
  title: string;
  emoji: string;
  size?: string;
  fields: GuideField[];
}

export interface GuideSection {
  id: string;
  title: string;
  emoji: string;
  entries: GuideEntry[];
}

export const PREGNANCY_GUIDE: GuideSection[] = [
  {
    id: "weeks",
    title: "Week by week",
    emoji: "🤰",
    entries: [
      {
        id: "w4",
        title: "Week 4 — Implantation & the start",
        emoji: "🌱",
        size: "Like a poppy seed",
        fields: [
          { label: "What's happening", text: "The fertilized egg attaches to the uterine lining and the first stages of pregnancy begin." },
          { label: "What you may feel", items: ["Missed period", "Mild lower abdominal cramps", "Light fatigue", "Some women feel nothing at all"] },
          { label: "Common emotions", items: ["Anticipation", "Surprise", "Disbelief", "Mild anxiety"] },
          { label: "What to do now", items: ["Take a pregnancy test if your period is late", "Record the date of your last menstrual period", "Start folic acid if you haven't already", "Avoid smoking and alcohol"] },
          { label: "When to worry", text: "Heavy bleeding, very strong pain, or severe dizziness — seek medical evaluation immediately." },
        ],
      },
      {
        id: "w5",
        title: "Week 5",
        emoji: "🌾",
        size: "About 2 mm — like a sesame seed",
        fields: [
          { label: "What's happening", text: "The nervous system begins to develop, early structures of major organs form, and the heart begins as a simple tube." },
          { label: "What you may feel", items: ["Missed period", "Fatigue", "Early nausea in some women", "Breast tenderness or heaviness"] },
          { label: "What to do now", items: ["Schedule your first follow-up appointment", "Start your pregnancy file in the app", "Drink water", "Rest more"] },
          { label: "Important", text: "Confirm pregnancy and organize early prenatal follow-up." },
        ],
      },
      {
        id: "w6",
        title: "Week 6",
        emoji: "🫐",
        size: "Like a small lentil or pomegranate seed",
        fields: [
          { label: "What's happening", text: "The heart and brain become clearer; a heartbeat may sometimes be seen on a vaginal ultrasound." },
          { label: "What you may feel", items: ["Nausea", "Fatigue", "Breast pain or sensitivity", "Mood swings", "Sensitivity to smells"] },
          { label: "What to do now", items: ["Eat small, frequent meals", "Avoid triggering smells", "Drink water in small amounts", "Rest is important"] },
          { label: "When to worry", text: "Severe vomiting, inability to keep fluids down, bleeding, or strong pain." },
        ],
      },
      {
        id: "w7",
        title: "Week 7",
        emoji: "🍒",
        size: "About 10 mm — like a small berry",
        fields: [
          { label: "What's happening", text: "The brain grows rapidly; the head becomes larger than the body, and eyes and ears begin developing." },
          { label: "What you may feel", items: ["Clear fatigue", "Breast enlargement and pain", "Frequent urination", "Nausea or vomiting"] },
          { label: "What to do now", items: ["Eat light foods", "Sleep well", "Check oral and dental health", "Record symptoms"] },
          { label: "When to worry", text: "Worsening symptoms, bleeding, or strong pain." },
        ],
      },
      {
        id: "w8",
        title: "Week 8",
        emoji: "🫘",
        size: "Like a small bean",
        fields: [
          { label: "What's happening", text: "The embryo is now often called a fetus. Legs continue to grow and the placenta keeps developing." },
          { label: "What you may feel", items: ["Fatigue", "Nausea", "Frequent urination", "Light spotting may occur"] },
          { label: "What to do now", items: ["Do not ignore any bleeding", "Attend your first follow-up appointment", "Remember symptom variation is normal"] },
          { label: "When to worry", text: "Bleeding with abdominal pain — contact your provider." },
        ],
      },
      {
        id: "w9",
        title: "Week 9",
        emoji: "🍇",
        size: "About 22 mm — like a large cherry",
        fields: [
          { label: "What's happening", text: "The face becomes more defined, internal organs continue developing, and early fingers and toes appear." },
          { label: "What you may feel", items: ["Enlarged breasts", "Mixed emotions", "Increased vaginal discharge"] },
          { label: "Common emotions", items: ["Joy", "Emotional sensitivity", "Doubt", "Anxiety"] },
          { label: "What to do now", items: ["Seek advice if there is unusual odor, itching, or painful urination"] },
          { label: "When to worry", text: "Smelly discharge, itching, or pain during urination needs medical review." },
        ],
      },
      {
        id: "w10",
        title: "Week 10",
        emoji: "🍓",
        size: "Like a small strawberry",
        fields: [
          { label: "What's happening", text: "Organs continue forming and the body becomes more defined." },
          { label: "What you may feel", items: ["Bloating", "Constipation", "Fatigue", "Appetite changes"] },
          { label: "What to do now", items: ["Drink more fluids", "Eat fiber-rich foods", "Gentle movement"] },
          { label: "When to worry", text: "Severe or unusual constipation or pain — consult." },
        ],
      },
      {
        id: "w11",
        title: "Week 11",
        emoji: "🍋",
        size: "Like a small fig or very small lemon",
        fields: [
          { label: "What's happening", text: "Rapid growth continues, the placenta nears completion, and facial bones form more clearly." },
          { label: "What you may feel", items: ["Possible ongoing nausea", "Fatigue", "Anxiety before first ultrasound"] },
          { label: "What to do now", items: ["Confirm first ultrasound appointment", "Prepare test results", "Write down questions"] },
          { label: "Key tests", text: "First ultrasound, blood tests, urine tests, early follow-up." },
        ],
      },
      {
        id: "w12",
        title: "Week 12",
        emoji: "🍑",
        size: "Like a small plum",
        fields: [
          { label: "What's happening", text: "Organs, muscles, limbs, and bones are in place and the baby continues maturing." },
          { label: "What you may feel", items: ["Constipation", "Mild cramps", "Anxiety may decrease after ultrasound"] },
          { label: "What to do now", items: ["Drink water", "Eat fiber", "Seek advice if pain is severe or unusual"] },
          { label: "When to worry", text: "Severe pain, bleeding, or unusual symptoms." },
        ],
      },
      {
        id: "w13_16",
        title: "Weeks 13–16",
        emoji: "🥑",
        size: "From lemon to small avocado",
        fields: [
          { label: "What's happening", text: "Rapid growth continues; features become clearer and bone and movement development continues." },
          { label: "What you may feel", items: ["Increased energy", "Reduced nausea for many women", "Better appetite", "More emotional stability"] },
          { label: "What to do now", items: ["Resume light activity", "Continue follow-ups", "Focus on nutrition and iron"] },
          { label: "When to worry", text: "New strong symptoms, bleeding, or pain." },
        ],
      },
      {
        id: "w17_20",
        title: "Weeks 17–20",
        emoji: "🥭",
        size: "Small mango to banana",
        fields: [
          { label: "What's happening", text: "Many women feel fetal movement for the first time around 18–20 weeks." },
          { label: "What you may feel", items: ["Light fluttering", "Bubble-like sensations", "Joy at first movements", "Doubt about whether it is movement"] },
          { label: "What to do now", items: ["Observe movement patterns calmly", "Prepare for mid-pregnancy ultrasound"] },
          { label: "When to worry", text: "Severe pain, bleeding, or concerning symptoms." },
        ],
      },
      {
        id: "w20",
        title: "Week 20",
        emoji: "🍌",
        size: "Like a banana or long pepper",
        fields: [
          { label: "What's happening", text: "Skin is covered with a protective white layer in amniotic fluid." },
          { label: "What you may feel", items: ["Dark line on the abdomen", "Thicker-looking hair", "Feeling mid-pregnancy stage"] },
          { label: "What to do now", items: ["Schedule morphology ultrasound", "Ask all questions about development"] },
        ],
      },
      {
        id: "w21_24",
        title: "Weeks 21–24",
        emoji: "🌽",
        size: "Large corn kernel or small eggplant",
        fields: [
          { label: "What's happening", text: "Growth continues; lungs and organs are still immature, making this a sensitive stage." },
          { label: "What you may feel", items: ["Stretch marks", "Possible early fluid leakage (rare)", "Some infections (urinary or fungal)"] },
          { label: "What to do now", items: ["Consult if burning urination, itching, or abnormal discharge appears"] },
        ],
      },
      {
        id: "w24_28",
        title: "Weeks 24–28",
        emoji: "🍆",
        size: "Eggplant to small cabbage",
        fields: [
          { label: "What's happening", text: "Growth continues; gestational diabetes screening is often done." },
          { label: "What you may feel", items: ["Weight gain", "Heartburn", "Fatigue", "Heaviness"] },
          { label: "What to do now", items: ["Ask about glucose testing", "Reduce fast sugars if advised", "Keep light activity"] },
        ],
      },
      {
        id: "w28",
        title: "Week 28",
        emoji: "🎃",
        size: "About 1 kg — like a large eggplant or small pumpkin",
        fields: [
          { label: "What's happening", text: "Fat accumulation continues; baby becomes more developed." },
          { label: "What you may feel", items: ["Heartburn", "Fatigue", "Thinking about delivery"] },
          { label: "What to do now", items: ["Review test results", "Monitor blood pressure and urine"] },
        ],
      },
      {
        id: "w29_32",
        title: "Weeks 29–32",
        emoji: "🥥",
        size: "Small pumpkin to coconut",
        fields: [
          { label: "What's happening", text: "Baby often turns head-down by week 32." },
          { label: "What you may feel", items: ["Night leg cramps", "Sleep difficulty", "Frequent urination", "Pelvic/back pain"] },
          { label: "What to do now", items: ["Sleep on your side with a pillow between legs", "Gentle movement"] },
          { label: "When to worry", text: "Severe headache, vision problems, or upper abdominal pain may indicate preeclampsia." },
        ],
      },
      {
        id: "w33_36",
        title: "Weeks 33–36",
        emoji: "🍍",
        size: "Pineapple to small watermelon",
        fields: [
          { label: "What's happening", text: "Lungs are nearly fully developed by week 36." },
          { label: "What you may feel", items: ["Braxton Hicks contractions", "Heaviness", "Fatigue"] },
          { label: "What to do now", items: ["Prepare delivery bag", "Learn labor signs"] },
          { label: "When to worry", text: "Bleeding, fluid loss, or strong regular pain." },
        ],
      },
      {
        id: "w37_40",
        title: "Weeks 37–40",
        emoji: "🍉",
        size: "Ready for birth",
        fields: [
          { label: "What's happening", text: "Baby may descend into the pelvis." },
          { label: "What you may feel", items: ["Lower belly drop", "Pelvic pressure", "Irregular contractions", "Excitement and anxiety"] },
          { label: "What to do now", items: ["Monitor contractions", "Watch for fluid loss or bleeding"] },
          { label: "When to worry", text: "Regular strong contractions, water breaking, reduced movement, or severe symptoms." },
        ],
      },
    ],
  },
  {
    id: "tests",
    title: "Tests & checkups",
    emoji: "🧪",
    entries: [
      {
        id: "t1",
        title: "First trimester",
        emoji: "1️⃣",
        fields: [
          { label: "Recommended", items: ["Dating ultrasound", "Blood type & Rh", "Full blood count (anemia)", "Urine test", "Infection screening (HIV, syphilis, hepatitis B)"] },
        ],
      },
      {
        id: "t2",
        title: "Second trimester",
        emoji: "2️⃣",
        fields: [
          { label: "Recommended", items: ["Morphology ultrasound (18–21 weeks)", "Gestational diabetes test (24–28 weeks)", "Blood pressure and urine monitoring"] },
        ],
      },
      {
        id: "t3",
        title: "Third trimester",
        emoji: "3️⃣",
        fields: [
          { label: "Recommended", items: ["Growth and position checks", "Blood pressure monitoring", "Urine protein checks", "Delivery preparation"] },
        ],
      },
      {
        id: "tk",
        title: "Key values to know",
        emoji: "📊",
        fields: [
          { label: "Gestational diabetes (75g OGTT)", items: ["Fasting ≥ 5.6 mmol/L", "2 hours ≥ 7.8 mmol/L"] },
          { label: "Targets", items: ["Fasting < 5.3", "1 hour < 7.8", "2 hours < 6.4"] },
          { label: "Anemia", items: ["Hb < 11 g/dL (1st & 3rd trimester)", "Hb < 10.5 g/dL (2nd trimester)"] },
          { label: "Blood pressure", text: "≥ 140/90 after 20 weeks + symptoms → possible preeclampsia." },
        ],
      },
    ],
  },
  {
    id: "symptoms",
    title: "Symptoms & when to worry",
    emoji: "🩺",
    entries: [
      {
        id: "s_common",
        title: "Common symptoms",
        emoji: "💛",
        fields: [
          { label: "Usually normal", items: ["Nausea", "Fatigue", "Constipation", "Heartburn"] },
        ],
      },
      {
        id: "s_urgent",
        title: "Urgent symptoms",
        emoji: "🚨",
        fields: [
          { label: "Seek care", items: ["Bleeding", "Fluid loss", "Severe pain", "Fever", "Reduced fetal movement", "Severe headache or vision issues"] },
          { label: "Emergency", text: "Go immediately to a healthcare facility. Do not wait until tomorrow." },
        ],
      },
    ],
  },
  {
    id: "insulin",
    title: "Insulin in pregnancy (simplified)",
    emoji: "💉",
    entries: [
      {
        id: "i_rapid",
        title: "Rapid insulin",
        emoji: "⚡",
        fields: [
          { label: "How", items: ["Taken just before meals (10–15 min)", "Do not delay eating after injection"] },
        ],
      },
      {
        id: "i_long",
        title: "Long-acting insulin",
        emoji: "🕒",
        fields: [
          { label: "How", items: ["Maintains baseline sugar", "Do not change dose yourself"] },
        ],
      },
      {
        id: "i_hypo",
        title: "Low blood sugar (hypoglycemia)",
        emoji: "⚠️",
        fields: [
          { label: "Signs", items: ["Sweating", "Tremor", "Dizziness", "Hunger", "Weakness"] },
          { label: "If sugar is low", items: ["Take fast sugar immediately", "Recheck as instructed"] },
        ],
      },
    ],
  },
  {
    id: "lifestyle",
    title: "General lifestyle advice",
    emoji: "🌿",
    entries: [
      {
        id: "life",
        title: "Daily essentials",
        emoji: "✨",
        fields: [
          { label: "Aim for", items: ["Balanced diet", "Hydration", "Light exercise", "Rest", "No self-medication", "Emotional support is important"] },
        ],
      },
    ],
  },
];

// Map a gestational week to its matching weekly guide entry.
export function findGuideEntryForWeek(week: number): GuideEntry | null {
  const weeks = PREGNANCY_GUIDE.find((s) => s.id === "weeks");
  if (!weeks) return null;
  // ranges parsed from entry ids: wN or wA_B
  for (const e of weeks.entries) {
    const m = e.id.match(/^w(\d+)(?:_(\d+))?$/);
    if (!m) continue;
    const start = parseInt(m[1], 10);
    const end = m[2] ? parseInt(m[2], 10) : start;
    if (week >= start && week <= end) return e;
  }
  // fallback: closest earlier entry
  let best: GuideEntry | null = null;
  let bestStart = -1;
  for (const e of weeks.entries) {
    const m = e.id.match(/^w(\d+)/);
    if (!m) continue;
    const start = parseInt(m[1], 10);
    if (start <= week && start > bestStart) {
      bestStart = start;
      best = e;
    }
  }
  return best;
}
