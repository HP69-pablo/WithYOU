// New patient file — pick an existing app profile (or fill manually) and turn it into a protocol file.

import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Search, UserCheck, X } from "lucide-react";
import { calculatePregnancy } from "@/lib/pregnancy";
import { suggestFollowUpPlan } from "@/lib/protocolScales";
import { createPatientFile } from "@/lib/protocolService";
import { getPregnancyPatients } from "@/lib/staffService";
import { WilayaSearch, CommuneSearch } from "@/components/LocationSearch";
import type { UserProfile, PregnancyData } from "@/lib/types";
import { toast } from "@/hooks/use-toast";

type PatientWithPreg = UserProfile & { pregnancy?: PregnancyData };

export default function ProtocolNewFile() {
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const prefillPatientId = searchParams.get("patientId");

  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [sector, setSector] = useState("");
  const [ddr, setDdr] = useState("");
  const [gravidity, setGravidity] = useState("1");
  const [parity, setParity] = useState("0");
  const [previousCesarean, setPreviousCesarean] = useState(false);
  const [previousMiscarriage, setPreviousMiscarriage] = useState(false);
  const [chronicDisease, setChronicDisease] = useState("");
  const [allergies, setAllergies] = useState("");
  const [medications, setMedications] = useState("");
  const [socialHistory, setSocialHistory] = useState("");
  // Extended optional fields
  const [fileNumber, setFileNumber] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [traumaticBirth, setTraumaticBirth] = useState(false);
  const [diabetes, setDiabetes] = useState(false);
  const [hypertension, setHypertension] = useState(false);
  const [anemia, setAnemia] = useState(false);
  const [thyroid, setThyroid] = useState(false);
  const [mentalHealthHistory, setMentalHealthHistory] = useState("");
  const [familySupport, setFamilySupport] = useState("");
  const [chosenCompanion, setChosenCompanion] = useState("");
  const [busy, setBusy] = useState(false);

  // Patient picker (existing app profiles)
  const [patients, setPatients] = useState<PatientWithPreg[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [patientSearch, setPatientSearch] = useState("");
  const [linkedPatientId, setLinkedPatientId] = useState<string | null>(null);
  const [linkedPatientName, setLinkedPatientName] = useState<string | null>(null);

  useEffect(() => {
    getPregnancyPatients()
      .then((list) => {
        setPatients(list);
        // Auto-select if linked from PatientList "pending" tab.
        if (prefillPatientId && !linkedPatientId) {
          const match = list.find((p) => p.id === prefillPatientId);
          if (match) selectPatient(match);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingPatients(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefillPatientId]);

  const matches = useMemo(() => {
    const q = patientSearch.trim().toLowerCase();
    if (!q) return [] as PatientWithPreg[];
    return patients
      .filter((p) =>
        p.name.toLowerCase().includes(q) ||
        (p.phone ?? "").toLowerCase().includes(q) ||
        (p.email ?? "").toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [patientSearch, patients]);

  const selectPatient = (p: PatientWithPreg) => {
    setLinkedPatientId(p.id);
    setLinkedPatientName(p.name);
    setPatientSearch("");
    // Prefill identity
    if (p.name) setFullName(p.name);
    if (p.age) setAge(String(p.age));
    if (p.phone) setPhone(p.phone);
    if (p.wilaya) setWilaya(p.wilaya);
    if ((p as any).sector) setSector((p as any).sector);
    // Prefill pregnancy
    if (p.pregnancy?.ddr) {
      try {
        setDdr(new Date(p.pregnancy.ddr).toISOString().slice(0, 10));
      } catch {
        /* ignore */
      }
    }
    if (p.pregnancy?.numberOfPregnancies) {
      setGravidity(String(p.pregnancy.numberOfPregnancies));
    }
    if (typeof p.pregnancy?.previousCesarean === "boolean") {
      setPreviousCesarean(p.pregnancy.previousCesarean);
    }
    if (typeof p.pregnancy?.previousMiscarriage === "boolean") {
      setPreviousMiscarriage(p.pregnancy.previousMiscarriage);
    }
    if (p.pregnancy?.chronicDisease) {
      setChronicDisease(p.pregnancy.chronicDisease);
    }
  };

  const clearLinked = () => {
    setLinkedPatientId(null);
    setLinkedPatientName(null);
  };

  const computed = useMemo(() => {
    if (!ddr) return null;
    const preg = calculatePregnancy(new Date(ddr));
    const plan = suggestFollowUpPlan({
      age: Number(age) || 0,
      parity: Number(parity) || 0,
      previousCesarean,
      previousMiscarriage,
      chronicDisease,
    });
    return { preg, plan };
  }, [ddr, age, parity, previousCesarean, previousMiscarriage, chronicDisease]);

  const valid =
    fullName.trim() &&
    Number(age) > 0 &&
    phone.trim() &&
    wilaya.trim() &&
    ddr &&
    computed;

  const submit = async () => {
    if (!staff) {
      toast({ title: "Not signed in", description: "Please sign in as staff again.", variant: "destructive" });
      return;
    }
    if (!valid || !computed) {
      toast({
        title: "Missing required fields",
        description: "Please fill name, age, phone, wilaya and DDR.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      if (wilaya.trim() && sector.trim()) {
        const { ensureSectorRegistered } = await import("@/lib/sharedSectorsService");
        ensureSectorRegistered(wilaya.trim(), sector.trim()).catch(() => {});
      }
      const id = await createPatientFile({
        fullName: fullName.trim(),
        age: Number(age),
        phone: phone.trim(),
        wilaya: wilaya.trim(),
        sector: sector.trim() || undefined,
        ddr: new Date(ddr).toISOString(),
        gravidity: Number(gravidity),
        parity: Number(parity),
        previousCesarean,
        previousMiscarriage,
        chronicDisease: chronicDisease.trim() || undefined,
        allergies: allergies.trim() || undefined,
        medications: medications.trim() || undefined,
        socialHistory: socialHistory.trim() || undefined,
        fileNumber: fileNumber.trim() || undefined,
        bloodGroup: bloodGroup.trim() || undefined,
        traumaticBirth,
        diabetes,
        hypertension,
        anemia,
        thyroid,
        mentalHealthHistory: mentalHealthHistory.trim() || undefined,
        familySupport: familySupport.trim() || undefined,
        chosenCompanion: chosenCompanion.trim() || undefined,
        trimester: computed.preg.trimester,
        weekAtCreation: computed.preg.currentWeek,
        classification: computed.plan.classification,
        linkedPatientId: linkedPatientId ?? undefined,
        createdBy: staff.id,
      });
      toast({ title: t("protocol.file.created") });
      navigate(`/admin/patient/${linkedPatientId ?? id}`);
    } catch (err: any) {
      console.error("[ProtocolNewFile] createPatientFile failed:", err);
      toast({
        title: "Could not save file",
        description: err?.message || String(err),
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold font-display text-foreground">
          {t("protocol.hub.newFile")}
        </h1>
      </div>

      <div className="px-4 pt-4 space-y-4">
        {/* Patient picker — turn an existing app profile into a protocol file */}
        <Card className="p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">{t("protocol.file.pickPatient")}</h2>
            {linkedPatientId && (
              <span className="text-[11px] text-muted-foreground">
                {t("protocol.file.linkedHint")}
              </span>
            )}
          </div>

          {linkedPatientId ? (
            <div className="flex items-center justify-between bg-primary/10 border border-primary/20 rounded-xl px-3 py-2">
              <div className="flex items-center gap-2 min-w-0">
                <UserCheck size={16} className="text-primary shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{linkedPatientName}</p>
                  <p className="text-[11px] text-muted-foreground">{t("protocol.file.linkedPatient")}</p>
                </div>
              </div>
              <button
                onClick={clearLinked}
                className="p-1 rounded-md hover:bg-background/50 text-muted-foreground"
                aria-label={t("protocol.file.unlink")}
              >
                <X size={16} />
              </button>
            </div>
          ) : (
            <>
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={patientSearch}
                  onChange={(e) => setPatientSearch(e.target.value)}
                  placeholder={t("protocol.file.searchPatient")}
                  className="pl-9 rounded-xl bg-muted/50 border-0"
                  disabled={loadingPatients}
                />
              </div>
              {patientSearch.trim() && (
                <div className="space-y-1 max-h-64 overflow-y-auto">
                  {matches.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-3">
                      {t("protocol.file.noPatientMatch")}
                    </p>
                  ) : (
                    matches.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => selectPatient(p)}
                        className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-muted/60 active:scale-[0.99] transition text-left"
                      >
                        <div className="w-8 h-8 rounded-full bg-bloom flex items-center justify-center shrink-0">
                          <span className="text-xs font-bold text-primary">
                            {p.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{p.name}</p>
                          <p className="text-[11px] text-muted-foreground truncate">
                            {p.phone || p.email}{p.wilaya ? ` • ${p.wilaya}` : ""}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
              <p className="text-[11px] text-muted-foreground">
                {t("protocol.file.orFillManually")}
              </p>
            </>
          )}
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-semibold">{t("protocol.file.identity")}</h2>
          <Field label={t("protocol.file.fullName")} required>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t("protocol.file.age")} required>
              <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} />
            </Field>
            <Field label={t("protocol.file.phone")} required>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </Field>
          </div>
          <Field label={t("protocol.file.wilaya")} required>
            <WilayaSearch
              value={wilaya}
              onChange={(w) => { setWilaya(w); setSector(""); }}
            />
          </Field>
          <Field label={t("profile.sector") || "Commune"}>
            <CommuneSearch
              wilaya={wilaya}
              value={sector}
              onChange={setSector}
            />
          </Field>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-semibold">{t("protocol.file.pregnancy")}</h2>
          <Field label={t("protocol.file.ddr")} required>
            <Input type="date" value={ddr} onChange={(e) => setDdr(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t("protocol.file.gravidity")}>
              <Input type="number" min={1} value={gravidity} onChange={(e) => setGravidity(e.target.value)} />
            </Field>
            <Field label={t("protocol.file.parity")}>
              <Input type="number" min={0} value={parity} onChange={(e) => setParity(e.target.value)} />
            </Field>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">{t("protocol.file.previousCesarean")}</span>
            <Switch checked={previousCesarean} onCheckedChange={setPreviousCesarean} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">{t("protocol.file.previousMiscarriage")}</span>
            <Switch checked={previousMiscarriage} onCheckedChange={setPreviousMiscarriage} />
          </div>
        </Card>

        <Card className="p-4 space-y-3">
          <h2 className="text-sm font-semibold">{t("protocol.file.history")}</h2>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t("protocol.file.fileNumber")}>
              <Input value={fileNumber} onChange={(e) => setFileNumber(e.target.value)} />
            </Field>
            <Field label={t("protocol.file.bloodGroup")}>
              <Input value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} placeholder="A+, O−…" />
            </Field>
          </div>
          <Field label={t("protocol.file.chronicDisease")}>
            <Input value={chronicDisease} onChange={(e) => setChronicDisease(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-x-3 gap-y-2">
            <ToggleRow label={t("protocol.file.diabetes")} checked={diabetes} onChange={setDiabetes} />
            <ToggleRow label={t("protocol.file.hypertension")} checked={hypertension} onChange={setHypertension} />
            <ToggleRow label={t("protocol.file.anemia")} checked={anemia} onChange={setAnemia} />
            <ToggleRow label={t("protocol.file.thyroid")} checked={thyroid} onChange={setThyroid} />
            <ToggleRow label={t("protocol.file.traumaticBirth")} checked={traumaticBirth} onChange={setTraumaticBirth} />
          </div>
          <Field label={t("protocol.file.allergies")}>
            <Input value={allergies} onChange={(e) => setAllergies(e.target.value)} />
          </Field>
          <Field label={t("protocol.file.medications")}>
            <Input value={medications} onChange={(e) => setMedications(e.target.value)} />
          </Field>
          <Field label={t("protocol.file.mentalHealthHistory")}>
            <Textarea value={mentalHealthHistory} onChange={(e) => setMentalHealthHistory(e.target.value)} rows={2} />
          </Field>
          <div className="grid grid-cols-1 gap-2">
            <Field label={t("protocol.file.familySupport")}>
              <Input value={familySupport} onChange={(e) => setFamilySupport(e.target.value)} />
            </Field>
            <Field label={t("protocol.file.chosenCompanion")}>
              <Input value={chosenCompanion} onChange={(e) => setChosenCompanion(e.target.value)} />
            </Field>
          </div>
          <Field label={t("protocol.file.socialHistory")}>
            <Textarea value={socialHistory} onChange={(e) => setSocialHistory(e.target.value)} rows={2} />
          </Field>
        </Card>

        {computed && (
          <Card className="p-4 space-y-2 bg-primary/5 border-primary/20">
            <h2 className="text-sm font-semibold">{t("protocol.file.computed")}</h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <Stat label={t("protocol.file.week")} value={`${computed.preg.currentWeek}w`} />
              <Stat label={t("protocol.file.trimester")} value={String(computed.preg.trimester)} />
            </div>
            <div className="text-sm">
              <span className="text-muted-foreground">{t("protocol.file.classification")}: </span>
              <span className="font-semibold">{t(`protocol.classify.${computed.plan.classification}`)}</span>
            </div>
            <p className="text-xs text-muted-foreground">{t(computed.plan.reasonKey)}</p>
          </Card>
        )}

        <Button onClick={submit} disabled={!valid || busy} className="w-full">
          {t("protocol.file.create")}
        </Button>
      </div>

      <AdminBottomNav />
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium text-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </label>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="text-base font-semibold">{value}</p>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}
