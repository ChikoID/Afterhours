import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { AuthStatus } from "@/components/auth/AuthStatus";

export function ProtectedRoute() {
  const { status } = useAuth();

  const location = useLocation();

  if (status === "checking" || status === "unavailable") {
    return <AuthStatus />;
  }

  if (status === "guest") {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname + location.search + location.hash,
        }}
      />
    );
  }

  return <Outlet />;
}
