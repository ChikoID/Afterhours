import { useTranslation } from "@/i18n/translation";
import { FiGrid } from "react-icons/fi";
import { calculateRoomTransformation } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";

interface RoomTransformationLensProps {
  rotationDegrees: number;
  scalePercent: number;
  className?: string;
}

export function RoomTransformationLens({
  rotationDegrees,
  scalePercent,
  className,
}: RoomTransformationLensProps) {
  const { t: tr } = useTranslation();
  const result = calculateRoomTransformation(rotationDegrees, scalePercent);

  return (
    <details
      className={cn(
        "min-w-0 overflow-hidden rounded-xl",
        "border border-lavender/20 bg-lavender/5",
        className,
      )}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center gap-2",
          "px-3 py-3 text-sm text-violet-200",
          "hover:bg-white/5",
        )}
      >
        <FiGrid />
        Transformation Matrix Lens
      </summary>

      <div className="space-y-4 border-t border-white/10 p-3">
        <div className="space-y-1 text-xs text-slate-400">
          <p>{tr("Rotation:")} {rotationDegrees}°</p>
          <p>{tr("Scale:")} {scalePercent}%</p>
        </div>

        <MatrixDisplay label={tr("S: Scaling matrix")} matrix={result.scaling} />

        <MatrixDisplay label={tr("R: Rotation matrix")} matrix={result.rotation} />

        <MatrixDisplay label="T = R x S" matrix={result.combined} />

        <div
          className={cn(
            "space-y-3 rounded-xl",
            "border border-white/5 bg-midnight/60 p-3",
          )}
        >
          <div>
            <p className="text-xs text-slate-400">{tr("Determinant")}</p>

            <p className="mt-1 font-mono text-lg text-lavender">
              {result.determinant.toFixed(3)}
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-400">{tr("Area scale")}</p>

            <p className="mt-1 font-mono text-warm-light">
              {(result.areaScale * 100).toFixed(1)}%
            </p>
          </div>
        </div>

        <code
          className={cn(
            "block break-all rounded-lg",
            "bg-midnight p-3 text-xs text-sage",
          )}
        >
          {result.cssMatrix}
        </code>

        <p className="text-xs leading-relaxed text-slate-400">
          {tr("Transformations change the sprite appearance without changing its resource production.")}
        </p>
      </div>
    </details>
  );
}
