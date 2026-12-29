import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { FiFlag } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { lanternService } from "@/services/lantern.service";
import type { ReportReason } from "@/types/lantern-lake";

interface ReportLanternFormProps {
  storyId: number;
  onReported: () => void;
  className?: string;
}

const REASONS: {
  value: ReportReason;
  label: string;
}[] = [
  {
    value: "privacy",
    label: "Personal or identifying information",
  },
  {
    value: "harassment",
    label: "Harassment or bullying",
  },
  {
    value: "unsafe",
    label: "Harmful or dangerous content",
  },
  {
    value: "other",
    label: "Other concerns",
  },
];

export default function ReportLanternForm({
  storyId,
  onReported,
  className,
}: ReportLanternFormProps) {
  const { t: tr, label: localize } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState<ReportReason>("privacy");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleReport() {
    if (submitting) return;

    setSubmitting(true);
    setError("");

    try {
      await lanternService.report(storyId, reason);

      onReported();
    } catch (error) {
      setError(
        error instanceof Error ? feedbackKey(error) : "Unable to submit report.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
        className={cn(
          "inline-flex items-center gap-2",
          "text-xs text-slate-400",
          "transition-colors hover:text-rose-200",
        )}
      >
        <FiFlag aria-hidden="true" />
        {tr("Report this lantern")}
      </button>

      {expanded && (
        <div
          className={cn(
            "space-y-3 rounded-xl p-4",
            "border border-white/10 bg-slate-950/50",
          )}
        >
          <label className="block text-sm text-slate-300">
            {tr("Reason for reporting")}
            <select
              value={reason}
              onChange={(event) =>
                setReason(event.target.value as ReportReason)
              }
              disabled={submitting}
              className={cn(
                "mt-2 w-full rounded-lg border p-2",
                "border-white/10 bg-slate-900",
                "text-sm text-slate-200",
              )}
            >
              {REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {localize(item.label)}
                </option>
              ))}
            </select>
          </label>

          {error && (
            <p role="alert" className="text-xs text-rose-300">
              {localize(error)}
            </p>
          )}

          <button
            type="button"
            onClick={handleReport}
            disabled={submitting}
            className={cn(
              "rounded-lg px-4 py-2",
              "bg-rose-400/15 text-sm text-rose-200",
              "hover:bg-rose-400/25",
              "disabled:opacity-50",
            )}
          >
            {submitting ? tr("Submitting...") : tr("Submit report")}
          </button>
        </div>
      )}
    </div>
  );
}
