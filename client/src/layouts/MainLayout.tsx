import { Link, NavLink, Outlet, useLocation } from "react-router";
import { FaMoon } from "react-icons/fa6";
import { FiGrid } from "react-icons/fi";
import { cn } from "@/utils/cn";

import NightSky from "@/components/common/NightSky";
import { locations } from "@/config/locations";
import SocketTestPanel from "@/components/common/SocketTestPanel";
import HealthTestPanel from "@/components/common/HealthTestPanel";
import ConnectionStatus from "@/components/ui/ConnectionStatus";
import { useSocket } from "@/hooks/useSocket";

export default function MainLayout() {
  const { status } = useSocket();
  const { pathname } = useLocation();

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-midnight">
      <NightSky />

      <header className="border-b border-white/10 bg-midnight/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-6 py-5">
          <Link to="/" className="flex items-center gap-3">
            <FaMoon className="text-warm-light" />

            <span className="font-pixel text-2xl tracking-wider text-warm-light">
              AFTERHOURS
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="flex flex-wrap items-center gap-4 text-sm"
          >
            <NavLink
              to="/world"
              end
              className={({ isActive }) =>
                isActive
                  ? "text-warm-light"
                  : "text-starlight/60 hover:text-warm-light"
              }
            >
              World
            </NavLink>

            {locations.map((location) => (
              <NavLink
                key={location.id}
                to={location.path}
                className={({ isActive }) =>
                  isActive
                    ? "text-warm-light"
                    : "text-starlight/60 hover:text-warm-light"
                }
              >
                {location.name}
              </NavLink>
            ))}

            <NavLink
              to="/matrix-dashboard"
              className={({ isActive }) =>
                cn(
                  "inline-flex items-center gap-2 rounded-lg px-3 py-2",
                  "border transition-colors",
                  isActive
                    ? "border-lavender/30 bg-lavender/10 text-warm-light"
                    : "border-transparent text-starlight/60 hover:text-warm-light",
                )
              }
            >
              <FiGrid size={16} />
              Matrix
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-12">
        {import.meta.env.DEV && pathname === "/matrix-lab" && (
          <div className="mb-8 grid gap-4 lg:grid-cols-2">
            <HealthTestPanel />
            <SocketTestPanel />
          </div>
        )}

        <Outlet />
      </main>

      <footer className="border-t border-white/10 px-6 py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-starlight/50">
            AFTERHOURS — Chirha Production
          </p>

          <ConnectionStatus status={status} />
        </div>
      </footer>
    </div>
  );
}
