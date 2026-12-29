import { useTranslation } from "@/i18n/translation";
import { FiBookOpen, FiRefreshCw } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { useInteractiveStories } from "@/hooks/useInteractiveStories";
import InteractiveStoryCard from "@/components/heartbreak-cafe/InteractiveStoryCard";
import StoryPreview from "@/components/heartbreak-cafe/StoryPreview";
import EmptyState from "@/components/ui/EmptyState";
import type { CafeFocusRequest } from "@/types/cafe-hotspot";

interface StoryCatalogProps {
  catalog: ReturnType<typeof useInteractiveStories>;
  focusRequest?: CafeFocusRequest | null;
  onClearFocus: () => void;
  className?: string;
}

export function StoryCatalog({
  catalog,
  focusRequest,
  onClearFocus,
  className,
}: StoryCatalogProps) {
  const { t: tr, label: localize } = useTranslation();
  return (
    <section className={cn("ui-panel space-y-6", className)}>
      <header>
        <h2 className="section-title flex items-center gap-3">
          <FiBookOpen aria-hidden="true" />
          Story Notebook
        </h2>

        <p className="section-description">{tr("Find a story to explore.")}</p>
      </header>

      {catalog.loading && (
        <p role="status" className="text-sm text-slate-400">
          {tr("Loading stories...")}
        </p>
      )}

      {catalog.error && (
        <div
          role="alert"
          className={cn(
            "flex flex-wrap items-center",
            "justify-between gap-3 rounded-xl p-4",
            "border border-rose-300/20",
            "bg-rose-400/5 text-sm text-rose-200",
          )}
        >
          <span>{localize(catalog.error)}</span>

          <button
            type="button"
            onClick={catalog.reload}
            className="inline-flex items-center gap-2 underline"
          >
            <FiRefreshCw aria-hidden="true" />
            {tr("Retry")}
          </button>
        </div>
      )}

      {!catalog.loading && !catalog.error && catalog.stories.length === 0 && (
        <EmptyState
          icon={FiBookOpen}
          title={tr("No stories available.")}
          description={tr("New stories will appear here.")}
        />
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <div className="grid gap-4">
          {catalog.stories.map((story) => (
            <InteractiveStoryCard
              key={story.slug}
              story={story}
              selected={catalog.selectedSlug === story.slug}
              onSelect={() => {
                onClearFocus();
                catalog.selectStory(story.slug);
              }}
            />
          ))}
        </div>

        {catalog.selectedSlug && (
          <div aria-busy={catalog.loadingPreview} className="min-w-0">
            {catalog.loadingPreview ? (
              <p role="status" className="text-sm text-slate-400">
                {tr("Opening story...")}
              </p>
            ) : catalog.previewError ? (
              <div role="alert" className="space-y-3">
                <p className="text-sm text-rose-200">{localize(catalog.previewError)}</p>

                <button
                  type="button"
                  onClick={catalog.reloadPreview}
                  className="text-sm text-slate-300 underline"
                >
                  {tr("Retry")}
                </button>
              </div>
            ) : catalog.preview ? (
              <StoryPreview
                key={catalog.preview.slug}
                story={catalog.preview}
                focusRequest={
                  focusRequest?.slug === catalog.preview.slug
                    ? focusRequest
                    : null
                }
                onClose={() => {
                  onClearFocus();
                  catalog.closePreview();
                }}
              />
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
