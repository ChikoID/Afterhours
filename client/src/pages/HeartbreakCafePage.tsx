import { useRef, useState } from "react";
import { Link } from "react-router";
import { motion, useReducedMotion } from "motion/react";
import { FiArrowLeft, FiCoffee } from "react-icons/fi";

import { cn } from "@/utils/cn";

import { StoryCatalog } from "@/components/heartbreak-cafe/StoryCatalog";
import { HeartbreakCafeScene } from "@/components/heartbreak-cafe/HeartbreakCafeScene";
import { useInteractiveStories } from "@/hooks/useInteractiveStories";

import { StoryRealtimeProvider } from "@/contexts/StoryRealtimeProvider";

import { StoryMemoryShelf } from "@/components/heartbreak-cafe/StoryMemoryShelf";

import { useAuth } from "@/hooks/useAuth";

import type { CafeFocusRequest, CafeHotspotId } from "@/types/cafe-hotspot";

const DEFAULT_STORY_SLUG = "the-last-cup";

export default function HeartbreakCafePage() {
  const { user } = useAuth();

  return (
    <StoryRealtimeProvider key={user?.id ?? "guest"}>
      <HeartbreakCafeContent />
    </StoryRealtimeProvider>
  );
}

function HeartbreakCafeContent() {
  const memoryShelfRef = useRef<HTMLElement>(null);
  const catalog = useInteractiveStories();
  const reduceMotion = useReducedMotion();
  const catalogRef = useRef<HTMLElement>(null);
  const requestId = useRef(0);

  const [activeHotspot, setActiveHotspot] = useState<CafeHotspotId | null>(
    null,
  );
  const [focusRequest, setFocusRequest] = useState<CafeFocusRequest | null>(
    null,
  );

  function handleHotspotSelect(id: CafeHotspotId) {
    setActiveHotspot(id);

    if (id === "catalog") {
      setFocusRequest(null);

      catalogRef.current?.focus({
        preventScroll: true,
      });

      catalogRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });

      return;
    }

    if (id === "session") {
      setFocusRequest(null);

      memoryShelfRef.current?.focus({
        preventScroll: true,
      });

      memoryShelfRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });

      return;
    }

    const slug =
      id === "opening"
        ? DEFAULT_STORY_SLUG
        : catalog.selectedSlug || DEFAULT_STORY_SLUG;

    catalog.selectStory(slug);

    requestId.current += 1;

    setFocusRequest({
      id: requestId.current,
      slug,
      target: id,
    });

    catalogRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleResumeFromShelf(slug: string) {
    setActiveHotspot("session");

    catalog.selectStory(slug);

    requestId.current += 1;

    setFocusRequest({
      id: requestId.current,
      slug,
      target: "session",
    });

    catalogRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "start",
    });
  }

  function handleClearFocus() {
    setFocusRequest(null);
    setActiveHotspot(null);
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.4 }}
      className={cn(
        "mx-auto w-full max-w-7xl",
        "space-y-8 px-4 py-6 sm:px-6 lg:px-8",
      )}
    >
      <Link
        to="/world"
        className={cn(
          "inline-flex items-center gap-2",
          "text-sm text-slate-400 transition-colors",
          "hover:text-amber-200",
        )}
      >
        <FiArrowLeft aria-hidden="true" />
        Back to World
      </Link>

      <header className="flex items-center gap-4">
        <div
          className={cn(
            "flex size-14 shrink-0 items-center",
            "justify-center rounded-2xl",
            "border border-amber-300/20",
            "bg-amber-300/10 text-amber-200",
          )}
        >
          <FiCoffee className="size-7" aria-hidden="true" />
        </div>

        <div>
          <h1
            className={cn(
              "text-2xl font-semibold tracking-tight",
              "text-amber-100 sm:text-3xl",
            )}
          >
            Heartbreak Café
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Some stories are better shared over a warm cup of coffee.
          </p>
        </div>
      </header>

      <HeartbreakCafeScene
        activeHotspot={activeHotspot}
        onHotspotSelect={handleHotspotSelect}
      />

      <section
        ref={catalogRef}
        tabIndex={-1}
        className="scroll-mt-24 focus:outline-none"
      >
        <StoryCatalog
          catalog={catalog}
          focusRequest={focusRequest}
          onClearFocus={handleClearFocus}
        />
      </section>

      <section
        ref={memoryShelfRef}
        tabIndex={-1}
        className="scroll-mt-24 focus:outline-none"
      >
        <StoryMemoryShelf onResume={handleResumeFromShelf} />
      </section>
    </motion.main>
  );
}
