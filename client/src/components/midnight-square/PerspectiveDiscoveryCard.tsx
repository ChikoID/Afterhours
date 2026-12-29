import { useTranslation } from "@/i18n/translation";
import { FiUser } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { PerspectiveSummary } from "@/components/midnight-square/PerspectiveSummary";
import { SquareThread } from "@/components/midnight-square/SquareThread";
import { SquareReportForm } from "@/components/midnight-square/SquareReportForm";
import type { PerspectiveDiscoveryItem } from "@/types/square";

interface PerspectiveDiscoveryCardProps {
  item: PerspectiveDiscoveryItem;

  className?: string;
}

export function PerspectiveDiscoveryCard({
  item,
  className,
}: PerspectiveDiscoveryCardProps) {
  const { t: tr } = useTranslation();
  const { post, similarity } = item;
  const percentage = similarity * 100;

  return (
    <article
      className={cn(
        "space-y-4 rounded-2xl border",
        "border-white/10",
        "bg-slate-950/40 p-5",
        className,
      )}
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
            <p className="text-sm font-medium text-slate-200">{tr("Anonymous")}</p>

            <p className="text-xs text-slate-500">{post.topic.name}</p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-sm font-semibold text-emerald-200">
            {percentage >= 90
              ? tr("Closely aligned")
              : percentage >= 70
                ? tr("Similar perspectives")
                : tr("Shared viewpoints")}
          </p>
        </div>
      </header>

      <h3 className="wrap-break-word text-lg font-semibold text-slate-100">
        {post.title}
      </h3>

      <p
        className={cn(
          "whitespace-pre-wrap wrap-break-word",
          "text-sm leading-7 text-slate-300",
        )}
      >
        {post.content}
      </p>

      <PerspectiveSummary perspective={post.perspective} />

      <div className="space-y-3 border-t border-white/10 pt-4">
        <SquareThread postId={post.id} />

        <SquareReportForm postId={post.id} />
      </div>
    </article>
  );
}
