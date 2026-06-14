import { GuideLayout, Section, Bullets } from "@/components/guide/GuideLayout";
import { BREASTFEEDING, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";

export default function Breastfeeding() {
  const { locale } = useApp();
  return (
    <GuideLayout title={pick(locale, GUIDE.hub.cards.breastfeeding)} emoji="🤱">
      <Section title={pick(locale, BREASTFEEDING.title)} icon="💛" tint="peach">
        <Bullets items={pick(locale, BREASTFEEDING.items)} />
      </Section>
    </GuideLayout>
  );
}
