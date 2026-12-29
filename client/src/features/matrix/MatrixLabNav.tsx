import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

type MatrixLabNavProps = {
  className?: string;
};

const sections = [
  {
    id: "emotion-lab",
    label: "Emotion Engine",
  },
  {
    id: "transformation-lab",
    label: "Transformation",
  },
  {
    id: "similarity-lab",
    label: "Similarity",
  },
];

export default function MatrixLabNav({ className }: MatrixLabNavProps) {
  const { t: tr, label: localize } = useTranslation();
  return (
    <nav
      aria-label={tr("Navigasi Matrix Laboratory")}
      className={cn(
        "flex flex-wrap gap-2 rounded-2xl",
        "border border-white/10",
        "bg-panel/80 p-3",
        className,
      )}
    >
      {sections.map((section) => (
        <a
          key={section.id}
          href={`#${section.id}`}
          className={cn(
            "rounded-xl px-4 py-2",
            "text-sm text-starlight/70",
            "transition-colors",
            "hover:bg-lavender/10",
            "hover:text-warm-light",
          )}
        >
          {localize(section.label)}
        </a>
      ))}
    </nav>
  );
}
