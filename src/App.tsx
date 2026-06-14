import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AppProvider } from "@/contexts/AppContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { StaffProvider, useStaff } from "@/contexts/StaffContext";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Timeline from "./pages/Timeline";
import Tips from "./pages/Tips";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import Register from "./pages/Register";
import CompleteProfile from "./pages/CompleteProfile";
import NotFound from "./pages/NotFound";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminRegister from "./pages/admin/AdminRegister";
import PatientList from "./pages/admin/PatientList";
import PatientProfile from "./pages/admin/PatientProfile";
import ConsultationHistory from "./pages/admin/ConsultationHistory";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminAppointments from "./pages/admin/AdminAppointments";
import MidwifeSpace from "./pages/admin/MidwifeSpace";
import ProtocolHub from "./pages/admin/protocol/ProtocolHub";
import ProtocolNewFile from "./pages/admin/protocol/ProtocolNewFile";
import ProtocolFileDetail from "./pages/admin/protocol/ProtocolFileDetail";
import ProtocolAlerts from "./pages/admin/protocol/ProtocolAlerts";
import ProtocolDashboard from "./pages/admin/protocol/ProtocolDashboard";
import SuperAdminDashboard from "./pages/admin/SuperAdminDashboard";
import { RedAlertOverlay } from "./components/protocol/RedAlertOverlay";
import { PregnancyChatbot } from "./components/PregnancyChatbot";

import Appointments from "./pages/Appointments";
import PregnancyCalendar from "./pages/PregnancyCalendar";
import Notifications from "./pages/Notifications";
import GuideHub from "./pages/guide/GuideHub";
import GuideTests from "./pages/guide/Tests";
import GuideSymptoms from "./pages/guide/Symptoms";
import GuideAppointmentPrep from "./pages/guide/AppointmentPrep";
import GuideConditions from "./pages/guide/Conditions";
import GuideDailyAdvice from "./pages/guide/DailyAdvice";
import GuideStructures from "./pages/guide/Structures";
import GuideBreastfeeding from "./pages/guide/Breastfeeding";
import GuidePostpartum from "./pages/guide/Postpartum";
const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen gradient-hero flex items-center justify-center"><div className="text-4xl">🌸</div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!user.profileCompleted) return <Navigate to="/complete-profile" replace />;
  return <>{children}</>;
}

function OnboardingRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen gradient-hero flex items-center justify-center"><div className="text-4xl">🌸</div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.profileCompleted) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user && user.profileCompleted) return <Navigate to="/dashboard" replace />;
  if (user && !user.profileCompleted) return <Navigate to="/complete-profile" replace />;
  return <>{children}</>;
}

function GuestOrAuthRoute({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
  const { staff, loading } = useStaff();
  if (loading) return <div className="min-h-screen gradient-hero flex items-center justify-center"><div className="text-4xl">🩺</div></div>;
  if (!staff) return <Navigate to="/admin/login" replace />;
  return <>{children}</>;
}

function AdminPublicRoute({ children }: { children: React.ReactNode }) {
  const { staff, loading } = useStaff();
  if (loading) return null;
  if (staff) return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <AuthProvider>
            <StaffProvider>
              <AppProvider>
                <Routes>
                  <Route path="/" element={<PublicRoute><Index /></PublicRoute>} />
                  <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
                  <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
                  <Route path="/complete-profile" element={<OnboardingRoute><CompleteProfile /></OnboardingRoute>} />
                  <Route path="/dashboard" element={<GuestOrAuthRoute><Dashboard /></GuestOrAuthRoute>} />
                  <Route path="/timeline" element={<ProtectedRoute><Timeline /></ProtectedRoute>} />
                  <Route path="/tips" element={<GuestOrAuthRoute><Tips /></GuestOrAuthRoute>} />
                  
                  <Route path="/appointments" element={<ProtectedRoute><Appointments /></ProtectedRoute>} />
                  <Route path="/calendar" element={<ProtectedRoute><PregnancyCalendar /></ProtectedRoute>} />
                  <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
                  <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                  <Route path="/guide" element={<GuestOrAuthRoute><GuideHub /></GuestOrAuthRoute>} />
                  <Route path="/guide/tests" element={<GuestOrAuthRoute><GuideTests /></GuestOrAuthRoute>} />
                  <Route path="/guide/symptoms" element={<GuestOrAuthRoute><GuideSymptoms /></GuestOrAuthRoute>} />
                  <Route path="/guide/appointment-prep" element={<GuestOrAuthRoute><GuideAppointmentPrep /></GuestOrAuthRoute>} />
                  <Route path="/guide/conditions" element={<GuestOrAuthRoute><GuideConditions /></GuestOrAuthRoute>} />
                  <Route path="/guide/daily" element={<GuestOrAuthRoute><GuideDailyAdvice /></GuestOrAuthRoute>} />
                  <Route path="/guide/structures" element={<GuestOrAuthRoute><GuideStructures /></GuestOrAuthRoute>} />
                  <Route path="/guide/breastfeeding" element={<GuestOrAuthRoute><GuideBreastfeeding /></GuestOrAuthRoute>} />
                  <Route path="/guide/postpartum" element={<GuestOrAuthRoute><GuidePostpartum /></GuestOrAuthRoute>} />
                  <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                  {/* Admin routes */}
                  <Route path="/admin/login" element={<AdminPublicRoute><AdminLogin /></AdminPublicRoute>} />
                  <Route path="/admin/super" element={<SuperAdminDashboard />} />
                  <Route path="/admin/register" element={<AdminPublicRoute><AdminRegister /></AdminPublicRoute>} />
                  <Route path="/admin/dashboard" element={<AdminProtectedRoute><AdminDashboard /></AdminProtectedRoute>} />
                  <Route path="/admin/patients" element={<AdminProtectedRoute><PatientList /></AdminProtectedRoute>} />
                  <Route path="/admin/appointments" element={<AdminProtectedRoute><AdminAppointments /></AdminProtectedRoute>} />
                  <Route path="/admin/settings" element={<AdminProtectedRoute><AdminSettings /></AdminProtectedRoute>} />
                  <Route path="/admin/midwife-space" element={<AdminProtectedRoute><MidwifeSpace /></AdminProtectedRoute>} />
                  <Route path="/admin/protocol" element={<AdminProtectedRoute><ProtocolHub /></AdminProtectedRoute>} />
                  <Route path="/admin/protocol/dashboard" element={<AdminProtectedRoute><ProtocolDashboard /></AdminProtectedRoute>} />
                  <Route path="/admin/protocol/alerts" element={<AdminProtectedRoute><ProtocolAlerts /></AdminProtectedRoute>} />
                  <Route path="/admin/protocol/new" element={<AdminProtectedRoute><ProtocolNewFile /></AdminProtectedRoute>} />
                  <Route path="/admin/protocol/file/:id" element={<AdminProtectedRoute><ProtocolFileDetail /></AdminProtectedRoute>} />
                  <Route path="/admin/patient/:id" element={<AdminProtectedRoute><PatientProfile /></AdminProtectedRoute>} />
                  <Route path="/admin/patient/:id/history" element={<AdminProtectedRoute><ConsultationHistory /></AdminProtectedRoute>} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <RedAlertOverlay />
                <PregnancyChatbot />
              </AppProvider>
            </StaffProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
