import { useTranslation } from "@/i18n/translation";
import { useId } from "react";
import { FiCompass } from "react-icons/fi";
import {
  PERSPECTIVE_DIMENSIONS,
  isPerspectiveVector,
  type PerspectiveVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";

interface PerspectiveVectorEditorProps {
  value: PerspectiveVector;
  onChange: (value: PerspectiveVector) => void;
  disabled?: boolean;
  className?: string;
}

const indices = [0, 1, 2, 3] as const;
const colors = [
  "text-rose-200 accent-rose-300",
  "text-sky-200 accent-sky-300",
  "text-violet-200 accent-violet-300",
  "text-emerald-200 accent-emerald-300",
] as const;
const descriptions = [
  "Understanding how others feel",
  "Reasoning and examining different viewpoints",
  "Looking inward and considering experiences",
  "Finding solutions and taking meaningful steps",
] as const;

export function PerspectiveVectorEditor({
  value,
  onChange,
  disabled = false,
  className,
}: PerspectiveVectorEditorProps) {
  const { t: tr, label: localize } = useTranslation();
  const editorId = useId();
  const valid = isPerspectiveVector(value);

  return (
    <section
      className={cn(
        "space-y-5 rounded-2xl",
        "border border-emerald-300/15",
        "bg-slate-950/40 p-4 sm:p-5",
        className,
      )}
    >
      <header className="flex items-start gap-3">
        <FiCompass
          aria-hidden="true"
          className="mt-1 size-5 text-emerald-200"
        />

        <div>
          <h3 className="font-medium text-emerald-100">{tr("Your Perspective")}</h3>

          <p className="mt-1 text-xs text-slate-400">
            {tr("Choose how you approach this thought.")}
          </p>
        </div>
      </header>

      <fieldset disabled={disabled} className="space-y-5">
        <legend className="sr-only">{tr("Perspective dimensions")}</legend>

        {indices.map((index) => {
          const id = `${editorId}-${index}`;
          const percentage = Math.round(value[index] * 100);

          return (
            <div key={index} className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor={id}
                  className={cn("text-sm font-medium", colors[index])}
                >
                  {localize(PERSPECTIVE_DIMENSIONS[index])}
                </label>

                <span className={cn("text-xs tabular-nums", colors[index])}>
                  {percentage}%
                </span>
              </div>

              <p id={`${id}-description`} className="text-xs text-slate-400">
                {localize(descriptions[index])}
              </p>

              <input
                id={id}
                aria-describedby={`${id}-description`}
                type="range"
                min={0}
                max={100}
                step={1}
                value={percentage}
                onChange={(event) => {
                  const next: PerspectiveVector = [...value];

                  next[index] = Number(event.target.value) / 100;

                  onChange(next);
                }}
                className={cn(
                  "w-full cursor-pointer",
                  "disabled:cursor-not-allowed",
                  "disabled:opacity-50",
                  colors[index],
                )}
              />
            </div>
          );
        })}
      </fieldset>

      {!valid && (
        <p role="alert" className="text-xs text-rose-200">
          {tr("Choose at least one way of approaching this thought.")}
        </p>
      )}
    </section>
  );
}
