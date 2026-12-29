import { FaArrowLeft } from "react-icons/fa6";
import type { WorldLocation } from "@/config/locations";
import ButtonLink from "@/components/ui/ButtonLink";

type LocationPageProps = {
  location: WorldLocation;
};

export default function LocationPage({ location }: LocationPageProps) {
  return (
    <section className="ui-panel flex min-h-[55vh] flex-col items-center justify-center text-center">
      <h1 className="page-title">
        {location.name}
      </h1>

      <p className="page-description mt-3">{location.description}</p>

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
