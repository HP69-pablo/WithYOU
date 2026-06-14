import { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { useApp } from "@/contexts/AppContext";
import { GUIDE, pick } from "@/lib/guideContent";

interface Props {
  title: string;
  subtitle?: string;
  emoji?: string;
  heroTint?: string;
  children: ReactNode;
}

export function GuideLayout({ title, subtitle, emoji, heroTint, children }: Props) {
  const navigate = useNavigate();
  const { locale } = useApp();
  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header with extra top padding to avoid status-bar clipping */}
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border">
        <div className="px-4 pt-6 pb-3 flex items-center gap-2">
          <button
            onClick={() => navigate(-1)}
            className="p-2 -ml-1 rounded-xl hover:bg-muted text-foreground shrink-0"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-lg font-bold font-display text-foreground flex items-center gap-2 truncate">
            {emoji && <span className="text-xl">{emoji}</span>}
            {title}
          </h1>
        </div>
      </div>

      {/* Soft hero band */}
      <div
        className="px-5 py-5"
        style={{
          background:
            heroTint ??
            "linear-gradient(180deg, hsl(var(--bloom) / 0.4), transparent)",
        }}
      >
        {subtitle && (
          <p className="text-[15px] text-foreground/75 leading-relaxed max-w-prose">
            {subtitle}
          </p>
        )}
      </div>

      <div className="px-4 pt-2 pb-6 space-y-4">
        {children}
        <p className="text-[12px] text-center text-muted-foreground italic px-4 pt-6 leading-relaxed">
          {pick(locale, GUIDE.disclaimer)}
        </p>
      </div>

      <BottomNav />
    </div>
  );
}

export function Section({
  title,
  icon,
  tint,
  children,
}: {
  title: string;
  icon?: string;
  tint?: "bloom" | "lavender" | "peach" | "sage" | "card";
  children: ReactNode;
}) {
  const bg: Record<NonNullable<typeof tint>, string> = {
    bloom: "bg-bloom/40",
    lavender: "bg-lavender/40",
    peach: "bg-peach/40",
    sage: "bg-sage/40",
    card: "bg-card",
  };
  return (
    <section
      className={`${bg[tint ?? "card"]} rounded-3xl p-5 shadow-card border border-white/40 relative overflow-hidden`}
    >
      <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
      <h2 className="text-base font-bold text-foreground mb-4 flex items-center gap-2 relative">
        {icon && <span className="text-xl">{icon}</span>}
        {title}
      </h2>
      <div className="space-y-4 text-[15px] text-foreground/90 leading-relaxed relative">
        {children}
      </div>
    </section>
  );
}

export function SubSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2 pl-3 border-l-2 border-primary/40">
      <h3 className="text-[15px] font-semibold text-foreground">{title}</h3>
      <div className="space-y-2 text-[14px] text-foreground/85">{children}</div>
    </div>
  );
}

type CalloutVariant = "info" | "warning" | "emergency" | "success";
export function Callout({
  variant = "info",
  title,
  children,
}: {
  variant?: CalloutVariant;
  title?: string;
  children: ReactNode;
}) {
  const styles: Record<CalloutVariant, string> = {
    info: "bg-lavender/60 text-lavender-foreground border-lavender",
    warning: "bg-peach/70 text-peach-foreground border-peach",
    emergency: "bg-destructive/10 text-destructive border-destructive/40",
    success: "bg-sage/60 text-sage-foreground border-sage",
  };
  const icons: Record<CalloutVariant, string> = {
    info: "💡",
    warning: "⚠️",
    emergency: "🚨",
    success: "✅",
  };
  return (
    <div className={`rounded-2xl border-2 p-4 ${styles[variant]}`}>
      <div className="flex items-start gap-2">
        <span className="text-base shrink-0">{icons[variant]}</span>
        <div className="flex-1">
          {title && (
            <p className="text-[11px] font-bold mb-1 uppercase tracking-wider opacity-80">
              {title}
            </p>
          )}
          <div className="text-[14px] leading-relaxed">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2.5 text-[14px] text-foreground/90 leading-relaxed">
          <span className="text-primary mt-1 shrink-0 text-base leading-none">•</span>
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}
