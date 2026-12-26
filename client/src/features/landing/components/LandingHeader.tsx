import { useEffect, useState } from "react";

import BrandLogo from "@/components/common/BrandLogo";
import { NavbarAuth } from "@/components/layout/NavbarAuth";
import ButtonLink from "@/components/ui/ButtonLink";
import { cn } from "@/utils/cn";

export default function LandingHeader() {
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
      <div className="flex w-full max-w-7xl mx-auto items-center justify-between gap-4 px-6 lg:px-12">
        <BrandLogo />

        <nav
          aria-label="Landing navigation"
          className="flex items-center gap-5 sm:gap-8"
        >
          <a
            href="#places"
            className="text-sm text-starlight/80 transition-colors hover:text-warm-light"
          >
            The World
          </a>

          <NavbarAuth className="" />

          <ButtonLink
            to="/world"
            variant="secondary"
            className="hidden sm:inline-flex"
          >
            Enter
          </ButtonLink>
        </nav>
      </div>
    </header>
  );
}
