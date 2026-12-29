import { useTranslation } from "@/i18n/translation";
import {
  PERSPECTIVE_DIMENSIONS,
  type PerspectiveVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";

interface PerspectiveSummaryProps {
  perspective: PerspectiveVector;
  className?: string;
}

const colors = [
  "bg-rose-300/70",
  "bg-sky-300/70",
  "bg-violet-300/70",
  "bg-emerald-300/70",
] as const;
const indices = [0, 1, 2, 3] as const;

export function PerspectiveSummary({
  perspective,
  className,
}: PerspectiveSummaryProps) {
  const { t: tr, label: localize } = useTranslation();
  return (
    <section
      className={cn(
        "space-y-3 rounded-xl",
        "border border-white/10",
        "bg-white/3 p-4",
        className,
      )}
    >
      <h4 className="text-xs font-medium text-slate-300">{tr("Shared Perspective")}</h4>

      <div className="grid grid-cols-2 gap-4">
        {indices.map((index) => {
          const percentage = Math.round(perspective[index] * 100);

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  {localize(PERSPECTIVE_DIMENSIONS[index])}
                </span>

                <span className="text-xs text-slate-300">{percentage}%</span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
                <div
                  className={cn("h-full rounded-full", colors[index])}
                  style={{
                    width: `${percentage}%`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
