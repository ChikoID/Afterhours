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
  return (
    <section className={cn("space-y-6", className)}>
      <header>
        <h2 className="flex items-center gap-3 text-xl font-semibold text-rose-100">
          <FiBookOpen aria-hidden="true" />
          Story Notebook
        </h2>

        <p className="mt-2 text-sm text-slate-400">Find a story to explore.</p>
      </header>

      {catalog.loading && (
        <p role="status" className="text-sm text-slate-400">
          Loading stories...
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
          <span>{catalog.error}</span>

          <button
            type="button"
            onClick={catalog.reload}
            className="inline-flex items-center gap-2 underline"
          >
            <FiRefreshCw aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {!catalog.loading && !catalog.error && catalog.stories.length === 0 && (
        <EmptyState
          icon={FiBookOpen}
          title="No stories available."
          description="New stories will appear here."
        />
      )}

      <div className="grid items-start gap-6 lg:grid-cols-2">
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
                Opening story...
              </p>
            ) : catalog.previewError ? (
              <div role="alert" className="space-y-3">
                <p className="text-sm text-rose-200">{catalog.previewError}</p>

                <button
                  type="button"
                  onClick={catalog.reloadPreview}
                  className="text-sm text-slate-300 underline"
                >
                  Retry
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
