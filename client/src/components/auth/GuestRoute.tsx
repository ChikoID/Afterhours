import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AuthStatus } from "@/components/auth/AuthStatus";
import { getAuthRedirect } from "@/utils/authRedirect";

export function GuestRoute() {
  const { status } = useAuth();

  const location = useLocation();

  if (status === "checking" || status === "unavailable") {
    return <AuthStatus />;
  }

  if (status === "authenticated") {
    return <Navigate to={getAuthRedirect(location.state)} replace />;
  }

  return <Outlet />;
}
