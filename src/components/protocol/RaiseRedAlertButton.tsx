// Small helper component to raise a red alert for a patient.
import { useState } from "react";
import { useApp } from "@/contexts/AppContext";
import { useStaff } from "@/contexts/StaffContext";
import { RedAlertReason } from "@/lib/protocolTypes";
import { createRedAlert } from "@/lib/protocolService";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const REASONS: RedAlertReason[] = [
  "suicidal_thoughts",
  "epds_critical",
  "panic_dissociation",
  "domestic_violence",
  "obstetric_emergency",
];

interface Props {
  patientFileId: string;
  patientName: string;
}

export function RaiseRedAlertButton({ patientFileId, patientName }: Props) {
  const { t } = useApp();
  const { staff } = useStaff();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<RedAlertReason | null>(null);
  const [context, setContext] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!staff || !reason) return;
    setBusy(true);
    try {
      await createRedAlert({
        patientFileId,
        patientName,
        reason,
        context,
        createdBy: staff.id,
        createdByName: staff.name,
      });
      toast({ title: t("alert.title") });
      setOpen(false);
      setReason(null);
      setContext("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive" size="sm" className="gap-2">
          <AlertTriangle size={14} />
          {t("alert.raise")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("alert.title")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2">
            {REASONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`text-start px-3 py-2 rounded-xl border text-sm transition ${
                  reason === r
                    ? "border-destructive bg-destructive/10 text-foreground"
                    : "border-border hover:border-destructive/40"
                }`}
              >
                {t(`alert.reason.${r}`)}
              </button>
            ))}
          </div>
          <Textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={t("alert.context")}
            rows={3}
          />
          <Button
            onClick={submit}
            disabled={!reason || busy}
            className="w-full"
            variant="destructive"
          >
            {t("alert.raise")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
