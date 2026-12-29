import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import {
  calculateEmotionColor,
  emotionToTransformation,
  calculateLanternTransformation,
  type EmotionVector,
  type TransformationParams,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { matrixService } from "@/services/matrix.service";
import ObjectVisualizer from "./ObjectVisualizer";
import MatrixReadout from "@/components/ui/MatrixReadout";

type TransformationPreviewProps = {
  emotion: EmotionVector;
  className?: string;
};

type TransformationMode = "emotion" | "manual";

type Verification = {
  params: TransformationParams;
  matches: boolean;
};

const DEFAULT_PARAMS: TransformationParams = {
  scaleX: 1,
  scaleY: 1,
  rotationDegrees: 0,
  shearX: 0,
};
const controls = [
  {
    key: "scaleX",
    label: "Scale X",
    min: 0.5,
    max: 2,
    step: 0.05,
  },
  {
    key: "scaleY",
    label: "Scale Y",
    min: 0.5,
    max: 2,
    step: 0.05,
  },
  {
    key: "rotationDegrees",
    label: "Rotation",
    min: -45,
    max: 45,
    step: 1,
  },
  {
    key: "shearX",
    label: "Shear",
    min: -0.6,
    max: 0.6,
    step: 0.05,
  },
] as const;

export default function TransformationPreview({
  emotion,
  className,
}: TransformationPreviewProps) {
  const { t: tr, label: localize } = useTranslation();
  const [mode, setMode] = useState<TransformationMode>("emotion");
  const [manualParams, setManualParams] = useState(DEFAULT_PARAMS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verification, setVerification] = useState<Verification | null>(null);
  const params =
    mode === "emotion" ? emotionToTransformation(emotion) : manualParams;
  const result = calculateLanternTransformation(params);
  const color = calculateEmotionColor(emotion).hex;
  const verificationIsCurrent =
    verification !== null &&
    controls.every(({ key }) => verification.params[key] === params[key]);

  async function verifyBackend() {
    setLoading(true);
    setError(null);
    setVerification(null);

    const submittedParams = { ...params };
    const expected = calculateLanternTransformation(submittedParams);

    try {
      const response =
        await matrixService.calculateTransformation(submittedParams);
      const tolerance = 0.0000001;
      const determinantMatches =
        Math.abs(expected.determinant - response.determinant) < tolerance;
      const areaMatches =
        Math.abs(expected.transformedArea - response.transformedArea) <
        tolerance;
      const pointsMatch = expected.transformedPoints.every((row, i) =>
        row.every(
          (value, j) =>
            Math.abs(value - response.transformedPoints[i][j]) < tolerance,
        ),
      );

      setVerification({
        params: submittedParams,

        matches: determinantMatches && areaMatches && pointsMatch,
      });
    } catch (err) {
      setError(err instanceof Error ? feedbackKey(err) : "Verifikasi gagal");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className={cn(
        "space-y-6 rounded-2xl border",
        "border-white/10 bg-panel/80 p-6",
        className,
      )}
    >
      <h2 className="font-pixel text-3xl text-warm-light">
        Transformation Laboratory
      </h2>

      <div className="flex flex-wrap gap-2">
        {(["emotion", "manual"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={mode === option}
            onClick={() => setMode(option)}
            className={cn(
              "rounded-xl px-4 py-2 text-sm font-semibold",
              mode === option
                ? "bg-lavender text-midnight"
                : "bg-midnight text-starlight/60",
            )}
          >
            {option === "emotion" ? tr("Emotion Mode") : tr("Manual Mode")}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="space-y-4">
          {controls.map((control) => (
            <label
              key={control.key}
              className="block rounded-xl bg-midnight p-4"
            >
              <span className="flex justify-between text-sm">
                <span>{localize(control.label)}</span>

                <span className="text-warm-light">
                  {params[control.key].toFixed(2)}

                  {control.key === "rotationDegrees" ? "°" : ""}
                </span>
              </span>

              <input
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={params[control.key]}
                disabled={mode === "emotion"}
                onChange={(event) => {
                  const value = Number(event.target.value);

                  setManualParams((previous) => ({
                    ...previous,
                    [control.key]: value,
                  }));
                }}
                className={cn(
                  "mt-4 w-full accent-lavender",
                  "disabled:cursor-not-allowed",
                  "disabled:opacity-50",
                )}
              />
            </label>
          ))}

          <button
            type="button"
            onClick={() => {
              setManualParams(DEFAULT_PARAMS);
              setMode("manual");
            }}
            className={cn(
              "w-full rounded-xl border",
              "border-lavender/30 p-3",
              "text-sm text-lavender",
            )}
          >
            {tr("Reset Transform")}
          </button>
        </div>

        <ObjectVisualizer
          originalPoints={result.originalPoints}
          transformedPoints={result.transformedPoints}
          color={color}
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-midnight p-4">
          <p className="text-sm text-starlight/60">{tr("Determinant")}</p>

          <p className="mt-2 font-pixel text-3xl text-warm-light">
            {result.determinant.toFixed(3)}
          </p>
        </div>

        <div className="rounded-xl bg-midnight p-4">
          <p className="text-sm text-starlight/60">{tr("Original Area")}</p>

          <p className="mt-2 font-pixel text-3xl">{result.originalArea}</p>
        </div>

        <div className="rounded-xl bg-midnight p-4">
          <p className="text-sm text-starlight/60">{tr("Transformed Area")}</p>

          <p className="mt-2 font-pixel text-3xl text-sage">
            {result.transformedArea.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <MatrixReadout title={tr("Scaling (S)")} matrix={result.matrices.scaling} />
        <MatrixReadout title={tr("Shear (H)")} matrix={result.matrices.shear} />
        <MatrixReadout title={tr("Rotation (R)")} matrix={result.matrices.rotation} />
        <MatrixReadout title={tr("Combined (T)")} matrix={result.matrices.combined} />
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <MatrixReadout
          title={tr("Original Coordinates")}
          matrix={result.originalPoints}
        />

        <MatrixReadout
          title={tr("Transformed Coordinates")}
          matrix={result.transformedPoints}
        />
      </div>

      <button
        type="button"
        onClick={verifyBackend}
        disabled={loading}
        className={cn(
          "rounded-xl bg-warm-light px-6 py-3",
          "font-semibold text-midnight",
          "disabled:cursor-not-allowed",
          "disabled:opacity-40",
        )}
      >
        {loading ? tr("Verifying...") : tr("Verify Transformation")}
      </button>

      {verification && (
        <p
          role="status"
          className={cn(
            "rounded-xl p-3 text-sm",
            !verificationIsCurrent
              ? "bg-lavender/10 text-lavender"
              : verification.matches
                ? "bg-sage/10 text-sage"
                : "bg-dusty-rose/10 text-dusty-rose",
          )}
        >
          {!verificationIsCurrent
            ? tr("Verifikasi berasal dari parameter sebelumnya.")
            : verification.matches
              ? tr("Koordinat, determinan, dan luas frontend cocok dengan backend.")
              : tr("Hasil frontend dan backend berbeda.")}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-dusty-rose">
          {localize(error)}
        </p>
      )}
    </section>
  );
}
