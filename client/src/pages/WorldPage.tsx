import { useState } from "react";

import { worldHotspots } from "@/features/world/world-map.config";
import WorldMap from "@/features/world/components/WorldMap";
import LocationPanel from "@/features/world/components/LocationPanel";
import LocationSelector from "@/features/world/components/LocationSelector";

export default function WorldPage() {
  const [selectedId, setSelectedId] = useState<string>(
    worldHotspots[0]?.id ?? "",
  );

  const selectedLocation =
    worldHotspots.find((location) => location.id === selectedId) ??
    worldHotspots[0];

  if (!selectedLocation) {
    return <p className="text-starlight/60">Belum ada lokasi yang tersedia.</p>;
  }

  return (
    <section className="space-y-7">
      {/* Page heading */}
      <div>
        <h1 className="font-pixel text-4xl text-warm-light sm:text-5xl">
          Explore the Night
        </h1>

        <p className="mt-3 text-sm text-starlight/60 sm:text-base">
          Pilih sebuah tempat untuk memulai perjalananmu.
        </p>
      </div>

      {/* Virtual world */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="space-y-4">
          <WorldMap
            locations={worldHotspots}
            selectedId={selectedLocation.id}
            onSelect={setSelectedId}
          />

          <LocationSelector
            locations={worldHotspots}
            selectedId={selectedLocation.id}
            onSelect={setSelectedId}
            className="lg:hidden"
          />
        </div>

        <LocationPanel
          key={selectedLocation.id}
          location={selectedLocation}
          className="lg:min-h-64"
        />
      </div>
    </section>
  );
}
