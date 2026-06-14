import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { BottomNav } from "@/components/BottomNav";
import { toast } from "sonner";
import { Save, User } from "lucide-react";
import { WILAYAS } from "@/lib/types";
import { WilayaSearch, CommuneSearch } from "@/components/LocationSearch";
import { getPregnancyData, savePregnancyData } from "@/lib/authService";
import type { PregnancyData } from "@/lib/types";

export default function Profile() {
  const { user, updateProfile } = useAuth();
  const { t, ddr } = useApp();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [sector, setSector] = useState("");
  const [language, setLanguage] = useState("fr");

  // Pregnancy data
  const [pregnancyCount, setPregnancyCount] = useState("1");
  const [previousCesarean, setPreviousCesarean] = useState(false);
  const [previousMiscarriage, setPreviousMiscarriage] = useState(false);
  const [chronicDisease, setChronicDisease] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name);
      setAge(user.age ? String(user.age) : "");
      setWilaya(user.wilaya);
      setSector((user as any).sector || "");
      setLanguage(user.language);

      getPregnancyData(user.id).then((pd) => {
        if (pd) {
          setPregnancyCount(String(pd.numberOfPregnancies));
          setPreviousCesarean(pd.previousCesarean);
          setPreviousMiscarriage(pd.previousMiscarriage);
          setChronicDisease(pd.chronicDisease || "");
        }
      });
    }
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error(t("profile.nameRequired"));
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      await updateProfile({
        name: name.trim(),
        age: age ? parseInt(age) : null,
        wilaya,
        sector,
        language,
      });
      if (wilaya && sector) {
        const { ensureSectorRegistered } = await import("@/lib/sharedSectorsService");
        ensureSectorRegistered(wilaya, sector).catch(() => {});
      }

      const existing = await getPregnancyData(user.id);
      const pregnancyDdr = existing?.ddr ?? ddr?.toISOString();

      if (pregnancyDdr) {
        await savePregnancyData({
          userId: user.id,
          ddr: pregnancyDdr,
          numberOfPregnancies: parseInt(pregnancyCount) || 1,
          previousCesarean,
          previousMiscarriage,
          chronicDisease: chronicDisease.trim(),
        });
      }

      toast.success(t("profile.saved"));
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="gradient-hero px-6 pt-8 pb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <User size={24} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold font-display text-foreground">{t("profile.title")}</h1>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </motion.div>
      </div>

      <form onSubmit={handleSave} className="px-6 py-4 space-y-6 max-w-lg mx-auto">
        {/* Personal Info */}
        <section className="bg-card rounded-2xl shadow-card p-5 space-y-4">
          <h2 className="font-display font-semibold text-foreground">{t("profile.personalInfo")}</h2>

          <div className="space-y-2">
            <Label>{t("auth.name")}</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required className="h-12 rounded-xl" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>{t("profile.age")}</Label>
              <Input type="number" min={14} max={55} value={age} onChange={(e) => setAge(e.target.value)} placeholder="28" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label>{t("complete.pregnancyCount")}</Label>
              <Input type="number" min={1} max={20} value={pregnancyCount} onChange={(e) => setPregnancyCount(e.target.value)} className="h-12 rounded-xl" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>{t("profile.wilaya")}</Label>
            <WilayaSearch
              value={wilaya}
              onChange={(w) => { setWilaya(w); setSector(""); }}
              placeholder={t("profile.selectWilaya")}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("profile.sector") || "Commune"}</Label>
            <CommuneSearch
              wilaya={wilaya}
              value={sector}
              onChange={setSector}
              placeholder={t("profile.selectSector") || "Select commune"}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("profile.language")}</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="h-12 rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="ar">العربية</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </section>

        {/* Medical Background */}
        <section className="bg-card rounded-2xl shadow-card p-5 space-y-4">
          <h2 className="font-display font-semibold text-foreground">{t("complete.medicalBg")}</h2>

          <div className="flex items-center space-x-3">
            <Checkbox id="cesarean" checked={previousCesarean} onCheckedChange={(v) => setPreviousCesarean(!!v)} />
            <Label htmlFor="cesarean" className="text-base cursor-pointer">{t("complete.cesarean")}</Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox id="miscarriage" checked={previousMiscarriage} onCheckedChange={(v) => setPreviousMiscarriage(!!v)} />
            <Label htmlFor="miscarriage" className="text-base cursor-pointer">{t("complete.miscarriage")}</Label>
          </div>

          <div className="space-y-2">
            <Label>{t("complete.chronicDisease")}</Label>
            <Textarea
              value={chronicDisease}
              onChange={(e) => setChronicDisease(e.target.value)}
              placeholder={t("complete.chronicPlaceholder")}
              className="rounded-xl min-h-[80px]"
              maxLength={500}
            />
          </div>
        </section>

        <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl font-semibold" size="lg">
          <Save size={18} />
          {loading ? t("auth.loading") : t("profile.save")}
        </Button>
      </form>

      <BottomNav />
    </div>
  );
}
