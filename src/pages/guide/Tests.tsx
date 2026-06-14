import { GuideLayout, Section, SubSection, Callout, Bullets } from "@/components/guide/GuideLayout";
import { TESTS, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

const tints = ["bloom", "lavender", "sage"] as const;

export default function Tests() {
  const { locale } = useApp();
  return (
    <GuideLayout
      title={pick(locale, GUIDE.hub.cards.tests)}
      emoji="🧪"
      subtitle={pick(locale, TESTS.intro)}
    >
      {TESTS.trimesters.map((tri, idx) => (
        <Section
          key={idx}
          title={pick(locale, tri.title)}
          icon={tri.emoji}
          tint={tints[idx]}
        >
          {tri.items.map((it, i) => (
            <SubSection key={i} title={pick(locale, it.name)}>
              {"note" in it && it.note && (
                <p className="text-[12px] text-muted-foreground italic">
                  {pick(locale, it.note)}
                </p>
              )}
              <p className="text-[12px] font-semibold text-foreground/70 mt-1">
                {pick(locale, GUIDE.labels.purpose)}:
              </p>
              <Bullets items={pick(locale, it.purpose)} />
            </SubSection>
          ))}
        </Section>
      ))}

      <Section title={pick(locale, TESTS.values.title)} icon="📊" tint="peach">
        <SubSection title={pick(locale, TESTS.values.diabetes.title)}>
          <p className="text-[12px] font-semibold text-foreground/70 mt-1">
            {pick(locale, GUIDE.labels.diagnosedIf)}:
          </p>
          <Bullets items={pick(locale, TESTS.values.diabetes.diagnosis)} />
          <p className="text-[12px] font-semibold text-foreground/70 mt-2">
            {pick(locale, GUIDE.labels.monitoringTargets)}:
          </p>
          <Bullets items={pick(locale, TESTS.values.diabetes.targets)} />
        </SubSection>
        <SubSection title={pick(locale, TESTS.values.anemia.title)}>
          <Bullets items={pick(locale, TESTS.values.anemia.items)} />
        </SubSection>
        <SubSection title={pick(locale, TESTS.values.bp.title)}>
          <Bullets items={pick(locale, TESTS.values.bp.items)} />
        </SubSection>
      </Section>

      <Callout variant="warning" title={pick(locale, GUIDE.labels.alert)}>
        {pick(locale, TESTS.alert)}
      </Callout>
    </GuideLayout>
  );
}
