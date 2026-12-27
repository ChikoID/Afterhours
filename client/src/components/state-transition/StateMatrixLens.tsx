import { useState } from "react";
import { FiCheckCircle, FiAlertCircle, FiGrid } from "react-icons/fi";

import { applyStateTransition } from "@afterhours/matrix";

import { cn } from "@/utils/cn";

import { MatrixValueGrid } from "@/components/state-transition/MatrixValueGrid";

import type { StorySession } from "@/types/story-session";

interface StateMatrixLensProps {
  session: StorySession;
  className?: string;
}

const STATE_LABELS = ["Reflection", "Connection", "Rest"] as const;

function toColumnVector(state: readonly number[]): number[][] {
  return state.map((value) => [value]);
}

export function StateMatrixLens({ session, className }: StateMatrixLensProps) {
  const [selectedStep, setSelectedStep] = useState<number | null>(null);

  const [activeTab, setActiveTab] = useState<"step" | "journey">("step");

  const latestStep = session.history[session.history.length - 1];

  const selectedHistoryStep = session.history.find(
    (step) => step.stepNumber === selectedStep,
  );

  const step = selectedHistoryStep ?? latestStep;

  const summary = session.matrixSummary;

  const calculation = step
    ? applyStateTransition(step.stateBefore, step.matrix)
    : null;

  if (!summary) {
    return (
      <p className="text-sm text-slate-400">
        Matrix summary is unavailable. Reload your story progress.
      </p>
    );
  }

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl border p-4 sm:p-5",
        "border-violet-300/15 bg-violet-400/5",
        className,
      )}
    >
      {/* Header */}
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-violet-400/15 p-3 text-violet-200">
          <FiGrid aria-hidden="true" className="size-5" />
        </div>

        <div>
          <h3 className="font-medium text-violet-100">State Matrix Lens</h3>

          <p className="mt-1 text-xs text-slate-400">
            Explore the mathematics behind your journey.
          </p>
        </div>
      </header>

      {/* View selector */}
      <div className="grid grid-cols-2 gap-2">
        {(
          [
            ["step", "Selected Choice"],
            ["journey", "Journey Composition"],
          ] as const
        ).map(([tab, label]) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              "rounded-lg border px-3 py-2.5 text-xs",
              "transition-colors",
              activeTab === tab
                ? "border-violet-300/30 bg-violet-400/15 text-violet-200"
                : "border-white/10 bg-white/5 text-slate-400 hover:text-slate-200",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Individual transition */}
      {activeTab === "step" && (
        <>
          {step && calculation ? (
            <div className="space-y-5">
              <label className="block space-y-2">
                <span className="text-xs text-slate-400">Story choice</span>

                <select
                  value={
                    selectedHistoryStep
                      ? String(selectedHistoryStep.stepNumber)
                      : "latest"
                  }
                  onChange={(event) => {
                    const value = event.target.value;

                    setSelectedStep(value === "latest" ? null : Number(value));
                  }}
                  className={cn(
                    "w-full rounded-lg border p-3",
                    "border-white/10 bg-slate-950",
                    "text-sm text-slate-200",
                    "focus:border-violet-300/40 focus:outline-none",
                  )}
                >
                  <option value="latest">Latest choice</option>

                  {session.history.map((item) => (
                    <option key={item.stepNumber} value={item.stepNumber}>
                      Step {item.stepNumber} — {item.choiceLabel}
                    </option>
                  ))}
                </select>
              </label>

              <div className="rounded-xl border border-white/10 bg-slate-950/30 p-4">
                <p className="text-sm font-medium text-slate-100">
                  {step.choiceLabel}
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Leads to: {step.toNodeTitle}
                </p>
              </div>

              {/* Matrix equation */}
              <div
                className={cn(
                  "flex flex-wrap items-center justify-center",
                  "gap-x-3 gap-y-5 rounded-xl",
                  "bg-slate-950/30 p-4",
                )}
              >
                <MatrixValueGrid
                  label="Transition Matrix"
                  values={step.matrix}
                />

                <span className="text-violet-200">x</span>

                <MatrixValueGrid
                  label="Previous State"
                  values={toColumnVector(step.stateBefore)}
                />

                <span className="text-violet-200">=</span>

                <MatrixValueGrid
                  label="Calculated State"
                  values={toColumnVector(calculation.nextState)}
                />
              </div>

              {/* Row calculation */}
              <div className="space-y-3">
                <h4 className="text-sm text-slate-200">
                  Calculation Breakdown
                </h4>

                {step.matrix.map((row, index) => {
                  const [a, b, c] = row;

                  const [x, y, z] = step.stateBefore;

                  const result = a * x + b * y + c * z;

                  return (
                    <div
                      key={index}
                      className={cn(
                        "space-y-2 rounded-lg border p-3",
                        "border-white/10 bg-white/5",
                      )}
                    >
                      <p className="text-xs text-slate-400">
                        {STATE_LABELS[index]}
                      </p>

                      <p className="wrap-break-word font-mono text-xs leading-relaxed text-violet-200">
                        ({a.toFixed(3)} x {x.toFixed(3)}){" + "}({b.toFixed(3)}{" "}
                        x {y.toFixed(3)}){" + "}({c.toFixed(3)} x {z.toFixed(3)}
                        ){" = "}
                        {result.toFixed(3)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <MatrixValueGrid
                label="Saved State After Choice"
                values={toColumnVector(step.stateAfter)}
              />
            </div>
          ) : (
            <p className="rounded-xl border border-white/10 p-5 text-center text-sm text-slate-400">
              Make your first choice to inspect a state transition.
            </p>
          )}
        </>
      )}

      {/* Composite journey matrix */}
      {activeTab === "journey" && (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-slate-400">
            All transition matrices are composed in the order of your journey.
          </p>

          <div
            className={cn(
              "rounded-xl border border-violet-300/15",
              "bg-slate-950/30 p-4 text-center",
              "font-mono text-sm text-violet-200",
            )}
          >
            T_total = T_n x ... x T_2 x T_1
          </div>

          <MatrixValueGrid
            label="Composed Matrix"
            values={summary.composedMatrix}
            precision={4}
          />

          <div className="flex flex-wrap items-center justify-center gap-5">
            <MatrixValueGrid
              label="Initial State"
              values={toColumnVector(summary.initialState)}
            />

            <MatrixValueGrid
              label="Calculated Final State"
              values={toColumnVector(summary.calculatedFinalState)}
            />

            <MatrixValueGrid
              label="Saved Final State"
              values={toColumnVector(summary.finalState)}
            />
          </div>

          <div className="space-y-3 rounded-xl bg-slate-950/30 p-4 text-xs">
            <div className="flex justify-between gap-3">
              <span className="text-slate-400">Total transitions</span>

              <span className="text-slate-200">{summary.stepCount}</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-400">Maximum difference</span>

              <span className="font-mono text-slate-200">
                {summary.maxDifference.toExponential(2)}
              </span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-slate-400">History validation</span>

              <span className="text-slate-200">
                {summary.historyMatches ? "Consistent" : "Mismatch"}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Verification status */}
      <div
        role="status"
        className={cn(
          "flex items-start gap-2 rounded-xl border p-3",
          summary.consistent
            ? "border-emerald-300/20 bg-emerald-400/5 text-emerald-200"
            : "border-amber-300/20 bg-amber-400/5 text-amber-200",
        )}
      >
        {summary.consistent ? (
          <FiCheckCircle aria-hidden="true" className="mt-0.5 shrink-0" />
        ) : (
          <FiAlertCircle aria-hidden="true" className="mt-0.5 shrink-0" />
        )}

        <p className="text-xs leading-relaxed">
          {summary.consistent
            ? "The matrix calculation matches your saved narrative state."
            : "A difference was detected between the matrix calculation and saved progress."}
        </p>
      </div>
    </section>
  );
}
