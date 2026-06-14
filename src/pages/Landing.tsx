import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  Stethoscope,
  Brain,
  CalendarClock,
  Sparkles,
  Baby,
  Shield,
  HeartPulse,
  Smile,
  UserPlus,
  Activity,
  Users,
  Menu,
  X,
  ArrowRight,
  Check,
} from "lucide-react";
import { useState } from "react";
import { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

import heroMom from "@/assets/hero-mom.jpg";
import doctorImg from "@/assets/doctor-portrait.jpg";
import wellnessImg from "@/assets/wellness-mom.jpg";
import midwifeImg from "@/assets/midwife-care.jpg";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
};

export default function Landing() {
  const { t, locale, setLocale } = useApp();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { label: t("landing.nav.home"), href: "#home" },
    { label: t("landing.nav.features"), href: "#features" },
    { label: t("landing.nav.howItWorks"), href: "#how" },
    { label: t("landing.nav.contact"), href: "#contact" },
  ];

  const features = [
    {
      icon: BarChart3,
      title: t("landing.features.dashboard"),
      desc: t("landing.features.dashboardDesc"),
      color: "bg-bloom",
    },
    {
      icon: Stethoscope,
      title: t("landing.features.medical"),
      desc: t("landing.features.medicalDesc"),
      color: "bg-sage",
    },
    { icon: Brain, title: t("landing.features.mental"), desc: t("landing.features.mentalDesc"), color: "bg-lavender" },
    {
      icon: CalendarClock,
      title: t("landing.features.appointments"),
      desc: t("landing.features.appointmentsDesc"),
      color: "bg-peach",
    },
    { icon: Sparkles, title: t("landing.features.ai"), desc: t("landing.features.aiDesc"), color: "bg-warm" },
    { icon: Baby, title: t("landing.features.prep"), desc: t("landing.features.prepDesc"), color: "bg-bloom" },
  ];

  const steps = [
    { num: "01", icon: UserPlus, title: t("landing.how.step1"), desc: t("landing.how.step1Desc") },
    { num: "02", icon: Activity, title: t("landing.how.step2"), desc: t("landing.how.step2Desc") },
    { num: "03", icon: Users, title: t("landing.how.step3"), desc: t("landing.how.step3Desc") },
  ];

  const trustItems = [
    { icon: Shield, title: t("landing.trust.secure"), desc: t("landing.trust.secureDesc") },
    { icon: HeartPulse, title: t("landing.trust.medical"), desc: t("landing.trust.medicalDesc") },
    { icon: Smile, title: t("landing.trust.easy"), desc: t("landing.trust.easyDesc") },
  ];

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* ─── NAVBAR ─── */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">
          <button onClick={() => scrollTo("#home")} className="flex items-center gap-2.5">
            <span className="text-2xl">🌸</span>
            <span className="text-xl font-bold font-display text-foreground tracking-tight">With You</span>
          </button>

          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-3">
            <Button
              variant="ghost"
              onClick={() => navigate("/login")}
              className="rounded-full text-sm font-semibold px-6 h-10 bg-foreground text-background hover:bg-foreground/90"
            >
              {t("landing.login")}
            </Button>
            <Button onClick={() => navigate("/register")} className="rounded-full text-sm font-semibold px-6 h-10">
              {t("landing.getStarted")}
            </Button>
          </div>

          <button className="md:hidden p-2 text-foreground" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-card border-b border-border px-6 pb-5 space-y-3"
          >
            {navLinks.map((link) => (
              <button
                key={link.href}
                onClick={() => scrollTo(link.href)}
                className="block w-full text-left text-sm font-medium text-muted-foreground hover:text-foreground py-2"
              >
                {link.label}
              </button>
            ))}
            <div className="flex gap-2 pt-2">
              <Button variant="outline" onClick={() => navigate("/login")} className="flex-1 rounded-full text-sm">
                {t("landing.login")}
              </Button>
              <Button onClick={() => navigate("/register")} className="flex-1 rounded-full text-sm">
                {t("landing.getStarted")}
              </Button>
            </div>
          </motion.div>
        )}
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section id="home" className="pt-28 pb-16 sm:pt-36 sm:pb-28 lg:pt-40 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left: Text */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6 lg:space-y-8"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-bloom text-bloom-foreground text-xs font-semibold">
              <span className="text-sm">🌸</span>
              {t("landing.hero.badge") || "Your Pregnancy Journey Starts Here"}
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-display text-foreground leading-[1.1] tracking-tight">
              {t("landing.hero.title").split(" ").slice(0, -1).join(" ")}{" "}
              <span className="text-primary">{t("landing.hero.title").split(" ").slice(-1)}</span>
            </h1>

            <p className="text-lg sm:text-xl text-muted-foreground leading-relaxed max-w-lg">
              {t("landing.hero.subtitle")}
            </p>

            <p className="text-sm text-muted-foreground/70 max-w-md leading-relaxed">{t("landing.hero.desc")}</p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Button
                onClick={() => navigate("/register")}
                size="lg"
                className="rounded-full px-8 h-13 text-base font-semibold gap-2 group"
              >
                {t("landing.getStarted")}
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={() => scrollTo("#features")}
                className="rounded-full px-8 h-13 text-base font-semibold border-2"
              >
                {t("landing.hero.learnMore")}
              </Button>
            </div>

            {/* Social proof */}
            <div className="flex items-center gap-4 pt-4">
              <div className="flex -space-x-2">
                {[heroMom, doctorImg, midwifeImg].map((src, i) => (
                  <div key={i} className="w-9 h-9 rounded-full border-2 border-background overflow-hidden">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-bold text-foreground">+500</span>{" "}
                {t("landing.hero.socialProof") || "mothers trust With You"}
              </p>
            </div>
          </motion.div>

          {/* Right: Creative Visual — IT Hub style blob with floating images */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex items-center justify-center"
          >
            {/* Large primary blob */}
            <div className="relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] lg:w-[480px] lg:h-[480px]">
              {/* Background blob shape */}
              <div className="absolute inset-0 rounded-full bg-primary/20" />
              <div className="absolute inset-4 rounded-full bg-primary/30" />
              <div className="absolute inset-10 rounded-full bg-primary/15 overflow-hidden">
                <img src={heroMom} alt="Happy mother" className="w-full h-full object-cover" />
              </div>

              {/* Floating image bubbles */}
              <motion.div
                animate={{ y: [-5, 5, -5] }}
                transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                className="absolute -top-2 right-4 sm:right-2 w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-background shadow-soft"
              >
                <img src={doctorImg} alt="Doctor" className="w-full h-full object-cover" loading="lazy" />
              </motion.div>

              <motion.div
                animate={{ y: [5, -5, 5] }}
                transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                className="absolute bottom-4 -left-4 sm:-left-6 w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-4 border-background shadow-soft"
              >
                <img src={midwifeImg} alt="Midwife" className="w-full h-full object-cover" loading="lazy" />
              </motion.div>

              <motion.div
                animate={{ y: [-3, 7, -3] }}
                transition={{ repeat: Infinity, duration: 4.5, ease: "easeInOut" }}
                className="absolute -bottom-2 right-6 sm:right-4 w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 border-background shadow-soft"
              >
                <img src={wellnessImg} alt="Wellness" className="w-full h-full object-cover" loading="lazy" />
              </motion.div>

              {/* Floating stat card */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.5 }}
                className="absolute top-1/2 -right-6 sm:-right-10 -translate-y-1/2 bg-card rounded-2xl shadow-card p-3 sm:p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-bloom flex items-center justify-center">
                    <HeartPulse size={18} className="text-bloom-foreground" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">Week 24</p>
                    <p className="text-[10px] text-muted-foreground">Baby is healthy ❤️</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-20 sm:py-28 gradient-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="text-center mb-14 sm:mb-20 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
              {t("landing.nav.features")}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-foreground leading-tight">
              {t("landing.features.title")}
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.5 }}
                  className="bg-card rounded-2xl shadow-card p-7 hover:shadow-soft transition-all duration-300 group hover:-translate-y-1"
                >
                  <div className={cn("w-14 h-14 rounded-2xl flex items-center justify-center mb-5", f.color)}>
                    <Icon size={24} className="text-foreground/70" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-foreground mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section id="how" className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="text-center mb-14 sm:mb-20 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
              {t("landing.nav.howItWorks")}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-foreground leading-tight">
              {t("landing.how.title")}
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-10 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-14 left-[20%] right-[20%] h-0.5 bg-border" />

            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15, duration: 0.5 }}
                  className="text-center relative"
                >
                  <div className="relative mx-auto w-28 h-28 rounded-full bg-bloom/50 flex items-center justify-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-bloom flex items-center justify-center">
                      <Icon size={30} className="text-bloom-foreground" />
                    </div>
                    <span className="absolute -top-1 -right-1 w-9 h-9 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shadow-soft">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold font-display text-foreground mb-3">{step.title}</h3>
                  <p className="text-sm text-muted-foreground max-w-[280px] mx-auto leading-relaxed">{step.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── TRUST ─── */}
      <section className="py-20 sm:py-28 gradient-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="text-center mb-14 max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
              {t("landing.trust.title")}
            </p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-foreground leading-tight">
              {t("landing.trust.title")}
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {trustItems.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.12, duration: 0.5 }}
                  className="bg-card rounded-2xl shadow-card p-8 text-center hover:shadow-soft transition-all duration-300"
                >
                  <div className="w-16 h-16 rounded-full bg-lavender mx-auto flex items-center justify-center mb-5">
                    <Icon size={28} className="text-lavender-foreground" />
                  </div>
                  <h3 className="text-lg font-bold font-display text-foreground mb-3">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── IMAGE GALLERY ─── */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="text-center mb-14 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold font-display text-foreground">
              {t("landing.gallery.title") || "A Caring Experience"}
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { src: heroMom, alt: "Happy mother", span: "sm:col-span-2 sm:row-span-2" },
              { src: doctorImg, alt: "Healthcare professional", span: "" },
              { src: wellnessImg, alt: "Wellness & self-care", span: "" },
              { src: midwifeImg, alt: "Midwife support", span: "sm:col-span-2" },
            ].map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className={cn("rounded-2xl overflow-hidden shadow-card aspect-square", img.span)}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  loading="lazy"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-20 sm:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <motion.div
            {...fadeUp}
            className="relative rounded-3xl gradient-hero overflow-hidden px-8 py-16 sm:px-16 sm:py-20 text-center"
          >
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <div className="text-5xl mb-2">🌸</div>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-foreground leading-tight">
                {t("landing.cta.title")}
              </h2>
              <p className="text-muted-foreground text-lg max-w-md mx-auto">{t("landing.hero.desc")}</p>
              <Button
                onClick={() => navigate("/register")}
                size="lg"
                className="rounded-full px-10 h-14 text-lg font-semibold gap-2 group"
              >
                {t("landing.cta.button")}
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer id="contact" className="border-t border-border bg-card py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid sm:grid-cols-3 gap-8 items-center">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🌸</span>
              <span className="text-lg font-bold font-display text-foreground">With You</span>
            </div>

            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <button className="hover:text-foreground transition-colors">{t("landing.footer.about")}</button>
              <button className="hover:text-foreground transition-colors">{t("landing.footer.privacy")}</button>
              <button className="hover:text-foreground transition-colors">{t("landing.footer.contact")}</button>
            </div>

            <div className="flex items-center justify-end gap-1">
              {(["en", "fr", "ar"] as Locale[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLocale(l)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold transition-colors",
                    locale === l
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted",
                  )}
                >
                  {l === "en" ? "English" : l === "fr" ? "Français" : "عربي"}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-border text-center text-[11px] text-muted-foreground/70 space-y-1.5 leading-relaxed">
            <p>
              © {new Date().getFullYear()} With You. {t("landing.footer.rights")}.
            </p>
            <p>
              Developed by <span className="text-foreground/80 font-medium">Adel Bessaoudi</span> ·All thanks to
              Creators & Concept Developers : Boukhalfa Hiba Chaima, Larbi Nour El Houda 🌸
            </p>
            <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <a href="mailto:adelrwib@gmail.com" className="hover:text-primary transition-colors">
                adelrwib@gmail.com
              </a>
              <span aria-hidden>·</span>
              <a
                href="https://wa.me/213663827125"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                WhatsApp +213 663 827 125
              </a>
              <span aria-hidden>·</span>
              <a
                href="https://www.facebook.com/adel.bessaoudi.2025"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                Facebook: Adel Bessaoudi
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
