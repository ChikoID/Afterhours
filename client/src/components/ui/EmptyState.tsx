import { useTranslation } from "@/i18n/translation";
import type { IconType } from "react-icons";
import { FiMoon } from "react-icons/fi";

import { cn } from "@/utils/cn";

interface EmptyStateProps {
  title: string;
  description?: string;
  icon?: IconType;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon: Icon = FiMoon,
  className,
}: EmptyStateProps) {
  const { label: localize } = useTranslation();
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center",
        "gap-3 rounded-2xl border border-dashed",
        "border-white/15 bg-panel/30 px-6 py-12",
        "text-center",
        className,
      )}
    >
      <div
        className={cn(
          "grid size-14 place-items-center",
          "rounded-2xl bg-lavender/10",
          "border border-lavender/20",
          "text-lavender-soft",
        )}
      >
        <Icon size={24} aria-hidden="true" />
      </div>

      <h3 className="font-pixel text-2xl text-starlight">{title}</h3>

      {description && (
        <p className="max-w-sm text-sm leading-relaxed text-muted">
          {localize(description)}
        </p>
      )}
    </div>
  );
}
