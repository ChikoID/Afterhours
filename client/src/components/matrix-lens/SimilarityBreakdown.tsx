import { useTranslation } from "@/i18n/translation";
import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";

interface SimilarityBreakdownProps {
  reference: EmotionVector;
  target: EmotionVector;
  className?: string;
}

export default function SimilarityBreakdown({
  reference,
  target,
  className,
}: SimilarityBreakdownProps) {
  const { t: tr } = useTranslation();
  const products = reference.map((value, index) => value * target[index]);
  const dotProduct = products.reduce((sum, value) => sum + value, 0);
  const normA = Math.hypot(...reference);
  const normB = Math.hypot(...target);
  const denominator = normA * normB;
  const similarity =
    denominator === 0
      ? null
      : Math.max(0, Math.min(1, dotProduct / denominator));

  return (
    <section
      className={cn(
        "space-y-4 rounded-2xl p-4",
        "border border-white/10",
        "bg-slate-950/40",
        className,
      )}
    >
      <h4 className="font-medium text-violet-100">Cosine Similarity</h4>

      <div className="flex flex-wrap gap-4">
        <MatrixDisplay label={tr("Reference vector")} matrix={[reference]} />

        <MatrixDisplay label={tr("Target vector")} matrix={[target]} />
      </div>

      <div className="space-y-2 text-xs text-slate-400">
        <p className="wrap-break-word font-mono">
          {tr("Dot product =")} {products.map((value) => value.toFixed(4)).join(" + ")}
        </p>

        <p className="font-mono">A · B = {dotProduct.toFixed(4)}</p>

        <p className="font-mono">||A|| = {normA.toFixed(4)}</p>

        <p className="font-mono">||B|| = {normB.toFixed(4)}</p>

        <p className="font-mono">cos(θ) = A · B / (||A|| x ||B||)</p>
      </div>

      {similarity === null ? (
        <p className="text-sm text-slate-300">{tr("Undefined for a zero vector.")}</p>
      ) : (
        <div className="rounded-xl bg-violet-400/10 p-4">
          <p className="text-xs text-violet-200">{tr("Emotional similarity")}</p>

          <p className="mt-1 font-mono text-2xl text-violet-100">
            {(similarity * 100).toFixed(2)}%
          </p>
        </div>
      )}
    </section>
  );
}
