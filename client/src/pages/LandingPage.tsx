import LandingHeader from "@/features/landing/components/LandingHeader";
import LandingHero from "@/features/landing/components/LandingHero";
import LandingPlaces from "@/features/landing/components/LandingPlaces";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";
import { FiArrowRight } from "react-icons/fi";
import { Link } from "react-router";

export default function LandingPage() {
  const { status } = useAuth();

  const enterWorldPath = status === "authenticated" ? "/world" : "/login";
  return (
    <div className="relative min-h-screen bg-midnight">
      <LandingHeader />

      <main>
        <LandingHero />
        <Link
          to={enterWorldPath}
          className={cn(
            "inline-flex items-center justify-center",
            "gap-2 rounded-xl bg-violet-300",
            "px-6 py-3 font-semibold",
            "text-slate-950 hover:bg-violet-200",
          )}
        >
          Enter AFTERHOURS
          <FiArrowRight />
        </Link>
        <LandingPlaces />
      </main>

      <footer className="border-t border-white/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-starlight/50">
          <p>© {new Date().getFullYear()} AFTERHOURS</p>

          <p>Created by Chirha Production</p>
        </div>
      </footer>
    </div>
  );
}
