import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import {
  NARRATIVE_STATE_LABELS,
  type NarrativeState,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";

const STATE_COLORS = ["bg-violet-300", "bg-rose-300", "bg-emerald-300"];
const STATE_TEXT_COLORS = [
  "text-violet-200",
  "text-rose-200",
  "text-emerald-200",
];

interface StateVectorBarsProps {
  state: NarrativeState;
  previousState?: NarrativeState;
  className?: string;
}

export default function StateVectorBars({
  state,
  previousState,
  className,
}: StateVectorBarsProps) {
  const { label: localize, t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn(
        "space-y-4 rounded-2xl p-4",
        "border border-white/10",
        "bg-slate-950/40",
        className,
      )}
    >
      {NARRATIVE_STATE_LABELS.map((label, index) => {
        const percentage = state[index] * 100;
        const difference = previousState
          ? (state[index] - previousState[index]) * 100
          : null;

        return (
          <div key={label} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span
                className={cn("text-sm font-medium", STATE_TEXT_COLORS[index])}
              >
                {localize(label)}
              </span>

              <div className="flex items-center gap-2">
                {difference !== null && (
                  <span className="text-xs tabular-nums text-slate-400">
                    {difference > 0 ? "+" : ""}
                    {difference.toFixed(1)} pp
                  </span>
                )}

                <span className="font-mono text-sm text-slate-200">
                  {percentage.toFixed(1)}%
                </span>
              </div>
            </div>

            <div
              role="meter"
              aria-label={localize(label)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percentage}
              className={cn(
                "h-2.5 overflow-hidden",
                "rounded-full bg-white/10",
              )}
            >
              <motion.div
                initial={false}
                animate={{
                  width: `${percentage}%`,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.45,
                }}
                className={cn("h-full rounded-full", STATE_COLORS[index])}
              />
            </div>
          </div>
        );
      })}

      <p className="text-xs text-slate-500">
        {tr("Total state:")} {state.reduce((sum, value) => sum + value, 0).toFixed(4)}
      </p>
    </div>
  );
}
