import { useTranslation } from "@/i18n/translation";
import { EMOTION_COLOR_MATRIX, calculateLantern } from "@afterhours/matrix";
import { FiX, FiArrowRight } from "react-icons/fi";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";

type LanternResult = ReturnType<typeof calculateLantern>;

interface ColorMatrixPanelProps {
  result: LanternResult;
  className?: string;
}

function toColumn(values: readonly number[]): number[][] {
  return values.map((value) => [value]);
}

export default function ColorMatrixPanel({
  result,
  className,
}: ColorMatrixPanelProps) {
  const { t: tr } = useTranslation();
  const { color } = result;

  return (
    <section
      className={cn(
        "space-y-4 rounded-2xl p-4",
        "border border-white/10",
        "bg-slate-950/40",
        className,
      )}
    >
      <header>
        <h4 className="font-medium text-violet-100">Color Matrix</h4>

        <p className="mt-1 text-xs text-slate-400">
          {tr("Emotion vector to RGB color.")}
        </p>
      </header>

      <div className="flex flex-wrap items-start gap-5">
        <MatrixDisplay label={tr("Input vector")} matrix={toColumn(result.emotion)} />

        <MatrixDisplay
          label={tr("Normalized vector")}
          matrix={toColumn(color.normalized)}
        />
      </div>

      {color.isNeutral ? (
        <p className="text-xs leading-relaxed text-slate-400">
          {tr("All emotion intensities are zero. The engine uses its neutral color instead of dividing by zero.")}
        </p>
      ) : (
        <div
          className={cn(
            "flex flex-wrap items-center",
            "gap-3 rounded-xl p-3",
            "bg-slate-900/50",
          )}
        >
          <MatrixDisplay label={tr("Color matrix")} matrix={EMOTION_COLOR_MATRIX} />

          <FiX className="text-slate-500" aria-hidden="true" />

          <MatrixDisplay
            label={tr("Normalized")}
            matrix={toColumn(color.normalized)}
          />

          {color.rawRgb !== null && (
            <>
              <FiArrowRight className="text-slate-500" aria-hidden="true" />

              <MatrixDisplay
                label={tr("Raw RGB")}
                matrix={toColumn(color.rawRgb)}
              />
            </>
          )}
        </div>
      )}

      <div className="flex items-center gap-4">
        <div
          className={cn(
            "h-12 w-12 shrink-0 rounded-xl",
            "border border-white/20",
          )}
          style={{
            backgroundColor: color.hex,
          }}
          aria-label={tr("Color {hex}", { hex: color.hex })}
        />

        <div>
          <p className="text-xs text-slate-400">{tr("Final lantern color")}</p>

          <p className="font-mono text-sm text-slate-100">
            {color.hex.toUpperCase()}
          </p>
        </div>
      </div>
    </section>
  );
}
