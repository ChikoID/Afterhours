import { motion, useReducedMotion } from "motion/react";

import {
  calculateLantern,
  LANTERN_BODY_WIDTH,
  LANTERN_BODY_HEIGHT,
} from "@afterhours/matrix";

import type { EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";

interface EmotionalLanternProps {
  emotions: EmotionVector;

  size?: "sm" | "md" | "lg";

  animated?: boolean;

  className?: string;
}

const sizeVariants = {
  sm: "size-20",
  md: "size-40",
  lg: "size-56",
};

const displayScale = {
  sm: 0.6,
  md: 1,
  lg: 1.3,
};

export function EmotionalLantern({
  emotions,
  size = "md",
  animated = true,
  className,
}: EmotionalLanternProps) {
  const reduceMotion = useReducedMotion();

  const lantern = calculateLantern(emotions);

  const [[a, b], [c, d]] = lantern.matrices.combined;

  const { hex, rgb } = lantern.color;

  const glow = `rgba(
    ${rgb[0]},
    ${rgb[1]},
    ${rgb[2]},
    ${lantern.glowOpacity}
  )`;

  const floating = animated && !reduceMotion;

  return (
    <div
      role="img"
      aria-label={`Emotional lantern with color ${hex}`}
      className={cn(
        "relative flex shrink-0",
        "items-center justify-center",
        sizeVariants[size],
        className,
      )}
    >
      <div
        style={{
          transform: `scale(${displayScale[size]})`,
        }}
        className="relative"
      >
        <motion.div
          initial={false}
          animate={floating ? { y: [0, -5, 0] } : { y: 0 }}
          transition={
            floating
              ? {
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0 }
          }
        >
          <div
            style={{
              transform: `matrix(${a}, ${c}, ${b}, ${d}, 0, 0)`,

              transformOrigin: "center",
            }}
            className="relative"
          >
            <div
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute",
                "inset-0 rounded-full",
                "blur-xl",
              )}
              style={{
                backgroundColor: glow,
              }}
            />

            <div
              className={cn(
                "absolute -top-5 left-1/2",
                "h-5 w-5 -translate-x-1/2",
                "border-[3px] border-[#A67D59]",
                "border-b-0",
              )}
            />

            <div
              className={cn(
                "absolute -top-2",
                "-left-1 -right-1 h-3",
                "bg-[#A67D59]",
                "border-2 border-[#674B44]",
              )}
            />

            <div
              className={cn(
                "relative overflow-hidden",
                "border-[3px] border-[#674B44]",
              )}
              style={{
                width: LANTERN_BODY_WIDTH,

                height: LANTERN_BODY_HEIGHT,

                backgroundColor: hex,

                boxShadow: `0 0 25px ${glow}`,
              }}
            >
              <div className="absolute inset-1 bg-white/20" />

              <div className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 bg-[#674B44]/60" />
              <div className="absolute inset-y-0 left-1 w-px bg-white/30" />
              <div className="absolute inset-y-0 right-1 w-px bg-white/30" />
            </div>

            <div
              className={cn(
                "absolute -bottom-1",
                "-left-1 -right-1 h-2",
                "bg-[#A67D59]",
                "border-2 border-[#674B44]",
              )}
            />

            <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 flex-col items-center">
              <div className="h-3 w-1 bg-[#BC956F]" />
              <div className="h-1 w-3 bg-[#BC956F]" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
