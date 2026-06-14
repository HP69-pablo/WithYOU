import { GuideLayout, Section, Callout, Bullets } from "@/components/guide/GuideLayout";
import { STRUCTURES, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";
import { Phone } from "lucide-react";

export default function Structures() {
  const { locale } = useApp();
  return (
    <GuideLayout
      title={pick(locale, GUIDE.hub.cards.structures)}
      emoji="🏥"
      subtitle={pick(locale, STRUCTURES.intro)}
    >
      <div className="grid grid-cols-2 gap-3">
        {STRUCTURES.cards.map((c, i) => (
          <div
            key={i}
            className="bg-card rounded-3xl p-5 shadow-card border border-border/40 text-center"
          >
            <div className="text-3xl mb-2">{c.emoji}</div>
            <p className="text-[14px] font-semibold text-foreground">{pick(locale, c.title)}</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {pick(locale, GUIDE.labels.comingSoon)}
            </p>
          </div>
        ))}
      </div>

      <Section title={pick(locale, STRUCTURES.emergencyTitle)} icon="🚨" tint="peach">
        <Bullets items={pick(locale, STRUCTURES.emergencySigns)} />
        <Callout variant="emergency" title={pick(locale, GUIDE.labels.emergency)}>
          {pick(locale, STRUCTURES.emergencyText)}
        </Callout>
      </Section>

      <Section title={pick(locale, STRUCTURES.numbersTitle)} icon="📞" tint="card">
        <div className="space-y-2">
          {STRUCTURES.numbers.map((n) => (
            <a
              key={n.number}
              href={`tel:${n.number}`}
              className="flex items-center justify-between bg-destructive/10 border-2 border-destructive/30 rounded-2xl px-4 py-3.5 hover:bg-destructive/15 transition-colors"
            >
              <span className="text-[15px] font-semibold text-destructive">
                {pick(locale, n.label)}
              </span>
              <span className="flex items-center gap-1.5 text-lg font-bold text-destructive">
                <Phone size={16} /> {n.number}
              </span>
            </a>
          ))}
        </div>
      </Section>
    </GuideLayout>
  );
}
