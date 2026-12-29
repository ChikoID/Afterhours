import { useTranslation } from "@/i18n/translation";
import { useId } from "react";
import {
  FiCloudRain,
  FiMoon,
  FiSun,
  FiWind,
  FiRotateCcw,
} from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { EmotionVector } from "@afterhours/matrix";

interface EmotionControlsProps {
  value: EmotionVector;

  onChange: (value: EmotionVector) => void;

  disabled?: boolean;
  className?: string;
}

const emotions = [
  {
    index: 0,
    label: "Sadness",
    color: "#5569E6",
    icon: FiCloudRain,
  },
  {
    index: 1,
    label: "Anxiety",
    color: "#AC5AD7",
    icon: FiWind,
  },
  {
    index: 2,
    label: "Hope",
    color: "#FFB75A",
    icon: FiSun,
  },
  {
    index: 3,
    label: "Calmness",
    color: "#55CDAE",
    icon: FiMoon,
  },
] as const;

export function EmotionControls({
  value,
  onChange,
  disabled = false,
  className,
}: EmotionControlsProps) {
  const { t: tr, label: localize } = useTranslation();
  const id = useId();

  function updateEmotion(index: 0 | 1 | 2 | 3, intensity: number) {
    const next: [...EmotionVector] = [...value];

    next[index] = intensity;

    onChange(next);
  }

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl",
        "border border-white/10",
        "bg-[#15182A] p-4 sm:p-5",
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-medium text-violet-100">{tr("How are you feeling?")}</h3>

          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {tr("Choose the intensity that feels right for you.")}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled || value.every((emotion) => emotion === 0)}
          onClick={() => onChange([0, 0, 0, 0])}
          aria-label={tr("Reset emotions")}
          className={cn(
            "flex items-center gap-2",
            "text-xs text-slate-400",
            "hover:text-violet-300",
            "disabled:opacity-40",
          )}
        >
          <FiRotateCcw />
          {tr("Reset")}
        </button>
      </header>

      {emotions.map((emotion) => {
        const Icon = emotion.icon;
        const inputId = `${id}-${emotion.index}`;
        const intensity = value[emotion.index];
        const percentage = Math.round(intensity * 1000) / 10;

        return (
          <div key={emotion.index} className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={inputId}
                className="flex items-center gap-2 text-sm text-slate-300"
              >
                <Icon
                  style={{
                    color: emotion.color,
                  }}
                />

                {localize(emotion.label)}
              </label>

              <output
                htmlFor={inputId}
                className="text-sm font-medium tabular-nums"
                style={{
                  color: emotion.color,
                }}
              >
                {percentage}%
              </output>
            </div>

            <input
              id={inputId}
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={intensity}
              disabled={disabled}
              aria-valuetext={`${percentage}%`}
              onChange={(event) =>
                updateEmotion(emotion.index, Number(event.target.value))
              }
              style={{
                accentColor: emotion.color,
              }}
              className={cn(
                "block h-2 w-full",
                "cursor-pointer",
                "rounded-full",
                "disabled:cursor-not-allowed",
                "disabled:opacity-50",
              )}
            />

            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0%</span>
              <span>100%</span>
            </div>
          </div>
        );
      })}
    </section>
  );
}
