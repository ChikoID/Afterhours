import type { FormEvent } from "react";

import { motion, useReducedMotion } from "motion/react";
import { FiBookOpen, FiLoader, FiLock, FiPlus, FiSave } from "react-icons/fi";

import { cn } from "@/utils/cn";
import type { StoryInput } from "@/types/story";

import { EmotionControls } from "@/components/quiet-room/EmotionControls";
import { LanternPreview } from "@/components/lantern/LanternPreview";

interface StoryEditorProps {
  value: StoryInput;

  editing: boolean;
  dirty: boolean;
  canSave: boolean;
  saving: boolean;

  disabled?: boolean;
  error?: string;

  onChange: (value: StoryInput) => void;
  onSave: () => void;
  onNew: () => void;

  className?: string;
}

const fieldClassName = cn(
  "w-full rounded-xl border",
  "border-white/10 bg-[#111426]",
  "px-4 py-3 text-slate-100",
  "placeholder:text-slate-500",
  "outline-none transition-colors",
  "focus:border-violet-400",
  "disabled:opacity-50",
);

export function StoryEditor({
  value,
  editing,
  dirty,
  canSave,
  saving,
  disabled = false,
  error,
  onChange,
  onSave,
  onNew,
  className,
}: StoryEditorProps) {
  const reduceMotion = useReducedMotion();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (canSave && !disabled) {
      onSave();
    }
  }

  return (
    <motion.section
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      className={cn(
        "rounded-3xl border border-white/10",
        "bg-[#1B1E32] p-5 sm:p-7",
        className,
      )}
    >
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-xl font-semibold text-violet-100">
            <FiBookOpen className="text-amber-200" />

            {editing ? "Edit your story" : "Your journal"}
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Write whatever feels right for you.
          </p>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={onNew}
          className={cn(
            "inline-flex items-center gap-2",
            "rounded-xl border border-white/10",
            "px-3 py-2 text-sm text-slate-300",
            "hover:border-violet-400/40",
            "disabled:opacity-50",
          )}
        >
          <FiPlus />
          New story
        </button>
      </header>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="story-title"
              className="text-sm font-medium text-slate-300"
            >
              Title
            </label>

            <span className="text-xs text-slate-400">
              {value.title.length}/120
            </span>
          </div>

          <input
            id="story-title"
            type="text"
            value={value.title}
            maxLength={120}
            required
            disabled={disabled}
            placeholder="Give this moment a name"
            className={fieldClassName}
            onChange={(event) =>
              onChange({
                ...value,
                title: event.target.value,
              })
            }
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="story-content"
              className="text-sm font-medium text-slate-300"
            >
              What's on your mind?
            </label>

            <span
              className={cn(
                "text-xs",
                value.content.length >= 4500
                  ? "text-amber-300"
                  : "text-slate-400",
              )}
            >
              {value.content.length}/5000
            </span>
          </div>

          <textarea
            id="story-content"
            value={value.content}
            maxLength={5000}
            required
            rows={10}
            disabled={disabled}
            placeholder="Start writing whenever you're ready..."
            className={cn(fieldClassName, "min-h-60 resize-y leading-relaxed")}
            onChange={(event) =>
              onChange({
                ...value,
                content: event.target.value,
              })
            }
          />
        </div>

        <div className={cn("grid items-start gap-4", "xl:grid-cols-2")}>
          <EmotionControls
            value={value.emotions}
            disabled={disabled}
            onChange={(emotions) =>
              onChange({
                ...value,
                emotions,
              })
            }
          />

          <LanternPreview emotions={value.emotions} />
        </div>

        <div
          className={cn(
            "flex items-start gap-3",
            "rounded-xl bg-emerald-400/5",
            "border border-emerald-400/10 p-4",
          )}
        >
          <FiLock className="mt-0.5 shrink-0 text-emerald-300" />

          <div>
            <p className="text-sm font-medium text-emerald-200">
              Private story
            </p>

            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Your story will not be published to Lantern Lake.
            </p>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className={cn(
              "rounded-xl border border-rose-400/20",
              "bg-rose-400/10 p-3",
              "text-sm text-rose-300",
            )}
          >
            {error}
          </p>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-3">
          <p
            role="status"
            className={cn(
              "text-xs",
              dirty ? "text-amber-300" : "text-slate-500",
            )}
          >
            {dirty
              ? "Unsaved changes"
              : editing
                ? "All changes saved"
                : "Ready when you are"}
          </p>

          <motion.button
            type="submit"
            disabled={!canSave || disabled}
            whileTap={reduceMotion || !canSave ? undefined : { scale: 0.97 }}
            className={cn(
              "inline-flex items-center justify-center",
              "gap-2 rounded-xl px-5 py-3",
              "font-medium transition-colors",
              canSave && !disabled
                ? "bg-violet-300 text-slate-950 hover:bg-violet-200"
                : "cursor-not-allowed bg-white/5 text-slate-500",
            )}
          >
            {saving ? (
              <FiLoader className="motion-safe:animate-spin" />
            ) : (
              <FiSave />
            )}

            {saving ? "Saving..." : "Save privately"}
          </motion.button>
        </footer>
      </form>
    </motion.section>
  );
}
