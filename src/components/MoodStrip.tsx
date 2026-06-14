import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { getCheckin, saveCheckin } from "@/lib/dailyTipService";

const MOODS = [
  { id: "happy",   emoji: "😊" },
  { id: "calm",    emoji: "😌" },
  { id: "tired",   emoji: "😴" },
  { id: "anxious", emoji: "🥺" },
  { id: "sick",    emoji: "🤒" },
  { id: "nausea",  emoji: "🤢" },
];

export function MoodStrip({ onChange }: { onChange?: (mood: string) => void }) {
  const { t } = useApp();
  const { user } = useAuth();
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    getCheckin(user.id).then((c) => {
      if (c?.mood) setSelected(c.mood);
    });
  }, [user]);

  const pick = async (id: string) => {
    setSelected(id);
    if (user) {
      await saveCheckin(user.id, { mood: id }).catch(() => {});
    }
    onChange?.(id);
  };

  return (
    <div className="bg-card rounded-2xl shadow-card p-4">
      <p className="text-xs font-medium text-muted-foreground mb-3">
        {t("mood.howFeeling")}
      </p>
      <div className="flex items-center justify-between gap-1">
        {MOODS.map((m) => {
          const active = selected === m.id;
          return (
            <motion.button
              key={m.id}
              whileTap={{ scale: 0.9 }}
              onClick={() => pick(m.id)}
              className={`flex flex-col items-center gap-1 flex-1 py-2 rounded-xl transition-all ${
                active ? "bg-bloom scale-105" : "hover:bg-muted/50"
              }`}
              aria-label={t(`mood.${m.id}`)}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className={`text-[10px] ${active ? "font-bold text-foreground" : "text-muted-foreground"}`}>
                {t(`mood.${m.id}`)}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
