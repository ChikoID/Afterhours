import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiChevronRight, FiGitBranch } from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { StorySession } from "@/types/story-session";

type StoryChoice = StorySession["choices"][number];

interface StoryChoiceListProps {
  choices: StoryChoice[];
  disabled?: boolean;
  onChoose: (choiceId: StoryChoice["id"]) => void;
  className?: string;
}

export function StoryChoiceList({
  choices,
  disabled = false,
  onChoose,
  className,
}: StoryChoiceListProps) {
  const { t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();

  if (choices.length === 0) {
    return (
      <p className="text-sm text-slate-400">
        {tr("No choices are available for this scene.")}
      </p>
    );
  }

  return (
    <section
      aria-label={tr("Available story choices")}
      className={cn("space-y-3", className)}
    >
      <div className="flex items-center gap-2">
        <FiGitBranch aria-hidden="true" className="text-violet-300" />

        <h4 className="section-title">
          {tr("What will you do?")}
        </h4>
      </div>

      <div className="grid gap-3">
        {choices.map((choice, index) => (
          <motion.button
            key={choice.id}
            type="button"
            disabled={disabled}
            onClick={() => {
              if (!disabled) {
                onChoose(choice.id);
              }
            }}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.2,
              delay: reduceMotion ? 0 : index * 0.06,
            }}
            whileHover={disabled || reduceMotion ? undefined : { x: 4 }}
            whileTap={disabled || reduceMotion ? undefined : { scale: 0.99 }}
            className={cn(
              "ui-interactive-card w-full p-4",
              "text-left text-sm leading-relaxed",
              disabled && "cursor-not-allowed opacity-50",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "flex size-8 shrink-0 items-center justify-center",
                "rounded-lg bg-violet-400/10",
                "text-xs font-mono text-violet-200",
              )}
            >
              {String.fromCharCode(65 + index)}
            </span>

            <span className="flex-1 text-sm text-slate-100">
              {choice.label}
            </span>

            <FiChevronRight
              aria-hidden="true"
              className="shrink-0 text-slate-400"
            />
          </motion.button>
        ))}
      </div>
    </section>
  );
}
