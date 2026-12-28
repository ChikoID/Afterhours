import { motion } from "motion/react";
import { FaArrowRight, FaChevronDown } from "react-icons/fa6";
import ButtonLink from "@/components/ui/ButtonLink";

import { useAuth } from "@/hooks/useAuth";

const backgroundImage = `${import.meta.env.BASE_URL}assets/landing/afterhours-night.png`;

export default function LandingHero() {
  const { status } = useAuth();
  const enterWorldPath = status === "authenticated" ? "/world" : "/login";

  return (
    <section className="relative isolate flex min-h-svh items-center overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-midnight">
        <img
          src={backgroundImage}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-[65%_center] sm:object-center"
        />

        <div className="absolute inset-0 bg-midnight/55 sm:bg-midnight/20" />
        <div className="absolute inset-0 bg-linear-to-r from-midnight/95 via-midnight/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-midnight to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 pb-24 pt-32 sm:px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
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
            Everyone deserves a place to be heard.
          </p>

          <p className="mt-4 max-w-lg text-base leading-relaxed text-starlight/70">
            Sebuah dunia malam untuk bercerita, mengekspresikan perasaan, dan
            menemukan cahaya kecil dari pengalaman orang lain.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <ButtonLink to={enterWorldPath} className="px-7 py-4">
              Enter Afterhours
              <FaArrowRight size={14} aria-hidden="true" />
            </ButtonLink>

            <a
              href="#places"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-midnight/30 px-6 py-4 text-sm font-semibold text-starlight transition-colors hover:bg-white/10"
            >
              Explore the world
              <FaChevronDown size={11} aria-hidden="true" />
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
