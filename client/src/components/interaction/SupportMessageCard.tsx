import { useTranslation } from "@/i18n/translation";
import { motion } from "motion/react";
import { cn } from "@/utils/cn";
import { getSupportResponse } from "@/config/supportResponses";
import type { ReceivedSupport } from "@/types/interaction";

interface SupportMessageCardProps {
  support: ReceivedSupport;
  className?: string;
}

export default function SupportMessageCard({
  support,
  className,
}: SupportMessageCardProps) {
  const { label: localize, t: tr } = useTranslation();
  const response = getSupportResponse(support.kind);
  const Icon = response.icon;

  return (
    <motion.article
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "flex items-start gap-3 rounded-xl p-4",
        "border border-amber-300/10",
        "bg-amber-300/5",
        className,
      )}
    >
      <div
        className={cn(
          "shrink-0 rounded-xl p-3",
          "bg-amber-300/10 text-amber-200",
        )}
      >
        <Icon aria-hidden="true" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-medium text-amber-100">{localize(response.label)}</h3>

        <p className="mt-1 text-xs text-slate-400">
          {tr("From an anonymous traveler")}
        </p>

        <p className="mt-2 wrap-break-word text-xs text-violet-200">
          {tr("For:")} {support.storyTitle}
        </p>
      </div>
    </motion.article>
  );
}
