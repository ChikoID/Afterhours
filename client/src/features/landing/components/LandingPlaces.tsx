import { locations } from "@/config/locations";
import LocationCard from "@/components/ui/LocationCard";

export default function LandingPlaces() {
  return (
    <section
      id="places"
      className="scroll-mt-8 bg-midnight"
    >
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-12">
        <div className="mb-10 max-w-xl">
          <h2 className="font-pixel text-4xl text-warm-light sm:text-5xl">
            Find your own space.
          </h2>

          <p className="mt-4 leading-relaxed text-starlight/60">
            Empat tempat untuk mengekspresikan perasaan, menemukan cerita, dan
            melihat kehidupan dari perspektif yang berbeda.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {locations.map((location) => (
            <LocationCard key={location.id} location={location} />
          ))}
        </div>
      </div>
    </section>
  );
}
