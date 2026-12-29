import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import type { EmotionVector } from "@afterhours/matrix";
import EmotionPreview from "@/features/matrix/EmotionPreview";
import TransformationPreview from "@/features/matrix/TransformationPreview";
import SimilarityPreview from "@/features/matrix/SimilarityPreview";
import MatrixLabNav from "@/features/matrix/MatrixLabNav";
import { DEFAULT_EMOTION } from "@/features/matrix/defaults";

export default function MatrixLabPage() {
  const { t: tr } = useTranslation();
  const [emotion, setEmotion] = useState<EmotionVector>(DEFAULT_EMOTION);

  return (
    <section className="space-y-8">
      <div>
        <h1 className="page-title">
          Matrix Laboratory
        </h1>

        <p className="page-description mt-3">
          {tr("Emotional visualization powered by linear algebra.")}
        </p>
      </div>

      <MatrixLabNav />

      <div id="emotion-lab" className="scroll-mt-6">
        <EmotionPreview emotion={emotion} onEmotionChange={setEmotion} />
      </div>

      <div id="transformation-lab" className="scroll-mt-6">
        <TransformationPreview emotion={emotion} />
      </div>

      <div id="similarity-lab" className="scroll-mt-6">
        <SimilarityPreview emotion={emotion} />
      </div>
    </section>
  );
}
