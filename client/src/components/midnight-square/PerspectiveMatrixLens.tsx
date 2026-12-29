import { useTranslation } from "@/i18n/translation";
import { FiGrid } from "react-icons/fi";
import {
  PERSPECTIVE_DIMENSIONS,
  createPerspectiveMatrixLens,
  type PerspectiveVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";

interface PerspectiveMatrixLensProps {
  reference: PerspectiveVector;

  candidate: PerspectiveVector;

  candidateTitle: string;

  className?: string;
}

interface MatrixTableProps {
  title: string;

  matrix: number[][];

  rowLabels: readonly string[];

  columnLabels: readonly string[];

  highlightOffDiagonal?: boolean;
}

function MatrixTable({
  title,
  matrix,
  rowLabels,
  columnLabels,
  highlightOffDiagonal = false,
}: MatrixTableProps) {
  const { label: localize } = useTranslation();
  return (
    <div
      className={cn(
        "space-y-3 rounded-xl",
        "border border-white/10",
        "bg-slate-950/40 p-4",
      )}
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-slate-200">{title}</h4>

        <span className="font-mono text-xs text-slate-500">
          {matrix.length} × {matrix[0]?.length ?? 0}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table
          aria-label={title}
          className="w-full border-separate border-spacing-1"
        >
          <thead>
            <tr>
              <th scope="col" />

              {columnLabels.map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="px-2 py-1 text-xs font-normal text-slate-400"
                >
                  {localize(label)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {matrix.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <th
                  scope="row"
                  className="px-2 text-left text-xs font-normal text-slate-400"
                >
                  {localize(rowLabels[rowIndex])}
                </th>

                {row.map((element, columnIndex) => (
                  <td
                    key={columnIndex}
                    className={cn(
                      "rounded-md px-3 py-2",
                      "text-center font-mono text-xs",

                      highlightOffDiagonal && rowIndex !== columnIndex
                        ? "bg-emerald-300/15 text-emerald-200"
                        : "bg-white/5 text-violet-200",
                    )}
                  >
                    {element.toFixed(4)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const VECTOR_LABELS = ["Query", "Post"] as const;

export function PerspectiveMatrixLens({
  reference,
  candidate,
  candidateTitle,
  className,
}: PerspectiveMatrixLensProps) {
  const { t: tr } = useTranslation();
  const lens = createPerspectiveMatrixLens(reference, candidate);
  const percentage = lens.similarity * 100;

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl",
        "border border-violet-300/20",
        "bg-violet-300/5 p-4 sm:p-5",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        <FiGrid
          aria-hidden="true"
          className="mt-1 size-5 shrink-0 text-violet-200"
        />

        <div>
          <h3 className="font-semibold text-violet-100">
            Perspective Matrix Lens
          </h3>

          <p className="mt-1 wrap-break-word text-xs text-slate-400">
            {tr("Comparing with:")} {candidateTitle}
          </p>
        </div>
      </header>

      <MatrixTable
        title={tr("Input Matrix P")}
        matrix={lens.inputMatrix}
        rowLabels={PERSPECTIVE_DIMENSIONS}
        columnLabels={VECTOR_LABELS}
      />

      <div className="grid grid-cols-2 gap-3">
        <div
          className={cn("rounded-xl border border-white/10", "bg-white/5 p-3")}
        >
          <p className="text-xs text-slate-400">{tr("Query Magnitude")}</p>

          <p className="mt-2 font-mono text-sm text-violet-200">
            {lens.referenceMagnitude.toFixed(4)}
          </p>
        </div>

        <div
          className={cn("rounded-xl border border-white/10", "bg-white/5 p-3")}
        >
          <p className="text-xs text-slate-400">{tr("Post Magnitude")}</p>

          <p className="mt-2 font-mono text-sm text-violet-200">
            {lens.candidateMagnitude.toFixed(4)}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs text-slate-400">
          {tr("Normalize each column: u = p / ||p||")}
        </p>

        <MatrixTable
          title={tr("Normalized Matrix U")}
          matrix={lens.normalizedMatrix}
          rowLabels={PERSPECTIVE_DIMENSIONS}
          columnLabels={VECTOR_LABELS}
        />
      </div>

      <MatrixTable
        title={tr("Transposed Matrix Uᵀ")}
        matrix={lens.transposedMatrix}
        rowLabels={VECTOR_LABELS}
        columnLabels={PERSPECTIVE_DIMENSIONS}
      />

      <div className="space-y-3">
        <div className="text-center">
          <p className="font-mono text-sm text-violet-200">G = Uᵀ × U</p>

          <p className="mt-1 font-mono text-xs text-slate-500">
            (2 × 4) × (4 × 2) = (2 × 2)
          </p>
        </div>

        <MatrixTable
          title="Gram Matrix G"
          matrix={lens.similarityMatrix}
          rowLabels={VECTOR_LABELS}
          columnLabels={VECTOR_LABELS}
          highlightOffDiagonal
        />
      </div>

      <div
        className={cn(
          "space-y-3 rounded-xl",
          "border border-emerald-300/15",
          "bg-emerald-300/10 p-5",
        )}
      >
        <p className="text-xs text-slate-400">Cosine Similarity: G[0][1]</p>

        <p className="text-3xl font-semibold text-emerald-200">
          {percentage.toFixed(2)}%
        </p>

        <div className="h-2 overflow-hidden rounded-full bg-white/5">
          <div
            className={cn(
              "h-full rounded-full",
              "bg-emerald-300/70",
              "motion-safe:transition-all",
            )}
            style={{
              width: `${percentage}%`,
            }}
          />
        </div>

        <p className="text-xs leading-relaxed text-slate-400">
          {tr("The off-diagonal cells show the cosine similarity between these two perspective vectors, not the quality of either opinion.")}
        </p>
      </div>
    </section>
  );
}
