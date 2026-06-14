import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useStaff } from "@/contexts/StaffContext";
import { useApp } from "@/contexts/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";

export default function AdminLogin() {
  const { login } = useStaff();
  const { t } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    // Super-admin: also authenticate against Firebase using a real backing
    // account so Firestore reads work under proper auth. Auto-create the
    // backing account on first use.
    if (email.trim().toLowerCase() === "admin" && password === "admin123456789") {
      setLoading(true);
      try {
        const SUPER_EMAIL = "admin@withyou.app";
        const SUPER_PASS = "admin123456789";
        const [{ signInWithEmailAndPassword, createUserWithEmailAndPassword }, { auth }, { setSuperAdmin }] =
          await Promise.all([
            import("firebase/auth"),
            import("@/lib/firebase"),
            import("@/lib/superAdminService"),
          ]);
        try {
          await signInWithEmailAndPassword(auth, SUPER_EMAIL, SUPER_PASS);
        } catch (err: any) {
          if (err?.code === "auth/user-not-found" || err?.code === "auth/invalid-credential") {
            await createUserWithEmailAndPassword(auth, SUPER_EMAIL, SUPER_PASS);
          } else {
            throw err;
          }
        }
        setSuperAdmin(true);
        toast.success("Super admin");
        navigate("/admin/super", { replace: true });
      } catch (err: any) {
        toast.error(err?.message || "Super admin sign-in failed");
      } finally {
        setLoading(false);
      }
      return;
    }
    setLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
      toast.success(t("admin.loginSuccess"));
      navigate("/admin/patients", { replace: true });
    } catch (err: any) {
      toast.error(err.message || t("admin.loginError"));
    } finally {
      setLoading(false);
    }
  };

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
            <ShieldCheck size={32} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold font-display text-foreground">{t("admin.login")}</h1>
          <p className="text-muted-foreground text-sm mt-1">{t("admin.loginSubtitle")}</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-card rounded-2xl shadow-card p-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input id="email" type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="staff@example.com" required autoComplete="email" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} autoComplete="current-password" className="pr-10" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl font-semibold" size="lg">
            <ShieldCheck size={18} />
            {loading ? t("auth.loading") : t("admin.login")}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          {t("admin.noAccount")}{" "}
          <Link to="/admin/register" className="text-primary font-semibold hover:underline">
            {t("admin.register")}
          </Link>
        </p>
        <p className="text-center text-sm text-muted-foreground mt-2">
          <Link to="/login" className="text-muted-foreground hover:text-primary hover:underline">
            ← {t("admin.backToPatient")}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
