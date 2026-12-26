import { locations } from "../config/locations";
import LocationCard from "../components/ui/LocationCard";

export default function WorldPage() {
  return (
    <section>
      <div className="mb-10">
        <h1 className="font-pixel text-5xl text-warm-light">
          Explore the Night
        </h1>

        <p className="mt-3 text-starlight/60">
          Pilih sebuah tempat untuk memulai perjalananmu.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {locations.map((location) => (
          <LocationCard key={location.id} location={location} />
        ))}
      </div>
    </section>
  );
}
