// Reusable pregnancy-aware date + time picker.
// - Colors each trimester on the calendar (T1/T2/T3 + post-due).
// - Marks already-booked dates with a ring.
// - Shows a conflict warning if the exact date+time matches a scheduled appt.
import { useMemo } from "react";
import { addDays, format, parseISO } from "date-fns";
import { CalendarIcon, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useApp } from "@/contexts/AppContext";
import type { Appointment } from "@/lib/types";

interface Props {
  ddr?: string | null;
  appointments?: Appointment[];
  date: string;
  time: string;
  onDateChange: (d: string) => void;
  onTimeChange: (t: string) => void;
  hasPatient?: boolean;
}

export function PregnancyAppointmentPicker({
  ddr,
  appointments = [],
  date,
  time,
  onDateChange,
  onTimeChange,
  hasPatient = true,
}: Props) {
  const { t } = useApp();

  const pregTimeline = useMemo(() => {
    if (!ddr) return null;
    const d = parseISO(ddr);
    if (isNaN(d.getTime())) return null;
    return {
      ddr: d,
      t1End: addDays(d, 14 * 7),
      t2End: addDays(d, 28 * 7),
      dueDate: addDays(d, 40 * 7),
    };
  }, [ddr]);

  const bookedDates = useMemo(
    () =>
      appointments
        .filter((a) => a.status === "scheduled")
        .map((a) => parseISO(a.date))
        .filter((d) => !isNaN(d.getTime())),
    [appointments],
  );

  const conflict = useMemo(() => {
    if (!date || !time) return false;
    return appointments.some(
      (a) => a.status === "scheduled" && a.date === date && a.time === time,
    );
  }, [date, time, appointments]);

  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          {t("admin.appt.date")}
        </label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-left font-normal rounded-xl",
                !date && "text-muted-foreground",
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(parseISO(date), "PPP") : t("admin.appt.pickDate")}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date ? parseISO(date) : undefined}
              onSelect={(d) => d && onDateChange(format(d, "yyyy-MM-dd"))}
              modifiers={{
                t1: pregTimeline
                  ? { from: pregTimeline.ddr, to: addDays(pregTimeline.t1End, -1) }
                  : [],
                t2: pregTimeline
                  ? { from: pregTimeline.t1End, to: addDays(pregTimeline.t2End, -1) }
                  : [],
                t3: pregTimeline
                  ? { from: pregTimeline.t2End, to: addDays(pregTimeline.dueDate, -1) }
                  : [],
                postDue: pregTimeline
                  ? { from: pregTimeline.dueDate, to: addDays(pregTimeline.dueDate, 60) }
                  : [],
                booked: bookedDates,
              }}
              modifiersClassNames={{
                t1: "bg-[hsl(var(--peach))] text-foreground hover:opacity-90",
                t2: "bg-[hsl(var(--bloom))] text-foreground hover:opacity-90",
                t3: "bg-[hsl(var(--sage))] text-foreground hover:opacity-90",
                postDue: "bg-muted text-muted-foreground",
                booked: "ring-2 ring-destructive ring-inset font-bold text-destructive",
              }}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
            />
            <div className="border-t border-border p-3 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                {t("admin.appt.legend")}
              </p>
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                <LegendDot color="bg-[hsl(var(--peach))]" label={t("admin.appt.t1")} />
                <LegendDot color="bg-[hsl(var(--bloom))]" label={t("admin.appt.t2")} />
                <LegendDot color="bg-[hsl(var(--sage))]" label={t("admin.appt.t3")} />
                <LegendDot color="bg-muted" label={t("admin.appt.postDue")} />
                <LegendDot
                  color="ring-2 ring-destructive ring-inset bg-card"
                  label={t("admin.appt.booked")}
                />
              </div>
              {!pregTimeline && hasPatient && (
                <p className="text-[10px] text-muted-foreground italic pt-1">
                  {t("admin.appt.noPregInfo")}
                </p>
              )}
            </div>
          </PopoverContent>
        </Popover>
      </div>

      <div>
        <label className="text-xs font-medium text-muted-foreground mb-1 block">
          {t("admin.appt.time")}
        </label>
        <Input
          type="time"
          value={time}
          onChange={(e) => onTimeChange(e.target.value)}
          className="rounded-xl"
        />
      </div>

      {conflict && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-3 flex items-start gap-2">
          <AlertCircle size={16} className="text-destructive mt-0.5 shrink-0" />
          <p className="text-xs text-destructive font-medium">{t("admin.appt.conflict")}</p>
        </div>
      )}
    </div>
  );
}

export function hasAppointmentConflict(
  appointments: Appointment[],
  date: string,
  time: string,
): boolean {
  if (!date || !time) return false;
  return appointments.some(
    (a) => a.status === "scheduled" && a.date === date && a.time === time,
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={cn("inline-block w-3 h-3 rounded-sm", color)} />
      <span className="text-foreground/80">{label}</span>
    </div>
  );
}
