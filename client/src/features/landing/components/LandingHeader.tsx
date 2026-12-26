import { Link } from "react-router";
import { FiUser } from "react-icons/fi";

import BrandLogo from "@/components/common/BrandLogo";
import ButtonLink from "@/components/ui/ButtonLink";
import { cn } from "@/utils/cn";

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

          <Link
            to="/profile"
            className={cn(
              "inline-flex items-center gap-2",
              "rounded-xl border border-white/10",
              "bg-white/5 px-4 py-2",
              "text-sm text-slate-300",
              "transition-colors",
              "hover:border-violet-400/40",
              "hover:text-violet-200",
            )}
          >
            <FiUser size={16} />
            <span>Profile</span>
          </Link>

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
