import { useTranslation } from "@/i18n/translation";
import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "motion/react";
import { FaArrowRight, FaChevronDown } from "react-icons/fa6";
import ButtonLink from "@/components/ui/ButtonLink";
import { useAuth } from "@/hooks/useAuth";

const backgroundImage = `${import.meta.env.BASE_URL}assets/landing/afterhours-night.png`;

export default function LandingHero() {
  const { t: tr } = useTranslation();
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { status } = useAuth();
  const enterWorldPath = status === "authenticated" ? "/world" : "/login";
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 65]);

  return (
    <section
      ref={heroRef}
      className="relative isolate flex min-h-svh items-center overflow-hidden"
    >

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 overflow-hidden bg-midnight"
      >
        <motion.img
          src={backgroundImage}
          alt=""
          fetchPriority="high"
          style={{
            y: reducedMotion ? 0 : backgroundY,
          }}
          className="absolute top-[-20%] left-0 h-[120%] w-full object-cover object-[65%_center] sm:object-center"
        />

        <div className="absolute inset-0 bg-midnight/40" />

        <div className="absolute inset-0 bg-linear-to-r from-midnight/95 via-midnight/45 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 h-56 bg-linear-to-t from-midnight to-transparent" />
      </div>

      <div
        aria-hidden="true"
        className="night-stars pointer-events-none absolute inset-0 -z-10"
      />

      <motion.div
        style={{
          y: reducedMotion ? 0 : contentY,
        }}
        className="page-container pb-24 pt-32"
      >
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.8,
            ease: "easeOut",
          }}
          className="max-w-2xl"
        >
          <h1 className="font-pixel text-5xl leading-[1.1] text-starlight sm:text-6xl lg:text-7xl">
            A world for
            <span className="block text-warm-light">unspoken feelings.</span>
          </h1>

          <p className="mt-6 text-lg font-semibold text-dusty-rose sm:text-xl">
            {tr("Everyone deserves a place to be heard.")}
          </p>

          <p className="mt-4 max-w-lg leading-relaxed text-starlight/75">
            {tr("Sebuah dunia malam untuk bercerita, mengekspresikan perasaan, dan menemukan cahaya kecil dari pengalaman orang lain.")}
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <ButtonLink to={enterWorldPath} className="px-7 py-4">
              {tr("Enter Afterhours")}
              <FaArrowRight size={14} aria-hidden="true" />
            </ButtonLink>

            <a
              href="#places"
              className="inline-flex items-center gap-3 rounded-xl border border-white/20 bg-midnight/30 px-6 py-4 text-sm font-semibold backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              {tr("Explore the world")}
              <FaChevronDown size={12} aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </motion.div>

      <motion.a
        href="#places"
        aria-label={tr("Jelajahi dunia Afterhours")}
        animate={reducedMotion ? { y: 0 } : { y: [0, 8, 0] }}
        transition={{
          duration: 2,
          repeat: reducedMotion ? 0 : Infinity,
        }}
        className="absolute bottom-9 left-1/2 flex -translate-x-1/2 items-center justify-center rounded-full border border-white/20 bg-midnight/30 p-4 text-warm-light backdrop-blur-sm"
      >
        <FaChevronDown size={16} aria-hidden="true" />
      </motion.a>
    </section>
  );
}
