import { useTranslation } from "@/i18n/translation";
import { Link } from "react-router";
import { FaArrowRight } from "react-icons/fa6";
import type { WorldLocation } from "@/config/locations";

type LocationCardProps = {
  location: WorldLocation;
};

export default function LocationCard({ location }: LocationCardProps) {
  const { label: localize, t: tr } = useTranslation();
  const Icon = location.icon;

  return (
    <Link
      to={location.path}
      className="group rounded-2xl border border-white/10 bg-panel/80 p-6 transition-colors hover:border-lavender"
    >
      <Icon size={32} style={{ color: location.color }} aria-hidden="true" />

      <h2 className="mt-5 font-pixel text-2xl text-starlight">
        {location.name}
      </h2>

      <p className="mt-2 text-sm text-starlight/60">{localize(location.description)}</p>

      <div className="mt-6 flex items-center gap-2 text-sm text-warm-light">
        {tr("Explore")}
        <FaArrowRight
          size={12}
          className="transition-transform group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
}
