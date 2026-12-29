import { useTranslation } from "@/i18n/translation";
import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { FiGrid, FiSliders, FiRotateCcw } from "react-icons/fi";
import { calculateLantern, type EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { EmotionControls } from "@/components/quiet-room/EmotionControls";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";
import ColorMatrixPanel from "@/components/matrix-lens/ColorMatrixPanel";
import TransformationMatrixPanel from "@/components/matrix-lens/TransformationMatrixPanel";
import SimilarityBreakdown from "@/components/matrix-lens/SimilarityBreakdown";

interface MatrixLensProps {
  emotions: EmotionVector;
  referenceEmotions?: EmotionVector;
  className?: string;
}

export default function MatrixLens({
  emotions,
  referenceEmotions,
  className,
}: MatrixLensProps) {
  const { t: tr } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const [experiment, setExperiment] = useState<EmotionVector | null>(null);
  const isExperiment = experiment !== null;
  const activeEmotions = experiment ?? emotions;
  const result = useMemo(
    () => calculateLantern(activeEmotions),
    [activeEmotions],
  );

  function startExperiment() {
    setExperiment([...emotions] as EmotionVector);
  }

  function resetExperiment() {
    setExperiment(null);
  }

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl",
        "border border-violet-300/20",
        "bg-violet-400/5",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((previous) => !previous)}
        className={cn(
          "flex w-full items-center gap-3 p-4",
          "text-left hover:bg-white/5",
        )}
      >
        <FiGrid className="shrink-0 text-violet-300" aria-hidden="true" />

        <div className="min-w-0 flex-1">
          <h3 className="font-medium text-violet-100">Matrix Lens</h3>

          <p className="mt-1 text-xs text-slate-400">
            {tr("Explore the mathematics behind this lantern.")}
          </p>
        </div>

        <span className="text-xs text-violet-300">
          {expanded ? tr("Hide") : tr("Explore")}
        </span>
      </button>

      {expanded && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-4 border-t border-white/10 p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              className={cn(
                "rounded-full border px-3 py-1",
                "text-xs font-medium",
                isExperiment
                  ? "border-amber-300/20 bg-amber-300/10 text-amber-200"
                  : "border-violet-300/20 text-violet-200",
              )}
            >
              {isExperiment ? tr("Experiment mode") : tr("Original story")}
            </span>

            <button
              type="button"
              onClick={isExperiment ? resetExperiment : startExperiment}
              className={cn(
                "inline-flex items-center gap-2",
                "rounded-lg border border-white/10",
                "px-3 py-2 text-xs text-slate-300",
                "hover:bg-white/5",
              )}
            >
              {isExperiment ? <FiRotateCcw /> : <FiSliders />}

              {isExperiment ? tr("Reset to original") : tr("Try experiment")}
            </button>
          </div>

          <div
            className={cn(
              "flex min-h-48 flex-col items-center",
              "justify-center gap-3 rounded-2xl",
              "bg-slate-950/50 p-5",
            )}
          >
            <EmotionalLantern
              emotions={activeEmotions}
              size="lg"
              animated={false}
            />

            <p className="font-mono text-sm text-violet-200">
              {result.color.hex.toUpperCase()}
            </p>
          </div>

          {isExperiment && (
            <div className="space-y-3">
              <p className="text-xs leading-relaxed text-amber-200">
                {tr("Changes are only a local simulation. The original story will not be modified.")}
              </p>

              <EmotionControls
                value={activeEmotions}
                onChange={(value: EmotionVector) => setExperiment(value)}
              />
            </div>
          )}

          <ColorMatrixPanel result={result} />

          <TransformationMatrixPanel result={result} />

          {referenceEmotions && (
            <SimilarityBreakdown
              reference={referenceEmotions}
              target={activeEmotions}
            />
          )}
        </motion.div>
      )}
    </section>
  );
}
