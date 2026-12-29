import { useTranslation } from "@/i18n/translation";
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
  const { t: tr } = useTranslation();
  const isDisabled = disabled || publishing;

  return (
    <motion.button
      type="button"
      whileHover={isDisabled ? undefined : { y: -2 }}
      whileTap={isDisabled ? undefined : { scale: 0.97 }}
      disabled={isDisabled}
      onClick={onRelease}
      className={cn(
        "ui-button ui-button-primary",
        "disabled:cursor-not-allowed disabled:opacity-40",
        className,
      )}
    >
      {publishing ? (
        <FiLoader className="animate-spin" aria-hidden="true" />
      ) : (
        <FiSend aria-hidden="true" />
      )}

      {publishing ? tr("Releasing lantern...") : tr("Release Lantern")}
    </motion.button>
  );
}
