// Patient file detail — stage tabs + visit form + fiche de liaison editor.

import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import { ArrowLeft } from "lucide-react";
import {
  getPatientFile,
  listAssessments,
  listAlertsForPatient,
} from "@/lib/protocolService";
import {
  ProtocolPatientFile,
  ProtocolStage,
  VisitAssessment,
  RedAlert,
} from "@/lib/protocolTypes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VisitForm } from "@/components/protocol/VisitForm";
import { RaiseRedAlertButton } from "@/components/protocol/RaiseRedAlertButton";
import { ComprehensiveFiche } from "@/components/protocol/ComprehensiveFiche";

const STAGES: ProtocolStage[] = ["T1", "T2", "T3", "W34", "W36", "W37", "LABOR", "POSTPARTUM"];

export default function ProtocolFileDetail() {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const { t } = useApp();
  const { staff } = useStaff();
  const navigate = useNavigate();
  const [file, setFile] = useState<ProtocolPatientFile | null>(null);
  const [assessments, setAssessments] = useState<VisitAssessment[]>([]);
  const [alerts, setAlerts] = useState<RedAlert[]>([]);
  const initialStage = (() => {
    const s = searchParams.get("stage");
    return s && (STAGES as readonly string[]).includes(s) ? s : "T1";
  })();
  const [tab, setTab] = useState<string>(initialStage);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const f = await getPatientFile(id);
      if (!f) {
        setError("Patient file not found. It may have been deleted or the link is invalid.");
        setFile(null);
        setLoading(false);
        return;
      }
      setFile(f);
      const [a, al] = await Promise.all([
        listAssessments(id).catch((e) => {
          console.error("[ProtocolFileDetail] listAssessments failed:", e);
          return [];
        }),
        listAlertsForPatient(id).catch((e) => {
          console.error("[ProtocolFileDetail] listAlertsForPatient failed:", e);
          return [];
        }),
      ]);
      setAssessments(a);
      setAlerts(al);
    } catch (e: any) {
      console.error("[ProtocolFileDetail] reload failed:", e);
      setError(e?.message ?? "Failed to load patient file.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reload();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-3xl animate-pulse">🌸</div>
      </div>
    );
  }

  if (error || !file) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6 gap-4">
        <p className="text-sm text-muted-foreground text-center max-w-sm">
          {error ?? "Patient file not found."}
        </p>
        <button
          onClick={() => navigate(-1)}
          className="text-sm text-primary underline"
        >
          ← Go back
        </button>
      </div>
    );
  }

  const latestForStage = (stage: ProtocolStage) =>
    assessments.find((a) => a.stage === stage);

  return (
    <div className="min-h-screen bg-background pb-32">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3 flex items-center gap-2">
        <button onClick={() => navigate(-1)} className="p-1">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1 min-w-0">
          <h1 className="text-base font-bold font-display text-foreground truncate">
            {file.fullName}
          </h1>
          <p className="text-[11px] text-muted-foreground">
            {file.age}y · {file.wilaya} · {t(`protocol.classify.${file.classification}`)}
          </p>
        </div>
        <RaiseRedAlertButton patientFileId={file.id} patientName={file.fullName} />
      </div>

      <div className="px-4 pt-4">
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full overflow-x-auto flex-nowrap justify-start">
            {STAGES.map((s) => (
              <TabsTrigger key={s} value={s} className="text-[11px] whitespace-nowrap">
                {s}
              </TabsTrigger>
            ))}
            <TabsTrigger value="FICHE" className="text-[11px] whitespace-nowrap">
              {t("protocol.file.summary")}
            </TabsTrigger>
          </TabsList>

          {STAGES.map((s) => (
            <TabsContent key={s} value={s} className="mt-4 space-y-3">
              <p className="text-xs text-muted-foreground px-1">{t(`protocol.stage.${s}`)}</p>
              <VisitForm
                patientFile={file}
                stage={s}
                existing={latestForStage(s)}
                onSaved={reload}
              />
            </TabsContent>
          ))}

          <TabsContent value="FICHE" className="mt-4">
            <ComprehensiveFiche patient={file} assessments={assessments} alerts={alerts} />
          </TabsContent>
        </Tabs>
      </div>

      <AdminBottomNav />
    </div>
  );
}
