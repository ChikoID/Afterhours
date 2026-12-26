import { useState } from "react";

import type { EmotionVector } from "@afterhours/matrix";
import EmotionPreview from "@/features/matrix/EmotionPreview";
import TransformationPreview from "@/features/matrix/TransformationPreview";
import SimilarityPreview from "@/features/matrix/SimilarityPreview";
import { DEFAULT_EMOTION } from "@/features/matrix/defaults";

export default function MatrixLabPage() {
  const [emotion, setEmotion] = useState<EmotionVector>(DEFAULT_EMOTION);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="font-pixel text-5xl text-warm-light">
          Matrix Laboratory
        </h1>

        <p className="mt-3 text-starlight/60">
          Emotional visualization powered by linear algebra.
        </p>
      </div>

      <EmotionPreview emotion={emotion} onEmotionChange={setEmotion} />
      <TransformationPreview emotion={emotion} />
      <SimilarityPreview emotion={emotion} />
    </section>
  );
}
