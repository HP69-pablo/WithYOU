import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { WilayaSearch, CommuneSearch } from "@/components/LocationSearch";
import { savePregnancyData, updateUserProfile } from "@/lib/authService";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";

const TOTAL_STEPS = 4;

export default function CompleteProfile() {
  const { user, refreshUser } = useAuth();
  const { t, setDdr } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Step 1: Basic Info
  const [name, setName] = useState(user?.name || "");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState(user?.phone || "");
  const [wilaya, setWilaya] = useState("");
  const [language, setLanguage] = useState("fr");

  // Step 2: Address / sector (NEW)
  const [sector, setSector] = useState("");
  const [address, setAddress] = useState("");

  // Step 3: Pregnancy Info
  const [ddrDate, setDdrDate] = useState<Date | undefined>();
  const [pregnancyCount, setPregnancyCount] = useState("1");

  // Step 4: Medical Background
  const [previousCesarean, setPreviousCesarean] = useState(false);
  const [previousMiscarriage, setPreviousMiscarriage] = useState(false);
  const [chronicDisease, setChronicDisease] = useState("");

  const validateStep = (s: number): string | null => {
    if (s === 1) {
      if (!name.trim()) return t("complete.nameRequired");
      const ageNum = parseInt(age);
      if (!age || isNaN(ageNum) || ageNum < 14 || ageNum > 55) return t("complete.ageInvalid");
      const phoneDigits = phone.replace(/\D/g, "");
      if (phoneDigits.length < 8 || phoneDigits.length > 15) {
        return t("complete.phoneInvalid") || "Please enter a valid phone number";
      }
      if (!wilaya) return t("complete.wilayaRequired") || "Please select your wilaya";
    }
    if (s === 2) {
      if (!sector) return t("complete.sectorRequired") || "Please select your commune";
    }
    if (s === 3) {
      if (!ddrDate) return t("complete.ddrRequired");
    }
    return null;
  };

  const nextStep = () => {
    const err = validateStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    setStep((s) => Math.min(s + 1, TOTAL_STEPS));
  };

  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleSubmit = async () => {
    const err = validateStep(step);
    if (err) {
      toast.error(err);
      return;
    }
    if (!user || !ddrDate) return;
    setLoading(true);
    try {
      await updateUserProfile(user.id, {
        name: name.trim(),
        age: parseInt(age),
        phone: phone.trim(),
        wilaya,
        sector: sector.trim(),
        address: address.trim(),
        language,
      });
      // Register the commune so it appears for everyone else.
      const { ensureSectorRegistered } = await import("@/lib/sharedSectorsService");
      ensureSectorRegistered(wilaya, sector.trim()).catch(() => {});

      await savePregnancyData({
        userId: user.id,
        ddr: ddrDate.toISOString(),
        numberOfPregnancies: parseInt(pregnancyCount) || 1,
        previousCesarean,
        previousMiscarriage,
        chronicDisease: chronicDisease.trim(),
      });

      setDdr(ddrDate);

      await updateUserProfile(user.id, {
        profileCompleted: true,
      });

      await refreshUser();
      toast.success(t("complete.success"));
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      toast.error(err.message || t("complete.error"));
    } finally {
      setLoading(false);
    }
  };

  const slideVariants = {
    enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
  };

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center px-5 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Header */}
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🌸</div>
          <h1 className="text-2xl font-bold font-display text-foreground">
            {t("complete.title")}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("complete.subtitle")}
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6 px-4">
          {[1, 2, 3, 4].map((s) => (
            <div
              key={s}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors duration-300",
                s <= step ? "bg-primary" : "bg-muted"
              )}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="bg-card rounded-2xl shadow-card p-6 min-h-[360px] flex flex-col">
          <AnimatePresence mode="wait" custom={step}>
            {step === 1 && (
              <motion.div
                key="step1"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="flex-1 space-y-4"
              >
                <h2 className="font-display font-semibold text-foreground text-lg">
                  {t("complete.basicInfo")}
                </h2>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("auth.name")}</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t("auth.namePlaceholder")}
                    className="h-12 rounded-xl text-base"
                    maxLength={100}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("profile.age")}</Label>
                  <Input
                    type="number"
                    min={14}
                    max={55}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="28"
                    className="h-12 rounded-xl text-base"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("profile.phone") || "Phone number"}</Label>
                  <Input
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 5 12 34 56 78"
                    className="h-12 rounded-xl text-base"
                    maxLength={20}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("profile.wilaya")}</Label>
                  <WilayaSearch
                    value={wilaya}
                    onChange={(w) => { setWilaya(w); setSector(""); }}
                    placeholder={t("profile.selectWilaya")}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("profile.language")}</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="h-12 rounded-xl text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fr">Français</SelectItem>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="flex-1 space-y-4"
              >
                <h2 className="font-display font-semibold text-foreground text-lg">
                  {t("complete.locationInfo") || "Where are you?"}
                </h2>
                <p className="text-xs text-muted-foreground -mt-3">
                  {t("complete.locationHint") || "This helps us connect you to the closest midwife."}
                </p>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    {t("profile.wilaya")}
                  </Label>
                  <WilayaSearch
                    value={wilaya}
                    onChange={(w) => { setWilaya(w); setSector(""); }}
                    placeholder={t("profile.selectWilaya")}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">
                    {t("profile.sector") || "Commune"}
                  </Label>
                  <CommuneSearch
                    wilaya={wilaya}
                    value={sector}
                    onChange={setSector}
                    placeholder={t("profile.selectSector") || "Select commune"}
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("profile.address") || "Address (optional)"}</Label>
                  <Textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("profile.addressPlaceholder") || "Street, neighbourhood…"}
                    className="rounded-xl text-base min-h-[80px]"
                    maxLength={200}
                  />
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="flex-1 space-y-4"
              >
                <h2 className="font-display font-semibold text-foreground text-lg">
                  {t("complete.pregnancyInfo")}
                </h2>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("complete.ddrLabel")}</Label>
                  <p className="text-xs text-muted-foreground">{t("complete.ddrHint")}</p>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-12 rounded-xl text-base justify-start font-normal",
                          !ddrDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {ddrDate ? format(ddrDate, "PPP") : t("complete.selectDate")}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={ddrDate}
                        onSelect={setDdrDate}
                        disabled={(d) => d > new Date() || d < new Date("2024-01-01")}
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("complete.pregnancyCount")}</Label>
                  <p className="text-xs text-muted-foreground">{t("complete.pregnancyCountHint")}</p>
                  <Input
                    type="number"
                    min={1}
                    max={20}
                    value={pregnancyCount}
                    onChange={(e) => setPregnancyCount(e.target.value)}
                    className="h-12 rounded-xl text-base"
                  />
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                custom={1}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25 }}
                className="flex-1 space-y-5"
              >
                <h2 className="font-display font-semibold text-foreground text-lg">
                  {t("complete.medicalBg")}
                </h2>
                <p className="text-xs text-muted-foreground -mt-3">
                  {t("complete.medicalHint")}
                </p>

                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="cesarean"
                    checked={previousCesarean}
                    onCheckedChange={(v) => setPreviousCesarean(!!v)}
                  />
                  <Label htmlFor="cesarean" className="text-base cursor-pointer">
                    {t("complete.cesarean")}
                  </Label>
                </div>

                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="miscarriage"
                    checked={previousMiscarriage}
                    onCheckedChange={(v) => setPreviousMiscarriage(!!v)}
                  />
                  <Label htmlFor="miscarriage" className="text-base cursor-pointer">
                    {t("complete.miscarriage")}
                  </Label>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">{t("complete.chronicDisease")}</Label>
                  <Textarea
                    value={chronicDisease}
                    onChange={(e) => setChronicDisease(e.target.value)}
                    placeholder={t("complete.chronicPlaceholder")}
                    className="rounded-xl text-base min-h-[80px]"
                    maxLength={500}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
            {step > 1 ? (
              <Button variant="ghost" onClick={prevStep} className="gap-1">
                <ChevronLeft size={18} />
                {t("complete.back")}
              </Button>
            ) : (
              <div />
            )}

            {step < TOTAL_STEPS ? (
              <Button onClick={nextStep} className="gap-1 rounded-xl px-6">
                {t("complete.next")}
                <ChevronRight size={18} />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="rounded-xl px-6"
              >
                {loading ? t("auth.loading") : t("complete.finish")}
              </Button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
