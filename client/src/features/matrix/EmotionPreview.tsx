import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import {
  calculateEmotionColor,
  type EmotionVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { DEFAULT_EMOTION } from "./defaults";
import EmotionSlider from "@/components/ui/EmotionSlider";
import { matrixService } from "@/services/matrix.service";

type EmotionPreviewProps = {
  emotion: EmotionVector;
  onEmotionChange: (value: EmotionVector) => void;
  className?: string;
};

type Verification = {
  emotion: EmotionVector;
  matches: boolean;
  serverHex: string;
};

const emotionControls = [
  {
    index: 0,
    label: "Sadness",
    variant: "sadness",
  },
  {
    index: 1,
    label: "Anxiety",
    variant: "anxiety",
  },
  {
    index: 2,
    label: "Hope",
    variant: "hope",
  },
  {
    index: 3,
    label: "Calmness",
    variant: "calmness",
  },
] as const;

export default function EmotionPreview({
  emotion,
  onEmotionChange,
  className,
}: EmotionPreviewProps) {
  const { label: localize, t: tr } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verification, setVerification] = useState<Verification | null>(null);
  const result = calculateEmotionColor(emotion);
  const verificationIsCurrent =
    verification?.emotion.every((value, index) => value === emotion[index]) ??
    false;

  function updateEmotion(index: 0 | 1 | 2 | 3, value: number) {
    const next: [number, number, number, number] = [...emotion];
    next[index] = value / 100;
    onEmotionChange(next);
  }

  async function verifyBackend() {
    setLoading(true);
    setError(null);
    setVerification(null);

    const submittedEmotion = emotion;
    const expected = calculateEmotionColor(submittedEmotion);

    try {
      const response = await matrixService.calculateEmotion(submittedEmotion);
      const matches =
        response.hex === expected.hex &&
        response.rgb.every((value, index) => value === expected.rgb[index]);

      setVerification({
        emotion: submittedEmotion,
        matches,
        serverHex: response.hex,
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
        "grid gap-6 rounded-2xl",
        "border border-white/10 bg-panel/80 p-6",
        "lg:grid-cols-2",
        className,
      )}
    >
      <div className="space-y-4">
        <h2 className="font-pixel text-3xl text-warm-light">
          Emotion Crafting
        </h2>

        {emotionControls.map((control) => (
          <EmotionSlider
            key={control.variant}
            label={localize(control.label)}
            variant={control.variant}
            value={Math.round(emotion[control.index] * 100)}
            onChange={(value) => updateEmotion(control.index, value)}
          />
        ))}

        <button
          type="button"
          onClick={() => {
            onEmotionChange(DEFAULT_EMOTION);
            setVerification(null);
            setError(null);
          }}
          className={cn(
            "w-full rounded-xl border border-lavender/30",
            "px-4 py-3 text-sm text-lavender",
            "transition-colors hover:bg-lavender/10",
          )}
        >
          {tr("Reset Emotion")}
        </button>
      </div>

      <div className="space-y-5">
        <div className="relative isolate flex h-64 items-center justify-center overflow-hidden rounded-2xl bg-midnight">
          <div className="night-stars absolute inset-0 -z-10 motion-reduce:animate-none" />

          <div
            role="img"
            aria-label={tr("Emotional lantern with color {hex}", { hex: result.hex })}
            className="flex flex-col items-center"
          >
            <div className="h-2 w-5 bg-lavender" />

            <div className="h-3 w-16 bg-lavender" />

            <div
              className="relative h-24 w-20 transition-colors duration-200"
              style={{
                backgroundColor: result.hex,
                boxShadow: `0 0 55px ${result.hex}70`,
              }}
            >
              <div className="absolute inset-y-3 left-4 w-3 bg-white/25" />
            </div>

            <div className="h-3 w-16 bg-lavender" />

            <div className="h-2 w-2 bg-warm-light" />
          </div>
        </div>

        <div className="rounded-xl bg-midnight p-4">
          <h3 className="font-pixel text-xl text-warm-light">{tr("Matrix Output")}</h3>

          <p className="mt-3 text-sm text-starlight">{tr("Normalized Emotion:")}</p>

          <p className="mt-1 wrap-break-word font-mono text-xs text-lavender">
            [{result.normalized.map((value) => value.toFixed(3)).join(", ")}]
          </p>

          <div className="mt-4 flex items-center gap-3">
            <div
              className="h-10 w-10 rounded-lg"
              style={{
                backgroundColor: result.hex,
              }}
            />

            <div>
              <p className="font-semibold text-starlight">{result.hex}</p>

              <p className="text-xs text-starlight/60">
                RGB ({result.rgb.join(", ")})
              </p>
            </div>
          </div>

          {result.isNeutral && (
            <p className="mt-3 text-xs text-sage">
              {tr("Neutral color: seluruh intensitas emosi bernilai nol.")}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={verifyBackend}
          disabled={loading}
          className={cn(
            "w-full rounded-xl bg-warm-light",
            "px-4 py-3 font-semibold text-midnight",
            "transition-colors hover:bg-dusty-rose",
            "disabled:cursor-not-allowed disabled:opacity-40",
          )}
        >
          {loading ? tr("Verifying...") : tr("Verify with Backend")}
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
              ? tr("Hasil verifikasi untuk input sebelumnya.")
              : verification.matches
                ? tr("Frontend and backend match: {hex}", { hex: verification.serverHex })
                : tr("Hasil frontend dan backend berbeda.")}
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-dusty-rose">
            {localize(error)}
          </p>
        )}
      </div>
    </section>
  );
}
