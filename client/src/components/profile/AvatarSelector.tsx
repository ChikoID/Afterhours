import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FiCheck, FiRotateCcw } from "react-icons/fi";
import { cn } from "@/utils/cn";
import { AVATARS, type AvatarId } from "@/constants/avatars";
import { PixelAvatar } from "@/components/profile/PixelAvatar";

interface AvatarSelectorProps {
  value: AvatarId | null;
  onChange: (avatarId: AvatarId | null) => void;
  disabled?: boolean;
  className?: string;
}

export function AvatarSelector({
  value,
  onChange,
  disabled = false,
  className,
}: AvatarSelectorProps) {
  const { t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-slate-100">
            {tr("Choose your companion")}
          </h3>

          <p className="mt-1 text-sm text-slate-400">
            {tr("Pick an avatar that feels like you.")}
          </p>
        </div>

        <button
          type="button"
          disabled={disabled || value === null}
          onClick={() => onChange(null)}
          className={cn(
            "inline-flex items-center gap-2",
            "text-xs text-slate-400",
            "transition-colors hover:text-violet-300",
            "disabled:cursor-not-allowed disabled:opacity-40",
          )}
        >
          <FiRotateCcw />
          {tr("Reset")}
        </button>
      </div>

      <div
        className={cn(
          "grid grid-cols-3 gap-2",
          "sm:grid-cols-4 sm:gap-3",
          "md:grid-cols-6",
        )}
      >
        {AVATARS.map((avatar) => {
          const selected = value === avatar.id;

          return (
            <motion.button
              key={avatar.id}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              whileHover={reduceMotion || disabled ? undefined : { y: -3 }}
              whileTap={reduceMotion || disabled ? undefined : { scale: 0.97 }}
              onClick={() => onChange(avatar.id)}
              className={cn(
                "relative flex flex-col items-center",
                "gap-2 rounded-2xl border p-2 sm:p-3",
                "transition-colors",
                "focus-visible:outline-2",
                "focus-visible:outline-violet-400",
                "disabled:opacity-50",
                selected
                  ? "border-violet-400 bg-violet-400/10"
                  : "border-white/10 bg-white/3 hover:border-violet-400/40",
              )}
            >
              {selected && (
                <span
                  className={cn(
                    "absolute right-2 top-2",
                    "rounded-full bg-violet-400 p-1",
                    "text-slate-950",
                  )}
                >
                  <FiCheck size={12} />
                </span>
              )}

              <PixelAvatar
                avatarId={avatar.id}
                size="md"
                className="sm:size-16"
              />

              <span className="text-sm font-medium text-slate-200">
                {avatar.name}
              </span>

            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
