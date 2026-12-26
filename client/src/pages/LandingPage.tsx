import LandingHeader from "@/features/landing/components/LandingHeader";
import LandingHero from "@/features/landing/components/LandingHero";
import LandingPlaces from "@/features/landing/components/LandingPlaces";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-midnight">
      <LandingHeader />

      <main className="mx-auto">
        <LandingHero />
        <LandingPlaces />
      </main>

      <footer className="border-t border-white/10 px-6 py-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-starlight/50">
          <p>© {new Date().getFullYear()} AFTERHOURS</p>

          <p>Created by Chirha Production</p>
        </div>
      </footer>
    </div>
  );
}
