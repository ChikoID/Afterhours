import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";
import { LANTERN_LAKE_SLOTS } from "@/config/lanternLakeSlots";
import { FloatingLantern } from "@/components/lantern-lake/FloatingLantern";
import type { LakeStory } from "@/types/lantern-lake";
import AmbientEffects from "@/components/common/AmbientEffects";
import "@/styles/lantern-lake.css";

const lanternLakeImage = `${import.meta.env.BASE_URL}assets/world/lantern-lake.png`;

interface LanternLakeSceneProps {
  stories: LakeStory[];
  onSelectStory: (story: LakeStory) => void;
  className?: string;
}

export function LanternLakeScene({
  stories,
  onSelectStory,
  className,
}: LanternLakeSceneProps) {
  const { t: tr } = useTranslation();
  return (
    <section
      aria-label={tr("Lantern Lake environment")}
      className={cn(
        "lantern-lake-scene ui-environment",
        className,
      )}
    >
      <img
        src={lanternLakeImage}
        alt={tr("A peaceful midnight lake surrounded by cherry blossom trees, a wooden cabin and a small dock.")}
        width={1672}
        height={941}
        decoding="async"
        loading="eager"
        fetchPriority="high"
        draggable={false}
        className={cn("block h-auto w-full", "select-none")}
      />

      <AmbientEffects variant="water" />

      {stories.map((story, index) => {
        const slot = LANTERN_LAKE_SLOTS[index];

        if (!slot) {
          return null;
        }

        return (
          <FloatingLantern
            key={story.id}
            story={story}
            slot={slot}
            index={index}
            onSelect={onSelectStory}
          />
        );
      })}

      {stories.length === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p className="rounded-xl bg-[#111426]/80 px-4 py-3 text-sm text-slate-300 backdrop-blur-sm">
            {tr("The lake is quiet tonight.")}
          </p>
        </div>
      )}
    </section>
  );
}
