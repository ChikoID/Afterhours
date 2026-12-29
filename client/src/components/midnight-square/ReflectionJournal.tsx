import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useRef, useState } from "react";
import {
  FiBookOpen,
  FiMessageSquare,
  FiMessageCircle,
  FiArchive,
  FiRefreshCw,
} from "react-icons/fi";
import { cn } from "@/utils/cn";
import { squareService } from "@/services/square.service";
import { useSquareContributions } from "@/hooks/useSquareContributions";
import { PerspectiveSummary } from "@/components/midnight-square/PerspectiveSummary";
import { SquareThread } from "@/components/midnight-square/SquareThread";
import type {
  SquareContributionKind,
  SquareContribution,
} from "@/types/square";

interface ReflectionJournalProps {
  className?: string;
}

const actionClass = cn(
  "inline-flex items-center gap-2",
  "rounded-xl border border-white/10",
  "px-4 py-2 text-xs text-slate-300",
  "transition-colors hover:bg-white/5",
  "disabled:opacity-40",
);

function ContributionPanel({ kind }: { kind: SquareContributionKind }) {
  const { language, t: tr, label: localize } = useTranslation();
  const journal = useSquareContributions(kind);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const withdrawingRef = useRef(false);

  async function handleWithdraw(item: SquareContribution) {
    if (withdrawingRef.current || confirmId !== item.id) {
      return;
    }

    withdrawingRef.current = true;

    setWithdrawing(true);
    setError("");
    setNotice("");

    try {
      await squareService.withdrawContribution(kind, item.id);

      setConfirmId(null);

      setNotice("Your contribution has been withdrawn.");

      journal.reload();
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? feedbackKey(error)
          : "Unable to withdraw contribution.",
      );

      journal.reload();
    } finally {
      withdrawingRef.current = false;

      setWithdrawing(false);
    }
  }

  return (
    <section
      aria-label={tr("Personal contributions")}
      aria-busy={journal.loading}
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-rose-100">
          {kind === "posts" ? tr("My Discussions") : tr("My Replies")}
        </h3>

        <button
          type="button"
          aria-label={tr("Refresh journal")}
          disabled={journal.loading || withdrawing}
          onClick={journal.reload}
          className={actionClass}
        >
          <FiRefreshCw aria-hidden="true" />
        </button>
      </div>

      {notice && (
        <p role="status" className="text-xs text-emerald-200">
          {localize(notice)}
        </p>
      )}

      {(error || journal.error) && (
        <p role="alert" className="text-sm text-rose-200">
          {localize(error || journal.error || "")}
        </p>
      )}

      {journal.loading && (
        <p role="status" className="py-8 text-center text-sm text-slate-400">
          {tr("Retrieving your reflections...")}
        </p>
      )}

      {!journal.loading && !journal.error && journal.items.length === 0 && (
        <div
          className={cn(
            "space-y-3 rounded-2xl",
            "border border-dashed",
            "border-white/10 p-8 text-center",
          )}
        >
          <FiBookOpen
            aria-hidden="true"
            className="mx-auto size-8 text-rose-300/40"
          />

          <p className="text-sm text-slate-400">
            {tr("No contributions on this page yet.")}
          </p>
        </div>
      )}

      {journal.items.map((item) => (
        <article
          key={item.id}
          className={cn(
            "space-y-4 rounded-2xl",
            "border border-white/10",
            "bg-slate-950/40 p-5",
          )}
        >
          <header className="flex flex-wrap items-center justify-between gap-3">
            <time dateTime={item.createdAt} className="text-xs text-slate-500">
              {new Intl.DateTimeFormat(language, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(item.createdAt))}
            </time>

            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs",

                item.publiclyVisible
                  ? "bg-emerald-300/10 text-emerald-200"
                  : "bg-amber-300/10 text-amber-200",
              )}
            >
              {item.publiclyVisible
                ? tr("Published")
                : item.moderationStatus === "hidden"
                  ? tr("Hidden")
                  : tr("Discussion unavailable")}
            </span>
          </header>

          <h4 className="wrap-break-word font-semibold text-slate-100">
            {kind === "posts"
              ? item.title
              : item.title
                ? tr("In response to: {title}", { title: item.title })
                : tr("Previous discussion unavailable")}
          </h4>

          <p
            className={cn(
              "whitespace-pre-wrap wrap-break-word",
              "text-sm leading-7 text-slate-300",
            )}
          >
            {item.content}
          </p>

          {item.perspective && (
            <PerspectiveSummary perspective={item.perspective} />
          )}

          {item.publiclyVisible && <SquareThread postId={item.postId} />}

          {confirmId === item.id ? (
            <div
              className={cn(
                "space-y-3 rounded-xl p-4",
                "border border-rose-300/15",
                "bg-rose-300/5",
              )}
            >
              <p className="text-sm text-rose-100">
                {tr("Withdraw this contribution?")}
              </p>

              <p className="text-xs leading-relaxed text-slate-400">
                {tr("This will remove it from public discussions and your journal.")}
                {kind === "posts" &&
                  " " + tr("Its discussion thread will also become unavailable.")}
              </p>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={withdrawing}
                  onClick={() => {
                    setConfirmId(null);
                  }}
                  className={actionClass}
                >
                  {tr("Cancel")}
                </button>

                <button
                  type="button"
                  disabled={withdrawing}
                  onClick={() => {
                    void handleWithdraw(item);
                  }}
                  className={cn(
                    "rounded-xl px-4 py-2",
                    "bg-rose-300/15",
                    "text-xs text-rose-200",
                    "hover:bg-rose-300/25",
                    "disabled:opacity-40",
                  )}
                >
                  {withdrawing ? tr("Withdrawing...") : tr("Confirm withdrawal")}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={withdrawing}
              onClick={() => {
                setConfirmId(item.id);
                setNotice("");
                setError("");
              }}
              className={cn(
                "inline-flex items-center gap-2",
                "text-xs text-slate-400",
                "transition-colors",
                "hover:text-rose-200",
                "disabled:opacity-40",
              )}
            >
              <FiArchive aria-hidden="true" />
              {tr("Withdraw contribution")}
            </button>
          )}
        </article>
      ))}

      <div className="flex flex-wrap gap-3">
        {!journal.isLatestPage && (
          <button
            type="button"
            disabled={journal.loading || withdrawing}
            onClick={journal.backToLatest}
            className={actionClass}
          >
            {tr("Back to latest")}
          </button>
        )}

        {journal.hasOlder && (
          <button
            type="button"
            disabled={journal.loading || withdrawing}
            onClick={journal.loadOlder}
            className={actionClass}
          >
            {tr("Older contributions")}
          </button>
        )}
      </div>
    </section>
  );
}

