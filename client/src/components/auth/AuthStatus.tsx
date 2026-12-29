import { useTranslation } from "@/i18n/translation";
import { FiLoader, FiRefreshCw, FiWifiOff } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useAuth } from "@/hooks/useAuth";

export function AuthStatus() {
  const { t: tr } = useTranslation();
  const { status, refreshSession } = useAuth();
  const unavailable = status === "unavailable";

  return (
    <main
      className={cn(
        "flex min-h-[60vh] items-center",
        "justify-center px-6",
        "text-center",
      )}
    >
      <div className="max-w-sm space-y-4">
        <div
          className={cn(
            "mx-auto flex size-16 items-center",
            "justify-center rounded-2xl",
            "bg-violet-400/10 text-violet-300",
          )}
        >
          {unavailable ? (
            <FiWifiOff size={28} />
          ) : (
            <FiLoader size={28} className="motion-safe:animate-spin" />
          )}
        </div>

        <h1 className="text-xl font-semibold text-violet-100">
          {unavailable
            ? tr("Connection unavailable")
            : tr("Finding your little corner...")}
        </h1>

        <p role="status" className="text-sm text-slate-400">
          {unavailable
            ? tr("We couldn't verify your session. Please try again.")
            : tr("Please wait while we check your session.")}
        </p>

        {unavailable && (
          <button
            type="button"
            onClick={() => void refreshSession()}
            className={cn(
              "inline-flex items-center gap-2",
              "rounded-xl bg-violet-300",
              "px-5 py-2.5 font-medium",
              "text-slate-950 hover:bg-violet-200",
            )}
          >
            <FiRefreshCw />
            {tr("Try again")}
          </button>
        )}
      </div>
    </main>
  );
}
