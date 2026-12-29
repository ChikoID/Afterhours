import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import {
  PERSPECTIVE_DIMENSIONS,
  createPerspectiveMatrixLens,
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { matrixService } from "@/services/matrix.service";
import MatrixReadout from "@/components/ui/MatrixReadout";
import MatrixVerification from "@/components/matrix-dashboard/MatrixVerification";

function VectorEditor({
  title,
  vector,
  onChange,
  className,
}: {
  title: string;
  vector: PerspectiveVector;
  onChange: (vector: PerspectiveVector) => void;
  className?: string;
}) {
  const { label: localize } = useTranslation();
  return (
    <div className={cn("space-y-4 rounded-xl bg-midnight p-5", className)}>
      <h3 className="font-pixel text-xl">{title}</h3>

      {PERSPECTIVE_DIMENSIONS.map((label, index) => (
        <label key={label} className="block space-y-2">
          <span className="flex justify-between text-sm">
            {localize(label)}
            <span>{vector[index].toFixed(2)}</span>
          </span>

          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={vector[index]}
            onChange={(event) => {
              const next: PerspectiveVector = [...vector];
              next[index] = Number(event.target.value);
              onChange(next);
            }}
            className="w-full accent-lavender"
          />
        </label>
      ))}
    </div>
  );
}

export default function PerspectiveWorkbench() {
  const { t: tr } = useTranslation();
  const [reference, setReference] = useState<PerspectiveVector>([
    0.8, 0.4, 0.7, 0.3,
  ]);
  const [candidate, setCandidate] = useState<PerspectiveVector>([
    0.6, 0.7, 0.5, 0.4,
  ]);
  const result =
    isPerspectiveVector(reference) && isPerspectiveVector(candidate)
      ? createPerspectiveMatrixLens(reference, candidate)
      : null;

  return (
    <section className="min-w-0 space-y-5 rounded-2xl border border-white/10 bg-panel/80 p-5 sm:p-6">
      <h2 className="font-pixel text-2xl text-warm-light">
        {tr("Perspective Comparison")}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <VectorEditor
          title={tr("Perspective A")}
          vector={reference}
          onChange={setReference}
          className="text-lavender"
        />

        <VectorEditor
          title={tr("Perspective B")}
          vector={candidate}
          onChange={setCandidate}
          className="text-dusty-rose"
        />
      </div>

      {result ? (
        <>
          <div className="rounded-xl border border-sage/20 bg-sage/10 p-5">
            <p className="text-sm text-sage">Cosine Similarity</p>

            <p className="my-2 font-pixel text-4xl text-sage">
              {(result.similarity * 100).toFixed(1)}%
            </p>

            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-sage transition-[width] motion-reduce:transition-none"
                style={{ width: `${result.similarity * 100}%` }}
              />
            </div>
          </div>

          <div className="grid gap-3 text-sm sm:grid-cols-2">
            <p>‖A‖ = {result.referenceMagnitude.toFixed(3)}</p>
            <p>‖B‖ = {result.candidateMagnitude.toFixed(3)}</p>
          </div>

          <div className="rounded-xl bg-midnight p-4 text-center font-mono text-lavender">
            G = Uᵀ × U
          </div>

          <div className="grid min-w-0 gap-3 md:grid-cols-2">
            <MatrixReadout title={tr("Input Matrix")} matrix={result.inputMatrix} />

            <MatrixReadout
              title={tr("Normalized Matrix (U)")}
              matrix={result.normalizedMatrix}
            />

            <MatrixReadout
              title="Transpose (Uᵀ)"
              matrix={result.transposedMatrix}
            />

            <MatrixReadout
              title="Gram Matrix (G)"
              matrix={result.similarityMatrix}
            />
          </div>

          <MatrixVerification
            inputKey={JSON.stringify([reference, candidate])}
            verify={async () => {
              const remote = await matrixService.calculatePerspective(
                reference,
                candidate,
              );

              return Math.abs(remote.similarity - result.similarity) < 1e-9;
            }}
          />
        </>
      ) : (
        <p
          role="alert"
          className="rounded-xl bg-dusty-rose/10 p-4 text-sm text-dusty-rose"
        >
          {tr("A zero vector has no defined cosine similarity.")}
        </p>
      )}
    </section>
  );
}
