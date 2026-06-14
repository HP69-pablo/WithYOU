import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useStaff } from "@/contexts/StaffContext";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff, UserPlus, Stethoscope, HeartPulse } from "lucide-react";
import { StaffRole } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function AdminRegister() {
  const { register } = useStaff();
  const { t } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState<StaffRole>("midwife");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) return;
    if (password.length < 6) { toast.error(t("auth.passwordMin")); return; }
    if (password !== confirmPassword) { toast.error(t("auth.passwordMismatch")); return; }
    setLoading(true);
    try {
      await register(email.trim().toLowerCase(), password, name.trim(), role);
      toast.success(t("admin.registerSuccess"));
      navigate("/admin/patients", { replace: true });
    } catch (err: any) {
      toast.error(err.message || t("admin.registerError"));
    } finally {
      setLoading(false);
    }
  };

  const roles: { value: StaffRole; label: string; icon: any; desc: string }[] = [
    { value: "midwife", label: t("admin.roleMidwife"), icon: HeartPulse, desc: t("admin.midwifeDesc") },
    { value: "doctor", label: t("admin.roleDoctor"), icon: Stethoscope, desc: t("admin.doctorDesc") },
  ];

  return (
    <div className="min-h-screen gradient-hero flex flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-sm"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 mx-auto flex items-center justify-center mb-4">
            <UserPlus size={32} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">{t("admin.register")}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t("admin.registerSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-2xl shadow-card p-6 space-y-4">
          {/* Role Selection */}
          <div className="space-y-2">
            <Label>{t("admin.selectRole")}</Label>
            <div className="grid grid-cols-2 gap-2">
              {roles.map((r) => (
                <button
                  key={r.value}
                  type="button"
                  onClick={() => setRole(r.value)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-sm",
                    role === r.value
                      ? "border-primary bg-primary/5 text-primary"
                      : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30"
                  )}
                >
                  <r.icon size={22} />
                  <span className="font-semibold text-xs">{r.label}</span>
                  <span className="text-[10px] text-center leading-tight opacity-70">{r.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">{t("auth.name")}</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("auth.namePlaceholder")} required maxLength={100} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@example.com" required />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} className="pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
            <Input id="confirmPassword" type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl font-semibold" size="lg">
            <UserPlus size={18} />
            {loading ? t("auth.loading") : t("admin.register")}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {t("admin.hasAccount")}{" "}
          <Link to="/admin/login" className="text-primary font-semibold hover:underline">
            {t("admin.login")}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
