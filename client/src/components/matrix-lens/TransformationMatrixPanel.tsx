import { useTranslation } from "@/i18n/translation";
import { calculateLantern } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";

type LanternResult = ReturnType<typeof calculateLantern>;

interface TransformationMatrixPanelProps {
  result: LanternResult;
  className?: string;
}

export default function TransformationMatrixPanel({
  result,
  className,
}: TransformationMatrixPanelProps) {
  const { t: tr, label: localize } = useTranslation();
  const {
    params,
    matrices,
    determinant,
    areaScale,
    baseArea,
    transformedArea,
  } = result;
  const parameters = [
    {
      label: "Scale X",
      value: params.scaleX.toFixed(3),
    },
    {
      label: "Scale Y",
      value: params.scaleY.toFixed(3),
    },
    {
      label: "Rotation",
      value: `${params.rotationDegrees.toFixed(2)}°`,
    },
    {
      label: "Shear X",
      value: params.shearX.toFixed(3),
    },
  ];
  const [[a, b], [c, d]] = matrices.combined;

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl p-4",
        "border border-white/10",
        "bg-slate-950/40",
        className,
      )}
    >
      <header>
        <h4 className="font-medium text-violet-100">Linear Transformation</h4>

        <p className="mt-1 text-xs text-slate-400">
          {tr("Shape, orientation and area.")}
        </p>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {parameters.map((parameter) => (
          <div key={parameter.label} className="rounded-lg bg-white/5 p-3">
            <p className="text-xs text-slate-400">{localize(parameter.label)}</p>

            <p className="mt-1 font-mono text-sm text-violet-200">
              {parameter.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <MatrixDisplay label={tr("Scaling (S)")} matrix={matrices.scaling} />

        <MatrixDisplay label={tr("Rotation (R)")} matrix={matrices.rotation} />

        <MatrixDisplay label={tr("Shear (H)")} matrix={matrices.shear} />

        <MatrixDisplay label={tr("Combined (A)")} matrix={matrices.combined} />
      </div>

      <div
        className={cn(
          "space-y-3 rounded-xl p-4",
          "border border-violet-300/15",
          "bg-violet-400/5",
        )}
      >
        <h5 className="text-sm font-medium text-violet-200">{tr("Determinant")}</h5>

        <p className="font-mono text-xs text-slate-400">
          det(A) = (a x d) − (b x c)
        </p>

        <p className="wrap-break-word font-mono text-xs text-slate-300">
          ({a.toFixed(4)} x {d.toFixed(4)}){" − "}({b.toFixed(4)} x{" "}
          {c.toFixed(4)})
        </p>

        <p className="font-mono text-2xl text-amber-200">
          {determinant.toFixed(4)}
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <p className="text-xs text-slate-400">{tr("Base area")}</p>

            <p className="font-mono text-sm text-slate-100">
              {baseArea.toFixed(2)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">{tr("Transformed area")}</p>

            <p className="font-mono text-sm text-slate-100">
              {transformedArea.toFixed(2)}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {tr("Area scale:")} {areaScale.toFixed(4)}x
        </p>

        <p className="font-mono text-xs text-slate-300">
          {baseArea.toFixed(2)}
          {" x "}|{determinant.toFixed(4)}|{" ≈ "}
          {transformedArea.toFixed(2)}
        </p>
      </div>
    </section>
  );
}
