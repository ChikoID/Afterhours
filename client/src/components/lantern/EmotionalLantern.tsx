import { useTranslation } from "@/i18n/translation";
import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { calculateLantern, type EmotionVector } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import "@/styles/emotional-lantern.css";

interface EmotionalLanternProps {
  emotions: EmotionVector;
  size?: "xs" | "sm" | "md" | "lg" | "lake";
  animated?: boolean;
  phase?: number;
  className?: string;
}

const sizeVariants = {
  xs: "size-10",
  sm: "size-20",
  md: "size-40",
  lg: "size-56",
  lake: "h-auto w-max",
};
const spriteRows = [
  "oooo",
  "og..bo",
  "ob..wo",
  "oobbwboo",
  "ooogbbbbwooo",
  "oobgggbbbbwooo",
  "obgggbbbbwwbbwoo",
  "owssmmmmmmmsswwo",
  "owsmmllmmlmmsswwo",
  "osmmllllrllmmmsso",
  "osmmllhlrllmmmssmo",
  "osmlmhhhlrlmlmmssmo",
  "osmlmhhhlrllmmmssmo",
  "osmllhhllrllllmmssmo",
  "osmmhhlllmlhllmmssmo",
  "osmmllhhlmlhllmmssmo",
  "osmmllhhlmllllmmssmo",
  "osmmllhhlmllhlmmssmo",
  "osmmllhhllhhlmmsssmo",
  "osmmllhhhlhcllmsssmo",
  "osmmllhhhlcchlmsssmo",
  "osmmllhhhlhchlmsssmo",
  "osmmllhhhhlhllmsssmo",
  "osmmllhhlllllmmsssmo",
  "osmmllllllrllmmsssmo",
  "osmmlllllrlmmmssmo",
  "osmmmlllrlmmmssmo",
  "osmmmmrmmmmssmo",
  "owssmmmmmmmmsswo",
  "oowssmmmmmmsswoo",
  "oobbbbbwwbbwoo",
  "obgggbbbwwbwoo",
  "ooobbbbbwooo",
  "owbbbwwo",
  "oooooo",
];
const palette = {
  o: "#30263E",
  w: "#59404A",
  b: "#99705A",
  g: "#D3A477",

  s: "var(--lantern-shadow)",
  m: "var(--lantern-color)",
  l: "var(--lantern-light)",
  h: "var(--lantern-highlight)",
  r: "var(--lantern-rib)",
  c: "#FFF0C7",
};
const SPRITE_WIDTH = 24;
const pixelLayers = Object.entries(palette).map(([symbol, color]) => {
  const shadows = spriteRows.flatMap((row, y) => {
    const offset = Math.floor((SPRITE_WIDTH - row.length) / 2);

    return Array.from(row).flatMap((pixel, x) =>
      pixel === symbol ? [`${x + offset}em ${y}em 0 ${color}`] : [],
    );
  });

  return {
    symbol,
    shadow: shadows.join(", "),
  };
});

export function EmotionalLantern({
  emotions,
  size = "md",
  animated = true,
  phase = 0,
  className,
}: EmotionalLanternProps) {
  const { t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();
  const lantern = calculateLantern(emotions);
  const [[a, b], [c, d]] = lantern.matrices.combined;
  const { hex } = lantern.color;
  const floating = animated && !reduceMotion;
  const variation = Math.abs(phase) % 7;

  return (
    <div
      role="img"
      aria-label={tr("Emotional lantern with color {hex}", { hex: hex })}
      style={
        {
          "--lantern-color": hex,
          "--lantern-glow": lantern.glowOpacity,
          "--lantern-phase": `${-variation * 0.6}s`,
        } as CSSProperties
      }
      className={cn(
        "emotional-lantern relative flex shrink-0",
        "items-center justify-center",
        `emotional-lantern--${size}`,
        sizeVariants[size],
        floating && "emotional-lantern--animated",
        className,
      )}
    >
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={
          floating
            ? {
                x: [0, 1, 0, -1, 0],
                y: [0, -2, 0, 1, 0],
                rotate: [0, 1, 0, -1, 0],
              }
            : {
                x: 0,
                y: 0,
                rotate: 0,
              }
        }
        transition={
          floating
            ? {
                duration: 4.8 + variation * 0.35,
                repeat: Infinity,
                ease: "easeInOut",
                delay: -variation * 0.4,
              }
            : {
                duration: 0,
              }
        }
        className="relative"
      >
        <div
          className="emotional-lantern-art"
          style={{
            transform: `matrix(${a}, ${c}, ${b}, ${d}, 0, 0)`,
            transformOrigin: size === "lake" ? "center bottom" : "center",
          }}
        >
          <div className="emotional-lantern-halo" />

          <div className="emotional-lantern-sprite">
            {pixelLayers.map((layer) => (
              <span
                key={layer.symbol}
                className="emotional-lantern-pixel-layer"
                style={{
                  boxShadow: layer.shadow,
                }}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
