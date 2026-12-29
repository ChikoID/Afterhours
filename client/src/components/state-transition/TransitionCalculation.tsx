import { useTranslation } from "@/i18n/translation";
import { FiX, FiArrowRight } from "react-icons/fi";
import { NARRATIVE_STATE_LABELS } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";
import type { StateLabResult } from "@/types/state-transition";

interface TransitionCalculationProps {
  result: StateLabResult;
  className?: string;
}

function toColumn(values: readonly number[]): number[][] {
  return values.map((value) => [value]);
}

export default function TransitionCalculation({
  result,
  className,
}: TransitionCalculationProps) {
  const { t: tr, label: localize } = useTranslation();
  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl p-4",
        "border border-violet-300/15",
        "bg-violet-400/5",
        className,
      )}
    >
      <header>
        <h3 className="font-medium text-violet-100">{tr("Transition Calculation")}</h3>

        <p className="mt-1 text-xs text-slate-400">{result.choiceLabel}</p>
      </header>

      <p className="font-mono text-sm text-violet-200">x(t+1) = A x x(t)</p>

      <div
        className={cn(
          "flex flex-wrap items-center gap-4",
          "rounded-xl bg-slate-950/40 p-4",
        )}
      >
        <MatrixDisplay
          label={tr("Transition matrix (A)")}
          matrix={result.matrix}
          precision={3}
        />

        <FiX className="text-slate-400" aria-hidden="true" />

        <MatrixDisplay
          label={tr("Previous state")}
          matrix={toColumn(result.previousState)}
        />

        <FiArrowRight className="text-slate-400" aria-hidden="true" />

        <MatrixDisplay
          label={tr("Raw next state")}
          matrix={toColumn(result.rawNextState)}
        />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-medium text-slate-200">
          {tr("Row-by-row calculation")}
        </h4>

        {result.contributions.map((row, index) => (
          <div key={index} className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-violet-200">
              {localize(NARRATIVE_STATE_LABELS[index])}
            </p>

            <p className="mt-1 wrap-break-word font-mono text-xs leading-relaxed text-slate-300">
              {result.matrix[index]
                .map(
                  (coefficient, col) =>
                    `(${coefficient.toFixed(3)} x ${result.previousState[col].toFixed(3)})`,
                )
                .join(" + ")}
            </p>

            <p className="mt-1 font-mono text-xs text-slate-400">
              = {row.map((value) => value.toFixed(4)).join(" + ")}
            </p>

            <p className="mt-1 font-mono text-sm text-amber-200">
              ≈ {result.rawNextState[index].toFixed(4)}
            </p>
          </div>
        ))}
      </div>

      <MatrixDisplay label={tr("Column sums")} matrix={[result.columnSums]} />

      <div
        className={cn(
          "space-y-2 rounded-xl p-4",
          "border border-emerald-300/15",
          "bg-emerald-400/5",
        )}
      >
        <MatrixDisplay
          label={tr("Final normalized state")}
          matrix={toColumn(result.nextState)}
          precision={4}
        />

        <p className="text-xs text-emerald-200">
          {tr("State sum:")} {result.nextSum.toFixed(6)}
        </p>

        <p className="text-xs text-slate-400">
          {tr("Numerical correction only. Matrix values remain unchanged.")}
        </p>
      </div>
    </section>
  );
}
