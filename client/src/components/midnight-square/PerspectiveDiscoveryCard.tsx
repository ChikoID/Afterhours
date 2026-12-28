import { FiGrid, FiUser } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { PerspectiveSummary } from "@/components/midnight-square/PerspectiveSummary";

import { SquareThread } from "@/components/midnight-square/SquareThread";

import { SquareReportForm } from "@/components/midnight-square/SquareReportForm";

import type { PerspectiveDiscoveryItem } from "@/types/square";

interface PerspectiveDiscoveryCardProps {
  item: PerspectiveDiscoveryItem;

  active: boolean;

  onInspect: () => void;

  className?: string;
}

export function PerspectiveDiscoveryCard({
  item,
  active,
  onInspect,
  className,
}: PerspectiveDiscoveryCardProps) {
  const { post, similarity } = item;

  const percentage = similarity * 100;

  return (
    <article
      className={cn(
        "space-y-4 rounded-2xl border",
        "bg-slate-950/40 p-5",

        active ? "border-violet-300/40" : "border-white/10",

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
            <p className="text-sm font-medium text-slate-200">Anonymous</p>

            <p className="text-xs text-slate-500">{post.topic.name}</p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xl font-semibold text-emerald-200">
            {percentage.toFixed(1)}%
          </p>

          <p className="text-xs text-slate-400">Similar perspective</p>
        </div>
      </header>

      <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-emerald-300/70"
          style={{
            width: `${percentage}%`,
          }}
        />
      </div>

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

      <button
        type="button"
        aria-pressed={active}
        onClick={onInspect}
        className={cn(
          "inline-flex items-center gap-2",
          "rounded-xl border px-4 py-2",
          "text-xs transition-colors",

          active
            ? "border-violet-300/30 bg-violet-300/15 text-violet-100"
            : "border-white/10 text-violet-200 hover:bg-white/5",
        )}
      >
        <FiGrid aria-hidden="true" />

        {active ? "Inspecting in Matrix Lens" : "Inspect Matrix"}
      </button>

      <div className="space-y-3 border-t border-white/10 pt-4">
        <SquareThread postId={post.id} />

        <SquareReportForm postId={post.id} />
      </div>
    </article>
  );
}
