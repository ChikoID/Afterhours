import { useEffect, useRef, useState } from "react";

import { cn } from "@/utils/cn";

import "@/styles/ambient-effects.css";

type AmbientVariant = "rain" | "fireflies" | "dust" | "water";

interface AmbientEffectsProps {
  variant: AmbientVariant;
  className?: string;
}

const particleCounts: Record<AmbientVariant, number> = {
  rain: 20,
  fireflies: 12,
  dust: 10,
  water: 8,
};

export default function AmbientEffects({
  variant,
  className,
}: AmbientEffectsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(
    () => typeof IntersectionObserver === "undefined",
  );

  useEffect(() => {
    const element = containerRef.current;

    if (!element) return;

    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { threshold: 0.05 },
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        "ambient-effects pointer-events-none absolute inset-0 overflow-hidden",
        `ambient-effects--${variant}`,
        !visible && "ambient-effects--paused",
        className,
      )}
    >
      {Array.from({ length: particleCounts[variant] }, (_, index) => (
        <span
          key={index}
          className="ambient-particle"
          style={{
            left: `${(index * 37 + 7) % 98}%`,
            top: `${
              variant === "water"
                ? 55 + ((index * 17) % 40)
                : (index * 23 + 5) % 95
            }%`,
            animationDelay: `-${(index * 0.7).toFixed(2)}s`,
            animationDuration: `${2.5 + (index % 5) * 0.8}s`,
          }}
        />
      ))}
    </div>
  );
}
