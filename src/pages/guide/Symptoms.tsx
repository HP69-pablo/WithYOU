import { GuideLayout, Section, SubSection, Callout, Bullets } from "@/components/guide/GuideLayout";
import { SYMPTOMS, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

export default function Symptoms() {
  const { locale } = useApp();
  return (
    <GuideLayout title={pick(locale, GUIDE.hub.cards.symptoms)} emoji="🤒">
      <Section title={pick(locale, SYMPTOMS.commonTitle)} icon="🌿" tint="sage">
        {SYMPTOMS.common.map((s, i) => (
          <SubSection key={i} title={pick(locale, s.name)}>
            {"note" in s && s.note && (
              <p className="text-[12px] text-muted-foreground italic">{pick(locale, s.note)}</p>
            )}
            <p className="text-[12px] font-semibold text-foreground/70 mt-1">
              {pick(locale, GUIDE.labels.whatCanHelp)}:
            </p>
            <Bullets items={pick(locale, s.help)} />
          </SubSection>
        ))}
      </Section>

      <Section title={pick(locale, SYMPTOMS.followUpTitle)} icon="⚠️" tint="peach">
        <Bullets items={pick(locale, SYMPTOMS.followUp)} />
      </Section>

      <Section title={pick(locale, SYMPTOMS.emergencyTitle)} icon="🚨" tint="card">
        <Bullets items={pick(locale, SYMPTOMS.emergency)} />
        <Callout variant="emergency" title={pick(locale, GUIDE.labels.emergency)}>
          {pick(locale, SYMPTOMS.emergencyText)}
        </Callout>
      </Section>
    </GuideLayout>
  );
}
