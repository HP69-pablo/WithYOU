import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApp } from "@/contexts/AppContext";
import Landing from "./Landing";

export default function Index() {
  const { ddr } = useApp();
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user && user.profileCompleted && ddr) navigate("/dashboard", { replace: true });
  }, [ddr, user, navigate]);

  if (user && user.profileCompleted && ddr) return null;
  return <Landing />;
}
