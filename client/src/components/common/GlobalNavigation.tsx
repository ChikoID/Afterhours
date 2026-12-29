import { LanguageSwitcher } from "@/i18n/LanguageSwitcher";
import { useTranslation } from "@/i18n/translation";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router";
import { FaMoon } from "react-icons/fa6";
import { FiMenu, FiX, FiLogOut, FiUser } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useAuth } from "@/hooks/useAuth";
import { canRequestSignOut } from "@/hooks/useNavigationGuard";
import {
  navigationItems,
  sanctuaryNavigation,
  matrixNavigation,
  type NavigationItem,
} from "@/config/navigation";
import { PixelAvatar } from "@/components/profile/PixelAvatar";

interface NavigationLinkProps {
  item: NavigationItem;
  onClick?: () => void;
  className?: string;
}

function NavigationLink({ item, onClick, className }: NavigationLinkProps) {
  const { label: localize } = useTranslation();
  const Icon = item.icon;

  return (
    <NavLink
      to={item.path}
      end={item.end}
      onClick={onClick}
      className={({ isActive }) =>
        cn(
          "flex min-h-11 items-center gap-2",
          "rounded-xl border px-3 py-2",
          "text-sm transition-colors",
          isActive
            ? "border-lavender/30 bg-lavender/10 text-warm-light"
            : "border-transparent text-muted hover:bg-white/5 hover:text-starlight",
          className,
        )
      }
    >
      <Icon aria-hidden="true" className="shrink-0" />

      <span className="whitespace-nowrap">{localize(item.label)}</span>
    </NavLink>
  );
}

export default function GlobalNavigation() {
  const { t: tr, label: localize } = useTranslation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const logoutPending = useRef(false);

  async function handleLogout() {
    if (logoutPending.current) return;

    if (!canRequestSignOut()) return;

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

  function closeMenu() {
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;

    function handleOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !headerRef.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "sticky top-0 z-40",
        "border-b border-white/10",
        "bg-midnight/95 backdrop-blur-xl",
      )}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closeMenu();
          menuButtonRef.current?.focus();
        }
      }}
    >
      <div className="page-container relative">
        <div className="flex min-h-17 items-center justify-between gap-3">
          <Link
            to="/world"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-2"
          >
            <FaMoon className="shrink-0 text-warm-light" />

            <span
              className={cn(
                "truncate font-pixel text-xl",
                "tracking-wide text-warm-light",
                "sm:text-2xl",
              )}
            >
              AFTERHOURS
            </span>
          </Link>

          <nav
            aria-label={tr("World locations")}
            className="hidden flex-nowrap items-center gap-1 2xl:flex"
          >
            {navigationItems.map((item) => (
              <NavigationLink key={item.id} item={item} />
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <LanguageSwitcher />
            <Link
              to="/profile"
              onClick={closeMenu}
              aria-label={tr("Your profile")}
              className={cn(
                "flex size-11 items-center justify-center",
                "rounded-xl border border-white/10",
                "bg-panel/60 hover:border-lavender/40",
              )}
            >
              <PixelAvatar avatarId={user?.avatar ?? null} size="sm" />
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              aria-label={open ? tr("Close menu") : tr("Open menu")}
              aria-expanded={open}
              aria-controls="global-navigation-menu"
              onClick={() => setOpen((value) => !value)}
              className={cn("ui-button ui-button-secondary", "shrink-0 px-3")}
            >
              {open ? <FiX size={18} /> : <FiMenu size={18} />}

              <span className="hidden text-xs sm:inline">Menu</span>
            </button>
          </div>
        </div>

        {open && (
          <nav
            id="global-navigation-menu"
            aria-label={tr("Navigation menu")}
            className={cn(
              "absolute right-4 top-full",
              "w-[calc(100%-2rem)] max-w-sm",
              "max-h-[75dvh] overflow-y-auto",
              "ui-card p-3 shadow-2xl",
              "bg-panel",
            )}
          >
            <div className="space-y-1 2xl:hidden">
              <p className="px-3 py-2 text-xs text-starlight/50">
                {tr("Explore the world")}
              </p>

              {navigationItems.map((item) => (
                <NavigationLink key={item.id} item={item} onClick={closeMenu} />
              ))}
            </div>

            <div className="my-2 border-t border-white/10 2xl:hidden" />

            <div className="space-y-1">
              <Link
                to="/profile"
                onClick={closeMenu}
                className={cn(
                  "flex items-center gap-3 rounded-xl",
                  "px-3 py-3 text-sm text-starlight/80",
                  "hover:bg-white/5",
                )}
              >
                <FiUser />
                {tr("My Profile")}
              </Link>

              <Link to="/world/commons" onClick={closeMenu} className="ui-button ui-button-secondary w-full text-warm-light">
                Moonlit Commons
              </Link>
              <NavigationLink item={sanctuaryNavigation} onClick={closeMenu} />

              <NavigationLink item={matrixNavigation} onClick={closeMenu} />

              <div className="my-2 border-t border-white/10" />

              <button
                type="button"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3",
                  "rounded-xl px-3 py-2 text-sm",
                  "text-dusty-rose hover:bg-dusty-rose/10",
                  "disabled:opacity-50",
                )}
              >
                <FiLogOut />

                {loggingOut ? tr("Signing out...") : tr("Sign out")}
              </button>
            </div>

            {error && (
              <p role="alert" className="p-3 text-xs text-dusty-rose">
                {localize(error)}
              </p>
            )}
          </nav>
        )}
      </div>
    </header>
  );
}
