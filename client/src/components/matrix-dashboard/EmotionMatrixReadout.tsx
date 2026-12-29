import { useTranslation } from "@/i18n/translation";
import {
  EMOTION_COLOR_MATRIX,
  calculateEmotionColor,
  type EmotionVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixReadout from "@/components/ui/MatrixReadout";

interface EmotionMatrixReadoutProps {
  emotion: EmotionVector;
}

export default function EmotionMatrixReadout({
  emotion,
}: EmotionMatrixReadoutProps) {
  const { t: tr, label: localize } = useTranslation();
  const result = calculateEmotionColor(emotion);

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl border",
        "border-white/10 bg-panel/80 p-5 sm:p-6",
      )}
    >
      <header>
        <h2 className="font-pixel text-2xl text-warm-light">
          {tr("Inside the Emotion Matrix")}
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-starlight/60">
          {tr("A 3 × 4 color matrix multiplies the normalized emotion vector to produce three RGB channels.")}
        </p>
      </header>

      <div className="rounded-xl border border-white/5 bg-midnight p-4 text-center font-mono text-sm text-lavender">
        C = M × e
      </div>

      <div className="grid min-w-0 items-start gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <MatrixReadout
          title={tr("Color Matrix (3 × 4)")}
          matrix={EMOTION_COLOR_MATRIX.map((row) => [...row])}
        />

        <MatrixReadout
          title={tr("Normalized Emotion")}
          matrix={result.normalized.map((value) => [value])}
        />

        {result.rawRgb !== null ? (
          <MatrixReadout
            title={tr("Raw RGB")}
            matrix={result.rawRgb.map((value) => [value])}
          />
        ) : (
          <div className="rounded-xl bg-midnight p-4">
            <p className="font-pixel text-lg text-warm-light">
              {tr("Neutral fallback")}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-starlight/60">
              {tr("All emotion intensities are zero. The engine uses its default neutral color.")}
            </p>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {["Red", "Green", "Blue"].map((label, index) => {
          const value = result.rgb[index];
          const color = ["text-rose-300", "text-emerald-300", "text-sky-300"][
            index
          ];

          return (
            <div key={label} className="rounded-xl bg-midnight p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-starlight/60">{localize(label)}</span>

                <span className={cn("font-pixel text-xl", color)}>{value}</span>
              </div>

              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={cn(
                    "h-full rounded-full bg-current",
                    "transition-[width] motion-reduce:transition-none",
                    color,
                  )}
                  style={{
                    width: `${(value / 255) * 100}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 rounded-xl bg-midnight p-4">
        <div
          className="size-14 shrink-0 rounded-xl"
          style={{
            backgroundColor: result.hex,
            boxShadow: `0 0 24px ${result.hex}50`,
          }}
        />

        <div>
          <p className="text-xs text-starlight/50">{tr("Final lantern color")}</p>

          <p className="mt-1 font-mono text-xl text-starlight">{result.hex}</p>

          <p className="text-xs text-starlight/60">
            RGB ({result.rgb.join(", ")})
          </p>
        </div>
      </div>
    </section>
  );
}
