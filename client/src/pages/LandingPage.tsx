import { motion } from "motion/react";
import { FaMoon, FaArrowRight } from "react-icons/fa6";

import ButtonLink from "../components/ui/ButtonLink";

export default function LandingPage() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      className="flex min-h-[65vh] flex-col items-center justify-center text-center"
    >
      <FaMoon size={70} className="mb-8 text-warm-light" aria-hidden="true" />

      <h1 className="font-pixel text-5xl tracking-widest text-warm-light sm:text-7xl">
        AFTERHOURS
      </h1>

      <p className="mt-4 text-xl text-dusty-rose">
        Everyone deserves a place to be heard.
      </p>

      <p className="mt-6 max-w-lg leading-relaxed text-starlight/60">
        Sebuah dunia malam untuk cerita yang belum terucapkan, perasaan yang
        belum tersampaikan, dan cahaya kecil yang menghubungkan kita.
      </p>

      <div className="mt-10">
        <ButtonLink to="/world">
          Enter Afterhours
          <FaArrowRight size={14} />
        </ButtonLink>
      </div>
    </motion.section>
  );
}
