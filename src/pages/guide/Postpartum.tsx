import { GuideLayout, Section, Bullets } from "@/components/guide/GuideLayout";
import { POSTPARTUM, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

export default function Postpartum() {
  const { locale } = useApp();
  return (
    <GuideLayout title={pick(locale, GUIDE.hub.cards.postpartum)} emoji="✨">
      <Section title={pick(locale, POSTPARTUM.title)} icon="🌸" tint="sage">
        <Bullets items={pick(locale, POSTPARTUM.items)} />
      </Section>
    </GuideLayout>
  );
}
