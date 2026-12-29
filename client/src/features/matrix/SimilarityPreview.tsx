import { feedbackKey } from "@/i18n/errors";
import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import {
  calculateVectorSimilarity,
  type DiscoveryResult,
  type EmotionVector,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import EmotionSlider from "@/components/ui/EmotionSlider";
import { discoveryService } from "@/services/discovery.service";
import { matrixService } from "@/services/matrix.service";

type SimilarityVerification = {
  reference: EmotionVector;
  candidate: EmotionVector;
  matches: boolean;
};

type SimilarityPreviewProps = {
  emotion: EmotionVector;
  className?: string;
  showDiscovery?: boolean;
};

type DiscoverySnapshot = {
  emotion: EmotionVector;
  result: DiscoveryResult;
};

const controls = [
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
const DEFAULT_CANDIDATE: EmotionVector = [0.4, 0.3, 0.2, 0.1];

export default function SimilarityPreview({
  emotion,
  className,
  showDiscovery = true,
}: SimilarityPreviewProps) {
  const { t: tr, label: localize } = useTranslation();
  const [candidate, setCandidate] = useState<EmotionVector>(DEFAULT_CANDIDATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discovery, setDiscovery] = useState<DiscoverySnapshot | null>(null);
  const result = calculateVectorSimilarity(emotion, candidate);
  const [verifying, setVerifying] = useState(false);
  const [verification, setVerification] =
    useState<SimilarityVerification | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const similarityPercent =
    result.similarity === null ? null : result.similarity * 100;
  const discoveryIsCurrent =
    discovery?.emotion.every((value, index) => value === emotion[index]) ??
    false;
  const verificationIsCurrent =
    verification !== null &&
    verification.reference.every((value, index) => value === emotion[index]) &&
    verification.candidate.every((value, index) => value === candidate[index]);

  function updateCandidate(index: 0 | 1 | 2 | 3, value: number) {
    setCandidate((previous) => {
      const next: [number, number, number, number] = [...previous];

      next[index] = value / 100;

      return next;
    });
  }

  async function handleDiscovery() {
    setLoading(true);
    setError(null);
    setDiscovery(null);

    const submittedEmotion = emotion;

    try {
      const response = await discoveryService.discover(submittedEmotion);

      setDiscovery({
        emotion: submittedEmotion,
        result: response,
      });
    } catch (err) {
      setError(err instanceof Error ? feedbackKey(err) : "Gagal menemukan cerita");
    } finally {
      setLoading(false);
    }
  }

  async function verifySimilarity() {
    setVerifying(true);
    setVerification(null);
    setVerifyError(null);

    const referenceSnapshot = emotion;
    const candidateSnapshot = candidate;
    const expected = calculateVectorSimilarity(
      referenceSnapshot,
      candidateSnapshot,
    );

    try {
      const response = await matrixService.compareEmotions(
        referenceSnapshot,
        candidateSnapshot,
      );
      const tolerance = 0.0000001;
      const similarityMatches =
        expected.similarity === null
          ? response.similarity === null
          : response.similarity !== null &&
            Math.abs(expected.similarity - response.similarity) < tolerance;
      const dotMatches =
        Math.abs(expected.dotProduct - response.dotProduct) < tolerance;
      const magnitudeMatches =
        Math.abs(expected.magnitudeA - response.magnitudeA) < tolerance &&
        Math.abs(expected.magnitudeB - response.magnitudeB) < tolerance;

      setVerification({
        reference: referenceSnapshot,

        candidate: candidateSnapshot,

        matches: similarityMatches && dotMatches && magnitudeMatches,
      });
    } catch (err) {
      setVerifyError(err instanceof Error ? feedbackKey(err) : "Verifikasi gagal");
    } finally {
      setVerifying(false);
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
        Emotional Story Discovery
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">

        <div className="space-y-4">
          <div className="rounded-xl bg-midnight p-4">
            <h3 className="font-pixel text-xl text-lavender">
              {tr("Reference Vector")}
            </h3>

            <p className="mt-2 font-mono text-sm text-starlight">
              [{emotion.join(", ")}]
            </p>
          </div>

          <h3 className="font-pixel text-xl text-warm-light">
            {tr("Candidate Vector")}
          </h3>

          {controls.map((control) => (
            <EmotionSlider
              key={control.variant}
              label={localize(control.label)}
              variant={control.variant}
              value={Math.round(candidate[control.index] * 100)}
              onChange={(value) => updateCandidate(control.index, value)}
            />
          ))}
        </div>

        <div className="space-y-4">
          <div className="rounded-xl bg-midnight p-5">
            <p className="text-sm text-starlight/60">Cosine Similarity</p>

            <p className="mt-3 font-pixel text-5xl text-sage">
              {similarityPercent === null
                ? "N/A"
                : `${similarityPercent.toFixed(2)}%`}
            </p>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-sage transition-all"
                style={{
                  width: `${similarityPercent ?? 0}%`,
                }}
              />
            </div>

            {result.similarity === null && (
              <p className="mt-3 text-xs text-dusty-rose">
                {tr("Salah satu vektor bernilai nol. Similarity tidak terdefinisi.")}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">Dot Product</p>

              <p className="mt-2 font-pixel text-2xl">
                {result.dotProduct.toFixed(4)}
              </p>
            </div>

            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">{tr("Magnitude A")}</p>

              <p className="mt-2 font-pixel text-2xl">
                {result.magnitudeA.toFixed(4)}
              </p>
            </div>

            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">{tr("Magnitude B")}</p>

              <p className="mt-2 font-pixel text-2xl">
                {result.magnitudeB.toFixed(4)}
              </p>
            </div>

            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">{tr("Cosine Value")}</p>

              <p className="mt-2 font-pixel text-2xl text-sage">
                {result.similarity?.toFixed(4) ?? "N/A"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={verifySimilarity}
            disabled={verifying}
            className={cn(
              "w-full rounded-xl border",
              "border-lavender/30 px-4 py-3",
              "text-sm font-semibold text-lavender",
              "hover:bg-lavender/10",
              "disabled:cursor-not-allowed",
              "disabled:opacity-40",
            )}
          >
            {verifying ? tr("Verifying...") : tr("Verify Similarity")}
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
                ? tr("Verifikasi berasal dari vektor sebelumnya.")
                : verification.matches
                  ? tr("Similarity frontend dan backend cocok.")
                  : tr("Hasil frontend dan backend berbeda.")}
            </p>
          )}

          {verifyError && (
            <p role="alert" className="text-sm text-dusty-rose">
              {localize(verifyError)}
            </p>
          )}

          {showDiscovery && (
            <button
              type="button"
              onClick={handleDiscovery}
              disabled={loading}
              className={cn(
                "w-full rounded-xl bg-warm-light",
                "px-4 py-3 font-semibold text-midnight",
                "disabled:cursor-not-allowed",
                "disabled:opacity-40",
              )}
            >
              {loading ? tr("Discovering...") : tr("Discover Public Stories")}
            </button>
          )}
        </div>
      </div>

      {showDiscovery && error && (
        <p role="alert" className="text-dusty-rose">
          {localize(error)}
        </p>
      )}

      {showDiscovery && discovery && (
        <div className="space-y-3">
          {!discoveryIsCurrent ? (
            <p className="text-sm text-lavender">
              {tr("Vektor emosi telah berubah. Jalankan discovery kembali.")}
            </p>
          ) : (
            <>
              <h3 className="font-pixel text-2xl text-warm-light">
                {tr("Discovered Stories")}
              </h3>

              <p className="text-xs text-starlight/50">
                {tr("Kandidat diperiksa:")} {discovery.result.candidateCount}
              </p>

              {discovery.result.items.length === 0 && (
                <p className="rounded-xl bg-midnight p-4 text-sm text-starlight/60">
                  {discovery.result.reason === "ZERO_VECTOR"
                    ? tr("Tentukan minimal satu intensitas emosi terlebih dahulu.")
                    : tr("Belum tersedia cerita publik yang dapat dibandingkan.")}
                </p>
              )}

              {discovery.result.items.map((story) => (
                <article
                  key={story.id}
                  className="rounded-xl border border-white/10 bg-midnight p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">
                      {story.title || tr("Untitled Story")}
                    </h4>

                    <span className="text-sm text-sage">
                      {(story.similarity * 100).toFixed(1)}%
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-starlight/60">
                    {story.preview}
                  </p>
                </article>
              ))}
            </>
          )}
        </div>
      )}

      <p className="text-xs text-starlight/40">
        {tr("Similarity menunjukkan kesamaan komposisi emosi, bukan penilaian psikologis atau kecocokan pribadi pengguna.")}
      </p>
    </section>
  );
}