export function ReflectionJournal({ className }: ReflectionJournalProps) {
  const { t: tr } = useTranslation();
  const [kind, setKind] = useState<SquareContributionKind>("posts");

  return (
    <section
      className={cn(
        "space-y-6 rounded-3xl",
        "border border-rose-300/15",
        "bg-slate-900/60 p-5 sm:p-7",
        className,
      )}
    >
      <header className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0",
            "items-center justify-center",
            "rounded-2xl bg-rose-300/10",
            "text-rose-200",
          )}
        >
          <FiBookOpen aria-hidden="true" className="size-7" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-rose-100">
            Reflection Journal
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            {tr("A quiet space for the thoughts you've shared.")}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          aria-pressed={kind === "posts"}
          onClick={() => setKind("posts")}
          className={cn(
            "flex items-center justify-center",
            "gap-2 rounded-xl px-3 py-3",
            "text-sm transition-colors",

            kind === "posts"
              ? "bg-rose-300/15 text-rose-100"
              : "bg-white/5 text-slate-400 hover:bg-white/10",
          )}
        >
          <FiMessageSquare aria-hidden="true" />
          {tr("My Discussions")}
        </button>

        <button
          type="button"
          aria-pressed={kind === "replies"}
          onClick={() => setKind("replies")}
          className={cn(
            "flex items-center justify-center",
            "gap-2 rounded-xl px-3 py-3",
            "text-sm transition-colors",

            kind === "replies"
              ? "bg-rose-300/15 text-rose-100"
              : "bg-white/5 text-slate-400 hover:bg-white/10",
          )}
        >
          <FiMessageCircle aria-hidden="true" />
          {tr("My Replies")}
        </button>
      </div>

      <ContributionPanel key={kind} kind={kind} />
    </section>
  );
}
