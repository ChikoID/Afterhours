import { useTranslation } from "@/i18n/translation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { FocusEvent } from "react";
import { FaMoon, FaArrowRightLong } from "react-icons/fa6";
import { locations, type WorldLocation } from "@/config/locations";
import LandingWorldCard from "@/features/landing/components/LandingWorldCard";
import { cn } from "@/utils/cn";

const places: WorldLocation[] = [
  ...locations,
  {
    id: "personal-room",
    name: "Personal Sanctuary",
    description: "Ruang nyaman milikmu sendiri.",
    path: "/world/quiet-room/sanctuary",
    color: "#8CB5AC",
    icon: FaMoon,
  },
];
const descriptions: Record<string, string> = {
  "quiet-room":
    "Tuliskan cerita, keresahan, dan perasaan yang belum bisa kamu sampaikan. Sebuah ruang untuk menjadi dirimu sendiri.",

  "lantern-lake":
    "Temukan lentera yang menyimpan cerita anonim. Dengarkan pengalaman orang lain dan berikan sedikit kehangatan.",

  "heartbreak-cafe":
    "Singgah sejenak dan jelajahi kisah tentang cinta, pertemanan, kehilangan, dan perjalanan menemukan diri sendiri.",

  "midnight-square":
    "Tempat berbagi pemikiran, mendengarkan sudut pandang berbeda, dan menemukan makna melalui percakapan.",

  "personal-room":
    "Ciptakan tempat kecil milikmu sendiri. Dekorasi ruangan, kumpulkan kenangan, dan nikmati waktu untuk beristirahat.",
};
const PIN_QUERY =
  "(min-width: 1024px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

function subscribePinQuery(callback: () => void) {
  const media = window.matchMedia(PIN_QUERY);

  media.addEventListener("change", callback);

  return () => media.removeEventListener("change", callback);
}

function getPinSnapshot() {
  return window.matchMedia(PIN_QUERY).matches;
}

export default function LandingPlaces() {
  const { t: tr } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const pinned = useSyncExternalStore(
    subscribePinQuery,
    getPinSnapshot,
    () => false,
  );
  const [dimensions, setDimensions] = useState({
    height: 0,
    distance: 0,
  });
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const horizontalX = useTransform(
    scrollYProgress,
    [0, 1],
    [0, -dimensions.distance],
  );

useEffect(() => {
    if (!pinned) return;

    const pin = pinRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!pin || !viewport || !track) return;

    const measure = () => {
      const height = pin.clientHeight;
      const distance = Math.max(0, track.scrollWidth - viewport.clientWidth);

      setDimensions((previous) =>
        previous.height === height && previous.distance === distance
          ? previous
          : { height, distance },
      );
    };
    const observer = new ResizeObserver(measure);

    observer.observe(pin);
    observer.observe(viewport);
    observer.observe(track);

    return () => observer.disconnect();
  }, [pinned]);

function handleCardFocus(event: FocusEvent<HTMLAnchorElement>) {
    if (!pinned || !event.currentTarget.matches(":focus-visible")) {
      return;
    }

    const section = sectionRef.current;
    const viewport = viewportRef.current;
    const card = event.currentTarget.parentElement;

    if (!section || !viewport || !card) return;

    const cardBounds = card.getBoundingClientRect();
    const viewportBounds = viewport.getBoundingClientRect();

    if (
      cardBounds.left >= viewportBounds.left &&
      cardBounds.right <= viewportBounds.right
    ) {
      return;
    }

    const position = Math.min(dimensions.distance, card.offsetLeft);

    window.scrollTo({
      top: window.scrollY + section.getBoundingClientRect().top + position,
      behavior: "auto",
    });
  }

  return (
    <section
      ref={sectionRef}
      id="places"
      aria-labelledby="places-heading"
      style={
        pinned && dimensions.height > 0
          ? {
              height: dimensions.height + dimensions.distance,
            }
          : undefined
      }
      className="relative bg-midnight"
    >
      <div
        ref={pinRef}
        className={cn(
          "w-full",
          pinned
            ? "sticky top-0 flex h-svh flex-col justify-center pb-8 pt-24"
            : "py-20",
        )}
      >
        <div className="page-container">

          <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
            <div className="max-w-2xl">
              <h2
                id="places-heading"
                className="font-pixel text-4xl text-warm-light sm:text-5xl"
              >
                {tr("Find your own space.")}
              </h2>

              <p className="mt-3 leading-relaxed text-starlight/65">
                {tr("Setiap tempat memiliki cerita. Temukan ruang yang paling dekat dengan perasaanmu.")}
              </p>
            </div>

            {pinned && (
              <div className="flex items-center gap-3 text-sm text-starlight/50">
                {tr("Scroll to explore")}
                <FaArrowRightLong size={16} aria-hidden="true" />
              </div>
            )}
          </div>

          <div
            ref={viewportRef}
            className={cn(pinned ? "overflow-clip" : "overflow-visible")}
          >
            <motion.ul
              ref={trackRef}
              style={{
                x: pinned ? horizontalX : 0,
              }}
              className={cn(
                "relative gap-6",
                pinned
                  ? "flex w-max items-stretch"
                  : "grid grid-cols-1 sm:grid-cols-2",
              )}
            >
              {places.map((location) => (
                <li
                  key={location.id}
                  className={cn(
                    "min-w-0",
                    pinned ? "w-[min(64vw,620px)] shrink-0" : "w-full",
                  )}
                >
                  <LandingWorldCard
                    location={location}
                    description={
                      descriptions[location.id] ?? location.description
                    }
                    pinned={pinned}
                    onFocus={handleCardFocus}
                  />
                </li>
              ))}
            </motion.ul>
          </div>

          {pinned && (
            <div
              aria-hidden="true"
              className="mt-8 h-1 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                style={{
                  scaleX: scrollYProgress,
                }}
                className="h-full origin-left rounded-full bg-linear-to-r from-lavender via-dusty-rose to-warm-light"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
