import { FiLink } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface SimilarityBadgeProps {
  similarity: number;
  className?: string;
}

export default function SimilarityBadge({
  similarity,
  className,
}: SimilarityBadgeProps) {
  const percentage = similarity * 100;

  return (
    <div
      title="Based on shared emotional characteristics"
      className={cn(
        "inline-flex items-center gap-1.5",
        "rounded-full border px-3 py-1",
        "text-xs font-medium tabular-nums",
        "border-violet-300/20",
        "bg-violet-400/10 text-violet-200",
        className,
      )}
    >
      <FiLink aria-hidden="true" />
      {percentage >= 90
        ? "Deeply resonates"
        : percentage >= 70
          ? "Similar feelings"
          : "Some shared feelings"}
    </div>
  );
}
