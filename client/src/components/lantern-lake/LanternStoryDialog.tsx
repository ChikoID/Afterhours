import { useTranslation } from "@/i18n/translation";
import { useEffect, useId, useRef } from "react";
import { FiFeather, FiX, FiSearch } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import ReportLanternForm from "@/components/lantern-lake/ReportLanternForm";
import type { LakeStory } from "@/types/lantern-lake";
import LanternInteractions from "@/components/interaction/LanternInteractions";

interface LanternStoryDialogProps {
  story: LakeStory;

  onClose: () => void;
  onReported: () => void;

  className?: string;

  onDiscoverSimilar?: (story: LakeStory) => void;
  onInteractionChanged?: () => void;
}

export function LanternStoryDialog({
  story,
  onClose,
  onReported,
  onDiscoverSimilar,
  className,
  onInteractionChanged,
}: LanternStoryDialogProps) {
  const { t: tr } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const headingId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      if (dialog?.open) {
        dialog.close();
      }

      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
        previousFocus.focus();
      }
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(event) => {
        event.preventDefault();

        onClose();
      }}
      className={cn(
        "ui-dialog",
        className,
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <FiFeather className="text-violet-300" />
          {tr("Anonymous")}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label={tr("Close story")}
          className={cn(
            "flex size-9 items-center justify-center",
            "rounded-xl text-slate-400",
            "hover:bg-white/5 hover:text-white",
          )}
        >
          <FiX size={20} />
        </button>
      </header>

      <div className="flex justify-center">
        <EmotionalLantern emotions={story.emotions} size="lg" />
      </div>

      <article className="space-y-4">
        <h2
          id={headingId}
          className="section-title wrap-break-word"
        >
          {story.title}
        </h2>

        <p className="whitespace-pre-wrap wrap-break-word leading-relaxed text-slate-300">
          {story.content}
        </p>
      </article>

      <footer className="mt-6">
        <button
          type="button"
          onClick={onClose}
          className={cn(
            "w-full rounded-xl",
            "border border-violet-400/20",
            "bg-violet-400/10 px-4 py-3",
            "text-sm font-medium text-violet-200",
            "hover:bg-violet-400/20",
          )}
        >
          {tr("Return to the lake")}
        </button>
      </footer>

      <LanternInteractions
        key={story.id}
        storyId={story.id}
        onChanged={onInteractionChanged}
        className="mt-5"
      />

      {onDiscoverSimilar && (
        <button
          type="button"
          onClick={() => {
            onClose();
            onDiscoverSimilar(story);
          }}
          className={cn(
            "mt-4 inline-flex w-full items-center",
            "justify-center gap-2 rounded-xl px-4 py-3",
            "border border-violet-300/20",
            "bg-violet-400/10 text-sm text-violet-200",
            "hover:bg-violet-400/20",
          )}
        >
          <FiSearch aria-hidden="true" />
          {tr("Find Similar Lanterns")}
        </button>
      )}

      <ReportLanternForm
        storyId={story.id}
        onReported={onReported}
        className="mt-5 border-t border-white/10 pt-4"
      />
    </dialog>
  );
}
