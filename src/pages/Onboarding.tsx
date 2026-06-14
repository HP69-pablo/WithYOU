import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

export default function Onboarding() {
  const { t, setDdr } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>();

  const handleStart = () => {
    if (date) {
      setDdr(date);
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-sm flex flex-col items-center text-center"
      >
        <div className="text-6xl mb-6">🌸</div>
        <h1 className="text-3xl font-bold font-display text-foreground mb-2">
          {t("onboarding.welcome")}
        </h1>
        <p className="text-muted-foreground mb-8">{t("onboarding.subtitle")}</p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="w-full"
        >
          <p className="text-sm font-medium text-foreground mb-3">
            {t("onboarding.ddr")}
          </p>
          <div className="bg-card rounded-2xl shadow-card p-3 mb-6">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              disabled={(d) => d > new Date() || d < new Date("2024-01-01")}
              className={cn("p-3 pointer-events-auto")}
            />
          </div>

          <Button
            onClick={handleStart}
            disabled={!date}
            className="w-full h-12 rounded-xl text-base font-semibold"
            size="lg"
          >
            {t("onboarding.start")}
          </Button>

          {!user && (
            <p className="text-xs text-muted-foreground mt-4">
              {t("onboarding.guestHint")}
            </p>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
