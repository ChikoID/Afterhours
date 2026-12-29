import { useTranslation } from "@/i18n/translation";
import { FiSearch, FiLoader, FiRotateCcw } from "react-icons/fi";
import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { useEmotionalDiscovery } from "@/hooks/useEmotionalDiscovery";
import { EmotionControls } from "@/components/quiet-room/EmotionControls";
import SimilarLanternCard from "@/components/lantern-lake/SimilarLanternCard";
import { LanternStoryDialog } from "@/components/lantern-lake/LanternStoryDialog";
import type { LakeStory } from "@/types/lantern-lake";

interface EmotionalDiscoveryPanelProps {
  refreshKey: number;
  initialEmotions?: EmotionVector;
  excludeId?: number | null;
  onChanged: () => void;
  onDiscoverSimilar: (story: LakeStory) => void;
  className?: string;
}

export default function EmotionalDiscoveryPanel({
  refreshKey,
  initialEmotions,
  excludeId = null,
  onChanged,
  onDiscoverSimilar,
  className,
}: EmotionalDiscoveryPanelProps) {
  const { t: tr, label: localize } = useTranslation();
  const discovery = useEmotionalDiscovery(
    refreshKey,
    initialEmotions,
    excludeId,
  );

  return (
    <section
      id="emotional-discovery"
      className={cn(
        "ui-panel scroll-mt-8 space-y-6",
        className,
      )}
    >
      <header>
        <div className="flex items-center gap-3">
          <FiSearch className="text-violet-300" aria-hidden="true" />

          <h2 className="section-title">
            Emotional Discovery
          </h2>
        </div>

        <p className="section-description">
          {tr("Find anonymous stories with emotional patterns similar to yours.")}
        </p>
      </header>

      <div
        className={cn(
          "grid gap-6",
          "lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]",
        )}
      >
        <div className="space-y-4">
          <EmotionControls
            value={discovery.emotions}
            onChange={discovery.setEmotions}
            disabled={discovery.loading}
          />

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={!discovery.canDiscover}
              onClick={discovery.search}
              className={cn(
                "inline-flex flex-1 items-center",
                "justify-center gap-2 rounded-xl",
                "bg-violet-200 px-4 py-3",
                "text-sm font-semibold text-slate-950",
                "hover:bg-violet-100",
                "disabled:opacity-50",
              )}
            >
              {discovery.loading ? (
                <FiLoader className="animate-spin" />
              ) : (
                <FiSearch />
              )}
              {tr("Find Similar Lanterns")}
            </button>

            <button
              type="button"
              onClick={discovery.reset}
              aria-label={tr("Reset emotions")}
              className={cn(
                "rounded-xl border border-white/10",
                "px-4 text-slate-300",
                "hover:bg-white/5",
              )}
            >
              <FiRotateCcw />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-slate-500">
            {tr("Discover stories with feelings similar to yours.")}
          </p>
        </div>

        <div className="min-w-0 space-y-3" aria-busy={discovery.loading}>
          {discovery.error ? (
            <p role="alert" className="text-sm text-rose-300">
              {localize(discovery.error)}
            </p>
          ) : discovery.loading ? (
            <p
              role="status"
              className="py-8 text-center text-sm text-slate-400"
            >
              {tr("Searching the lake...")}
            </p>
          ) : !discovery.searched ? (
            <p className="py-8 text-center text-sm text-slate-400">
              {tr("Select your emotions to discover similar lanterns.")}
            </p>
          ) : discovery.matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              {tr("No similar lanterns found yet.")}
            </p>
          ) : (
            <>
              <h3 className="text-sm font-medium text-slate-300">
                {tr("Similar emotional patterns")}
              </h3>

              {discovery.matches.map((story) => (
                <SimilarLanternCard
                  key={story.id}
                  story={story}
                  onSelect={discovery.openStory}
                />
              ))}
            </>
          )}
        </div>
      </div>

      {discovery.selectedStory && (
        <LanternStoryDialog
          key={discovery.selectedStory.id}
          story={discovery.selectedStory}
          onClose={discovery.closeStory}
          onReported={() => {
            discovery.closeStory();
            onChanged();
          }}
          onDiscoverSimilar={onDiscoverSimilar}
        />
      )}
    </section>
  );
}
