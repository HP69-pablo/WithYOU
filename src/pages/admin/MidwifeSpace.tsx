import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useApp } from "@/contexts/AppContext";
import { AdminBottomNav } from "@/components/AdminBottomNav";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  BookOpen,
  Heart,
  Baby,
  Leaf,
  HandHeart,
  ScrollText,
  FileText,
  ChevronRight,
  AlertTriangle,
  HelpCircle,
  Shield,
  MessageCircleHeart,
  Sparkles,
} from "lucide-react";
import { getMidwifeTraining, type TrainingTopic } from "@/lib/midwifeTraining";

const fadeUp = {
  initial: { opacity: 0, y: 14, filter: "blur(4px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5 } },
};

const TOPIC_META: Record<
  TrainingTopic["id"],
  { icon: typeof Heart; color: string }
> = {
  communication: { icon: Heart, color: "bg-bloom" },
  emotional: { icon: HandHeart, color: "bg-lavender" },
  birthPrep: { icon: Baby, color: "bg-sage" },
  pain: { icon: Leaf, color: "bg-peach" },
  physiology: { icon: ScrollText, color: "bg-bloom" },
};

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 text-xs text-foreground/90 leading-relaxed">
      {items.map((it, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-1.5 w-1 h-1 rounded-full bg-primary shrink-0" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

function TopicCard({ topic }: { topic: TrainingTopic }) {
  const { icon: Icon, color } = TOPIC_META[topic.id];
  return (
    <div className="bg-card rounded-2xl shadow-card overflow-hidden border border-border/40">
      <Accordion type="single" collapsible>
        <AccordionItem value={topic.id} className="border-0">
          <AccordionTrigger className="px-4 py-3 hover:no-underline">
            <div className="flex items-center gap-3 text-start flex-1 min-w-0">
              <div
                className={`${color} w-9 h-9 rounded-full flex items-center justify-center shrink-0`}
              >
                <Icon size={16} className="text-foreground" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground truncate">
                  {topic.title}
                </p>
                <p className="text-[11px] text-muted-foreground line-clamp-1">
                  {topic.subtitle}
                </p>
              </div>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-4 pb-4 pt-0">
            <div className="space-y-3">
              <p className="text-xs text-muted-foreground leading-relaxed italic">
                {topic.intro}
              </p>

              <div className="bg-muted/40 rounded-xl p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-primary mb-2">
                  {topic.principlesTitle}
                </p>
                <BulletList items={topic.principles} />
              </div>

              {topic.phrases && topic.phrases.length > 0 && (
                <div className="bg-bloom/30 rounded-xl p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-foreground/80 mb-2 flex items-center gap-1">
                    <MessageCircleHeart size={12} />
                    {topic.phrasesTitle}
                  </p>
                  <BulletList items={topic.phrases} />
                </div>
              )}

              {topic.sections.length > 0 && (
                <Accordion type="multiple" className="space-y-1.5">
                  {topic.sections.map((s, i) => (
                    <AccordionItem
                      key={i}
                      value={`s-${i}`}
                      className="border border-border/40 rounded-xl bg-background/40 px-3"
                    >
                      <AccordionTrigger className="py-2.5 hover:no-underline text-xs font-medium text-foreground">
                        {s.title}
                      </AccordionTrigger>
                      <AccordionContent className="pb-3 pt-0">
                        <BulletList items={s.items} />
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

export default function MidwifeSpace() {
  const { t, locale } = useApp();
  const content = getMidwifeTraining(locale);

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <BookOpen size={20} className="text-primary" />
          <h1 className="text-lg font-bold font-display text-foreground">
            {t("midwife.title")}
          </h1>
        </div>
      </div>

      <motion.div
        initial="initial"
        animate="animate"
        variants={{ animate: { transition: { staggerChildren: 0.06 } } }}
        className="px-4 pt-4 space-y-4"
      >
        {/* Support & Training — collapsible topic cards */}
        <motion.div variants={fadeUp}>
          <div className="bg-card rounded-2xl shadow-card p-4">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen size={16} className="text-primary" />
              <h2 className="text-sm font-bold font-display text-foreground">
                {t("midwife.training")}
              </h2>
            </div>
            <div className="space-y-2">
              {content.topics.map((topic) => (
                <TopicCard key={topic.id} topic={topic} />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick practice tools */}
        <motion.div variants={fadeUp}>
          <div className="bg-card rounded-2xl shadow-card overflow-hidden">
            <div className="px-4 py-3 flex items-center gap-2 border-b border-border/40">
              <Sparkles size={16} className="text-primary" />
              <h2 className="text-sm font-bold font-display text-foreground">
                {content.quickTools.title}
              </h2>
            </div>
            <Accordion type="multiple" className="px-3 py-3 space-y-1.5">
              <AccordionItem
                value="danger"
                className="border border-border/40 rounded-xl bg-background/40 px-3"
              >
                <AccordionTrigger className="py-2.5 hover:no-underline text-xs font-medium">
                  <span className="flex items-center gap-2">
                    <AlertTriangle size={14} className="text-destructive" />
                    {content.quickTools.dangerSignsTitle}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <BulletList items={content.quickTools.dangerSigns} />
                  <p className="text-[11px] text-muted-foreground mt-2 italic">
                    {content.quickTools.dangerSignsFooter}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="questions"
                className="border border-border/40 rounded-xl bg-background/40 px-3"
              >
                <AccordionTrigger className="py-2.5 hover:no-underline text-xs font-medium">
                  <span className="flex items-center gap-2">
                    <HelpCircle size={14} className="text-primary" />
                    {content.quickTools.consultQuestionsTitle}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <BulletList items={content.quickTools.consultQuestions} />
                  <p className="text-[11px] text-muted-foreground mt-2 italic">
                    {content.quickTools.consultQuestionsFooter}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="triage"
                className="border border-border/40 rounded-xl bg-background/40 px-3"
              >
                <AccordionTrigger className="py-2.5 hover:no-underline text-xs font-medium">
                  <span className="flex items-center gap-2">
                    <Shield size={14} className="text-primary" />
                    {content.quickTools.triageTitle}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3 space-y-2">
                  {content.quickTools.triage.map((g, i) => (
                    <div key={i} className="rounded-lg bg-muted/40 p-2.5">
                      <p className="text-[11px] font-semibold text-foreground mb-1.5">
                        {g.label}
                      </p>
                      <BulletList items={g.items} />
                    </div>
                  ))}
                  <p className="text-[11px] text-muted-foreground italic">
                    {content.quickTools.triageFooter}
                  </p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem
                value="supportive"
                className="border border-border/40 rounded-xl bg-background/40 px-3"
              >
                <AccordionTrigger className="py-2.5 hover:no-underline text-xs font-medium">
                  <span className="flex items-center gap-2">
                    <MessageCircleHeart size={14} className="text-primary" />
                    {content.quickTools.supportiveTitle}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pb-3">
                  <BulletList items={content.quickTools.supportive} />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </motion.div>

        {/* National Protocol */}
        <motion.div variants={fadeUp}>
          <Link to="/admin/protocol/dashboard" className="block">
            <div className="bg-card rounded-2xl shadow-card p-4 hover:shadow-md transition">
              <div className="flex items-center gap-2 mb-3">
                <FileText size={16} className="text-primary" />
                <h2 className="text-sm font-bold font-display text-foreground flex-1">
                  {t("protocol.title")}
                </h2>
                <ChevronRight size={16} className="text-muted-foreground" />
              </div>
              <p className="text-xs text-muted-foreground">{t("protocol.subtitle")}</p>
            </div>
          </Link>
        </motion.div>
      </motion.div>

      <AdminBottomNav />
    </div>
  );
}
