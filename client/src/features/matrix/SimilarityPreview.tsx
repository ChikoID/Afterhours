import { useState } from "react";

import { calculateVectorSimilarity } from "@afterhours/matrix";
import type { EmotionVector, DiscoveryResult } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import EmotionSlider from "@/components/ui/EmotionSlider";
import { discoveryService } from "@/services/discovery.service";

type SimilarityPreviewProps = {
  emotion: EmotionVector;
  className?: string;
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
}: SimilarityPreviewProps) {
  const [candidate, setCandidate] = useState<EmotionVector>(DEFAULT_CANDIDATE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [discovery, setDiscovery] = useState<DiscoverySnapshot | null>(null);
  const result = calculateVectorSimilarity(emotion, candidate);

  const similarityPercent =
    result.similarity === null ? null : result.similarity * 100;

  const discoveryIsCurrent =
    discovery?.emotion.every((value, index) => value === emotion[index]) ??
    false;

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
      setError(err instanceof Error ? err.message : "Gagal menemukan cerita");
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
        Emotional Story Discovery
      </h2>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Candidate vector */}
        <div className="space-y-4">
          <div className="rounded-xl bg-midnight p-4">
            <h3 className="font-pixel text-xl text-lavender">
              Reference Vector
            </h3>

            <p className="mt-2 font-mono text-sm text-starlight">
              [{emotion.join(", ")}]
            </p>
          </div>

          <h3 className="font-pixel text-xl text-warm-light">
            Candidate Vector
          </h3>

          {controls.map((control) => (
            <EmotionSlider
              key={control.variant}
              label={control.label}
              variant={control.variant}
              value={Math.round(candidate[control.index] * 100)}
              onChange={(value) => updateCandidate(control.index, value)}
            />
          ))}
        </div>

        {/* Similarity output */}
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
                Salah satu vektor bernilai nol. Similarity tidak terdefinisi.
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
              <p className="text-xs text-starlight/60">Magnitude A</p>

              <p className="mt-2 font-pixel text-2xl">
                {result.magnitudeA.toFixed(4)}
              </p>
            </div>

            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">Magnitude B</p>

              <p className="mt-2 font-pixel text-2xl">
                {result.magnitudeB.toFixed(4)}
              </p>
            </div>

            <div className="rounded-xl bg-midnight p-4">
              <p className="text-xs text-starlight/60">Cosine Value</p>

              <p className="mt-2 font-pixel text-2xl text-sage">
                {result.similarity?.toFixed(4) ?? "N/A"}
              </p>
            </div>
          </div>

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
            {loading ? "Discovering..." : "Discover Public Stories"}
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-dusty-rose">
          {error}
        </p>
      )}

      {/* Discovery API results */}
      {discovery && (
        <div className="space-y-3">
          {!discoveryIsCurrent ? (
            <p className="text-sm text-lavender">
              Vektor emosi telah berubah. Jalankan discovery kembali.
            </p>
          ) : (
            <>
              <h3 className="font-pixel text-2xl text-warm-light">
                Discovered Stories
              </h3>

              <p className="text-xs text-starlight/50">
                Kandidat diperiksa: {discovery.result.candidateCount}
              </p>

              {discovery.result.items.length === 0 && (
                <p className="rounded-xl bg-midnight p-4 text-sm text-starlight/60">
                  {discovery.result.reason === "ZERO_VECTOR"
                    ? "Tentukan minimal satu intensitas emosi terlebih dahulu."
                    : "Belum tersedia cerita publik yang dapat dibandingkan."}
                </p>
              )}

              {discovery.result.items.map((story) => (
                <article
                  key={story.id}
                  className="rounded-xl border border-white/10 bg-midnight p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="font-semibold">
                      {story.title || "Untitled Story"}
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
        Similarity menunjukkan kesamaan komposisi emosi, bukan penilaian
        psikologis atau kecocokan pribadi pengguna.
      </p>
    </section>
  );
}
