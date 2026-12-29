import { useTranslation } from "@/i18n/translation";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface CollectionPaginationProps {
  page: number;
  hasNext: boolean;
  hasPrevious: boolean;
  onNext: () => void;
  onPrevious: () => void;
  className?: string;
}

export default function CollectionPagination({
  page,
  hasNext,
  hasPrevious,
  onNext,
  onPrevious,
  className,
}: CollectionPaginationProps) {
  const { t: tr } = useTranslation();
  if (page === 1 && !hasNext) return null;

  const buttonClass = cn(
    "rounded-lg border border-white/10",
    "p-2 text-slate-300",
    "hover:bg-white/5 disabled:opacity-30",
  );

  return (
    <div className={cn("flex items-center justify-between gap-3", className)}>
      <button
        type="button"
        aria-label={tr("Previous page")}
        disabled={!hasPrevious}
        onClick={onPrevious}
        className={buttonClass}
      >
        <FiChevronLeft />
      </button>

      <span className="text-xs text-slate-400">{tr("Page")} {page}</span>

      <button
        type="button"
        aria-label={tr("Next page")}
        disabled={!hasNext}
        onClick={onNext}
        className={buttonClass}
      >
        <FiChevronRight />
      </button>
    </div>
  );
}
