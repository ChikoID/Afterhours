import { useTranslation } from "@/i18n/translation";
import { useState } from "react";
import { Link } from "react-router";
import { FiHome, FiArrowRight } from "react-icons/fi";
import { worldHotspots } from "@/features/world/world-map.config";
import WorldMap from "@/features/world/components/WorldMap";
import LocationPanel from "@/features/world/components/LocationPanel";
import LocationSelector from "@/features/world/components/LocationSelector";
import { cn } from "@/utils/cn";
import { PERSONAL_ROOM_IMAGE } from "@/config/personalRoomAssets";

export default function WorldPage() {
  const { t: tr } = useTranslation();
  const [selectedId, setSelectedId] = useState<string>(
    worldHotspots[0]?.id ?? "",
  );
  const selectedLocation =
    worldHotspots.find((location) => location.id === selectedId) ??
    worldHotspots[0];

  if (!selectedLocation) {
    return <p className="text-starlight/60">{tr("Belum ada lokasi yang tersedia.")}</p>;
  }

  return (
    <section className="page-stack">
      <div>
        <h1 className="page-title">{tr("Explore the Night")}</h1>

        <p className="page-description mt-3">
          {tr("Pilih sebuah tempat untuk memulai perjalananmu.")}
        </p>
      </div>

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
          />
        </div>

        <LocationPanel
          key={selectedLocation.id}
          location={selectedLocation}
          className="lg:min-h-64"
        />
      </div>

      <Link to="/world/commons" className="ui-card flex items-center justify-between gap-3 p-5 hover:border-lavender/50">
        <div>
          <h2 className="font-pixel text-2xl text-warm-light">Moonlit Commons</h2>
          <p className="text-sm text-starlight/75">{tr("Meet other travelers, chat and dress your character.")}</p>
        </div>
        <FiArrowRight aria-hidden="true" className="shrink-0" />
      </Link>

      <Link
        to="/world/quiet-room/sanctuary"
        className={cn(
          "group flex flex-col overflow-hidden",
          "rounded-2xl border border-white/10",
          "bg-panel/60 transition-colors",
          "hover:border-lavender/40 sm:flex-row",
        )}
      >
        <img
          src={PERSONAL_ROOM_IMAGE}
          alt=""
          loading="lazy"
          decoding="async"
          className="aspect-video w-full object-cover sm:w-64"
        />

        <div className="flex flex-1 items-center gap-4 p-5">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 font-pixel text-2xl text-warm-light">
              <FiHome />
              My Sanctuary
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-starlight/65">
              {tr("Return to your own little corner of the night.")}
            </p>
          </div>

          <FiArrowRight aria-hidden className="shrink-0 text-warm-light" />
        </div>
      </Link>
    </section>
  );
}
