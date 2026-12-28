import { FiMoon } from "react-icons/fi";

import { cn } from "@/utils/cn";

interface PageLoadingProps {
  className?: string;
}

export default function PageLoading({ className }: PageLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "grid min-h-72 place-items-center rounded-2xl",
        "border border-white/5 bg-panel/40 p-6",
        className,
      )}
    >
      <div className="text-center">
        <FiMoon
          className="mx-auto text-4xl text-warm-light motion-safe:animate-pulse"
          aria-hidden
        />

        <p className="mt-5 font-pixel text-2xl text-warm-light">
          Entering the night...
        </p>

        <p className="mt-2 text-sm text-starlight/60">
          Preparing your next destination.
        </p>
      </div>
    </div>
  );
}
