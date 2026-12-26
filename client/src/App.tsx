import { motion } from "motion/react";
import { FaMoon, FaHeart } from "react-icons/fa6";
import { Routes, Route } from "react-router";

import { env } from "./config/env";

function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#15182C] px-6">
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center"
      >
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="mb-6 flex justify-center"
        >
          <FaMoon size={54} className="text-[#F4D5A0]" />
        </motion.div>

        <h1 className="text-4xl font-bold tracking-widest text-[#F4D5A0]">
          AFTERHOURS
        </h1>

        <p className="mt-3 text-sm text-[#D9A0B4]">
          Everyone deserves a place to be heard.
        </p>

        <div className="mt-8 space-y-3 text-sm text-[#8CB5AC]">
          <p>Tailwind CSS Active</p>
          <p>Motion Active</p>
          <p>React Icons Active</p>
          <p>React Router Active</p>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => alert("Setup frontend berhasil!")}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#9381BD] px-6 py-3 font-semibold text-[#15182C]"
        >
          <FaHeart />
          Enter Afterhours
        </motion.button>

        <p className="mt-6 text-xs text-white/40">API: {env.API_URL}</p>
      </motion.section>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
    </Routes>
  );
}
