import { useTranslation } from "@/i18n/translation";
import { Suspense, useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router";
import { cn } from "@/utils/cn";
import NightSky from "@/components/common/NightSky";
import GlobalNavigation from "@/components/common/GlobalNavigation";
import SocketTestPanel from "@/components/common/SocketTestPanel";
import HealthTestPanel from "@/components/common/HealthTestPanel";
import ConnectionStatus from "@/components/ui/ConnectionStatus";
import GlobalConnectionNotice from "@/components/common/GlobalConnectionNotice";
import RouteErrorBoundary from "@/components/common/RouteErrorBoundary";
import PageLoading from "@/components/common/PageLoading";
import { useSocket } from "@/hooks/useSocket";

export default function MainLayout() {
  const { t: tr } = useTranslation();
  const { status } = useSocket();
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) return;

    previousPath.current = pathname;
    mainRef.current?.focus({ preventScroll: true });

    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "auto",
    });
  }, [pathname]);

  return (
    <div
      className={cn("relative isolate flex min-h-dvh flex-col", "bg-midnight")}
    >
      <NightSky />

      <a
        href="#main-content"
        className={cn(
          "sr-only focus:not-sr-only",
          "fixed left-4 top-4 z-50 rounded-lg",
          "bg-warm-light px-4 py-3 text-midnight",
        )}
      >
        {tr("Skip to content")}
      </a>

      <GlobalNavigation key={pathname} />

      <main
        ref={mainRef}
        id="main-content"
        tabIndex={-1}
        className={cn(
          "page-container flex-1",
          "py-6 sm:py-10",
        )}
      >
        {import.meta.env.DEV && pathname === "/matrix-lab" && (
          <div className="mb-8 grid gap-4 lg:grid-cols-2">
            <HealthTestPanel />
            <SocketTestPanel />
          </div>
        )}

        <GlobalConnectionNotice status={status} />

        <RouteErrorBoundary key={pathname}>
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </RouteErrorBoundary>
      </main>

      <footer className="border-t border-white/10 bg-midnight/70">
        <div
          className={cn(
            "page-container flex flex-wrap",
            "items-center justify-between gap-4 py-6",
          )}
        >
          <p className="text-xs text-starlight/50">
            AFTERHOURS | Chirha Production
          </p>

          <ConnectionStatus status={status} />
        </div>
      </footer>
    </div>
  );
}
