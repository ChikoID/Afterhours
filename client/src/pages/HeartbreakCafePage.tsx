import { Link } from "react-router";

import { FiArrowLeft, FiCoffee } from "react-icons/fi";

import { cn } from "@/utils/cn";

import StoryCatalog from "@/components/heartbreak-cafe/StoryCatalog";

export default function HeartbreakCafePage() {
  return (
    <main
      className={cn("mx-auto w-full max-w-6xl", "space-y-8 px-4 py-8 md:px-8")}
    >
      <Link
        to="/world"
        className={cn(
          "inline-flex items-center gap-2",
          "text-sm text-slate-400",
          "transition-colors hover:text-rose-100",
        )}
      >
        <FiArrowLeft aria-hidden="true" />
        Back to World
      </Link>

      <header
        className={cn(
          "flex flex-col items-center gap-4",
          "rounded-3xl px-6 py-12",
          "border border-rose-300/10",
          "bg-gradient-to-br from-slate-900",
          "via-slate-900 to-rose-950/30",
          "text-center",
        )}
      >
        <div
          className={cn(
            "flex h-16 w-16 items-center",
            "justify-center rounded-2xl",
            "bg-amber-300/10 text-amber-200",
          )}
        >
          <FiCoffee size={30} aria-hidden="true" />
        </div>

        <h1 className="text-3xl font-semibold text-rose-100 md:text-4xl">
          Heartbreak Café
        </h1>

        <p className="max-w-md text-sm leading-relaxed text-slate-400">
          Every heart has a story.
        </p>
      </header>

      <StoryCatalog />
    </main>
  );
}
