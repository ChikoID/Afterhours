import { FiActivity, FiCircle } from "react-icons/fi";

import { calculateLantern } from "@afterhours/matrix";
import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { EmotionalLantern } from "@/components/lantern/EmotionalLantern";

interface LanternPreviewProps {
  emotions: EmotionVector;
  className?: string;
}

export function LanternPreview({ emotions, className }: LanternPreviewProps) {
  const lantern = calculateLantern(emotions);

  return (
    <section
      className={cn(
        "overflow-hidden rounded-2xl",
        "border border-white/10",
        "bg-[#15182A]",
        className,
      )}
    >
      <header className="p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-medium text-violet-100">
          <FiActivity className="text-violet-300" />
          Your lantern
        </h3>

        <p className="mt-1 text-xs text-slate-400">
          A visual reflection of your selected emotions.
        </p>
      </header>

      <div
        className={cn(
          "relative flex justify-center",
          "overflow-hidden",
          "bg-[radial-gradient(ellipse_at_center,#292440,#111426)]",
        )}
      >
        <EmotionalLantern emotions={emotions} size="lg" />
      </div>

      <div className="space-y-4 border-t border-white/10 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-2 text-sm text-slate-400">
            <FiCircle
              style={{
                color: lantern.color.hex,
                fill: lantern.color.hex,
              }}
            />
            Lantern color
          </span>

          <span
            className="font-mono text-sm"
            style={{
              color: lantern.color.hex,
            }}
          >
            {lantern.color.hex}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-slate-500">Rotation</p>

            <p className="mt-1 font-mono text-sm text-violet-200">
              {lantern.params.rotationDegrees.toFixed(2)}°
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-slate-500">Shear</p>

            <p className="mt-1 font-mono text-sm text-violet-200">
              {lantern.params.shearX.toFixed(3)}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-slate-500">Determinant</p>

            <p className="mt-1 font-mono text-sm text-amber-200">
              {lantern.determinant.toFixed(3)}
            </p>
          </div>

          <div className="rounded-xl bg-white/5 p-3">
            <p className="text-xs text-slate-500">Area scale</p>

            <p className="mt-1 font-mono text-sm text-emerald-300">
              {lantern.areaScale.toFixed(3)}x
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-violet-300/10 p-3">
          <p className="mb-3 text-xs text-slate-400">Transformation matrix</p>

          <div className="mx-auto grid max-w-40 grid-cols-2 gap-3 border-x-2 border-violet-400/40 px-3 py-2 text-center">
            {lantern.matrices.combined.flat().map((value, index) => (
              <span key={index} className="font-mono text-sm text-violet-200">
                {value.toFixed(3)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
