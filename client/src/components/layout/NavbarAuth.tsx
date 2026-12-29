import { maskProfanity } from "@afterhours/matrix";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { Link } from "react-router";
import { FiLoader, FiLogOut, FiUser } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useAuth } from "@/hooks/useAuth";
import { PixelAvatar } from "@/components/profile/PixelAvatar";

interface NavbarAuthProps {
  className?: string;
}

export function NavbarAuth({ className }: NavbarAuthProps) {
  const { t: tr, label: localize } = useTranslation();
  const { user, status, logout, refreshSession } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function handleLogout() {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      await logout();
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (status === "checking") {
    return (
      <FiLoader
        aria-label={tr("Checking session")}
        className="motion-safe:animate-spin text-violet-300"
      />
    );
  }

  if (status === "unavailable") {
    return (
      <button
        type="button"
        onClick={() => void refreshSession()}
        className="text-sm text-violet-300"
      >
        {tr("Retry connection")}
      </button>
    );
  }

  if (!user) {
    return (
      <div className={cn("flex items-center gap-2", className)}>
        <Link
          to="/login"
          className={cn(
            "inline-flex items-center gap-2",
            "rounded-xl px-4 py-2",
            "text-sm text-slate-300",
            "hover:bg-white/5",
          )}
        >
          <FiUser />
          {tr("Sign in")}
        </Link>

        <Link
          to="/register"
          className={cn(
            "rounded-xl bg-violet-300",
            "px-4 py-2 text-sm",
            "font-medium text-slate-950",
            "hover:bg-violet-200",
          )}
        >
          {tr("Join")}
        </Link>
      </div>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-3">
        <Link
          to="/profile"
          className={cn(
            "flex min-w-0 items-center gap-2",
            "rounded-xl border border-white/10",
            "bg-white/5 p-2",
            "hover:border-violet-400/40",
          )}
        >
          <PixelAvatar avatarId={user.avatar} size="sm" />

          <span className="hidden max-w-32 truncate text-sm text-slate-200 sm:block">
            {maskProfanity(user.username)}
          </span>
        </Link>

        <button
          type="button"
          aria-label={tr("Sign out")}
          title={tr("Sign out")}
          disabled={loading}
          onClick={() => void handleLogout()}
          className={cn(
            "flex size-10 items-center",
            "justify-center rounded-xl",
            "border border-white/10",
            "text-slate-400 transition-colors",
            "hover:border-rose-400/30",
            "hover:text-rose-300",
            "disabled:opacity-50",
          )}
        >
          {loading ? (
            <FiLoader className="motion-safe:animate-spin" />
          ) : (
            <FiLogOut />
          )}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-300">
          {localize(error)}
        </p>
      )}
    </div>
  );
}
