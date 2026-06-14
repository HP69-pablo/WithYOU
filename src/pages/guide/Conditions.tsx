import { GuideLayout, Section, SubSection, Callout, Bullets } from "@/components/guide/GuideLayout";
import { CONDITIONS, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

export default function Conditions() {
  const { locale } = useApp();
  return (
    <GuideLayout title={pick(locale, GUIDE.hub.cards.conditions)} emoji="💗">
      <Section title={pick(locale, CONDITIONS.gd.title)} icon={CONDITIONS.gd.emoji} tint="bloom">
        <p className="text-[12px] font-semibold text-foreground/70">
          {pick(locale, GUIDE.labels.recommendations)}:
        </p>
        <Bullets items={pick(locale, CONDITIONS.gd.recs)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.insulinDiabetes.title)} icon={CONDITIONS.insulinDiabetes.emoji} tint="lavender">
        <Bullets items={pick(locale, CONDITIONS.insulinDiabetes.recs)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.insulinTitle)} icon="💊" tint="peach">
        <SubSection title={pick(locale, CONDITIONS.rapidInsulin.title)}>
          <p className="text-[13px] italic text-muted-foreground">{pick(locale, CONDITIONS.rapidInsulin.purpose)}</p>
          <p className="text-[12px] font-semibold mt-2">{pick(locale, GUIDE.labels.instructions)}:</p>
          <Bullets items={pick(locale, CONDITIONS.rapidInsulin.instructions)} />
          <p className="text-[12px] font-semibold mt-2">{pick(locale, GUIDE.labels.simpleRules)}:</p>
          <Bullets items={pick(locale, CONDITIONS.rapidInsulin.rules)} />
        </SubSection>

        <SubSection title={pick(locale, CONDITIONS.basalInsulin.title)}>
          <p className="text-[13px] italic text-muted-foreground">{pick(locale, CONDITIONS.basalInsulin.purpose)}</p>
          <p className="text-[12px] font-semibold mt-2">{pick(locale, GUIDE.labels.instructions)}:</p>
          <Bullets items={pick(locale, CONDITIONS.basalInsulin.instructions)} />
          <p className="text-[12px] font-semibold mt-2">{pick(locale, GUIDE.labels.simpleRules)}:</p>
          <Bullets items={pick(locale, CONDITIONS.basalInsulin.rules)} />
        </SubSection>

        <SubSection title={pick(locale, CONDITIONS.beforeMealsTitle)}>
          <Bullets items={pick(locale, CONDITIONS.beforeMeals)} />
        </SubSection>

        <Callout variant="warning" title={pick(locale, CONDITIONS.delayedMealTitle)}>
          {pick(locale, CONDITIONS.delayedMeal)}
        </Callout>
        <Callout variant="emergency" title={pick(locale, GUIDE.labels.alert)}>
          {pick(locale, CONDITIONS.rapidAlert)}
        </Callout>
      </Section>

      <Section title={pick(locale, CONDITIONS.hypo.title)} icon="🍬" tint="sage">
        <p className="text-[13px] italic text-muted-foreground">{pick(locale, CONDITIONS.hypo.note)}</p>
        <p className="text-[12px] font-semibold mt-1">{pick(locale, GUIDE.labels.symptoms)}:</p>
        <Bullets items={pick(locale, CONDITIONS.hypo.symptoms)} />
        <Bullets items={pick(locale, CONDITIONS.hypo.action)} />
        <Callout variant="info">{pick(locale, CONDITIONS.hypo.carry)}</Callout>
      </Section>

      <Section title={pick(locale, CONDITIONS.safetyTitle)} icon="⚠️" tint="card">
        <div className="space-y-2">
          {pick(locale, CONDITIONS.safetyAlerts).map((a, i) => (
            <Callout key={i} variant="warning">{a}</Callout>
          ))}
        </div>
      </Section>

      <Section title={pick(locale, CONDITIONS.urgentTitle)} icon="🚨" tint="peach">
        <Bullets items={pick(locale, CONDITIONS.urgent)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.bp.title)} icon={CONDITIONS.bp.emoji} tint="lavender">
        <Bullets items={pick(locale, CONDITIONS.bp.recs)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.anemia.title)} icon={CONDITIONS.anemia.emoji} tint="bloom">
        <Bullets items={pick(locale, CONDITIONS.anemia.recs)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.thyroid.title)} icon={CONDITIONS.thyroid.emoji} tint="sage">
        <Bullets items={pick(locale, CONDITIONS.thyroid.recs)} />
      </Section>

      <Section title={pick(locale, CONDITIONS.csection.title)} icon={CONDITIONS.csection.emoji} tint="card">
        <Bullets items={pick(locale, CONDITIONS.csection.recs)} />
      </Section>
    </GuideLayout>
  );
}
