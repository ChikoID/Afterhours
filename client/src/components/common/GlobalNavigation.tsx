import { useRef, useState } from "react";
import { Link, NavLink } from "react-router";

import { FaMoon } from "react-icons/fa6";
import { FiMenu, FiX, FiLogOut } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { useAuth } from "@/hooks/useAuth";

import { navigationItems } from "@/config/navigation";

import { PixelAvatar } from "@/components/profile/PixelAvatar";

export default function GlobalNavigation() {
  const { user, logout } = useAuth();

  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const logoutPending = useRef(false);

  async function handleLogout() {
    if (logoutPending.current) return;

    logoutPending.current = true;

    setLoggingOut(true);
    setError("");

    try {
      await logout();
    } catch {
      setError("Unable to sign out. Please try again.");
    } finally {
      logoutPending.current = false;
      setLoggingOut(false);
    }
  }

  return (
    <header
      className={cn(
        "relative z-30 border-b border-white/10",
        "bg-midnight/95 backdrop-blur-xl",
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButtonRef.current?.focus();
        }
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex min-h-17 items-center justify-between gap-3">
          <Link to="/world" className="flex min-w-0 items-center gap-2">
            <FaMoon className="shrink-0 text-lg text-warm-light sm:text-xl" />

            <span className={cn(
              "truncate font-pixel text-lg tracking-wide",
              "text-warm-light min-[400px]:text-xl sm:text-2xl",
            )}>
              AFTERHOURS
            </span>
          </Link>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/profile"
              aria-label="Your profile"
              className={cn(
                "flex min-w-0 items-center gap-2 rounded-xl",
                "border border-white/10 bg-panel/60 p-1.5",
                "hover:border-lavender/40 sm:pr-3",
              )}
            >
              <PixelAvatar avatarId={user?.avatar ?? null} size="sm" />

              <span className="hidden max-w-36 truncate text-sm text-starlight/80 sm:block">
                {user?.username ?? "Your profile"}
              </span>
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={open ? "Close navigation" : "Open navigation"}
              aria-expanded={open}
              aria-controls="global-navigation"
              onClick={() => setOpen((value) => !value)}
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-xl",
                "border border-white/10 bg-panel text-starlight",
                "lg:hidden",
              )}
            >
              {open ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        <nav
          id="global-navigation"
          aria-label="Main navigation"
          className={cn(
            "gap-2 border-t border-white/5 py-3",
            "lg:flex lg:flex-wrap lg:items-center",
            open
              ? "grid grid-cols-1 min-[420px]:grid-cols-2"
              : "hidden",
          )}
        >
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.id}
                to={item.path}
                end={item.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-11 min-w-0 items-center gap-2 rounded-xl",
                    "border px-3 py-2.5 text-sm transition-colors",
                    isActive
                      ? "border-lavender/25 bg-lavender/10 text-warm-light"
                      : "border-transparent text-starlight/65 hover:bg-white/5 hover:text-starlight",
                  )
                }
              >
                <Icon className="shrink-0" size={15} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          <button
            type="button"
            onClick={() => void handleLogout()}
            disabled={loggingOut}
            className={cn(
              "flex items-center gap-2 rounded-xl px-3 py-2.5",
              "text-sm text-dusty-rose transition-colors",
              "hover:bg-dusty-rose/10 disabled:opacity-40",
              "lg:ml-auto",
            )}
          >
            <FiLogOut size={15} />

            {loggingOut ? "Signing out…" : "Sign out"}
          </button>
        </nav>

        {error && (
          <p role="alert" className="pb-3 text-sm text-dusty-rose">
            {error}
          </p>
        )}
      </div>
    </header>
  );
}
