import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useId, useRef, useState, type FormEvent } from "react";
import {
  FiMessageCircle,
  FiSend,
  FiUser,
  FiRefreshCw,
  FiLoader,
} from "react-icons/fi";
import { cn } from "@/utils/cn";
import { ApiRequestError } from "@/services/api";
import { squareService } from "@/services/square.service";
import { useSquareReplies } from "@/hooks/useSquareReplies";
import { SquareReportForm } from "@/components/midnight-square/SquareReportForm";

interface SquareThreadProps {
  postId: number;

  className?: string;
}

const actionClass = cn(
  "inline-flex items-center gap-2",
  "rounded-lg border border-white/10",
  "px-3 py-2 text-xs text-slate-300",
  "transition-colors hover:bg-white/5",
  "disabled:opacity-40",
);

function formatReplyDate(value: string, language: string) {
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function SquareThreadPanel({ postId }: { postId: number }) {
  const { language, t: tr, label: localize } = useTranslation();
  const replyInputId = useId();
  const thread = useSquareReplies(postId);
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submittingRef = useRef(false);
  const canReply =
    content.trim().length >= 3 &&
    content.trim().length <= 1000 &&
    !thread.loading &&
    !thread.error &&
    !submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!canReply || submittingRef.current) return;

    submittingRef.current = true;

    setSubmitting(true);
    setError("");

    try {
      await squareService.createReply(postId, {
        content: content.trim(),
      });

      setContent("");

      thread.backToLatest();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? feedbackKey(error) : "Unable to send reply.";

      if (
        error instanceof ApiRequestError &&
        (error.status === 0 || error.status >= 500)
      ) {
        setError(`${message}\nRefresh the thread before trying again.`);
      } else {
        setError(message);
      }

      if (error instanceof ApiRequestError && error.status === 404) {
        thread.reload();
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <section
      aria-label={tr("Discussion replies")}
      aria-busy={thread.loading}
      className={cn("space-y-5 border-t border-white/10", "pt-5")}
    >
      <header className="flex items-center justify-between">
        <h4 className="section-title">
          {tr("Discussion Thread")}
        </h4>

        <button
          type="button"
          aria-label={tr("Refresh replies")}
          disabled={thread.loading || submitting}
          onClick={thread.reload}
          className={actionClass}
        >
          <FiRefreshCw aria-hidden="true" />
        </button>
      </header>

      {thread.loading && (
        <p role="status" className="py-5 text-sm text-slate-400">
          {tr("Loading replies...")}
        </p>
      )}

      {thread.error && (
        <div role="alert" className="space-y-3">
          <p className="text-xs text-rose-200">{localize(thread.error)}</p>

          <button type="button" onClick={thread.reload} className={actionClass}>
            {tr("Try again")}
          </button>
        </div>
      )}

      {!thread.loading && !thread.error && thread.replies.length === 0 && (
        <p className="text-sm text-slate-400">
          {tr("Be the first to share a thoughtful response.")}
        </p>
      )}

      {!thread.loading && !thread.error && (
        <div
          className={cn(
            "space-y-3 border-l-2",
            "border-violet-300/15 pl-3 sm:pl-4",
          )}
        >
          {thread.replies.map((reply) => (
            <article
              key={reply.id}
              className={cn(
                "space-y-3 rounded-xl",
                "border border-white/5",
                "bg-slate-900/60 p-4",
              )}
            >
              <header className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex size-8 shrink-0",
                    "items-center justify-center",
                    "rounded-full bg-violet-300/10",
                    "text-violet-200",
                  )}
                >
                  <FiUser aria-hidden="true" className="size-4" />
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-200">
                    {tr("Anonymous")}
                  </p>

                  <time
                    dateTime={reply.createdAt}
                    className="text-xs text-slate-500"
                  >
                    {formatReplyDate(reply.createdAt, language)}
                  </time>
                </div>
              </header>

              <p
                className={cn(
                  "whitespace-pre-wrap wrap-break-word",
                  "text-sm leading-6 text-slate-300",
                )}
              >
                {reply.content}
              </p>

              <SquareReportForm postId={postId} replyId={reply.id} />
            </article>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {!thread.isLatestPage && (
          <button
            type="button"
            disabled={thread.loading || submitting}
            onClick={thread.backToLatest}
            className={actionClass}
          >
            {tr("Back to latest")}
          </button>
        )}

        {thread.hasOlder && (
          <button
            type="button"
            disabled={thread.loading || submitting}
            onClick={thread.loadOlder}
            className={actionClass}
          >
            {tr("Older replies")}
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor={replyInputId} className="text-sm text-slate-300">
            {tr("Your response")}
          </label>

          <span className="text-xs text-slate-500">{content.length}/1000</span>
        </div>

        <textarea
          id={replyInputId}
          value={content}
          rows={4}
          minLength={3}
          maxLength={1000}
          required
          disabled={submitting || Boolean(thread.error)}
          onChange={(event) => {
            setContent(event.target.value);
          }}
          placeholder={tr("Share a supportive response...")}
          className={cn(
            "w-full resize-y rounded-xl",
            "border border-white/10",
            "bg-slate-950/60 p-4",
            "text-sm text-slate-200",
            "placeholder:text-slate-500",
            "focus:outline-none focus:ring-2",
            "focus:ring-violet-300/20",
            "disabled:opacity-50",
          )}
        />

        <p className="text-xs text-slate-400">
          {tr("Respond with kindness and respect different perspectives.")}
        </p>

        {error && (
          <p role="alert" className="text-xs text-rose-200">
            {localize(error)}
          </p>
        )}

        <button
          type="submit"
          disabled={!canReply}
          className={cn(
            "flex w-full items-center justify-center",
            "gap-2 rounded-xl px-4 py-3",
            "text-sm font-medium transition-colors",

            canReply
              ? "bg-violet-300/15 text-violet-200 hover:bg-violet-300/25"
              : "cursor-not-allowed bg-white/5 text-slate-500",
          )}
        >
          {submitting ? (
            <>
              <FiLoader
                aria-hidden="true"
                className="motion-safe:animate-spin"
              />
              {tr("Sending...")}
            </>
          ) : (
            <>
              <FiSend aria-hidden="true" />
              {tr("Reply anonymously")}
            </>
          )}
        </button>
      </form>
    </section>
  );
}

export function SquareThread({ postId, className }: SquareThreadProps) {
  const { t: tr } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={cn("space-y-4", className)}>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => {
          setExpanded((previous) => !previous);
        }}
        className={cn(
          "inline-flex items-center gap-2",
          "rounded-xl px-4 py-2",
          "text-sm transition-colors",

          expanded
            ? "bg-violet-300/15 text-violet-100"
            : "bg-white/5 text-violet-200 hover:bg-violet-300/10",
        )}
      >
        <FiMessageCircle aria-hidden="true" />

        {expanded ? tr("Close discussion") : tr("Open discussion")}
      </button>

      {expanded && <SquareThreadPanel postId={postId} />}
    </div>
  );
}
