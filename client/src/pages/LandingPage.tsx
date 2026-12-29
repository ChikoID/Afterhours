import { useTranslation } from "@/i18n/translation";
import LandingHeader from "@/features/landing/components/LandingHeader";
import LandingHero from "@/features/landing/components/LandingHero";
import LandingPlaces from "@/features/landing/components/LandingPlaces";
import LandingCTA from "@/features/landing/components/LandingCTA";

export default function LandingPage() {
  const { t: tr } = useTranslation();
  return (
    <div className="relative min-h-screen bg-midnight">
      <LandingHeader />

      <main>
        <LandingHero />

        <LandingPlaces />

        <LandingCTA />
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-xs text-starlight/50 sm:px-6 lg:px-12">
          <p>© {new Date().getFullYear()} AFTERHOURS</p>

          <p>{tr("Created by Chirha Production")}</p>
        </div>
      </footer>
    </div>
  );
}
