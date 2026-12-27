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
  return (
    <div
      className={cn(
        "flex flex-col items-center",
        "justify-center gap-3 px-6 py-10",
        "text-center",
        className,
      )}
    >
      <div
        className={cn(
          "flex h-14 w-14 items-center",
          "justify-center rounded-2xl",
          "border border-violet-300/10",
          "bg-violet-400/5 text-violet-300",
        )}
      >
        <Icon size={24} aria-hidden="true" />
      </div>

      <h3 className="font-medium text-slate-200">{title}</h3>

      {description && (
        <p className="max-w-xs text-sm leading-relaxed text-slate-400">
          {description}
        </p>
      )}
    </div>
  );
}
