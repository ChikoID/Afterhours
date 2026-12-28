import { useState } from "react";

import { FiCompass } from "react-icons/fi";

import {
  isPerspectiveVector,
  createPerspectiveSimilarityMatrix,
  calculatePerspectiveSimilarity,
  type PerspectiveVector,
} from "@afterhours/matrix";

import { cn } from "@/utils/cn";

import { PerspectiveVectorEditor } from "@/components/midnight-square/PerspectiveVectorEditor";

const REFERENCE_VECTOR: PerspectiveVector = [0.5, 0.5, 0.5, 0.5];

interface PerspectiveFountainProps {
  className?: string;
}

export function PerspectiveFountain({ className }: PerspectiveFountainProps) {
  const [perspective, setPerspective] = useState<PerspectiveVector>([
    0.8, 0.6, 0.3, 0.4,
  ]);

  const valid = isPerspectiveVector(perspective);

  const matrix = valid
    ? createPerspectiveSimilarityMatrix([perspective, REFERENCE_VECTOR])
    : null;

  const similarity = valid
    ? calculatePerspectiveSimilarity(perspective, REFERENCE_VECTOR)
    : null;

  return (
    <section
      className={cn(
        "space-y-6 rounded-3xl",
        "border border-emerald-300/15",
        "bg-slate-900/60 p-5 sm:p-7",
        className,
      )}
    >
      <header className="flex items-start gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0",
            "items-center justify-center",
            "rounded-2xl bg-emerald-300/10",
            "text-emerald-200",
          )}
        >
          <FiCompass aria-hidden="true" className="size-7" />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-emerald-100">
            Perspective Fountain
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Explore how different perspectives connect through mathematics.
          </p>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <PerspectiveVectorEditor
          value={perspective}
          onChange={setPerspective}
        />

        <div className="space-y-4">
          <div
            className={cn(
              "space-y-3 rounded-2xl",
              "border border-white/10",
              "bg-slate-950/40 p-5",
            )}
          >
            <h3 className="text-sm font-medium text-slate-200">
              Example Reference Vector
            </h3>

            <p className="font-mono text-sm text-violet-200">
              [{REFERENCE_VECTOR.join(", ")}]
            </p>

            <p className="text-xs text-slate-400">
              This is a sample vector for mathematical exploration, not another
              user's data.
            </p>
          </div>

          {matrix && similarity !== null && (
            <>
              <div
                className={cn(
                  "space-y-4 rounded-2xl",
                  "border border-violet-300/15",
                  "bg-violet-300/5 p-5",
                )}
              >
                <h3 className="font-medium text-violet-100">Gram Matrix</h3>

                <p className="font-mono text-sm text-slate-400">G = Uᵀ × U</p>

                <div
                  className={cn(
                    "mx-auto grid max-w-56",
                    "grid-cols-2 gap-3",
                    "border-x border-violet-300/30 px-3",
                  )}
                >
                  {matrix.flatMap((row, rowIndex) =>
                    row.map((element, columnIndex) => (
                      <div
                        key={`${rowIndex}-${columnIndex}`}
                        className={cn(
                          "rounded-lg p-3 text-center",
                          "font-mono text-sm",
                          rowIndex === columnIndex
                            ? "bg-white/5 text-slate-300"
                            : "bg-violet-300/10 text-violet-200",
                        )}
                      >
                        {element.toFixed(3)}
                      </div>
                    )),
                  )}
                </div>
              </div>

              <div
                className={cn(
                  "space-y-3 rounded-2xl",
                  "border border-emerald-300/15",
                  "bg-emerald-300/5 p-5",
                )}
              >
                <p className="text-xs text-slate-400">Cosine Similarity</p>

                <p className="text-3xl font-semibold text-emerald-200">
                  {(similarity * 100).toFixed(1)}%
                </p>

                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      "bg-emerald-300/70",
                      "motion-safe:transition-all",
                    )}
                    style={{
                      width: `${similarity * 100}%`,
                    }}
                  />
                </div>

                <p className="text-xs text-slate-400">
                  Mathematical similarity between the two perspective vectors.
                </p>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={() => {
              setPerspective([0.5, 0.5, 0.5, 0.5]);
            }}
            className={cn(
              "w-full rounded-xl border border-white/10",
              "px-4 py-3 text-sm text-slate-300",
              "transition-colors hover:bg-white/5",
            )}
          >
            Reset Perspective
          </button>
        </div>
      </div>
    </section>
  );
}
