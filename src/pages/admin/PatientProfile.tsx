import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { getPatientById } from "@/lib/staffService";
import { UserProfile, PregnancyData } from "@/lib/types";
import { calculatePregnancy } from "@/lib/pregnancy";
import { Button } from "@/components/ui/button";
import { GestationalWeekDashboard } from "@/components/admin/GestationalWeekDashboard";
import { ConsultationFlow } from "@/components/admin/ConsultationFlow";
import { ArrowLeft, Phone, Eye, EyeOff, User } from "lucide-react";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

const fadeUp = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: {
    opacity: 1, y: 0, filter: "blur(0px)",
    transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
  },
};

export default function PatientProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useApp();
  const { staff } = useStaff();
  const passedPatient = (location.state as any)?.patient as PatientWithPreg | undefined;

  const [patient, setPatient] = useState<PatientWithPreg | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [loading, setLoading] = useState(true);
  const [consultOpen, setConsultOpen] = useState(false);

  const isDoctor = staff?.role === "doctor";

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        const p = await getPatientById(id).catch((err) => {
          console.error("Failed to fetch patient:", err);
          return null;
        });
        setPatient(p ?? passedPatient ?? null);
      } catch {
        if (passedPatient) setPatient(passedPatient);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, passedPatient]);

  const pregnancy = patient?.pregnancy?.ddr
    ? calculatePregnancy(new Date(patient.pregnancy.ddr))
    : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-3xl animate-pulse">🌸</div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">{t("admin.patientNotFound")}</p>
        <Button variant="outline" onClick={() => navigate("/admin/patients")}>
          <ArrowLeft size={16} /> {t("complete.back")}
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-8">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate("/admin/patients")} className="shrink-0">
            <ArrowLeft size={18} />
          </Button>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold font-display text-foreground truncate">{patient.name}</h1>
            <p className="text-[11px] text-muted-foreground">{t("admin.patientRecord")}</p>
          </div>
        </div>
      </div>

      <motion.div
        initial="initial"
        animate="animate"
        variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
        className="px-4 pt-4 space-y-3"
      >
        {/* Basic Info */}
        <motion.div variants={fadeUp} className="bg-card rounded-2xl shadow-card p-4">
          <div className="flex items-center gap-2 mb-3">
            <User size={16} className="text-primary" />
            <h3 className="text-sm font-bold font-display text-foreground">{t("admin.basicInfo")}</h3>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("auth.name")}</p>
              <p className="font-medium text-foreground">{patient.name}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("profile.age")}</p>
              <p className="font-medium text-foreground">{patient.age ?? "—"}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("profile.wilaya")}</p>
              <p className="font-medium text-foreground">{patient.wilaya || "—"}</p>
            </div>
            <div>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{t("admin.pregnancyCount")}</p>
              <p className="font-medium text-foreground">{patient.pregnancy?.numberOfPregnancies ?? "—"}</p>
            </div>
          </div>

          {isDoctor && (
            <div className="mt-3 pt-3 border-t border-border">
              <button
                onClick={() => setShowPhone(!showPhone)}
                className="flex items-center gap-2 text-xs text-primary font-medium hover:underline"
              >
                <Phone size={14} />
                {showPhone ? t("admin.hidePhone") : t("admin.showPhone")}
                {showPhone ? <EyeOff size={12} /> : <Eye size={12} />}
              </button>
              {showPhone && (
                <p className="text-sm font-medium text-foreground mt-1">{patient.phone || t("admin.noPhone")}</p>
              )}
            </div>
          )}
        </motion.div>

        {/* Clinical overview + quick actions */}
        <GestationalWeekDashboard
          patient={patient}
          onStartConsultation={() => setConsultOpen(true)}
        />
      </motion.div>

      <ConsultationFlow
        open={consultOpen}
        onOpenChange={setConsultOpen}
        patient={patient}
      />
    </div>
  );
}
