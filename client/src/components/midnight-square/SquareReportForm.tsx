import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useRef, useState } from "react";
import { FiFlag, FiCheck } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { ApiRequestError } from "@/services/api";
import { squareService } from "@/services/square.service";
import type { SquareReportReason } from "@/types/square";

interface SquareReportFormProps {
  postId: number;

  replyId?: number;

  className?: string;
}

const REASONS: {
  value: SquareReportReason;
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

export function SquareReportForm({
  postId,
  replyId,
  className,
}: SquareReportFormProps) {
  const { t: tr, label: localize } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [reason, setReason] = useState<SquareReportReason | "">("");
  const [submitting, setSubmitting] = useState(false);
  const [reported, setReported] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);

  async function handleReport() {
    if (!reason || submittingRef.current) return;

    submittingRef.current = true;

    setSubmitting(true);
    setError("");

    try {
      if (replyId !== undefined) {
        await squareService.reportReply(postId, replyId, reason);
      } else {
        await squareService.reportPost(postId, reason);
      }

      setReported(true);
      setExpanded(false);
    } catch (error: unknown) {
      if (
        error instanceof ApiRequestError &&
        error.code === "SQUARE_ALREADY_REPORTED"
      ) {
        setReported(true);
        setExpanded(false);
      } else {
        setError(
          error instanceof Error
            ? feedbackKey(error)
            : "Unable to submit your report.",
        );
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  if (reported) {
    return (
      <div
        role="status"
        className={cn(
          "flex items-center gap-2",
          "text-xs text-emerald-200",
          className,
        )}
      >
        <FiCheck aria-hidden="true" />
        {tr("Report submitted for review")}
      </div>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <button
        type="button"
        aria-expanded={expanded}
        disabled={submitting}
        onClick={() => {
          setExpanded((previous) => !previous);
        }}
        className={cn(
          "inline-flex items-center gap-2",
          "text-xs text-slate-400",
          "transition-colors hover:text-rose-200",
          "disabled:opacity-50",
        )}
      >
        <FiFlag aria-hidden="true" />

        {replyId !== undefined ? tr("Report reply") : tr("Report discussion")}
      </button>

      {expanded && (
        <div
          className={cn(
            "space-y-3 rounded-xl p-4",
            "border border-rose-300/15",
            "bg-slate-950/50",
          )}
        >
          <label className="block text-sm text-slate-300">
            {tr("Reason for reporting")}
            <select
              value={reason}
              disabled={submitting}
              onChange={(event) => {
                setReason(event.target.value as SquareReportReason | "");
              }}
              className={cn(
                "mt-2 w-full rounded-lg border p-3",
                "border-white/10 bg-slate-900",
                "text-sm text-slate-200",
                "focus:outline-none focus:ring-2",
                "focus:ring-rose-300/20",
              )}
            >
              <option value="">{tr("Choose a reason")}</option>

              {REASONS.map((item) => (
                <option key={item.value} value={item.value}>
                  {localize(item.label)}
                </option>
              ))}
            </select>
          </label>

          <p className="text-xs leading-relaxed text-slate-400">
            {tr("Your report will be reviewed privately. Your identity will not be shown to the author.")}
          </p>

          {error && (
            <p role="alert" className="text-xs text-rose-200">
              {localize(error)}
            </p>
          )}

          <button
            type="button"
            disabled={!reason || submitting}
            onClick={handleReport}
            className={cn(
              "rounded-lg px-4 py-2",
              "bg-rose-300/10 text-sm text-rose-200",
              "transition-colors",
              "hover:bg-rose-300/20",
              "disabled:cursor-not-allowed",
              "disabled:opacity-40",
            )}
          >
            {submitting ? tr("Submitting...") : tr("Submit report")}
          </button>
        </div>
      )}
    </div>
  );
}
