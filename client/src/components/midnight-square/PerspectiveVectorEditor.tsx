import { useId } from "react";

import { FiCompass } from "react-icons/fi";

import {
  PERSPECTIVE_DIMENSIONS,
  isPerspectiveVector,
  getPerspectiveMagnitude,
  normalizePerspectiveVector,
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
  const editorId = useId();

  const valid = isPerspectiveVector(value);

  const magnitude = valid ? getPerspectiveMagnitude(value) : 0;

  const normalized = valid ? normalizePerspectiveVector(value) : null;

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
          <h3 className="font-medium text-emerald-100">Perspective Vector</h3>

          <p className="mt-1 text-xs text-slate-400">
            Choose how you approach this thought.
          </p>
        </div>
      </header>

      <fieldset disabled={disabled} className="space-y-5">
        <legend className="sr-only">Perspective dimensions</legend>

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
                  {PERSPECTIVE_DIMENSIONS[index]}
                </label>

                <span className={cn("text-xs tabular-nums", colors[index])}>
                  {percentage}%
                </span>
              </div>

              <p id={`${id}-description`} className="text-xs text-slate-400">
                {descriptions[index]}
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

      <div className="grid grid-cols-2 gap-3">
        <div
          className={cn("rounded-xl border border-white/10", "bg-white/5 p-3")}
        >
          <p className="text-xs text-slate-400">Input Vector</p>

          <div className="mt-3 border-x border-slate-600 text-center">
            {value.map((element, index) => (
              <p key={index} className="font-mono text-sm text-slate-200">
                {element.toFixed(2)}
              </p>
            ))}
          </div>
        </div>

        <div
          className={cn("rounded-xl border border-white/10", "bg-white/5 p-3")}
        >
          <p className="text-xs text-slate-400">Normalized Vector</p>

          {normalized ? (
            <div className="mt-3 border-x border-slate-600 text-center">
              {normalized.map((element, index) => (
                <p key={index} className="font-mono text-sm text-emerald-200">
                  {element.toFixed(3)}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-xs text-rose-200">Undefined</p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400">Vector magnitude</span>

        <span className="font-mono text-sm text-violet-200">
          {magnitude.toFixed(4)}
        </span>
      </div>

      {!valid && (
        <p role="alert" className="text-xs text-rose-200">
          Choose at least one non-zero perspective dimension.
        </p>
      )}
    </section>
  );
}
