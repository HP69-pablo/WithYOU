import { GuideLayout, Section, SubSection, Bullets } from "@/components/guide/GuideLayout";
import { APPT_PREP, GUIDE, pick } from "@/lib/guideContent";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Printer, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AppointmentPrep() {
  const { locale } = useApp();
  const navigate = useNavigate();
  return (
    <GuideLayout
      title={pick(locale, GUIDE.hub.cards.prep)}
      emoji="📝"
      subtitle={pick(locale, APPT_PREP.intro)}
    >
      <div className="flex gap-2 flex-wrap">
        <Button size="default" onClick={() => navigate("/appointments")} className="rounded-2xl">
          <Plus size={16} className="mr-1.5" /> {pick(locale, GUIDE.labels.addAppointment)}
        </Button>
        <Button size="default" variant="outline" onClick={() => window.print()} className="rounded-2xl">
          <Printer size={16} className="mr-1.5" /> {pick(locale, GUIDE.labels.printQuestions)}
        </Button>
      </div>

      <Section title={pick(locale, APPT_PREP.sectionTitle)} icon="❓" tint="lavender">
        {APPT_PREP.questions.map((q, i) => (
          <SubSection key={i} title={pick(locale, q.q)}>
            <Bullets items={pick(locale, q.a)} />
          </SubSection>
        ))}
      </Section>
    </GuideLayout>
  );
}
