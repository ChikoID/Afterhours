import { useTranslation } from "@/i18n/translation";
import { Link } from "react-router";
import { FaMoon } from "react-icons/fa6";
import { cn } from "@/utils/cn";

type BrandLogoProps = {
  className?: string;
};

export default function BrandLogo({ className }: BrandLogoProps) {
  const { t: tr } = useTranslation();
  return (
    <Link
      to="/"
      aria-label={tr("AFTERHOURS Home")}
      className={cn(
        "inline-flex items-center gap-3",
        "text-warm-light",
        className,
      )}
    >
      <FaMoon size={19} aria-hidden="true" />

      <span className="font-pixel text-xl tracking-wider sm:text-2xl">
        AFTERHOURS
      </span>
    </Link>
  );
}
