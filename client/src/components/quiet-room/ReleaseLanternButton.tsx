import { motion } from "motion/react";
import { FiLoader, FiSend } from "react-icons/fi";

import { cn } from "@/utils/cn";

interface ReleaseLanternButtonProps {
  disabled?: boolean;
  publishing?: boolean;
  onRelease: () => void;
  className?: string;
}

export default function ReleaseLanternButton({
  disabled = false,
  publishing = false,
  onRelease,
  className,
}: ReleaseLanternButtonProps) {
  const isDisabled = disabled || publishing;

  return (
    <motion.button
      type="button"
      whileHover={isDisabled ? undefined : { y: -2 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      disabled={isDisabled}
      onClick={onRelease}
      className={cn(
        "inline-flex items-center justify-center gap-2",
        "rounded-xl border border-amber-200/20",
        "bg-amber-200 px-5 py-3",
        "text-sm font-semibold text-slate-950",
        "transition-colors hover:bg-amber-100",
        "focus-visible:outline-2 focus-visible:outline-amber-200",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      {publishing ? (
        <FiLoader className="animate-spin" aria-hidden="true" />
      ) : (
        <FiSend aria-hidden="true" />
      )}

      {publishing ? "Releasing lantern..." : "Release Lantern"}
    </motion.button>
  );
}
