import { LanguageSwitcher } from "@/i18n/LanguageSwitcher";
import { useTranslation } from "@/i18n/translation";
import { useEffect, useState } from "react";
import BrandLogo from "@/components/common/BrandLogo";
import { NavbarAuth } from "@/components/layout/NavbarAuth";
import { cn } from "@/utils/cn";

export default function LandingHeader() {
  const { t: tr } = useTranslation();
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 8);
    }

    window.addEventListener("scroll", updateScrollState, { passive: true });

    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);

  return (
    <header
      className={cn(
        "fixed left-0 right-0 w-full top-0 z-20 mx-auto border-b border-transparent transition-all duration-300",
        isScrolled
          ? "border-white/10 bg-midnight/80 py-3 shadow-lg backdrop-blur-md"
          : "py-6",
      )}
    >
      <div className="page-container flex items-center justify-between gap-2 sm:gap-4">
        <BrandLogo className="min-w-0 [&>span]:truncate" />

        <nav
          aria-label={tr("Landing navigation")}
          className="flex items-center gap-2 sm:gap-5"
        >
          <a
            href="#places"
            className="hidden text-sm text-starlight/80 transition-colors hover:text-warm-light sm:inline-flex"
          >
            {tr("The World")}
          </a>

          <LanguageSwitcher />
          <NavbarAuth className="" />
        </nav>
      </div>
    </header>
  );
}
