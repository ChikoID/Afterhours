import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

type EmotionVariant = "sadness" | "anxiety" | "hope" | "calmness";

type EmotionSliderProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  variant: EmotionVariant;
  className?: string;
};

const variants: Record<EmotionVariant, string> = {
  sadness: "accent-[#5569E6]",
  anxiety: "accent-[#AC5AD7]",
  hope: "accent-[#FFB75A]",
  calmness: "accent-[#55CDAE]",
};

export default function EmotionSlider({
  label,
  value,
  onChange,
  variant,
  className,
}: EmotionSliderProps) {
  const { label: localize } = useTranslation();
  return (
    <label className={cn("block rounded-xl bg-panel/60 p-4", className)}>
      <span className="flex items-center justify-between">
        <span className="text-sm text-starlight">{localize(label)}</span>

        <span className="font-pixel text-warm-light">{value}%</span>
      </span>

      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className={cn("mt-3 w-full cursor-pointer", variants[variant])}
      />
    </label>
  );
}
