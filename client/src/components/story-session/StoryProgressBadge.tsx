import { useTranslation } from "@/i18n/translation";
import { FiBookOpen, FiCheckCircle, FiClock } from "react-icons/fi";
import { cn } from "@/utils/cn";
import type { StorySessionStatus } from "@/types/story-session";

interface StoryProgressBadgeProps {
  status: StorySessionStatus | "not_started";
  className?: string;
}

const variants = {
  not_started: {
    label: "Not started",
    icon: FiBookOpen,
    className: "border-white/10 bg-white/5 text-slate-400",
  },

  in_progress: {
    label: "In progress",
    icon: FiClock,
    className: "border-amber-300/20 bg-amber-300/10 text-amber-200",
  },

  completed: {
    label: "Completed",
    icon: FiCheckCircle,
    className: "border-emerald-300/20 bg-emerald-300/10 text-emerald-200",
  },
};

export default function StoryProgressBadge({
  status,
  className,
}: StoryProgressBadgeProps) {
  const { label: localize } = useTranslation();
  const config = variants[status];
  const Icon = config.icon;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5",
        "rounded-full border px-3 py-1",
        "text-xs font-medium",
        config.className,
        className,
      )}
    >
      <Icon aria-hidden="true" />
      {localize(config.label)}
    </span>
  );
}
