import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useEffect, useState } from "react";
import { FiArrowLeft, FiArrowRight, FiLock } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { lanternService } from "@/services/lantern.service";
import type { LanternPage, OwnedLantern } from "@/types/lantern-lake";

interface MyReleasedLanternsProps {
  refreshKey: number;
  onChanged: () => void;
  className?: string;
}

export default function MyReleasedLanterns({
  refreshKey,
  onChanged,
  className,
}: MyReleasedLanternsProps) {
  const { t: tr, label: localize } = useTranslation();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LanternPage<OwnedLantern>>({
    stories: [],
    page: 1,
    pageCount: 1,
    total: 0,
  });
  const [withdrawing, setWithdrawing] = useState<number | null>(null);
  const [loadResult, setLoadResult] = useState<{
    page: number;
    refreshKey: number;
    error: string | null;
  } | null>(null);
  const [actionError, setActionError] = useState("");
  const isCurrentLoad =
    loadResult?.page === page && loadResult.refreshKey === refreshKey;
  const loading = !isCurrentLoad;
  const error =
    actionError || (isCurrentLoad ? (loadResult.error ?? "") : "");

  useEffect(() => {
    let active = true;

    lanternService
      .getMine(page)
      .then((result) => {
        if (!active) return;

        setData(result);
        setLoadResult({ page, refreshKey, error: null });
      })
      .catch((error) => {
        if (!active) return;

        setLoadResult({
          page,
          refreshKey,
          error:
            error instanceof Error
              ? feedbackKey(error)
              : "Unable to load your lanterns.",
        });
      });

    return () => {
      active = false;
    };
  }, [page, refreshKey]);

  async function withdraw(id: number) {
    if (withdrawing !== null) return;

    const confirmed = window.confirm(
      tr("Return this lantern to your private journal?"),
    );

    if (!confirmed) return;

    setWithdrawing(id);
    setActionError("");

    try {
      await lanternService.withdraw(id);

      onChanged();
    } catch (error) {
      setActionError(
        error instanceof Error ? feedbackKey(error) : "Failed to withdraw lantern.",
      );
    } finally {
      setWithdrawing(null);
    }
  }

  return (
    <section
      className={cn(
        "ui-panel space-y-4",
        className,
      )}
    >
      <div>
        <h2 className="section-title">
          My Released Lanterns
        </h2>

        <p className="section-description">
          {tr("Manage the stories you have shared.")}
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-rose-300">
          {localize(error)}
        </p>
      )}

      {loading && data.total === 0 ? (
        <p className="text-sm text-slate-400">{tr("Loading...")}</p>
      ) : !error && data.total === 0 ? (
        <p className="text-sm text-slate-400">
          {tr("You haven't released any lanterns yet.")}
        </p>
      ) : null}

      {data.stories.map((story) => (
        <div
          key={story.id}
          className={cn(
            "flex flex-wrap items-center justify-between",
            "gap-4 rounded-xl border p-4",
            "border-white/10 bg-slate-950/30",
          )}
        >
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm text-slate-200">{story.title}</h3>

            <span
              className={cn(
                "text-xs",
                story.moderationStatus === "visible"
                  ? "text-emerald-300"
                  : "text-amber-300",
              )}
            >
              {story.moderationStatus === "visible"
                ? tr("Floating on the lake")
                : tr("Hidden: awaiting review")}
            </span>
          </div>

          <button
            type="button"
            disabled={withdrawing !== null || loading}
            onClick={() => void withdraw(story.id)}
            className={cn(
              "inline-flex items-center gap-2",
              "rounded-lg border border-white/10",
              "px-3 py-2 text-xs text-slate-300",
              "hover:bg-white/5",
              "disabled:opacity-50",
            )}
          >
            <FiLock aria-hidden="true" />

            {withdrawing === story.id ? tr("Withdrawing...") : tr("Make private")}
          </button>
        </div>
      ))}

      {data.pageCount > 1 && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label={tr("Previous page")}
            disabled={loading || data.page <= 1}
            onClick={() => setPage(data.page - 1)}
            className="p-2 text-slate-300 disabled:opacity-30"
          >
            <FiArrowLeft />
          </button>

          <span className="text-xs text-slate-400">
            {data.page} / {data.pageCount}
          </span>

          <button
            type="button"
            aria-label={tr("Next page")}
            disabled={loading || data.page >= data.pageCount}
            onClick={() => setPage(data.page + 1)}
            className="p-2 text-slate-300 disabled:opacity-30"
          >
            <FiArrowRight />
          </button>
        </div>
      )}
    </section>
  );
}
