import { GuideLayout, Section, Bullets } from "@/components/guide/GuideLayout";
import { DAILY, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

const tints = ["bloom", "lavender", "peach", "sage", "card"] as const;

export default function DailyAdvice() {
  const { locale } = useApp();
  return (
    <GuideLayout title={pick(locale, GUIDE.hub.cards.daily)} emoji="🌿">
      {DAILY.groups.map((g, i) => (
        <Section key={i} title={pick(locale, g.title)} icon={g.emoji} tint={tints[i % tints.length]}>
          <Bullets items={pick(locale, g.items)} />
        </Section>
      ))}
    </GuideLayout>
  );
}
