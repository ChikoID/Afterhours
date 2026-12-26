import BrandLogo from "@/components/common/BrandLogo";
import { NavbarAuth } from "@/components/layout/NavbarAuth";
import ButtonLink from "@/components/ui/ButtonLink";

export default function LandingHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-20">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-6 lg:px-12">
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

          <NavbarAuth className="shrink-0" />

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
