import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { getPregnancyPatients, getAppointments, createAppointment, updateAppointmentStatus } from "@/lib/staffService";
import { UserProfile, PregnancyData, Appointment } from "@/lib/types";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  PregnancyAppointmentPicker,
  hasAppointmentConflict,
} from "@/components/PregnancyAppointmentPicker";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  CalendarPlus,
  Clock,
  CheckCircle2,
  XCircle,
  CalendarClock,
  User,
  AlertCircle,
} from "lucide-react";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

const fadeUp = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function AdminAppointments() {
  const { t } = useApp();
  const { staff } = useStaff();
  const [patients, setPatients] = useState<PatientWithPreg[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [loadError, setLoadError] = useState(false);

  // Form state
  const [selectedPatient, setSelectedPatient] = useState("");
  const [patientSearch, setPatientSearch] = useState("");
  const [showPatientList, setShowPatientList] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const [filter, setFilter] = useState<"all" | "scheduled" | "completed" | "missed">("all");

  useEffect(() => {
    async function load() {
      try {
        const [pts, appts] = await Promise.all([
          getPregnancyPatients(),
          getAppointments(),
        ]);
        setPatients(pts);
        setAppointments(appts);
        setLoadError(false);
      } catch (err: any) {
        console.error("Failed to load:", err);
        setLoadError(true);
        toast.error(
          err?.message?.includes("permissions")
            ? "Missing Firestore permissions. Update your security rules."
            : "Failed to load data"
        );
      }
      setLoading(false);
    }
    load();
  }, []);

  const selectedPatientObj = patients.find((p) => p.id === selectedPatient);

  const filteredPatients = patients.filter(
    (p) => p.name.toLowerCase().includes(patientSearch.toLowerCase())
  );

  const conflict = useMemo(
    () => hasAppointmentConflict(appointments, date, time),
    [appointments, date, time],
  );

  const handleSelectPatient = (p: PatientWithPreg) => {
    setSelectedPatient(p.id);
    setPatientSearch(p.name);
    setShowPatientList(false);
  };

  const handleCreate = async () => {
    if (!selectedPatient || !date || !time || !staff) return;
    setSaving(true);
    try {
      await createAppointment({
        patientId: selectedPatient,
        patientName: selectedPatientObj?.name ?? "",
        staffId: staff.id,
        staffName: staff.name,
        staffRole: staff.role,
        date,
        time,
        notes,
        status: "scheduled",
        createdAt: new Date().toISOString(),
      });
      toast.success(t("admin.appt.created"));
      const appts = await getAppointments();
      setAppointments(appts);
      setShowForm(false);
      setSelectedPatient("");
      setPatientSearch("");
      setDate("");
      setTime("");
      setNotes("");
    } catch {
      toast.error(t("complete.error"));
    }
    setSaving(false);
  };

  const handleStatusChange = async (apptId: string, status: "completed" | "missed") => {
    try {
      await updateAppointmentStatus(apptId, status);
      const now = new Date().toISOString();
      setAppointments((prev) =>
        prev.map((a) => (a.id === apptId ? { ...a, status, updatedAt: now } : a))
      );
      toast.success(t("admin.saved"));
    } catch {
      toast.error(t("complete.error"));
    }
  };

  const filtered = appointments
    .filter((a) => filter === "all" || a.status === filter)
    .sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });

  const statusIcon = (status: string) => {
    switch (status) {
      case "scheduled": return <Clock size={14} className="text-primary" />;
      case "completed": return <CheckCircle2 size={14} className="text-sage-foreground" />;
      case "missed": return <XCircle size={14} className="text-destructive" />;
      default: return null;
    }
  };

  const statusBg = (status: string) => {
    switch (status) {
      case "scheduled": return "bg-bloom";
      case "completed": return "bg-sage";
      case "missed": return "bg-peach";
      default: return "bg-muted";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background pb-24 flex items-center justify-center">
        <div className="text-3xl animate-pulse">📅</div>
        <AdminBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarClock size={20} className="text-primary" />
            <h1 className="text-lg font-bold font-display text-foreground">
              {t("admin.nav.appointments")}
            </h1>
          </div>
          <Button size="sm" onClick={() => setShowForm(!showForm)} className="rounded-xl">
            <CalendarPlus size={16} />
            {t("admin.appt.new")}
          </Button>
        </div>

        {/* Filter tabs */}
        <div className="px-4 pb-3 flex gap-2">
          {(["all", "scheduled", "completed", "missed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-3 py-1.5 rounded-xl text-xs font-medium transition-all",
                filter === f
                  ? "bg-primary/10 text-primary ring-1 ring-primary/30"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {t(`admin.appt.${f}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4 space-y-3">
        {/* Error state */}
        {loadError && (
          <div className="bg-destructive/10 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle size={18} className="text-destructive mt-0.5" />
            <div>
              <p className="text-sm font-medium text-destructive">{t("admin.appt.permError")}</p>
              <p className="text-xs text-muted-foreground mt-1">{t("admin.appt.permErrorHint")}</p>
            </div>
          </div>
        )}

        {/* New Appointment Form */}
        {showForm && (
          <motion.div variants={fadeUp} initial="initial" animate="animate">
            <div className="bg-card rounded-2xl shadow-card p-5 space-y-4">
              <h3 className="text-sm font-bold font-display text-foreground">
                {t("admin.appt.new")}
              </h3>

              {/* Patient selector — custom searchable list */}
              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  {t("admin.appt.patient")}
                </label>
                <div className="relative">
                  <Input
                    value={patientSearch}
                    onChange={(e) => {
                      setPatientSearch(e.target.value);
                      setShowPatientList(true);
                      if (!e.target.value) setSelectedPatient("");
                    }}
                    onFocus={() => setShowPatientList(true)}
                    placeholder={t("admin.appt.selectPatient")}
                    className="rounded-xl"
                  />
                  {selectedPatient && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      <CheckCircle2 size={16} className="text-primary" />
                    </div>
                  )}
                  {showPatientList && patientSearch.length >= 0 && (
                    <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto">
                      {filteredPatients.length === 0 ? (
                        <p className="text-xs text-muted-foreground p-3">{t("admin.noPatients")}</p>
                      ) : (
                        filteredPatients.map((p) => (
                          <button
                            key={p.id}
                            onClick={() => handleSelectPatient(p)}
                            className={cn(
                              "w-full text-left px-3 py-2.5 text-sm hover:bg-muted/50 transition-colors flex items-center justify-between",
                              selectedPatient === p.id && "bg-primary/5"
                            )}
                          >
                            <div>
                              <p className="font-medium text-foreground">{p.name}</p>
                              <p className="text-[10px] text-muted-foreground">
                                {p.age ? `${p.age} ${t("admin.yearsOld")}` : ""} {p.wilaya ? `• ${p.wilaya}` : ""}
                              </p>
                            </div>
                            {selectedPatient === p.id && <CheckCircle2 size={14} className="text-primary" />}
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              <PregnancyAppointmentPicker
                ddr={selectedPatientObj?.pregnancy?.ddr}
                appointments={appointments}
                date={date}
                time={time}
                onDateChange={setDate}
                onTimeChange={setTime}
                hasPatient={!!selectedPatient}
              />

              <div>
                <label className="text-xs font-medium text-muted-foreground mb-1 block">
                  {t("admin.notes")}
                </label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t("admin.appt.notesPlaceholder")}
                  className="rounded-xl resize-none"
                  rows={2}
                />
              </div>

              <Button
                onClick={handleCreate}
                disabled={!selectedPatient || !date || !time || saving || conflict}
                className="w-full rounded-xl"
              >
                {saving ? t("auth.loading") : t("admin.appt.create")}
              </Button>
            </div>
          </motion.div>
        )}

        {/* Appointments List */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <CalendarClock size={40} className="text-muted-foreground/40 mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">{t("admin.appt.none")}</p>
          </div>
        ) : (
          filtered.map((appt, i) => (
            <motion.div
              key={appt.id}
              variants={fadeUp}
              initial="initial"
              animate="animate"
              transition={{ delay: i * 0.04 }}
            >
              <div className={cn("rounded-2xl p-4 shadow-card", statusBg(appt.status))}>
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-card/60 flex items-center justify-center">
                      <User size={14} className="text-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{appt.patientName}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {t("admin.appt.by")} {appt.staffName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {statusIcon(appt.status)}
                    <span className="text-[10px] font-medium text-muted-foreground capitalize">
                      {t(`admin.appt.${appt.status}`)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs text-foreground mb-2">
                  <span>📅 {appt.date}</span>
                  <span>🕐 {appt.time}</span>
                </div>

                {appt.notes && (
                  <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{appt.notes}</p>
                )}

                {appt.status === "scheduled" && (
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 rounded-xl text-xs"
                      onClick={() => handleStatusChange(appt.id, "completed")}
                    >
                      <CheckCircle2 size={14} />
                      {t("admin.appt.markCompleted")}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 rounded-xl text-xs"
                      onClick={() => handleStatusChange(appt.id, "missed")}
                    >
                      <XCircle size={14} />
                      {t("admin.appt.markMissed")}
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          ))
        )}
      </div>

      <AdminBottomNav />
    </div>
  );
}


