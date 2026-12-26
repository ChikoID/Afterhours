import { FaArrowLeft } from "react-icons/fa6";

import type { WorldLocation } from "../config/locations";
import ButtonLink from "../components/ui/ButtonLink";

type LocationPageProps = {
  location: WorldLocation;
};

export default function LocationPage({ location }: LocationPageProps) {
  const Icon = location.icon;

  return (
    <section className="flex min-h-[55vh] flex-col items-center justify-center text-center">
      <Icon size={64} style={{ color: location.color }} aria-hidden="true" />

      <h1 className="mt-8 font-pixel text-4xl text-warm-light sm:text-6xl">
        {location.name}
      </h1>

      <p className="mt-4 max-w-md text-starlight/60">{location.description}</p>

      <p className="mt-6 text-sm text-lavender">
        This place is still being built.
      </p>

      <div className="mt-10">
        <ButtonLink to="/world" variant="secondary">
          <FaArrowLeft size={12} />
          Back to World
        </ButtonLink>
      </div>
    </section>
  );
}
