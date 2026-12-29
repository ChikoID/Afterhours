import { useTranslation } from "@/i18n/translation";
import {
  FiMessageSquare,
  FiRefreshCw,
  FiChevronRight,
  FiChevronLeft,
  FiUser,
} from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useSquarePosts } from "@/hooks/useSquarePosts";
import { PerspectiveSummary } from "@/components/midnight-square/PerspectiveSummary";
import { SquareThread } from "@/components/midnight-square/SquareThread";
import { SquareReportForm } from "@/components/midnight-square/SquareReportForm";

interface SquareDiscussionBoardProps {
  topicId: number | null;

  className?: string;
}

const navigationClass = cn(
  "inline-flex items-center gap-2",
  "rounded-xl border border-white/10",
  "px-4 py-2 text-xs text-slate-300",
  "transition-colors hover:bg-white/5",
  "disabled:cursor-not-allowed disabled:opacity-40",
);

function formatPostDate(value: string, language: string) {
  return new Intl.DateTimeFormat(language, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function SquareDiscussionBoard({
  topicId,
  className,
}: SquareDiscussionBoardProps) {
  const { language, t: tr, label: localize } = useTranslation();
  const discussion = useSquarePosts(topicId);

  return (
    <section
      aria-label={tr("Anonymous discussions")}
      aria-busy={discussion.loading}
      className={cn(
        "ui-panel space-y-5",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-4">
        <div>
          <h2 className="section-title">
            Shared Perspectives
          </h2>

          <p className="section-description">
            {tr("Different voices, anonymous contributions.")}
          </p>
        </div>

        <button
          type="button"
          aria-label={tr("Refresh discussions")}
          disabled={discussion.loading}
          onClick={discussion.reload}
          className={navigationClass}
        >
          <FiRefreshCw aria-hidden="true" />
        </button>
      </header>

      {discussion.loading && (
        <p role="status" className="py-8 text-center text-sm text-slate-400">
          {tr("Loading discussions...")}
        </p>
      )}

      {discussion.error && (
        <div role="alert" className="space-y-3">
          <p className="text-sm text-rose-200">{localize(discussion.error)}</p>

          <button
            type="button"
            onClick={discussion.reload}
            className={navigationClass}
          >
            {tr("Try again")}
          </button>
        </div>
      )}

      {!discussion.loading &&
        !discussion.error &&
        discussion.posts.length === 0 && (
          <div
            className={cn(
              "flex min-h-40 flex-col",
              "items-center justify-center gap-3",
              "rounded-2xl border border-dashed",
              "border-white/10 text-center",
            )}
          >
            <FiMessageSquare
              aria-hidden="true"
              className="size-8 text-violet-300/40"
            />

            <p className="text-sm text-slate-400">
              {tr("No discussions on this page yet.")}
            </p>
          </div>
        )}

      {!discussion.loading && !discussion.error && (
        <div className="space-y-4">
          {discussion.posts.map((post) => (
            <article
              key={post.id}
              className="ui-card space-y-4 p-4 sm:p-5"
            >

              <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "flex size-10 shrink-0",
                      "items-center justify-center",
                      "rounded-full bg-violet-300/10",
                      "text-violet-200",
                    )}
                  >
                    <FiUser aria-hidden="true" className="size-5" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      {tr("Anonymous")}
                    </p>

                    <time
                      dateTime={post.createdAt}
                      className="text-xs text-slate-500"
                    >
                      {formatPostDate(post.createdAt, language)}
                    </time>
                  </div>
                </div>

                <span
                  className={cn(
                    "rounded-full border",
                    "border-violet-300/15",
                    "bg-violet-300/5",
                    "px-3 py-1 text-xs",
                    "text-violet-200",
                  )}
                >
                  {post.topic.name}
                </span>
              </header>

              <h3 className="wrap-break-word text-lg font-semibold text-slate-100">
                {post.title}
              </h3>

              <p
                className={cn(
                  "whitespace-pre-wrap",
                  "wrap-break-word",
                  "text-sm leading-7 text-slate-300",
                )}
              >
                {post.content}
              </p>

              {post.perspective && (
                <PerspectiveSummary perspective={post.perspective} />
              )}

              <div className={cn("space-y-4 border-t", "border-white/10 pt-4")}>
                <SquareThread postId={post.id} />

                <SquareReportForm postId={post.id} />
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        {!discussion.isLatestPage && (
          <button
            type="button"
            disabled={discussion.loading}
            onClick={discussion.backToLatest}
            className={navigationClass}
          >
            <FiChevronLeft aria-hidden="true" />
            {tr("Back to latest")}
          </button>
        )}

        {discussion.hasOlder && (
          <button
            type="button"
            disabled={discussion.loading}
            onClick={discussion.loadOlder}
            className={navigationClass}
          >
            {tr("Older discussions")}
            <FiChevronRight aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
