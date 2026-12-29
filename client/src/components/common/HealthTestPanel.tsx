import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { FaServer, FaArrowsRotate } from "react-icons/fa6";
import { cn } from "@/utils/cn";
import { healthService } from "@/services/health.service";
import type { HealthStatus } from "@/types/api";
type TestStatus = "idle" | "loading" | "success" | "error";

type HealthTestPanelProps = {
  className?: string;
};

const statusVariants: Record<TestStatus, string> = {
  idle: "border-white/10",
  loading: "border-warm-light/30",
  success: "border-sage/30",
  error: "border-dusty-rose/30",
};
const statusLabels: Record<TestStatus, string> = {
  idle: "Not Tested",
  loading: "Checking",
  success: "Healthy",
  error: "Unavailable",
};

export default function HealthTestPanel({ className }: HealthTestPanelProps) {
  const { language, t: tr, label: localize } = useTranslation();
  const [status, setStatus] = useState<TestStatus>("idle");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCheck() {
    setStatus("loading");
    setError(null);
    setHealth(null);

    try {
      const result = await healthService.check();

      setHealth(result);
      setStatus("success");
    } catch (err) {
      setStatus("error");

      setError(err instanceof Error ? feedbackKey(err) : "Terjadi kesalahan");
    }
  }

  return (
    <section
      className={cn(
        "rounded-2xl border bg-panel/80 p-5",
        statusVariants[status],
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-pixel text-xl text-starlight">
          <FaServer size={16} />
          {tr("API Health Check")}
        </h2>

        <span
          role="status"
          className={cn(
            "text-xs font-semibold",
            status === "idle" && "text-starlight/50",
            status === "loading" && "text-warm-light",
            status === "success" && "text-sage",
            status === "error" && "text-dusty-rose",
          )}
        >
          {localize(statusLabels[status])}
        </span>
      </div>

      {health && (
        <div className="mt-4 space-y-2 text-sm text-sage">
          <p>Server: {health.server}</p>
          <p>{tr("Database:")} {health.database}</p>

          <p className="text-xs text-starlight/50">
            {tr("Last checked:")}{" "}
            {new Date(health.timestamp).toLocaleTimeString(language)}
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-dusty-rose">
          {localize(error)}
        </p>
      )}

      <button
        type="button"
        onClick={handleCheck}
        disabled={status === "loading"}
        className={cn(
          "mt-4 inline-flex items-center gap-2",
          "rounded-xl px-4 py-2 text-sm font-semibold",
          "bg-warm-light text-midnight",
          "transition-colors hover:bg-dusty-rose",
          "disabled:cursor-not-allowed disabled:opacity-40",
        )}
      >
        <FaArrowsRotate
          size={12}
          className={cn(status === "loading" && "animate-spin")}
        />

        {status === "loading" ? tr("Checking...") : tr("Check API Health")}
      </button>
    </section>
  );
}
