import { useNavigate } from "react-router-dom";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/contexts/AppContext";
import { GUIDE, pick } from "@/lib/guideContent";
import {
  TestTube,
  AlertTriangle,
  ClipboardList,
  HeartPulse,
  Apple,
  Building2,
  Baby,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { motion } from "framer-motion";

type CardKey = keyof typeof GUIDE.hub.cards;

interface Card {
  key: CardKey;
  path: string;
  icon: typeof TestTube;
  bg: string;
  fg: string;
  accent: string;
  emoji: string;
  span?: string;
}

const cards: Card[] = [
  {
    key: "tests",
    path: "/guide/tests",
    icon: TestTube,
    bg: "bg-bloom",
    fg: "text-bloom-foreground",
    accent: "from-primary/20",
    emoji: "🧪",
    span: "col-span-2",
  },
  {
    key: "symptoms",
    path: "/guide/symptoms",
    icon: AlertTriangle,
    bg: "bg-peach",
    fg: "text-peach-foreground",
    accent: "from-orange-300/30",
    emoji: "🌿",
  },
  {
    key: "prep",
    path: "/guide/appointment-prep",
    icon: ClipboardList,
    bg: "bg-lavender",
    fg: "text-lavender-foreground",
    accent: "from-purple-300/30",
    emoji: "📝",
  },
  {
    key: "conditions",
    path: "/guide/conditions",
    icon: HeartPulse,
    bg: "bg-sage",
    fg: "text-sage-foreground",
    accent: "from-emerald-300/30",
    emoji: "💗",
  },
  {
    key: "daily",
    path: "/guide/daily",
    icon: Apple,
    bg: "bg-bloom",
    fg: "text-bloom-foreground",
    accent: "from-rose-300/30",
    emoji: "🍎",
  },
  {
    key: "structures",
    path: "/guide/structures",
    icon: Building2,
    bg: "bg-lavender",
    fg: "text-lavender-foreground",
    accent: "from-indigo-300/30",
    emoji: "🏥",
    span: "col-span-2",
  },
  {
    key: "breastfeeding",
    path: "/guide/breastfeeding",
    icon: Baby,
    bg: "bg-peach",
    fg: "text-peach-foreground",
    accent: "from-amber-300/30",
    emoji: "🤱",
  },
  {
    key: "postpartum",
    path: "/guide/postpartum",
    icon: Sparkles,
    bg: "bg-sage",
    fg: "text-sage-foreground",
    accent: "from-teal-300/30",
    emoji: "✨",
  },
];

export default function GuideHub() {
  const navigate = useNavigate();
  const { locale } = useApp();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero — extra top padding so nothing clips behind status bar */}
      <div
        className="relative overflow-hidden px-5 pt-20 pb-10 rounded-b-[2.5rem]"
        style={{
          background:
            "var(--gradient-hero, linear-gradient(160deg, hsl(var(--bloom)), hsl(var(--lavender)) 60%, hsl(var(--peach))))",
        }}
      >
        <div className="absolute -top-20 -right-16 w-56 h-56 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-16 -left-12 w-48 h-48 rounded-full bg-accent/20 blur-3xl" />
        <div className="absolute top-10 right-8 text-3xl opacity-40 select-none">🌸</div>
        <div className="absolute bottom-6 right-16 text-2xl opacity-30 select-none">💫</div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <div className="inline-flex items-center gap-1.5 bg-card/70 backdrop-blur-md rounded-full px-3 py-1 mb-3 shadow-sm">
            <span className="text-xs">📘</span>
            <span className="text-[11px] font-semibold text-foreground tracking-wide">
              {pick(locale, GUIDE.hub.title)}
            </span>
          </div>
          <h1 className="text-3xl font-bold font-display text-foreground leading-tight">
            {pick(locale, GUIDE.hub.title)}
          </h1>
          <p className="text-sm text-foreground/70 mt-2 max-w-[32ch] leading-relaxed">
            {pick(locale, GUIDE.hub.subtitle)}
          </p>
        </motion.div>
      </div>

      {/* Bento grid */}
      <div className="px-4 -mt-5 grid grid-cols-2 gap-3 relative z-10">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <motion.button
              key={c.key}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(c.path)}
              className={`${c.bg} ${c.span ?? ""} relative overflow-hidden rounded-3xl p-5 text-center shadow-card border border-white/30 group transition-all hover:shadow-lg`}
            >
              <div
                className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${c.accent} to-transparent blur-2xl pointer-events-none`}
              />
              <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowUpRight size={14} className={c.fg} />
              </div>
              <div className="relative flex flex-col items-center justify-center h-full min-h-[140px] gap-3">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-card/70 backdrop-blur-sm flex items-center justify-center shadow-sm mx-auto">
                    <Icon size={24} className={c.fg} strokeWidth={2} />
                  </div>
                  <span className="absolute -top-1 -right-2 text-xl drop-shadow-sm">{c.emoji}</span>
                </div>
                <p className={`text-[15px] font-bold ${c.fg} leading-snug text-center px-1`}>
                  {pick(locale, GUIDE.hub.cards[c.key])}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Footer note */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-[11px] text-center text-muted-foreground italic px-8 pt-6"
      >
        💝 {pick(locale, GUIDE.hub.subtitle)}
      </motion.p>

      <BottomNav />
    </div>
  );
}
