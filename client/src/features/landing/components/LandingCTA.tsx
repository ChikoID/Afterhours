import { useTranslation } from "@/i18n/translation";
import { motion, useReducedMotion } from "motion/react";
import { FaArrowRight, FaMoon } from "react-icons/fa6";
import ButtonLink from "@/components/ui/ButtonLink";
import { useAuth } from "@/hooks/useAuth";

const worldImage = `${import.meta.env.BASE_URL}assets/world/midnight-world.png`;

export default function LandingCTA() {
  const { t: tr } = useTranslation();
  const { status } = useAuth();
  const reducedMotion = useReducedMotion();
  const enterWorldPath = status === "authenticated" ? "/world" : "/login";

  return (
    <section className="relative isolate flex min-h-[65svh] items-center overflow-hidden py-24">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <img
          src={worldImage}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-midnight/75" />

        <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-midnight to-transparent" />

        <div className="absolute inset-x-0 bottom-0 h-36 bg-linear-to-t from-midnight to-transparent" />
      </div>

      <motion.div
        initial={reducedMotion ? false : { opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7 }}
        className="mx-auto max-w-2xl px-6 text-center"
      >
        <FaMoon
          size={34}
          className="mx-auto mb-6 text-warm-light"
          aria-hidden="true"
        />

        <h2 className="font-pixel text-5xl text-warm-light sm:text-6xl">
          {tr("The night is yours.")}
        </h2>

        <p className="mx-auto mt-5 max-w-lg leading-relaxed text-starlight/75">
          {tr("Tidak perlu menjadi siapa pun selain dirimu sendiri. Di sini, selalu ada ruang untuk cerita dan perasaanmu.")}
        </p>

        <ButtonLink to={enterWorldPath} className="mt-8 px-8 py-4">
          {tr("Enter Afterhours")}
          <FaArrowRight size={14} aria-hidden="true" />
        </ButtonLink>
      </motion.div>
    </section>
  );
}
