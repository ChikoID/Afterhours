import { useTranslation } from "@/i18n/translation";
import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";
import { FiFastForward } from "react-icons/fi";
import { cn } from "@/utils/cn";

interface TypewriterTextProps {
  text: string;
  speed?: number;
  className?: string;
}

function TypewriterContent({
  text,
  speed = 22,
  className,
}: TypewriterTextProps) {
  const { t: tr } = useTranslation();
  const reduceMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(0);
  const characters = Array.from(text);
  const completed = Boolean(reduceMotion) || visibleCount >= characters.length;

  useEffect(() => {
    if (completed) return;

    const timeout = window.setTimeout(() => {
      setVisibleCount((previous) => Math.min(previous + 1, characters.length));
    }, speed);

    return () => window.clearTimeout(timeout);
  }, [completed, visibleCount, characters.length, speed]);

  const displayedText = completed
    ? text
    : characters.slice(0, visibleCount).join("");

  return (
    <div className={cn("space-y-3", className)}>
      <p className="sr-only">{text}</p>

      <p
        aria-hidden="true"
        className={cn(
          "whitespace-pre-line leading-loose",
          "text-sm text-slate-200 sm:text-base",
        )}
      >
        {displayedText}

        {!completed && <span className="ml-0.5 text-amber-200">▌</span>}
      </p>

      {!completed && (
        <button
          type="button"
          onClick={() => setVisibleCount(characters.length)}
          className={cn(
            "inline-flex items-center gap-2 rounded-md",
            "text-xs text-slate-400 transition-colors",
            "hover:text-amber-200 focus-visible:outline-none",
            "focus-visible:ring-2 focus-visible:ring-amber-200",
          )}
        >
          <FiFastForward aria-hidden="true" />
          {tr("Show full text")}
        </button>
      )}
    </div>
  );
}

export function TypewriterText(props: TypewriterTextProps) {
  return <TypewriterContent key={props.text} {...props} />;
}
