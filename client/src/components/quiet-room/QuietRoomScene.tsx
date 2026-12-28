import { motion, useReducedMotion } from "motion/react";

import { FiBookOpen, FiEdit3, FiLock } from "react-icons/fi";

import { cn } from "@/utils/cn";
import { QUIET_ROOM_HOTSPOTS } from "@/config/quietRoomHotspots";

import { RoomHotspot } from "@/components/quiet-room/RoomHotspot";
import AmbientEffects from "@/components/common/AmbientEffects";
const quietRoomImage = `${import.meta.env.BASE_URL}assets/world/quiet-room.png`;

interface QuietRoomSceneProps {
  onWrite: () => void;
  onOpenJournal: () => void;

  disabled?: boolean;
  className?: string;
}

const HOTSPOT_ICONS = {
  journal: FiBookOpen,
  desk: FiEdit3,
};

export function QuietRoomScene({
  onWrite,
  onOpenJournal,
  disabled = false,
  className,
}: QuietRoomSceneProps) {
  const reduceMotion = useReducedMotion();

  const actions = {
    journal: onOpenJournal,
    desk: onWrite,
  };

  return (
    <section
      className={cn(
        "relative isolate overflow-hidden",
        "rounded-3xl border border-violet-400/15",
        "bg-[#151426]",
        className,
      )}
      aria-label="The Quiet Room environment"
    >
      {/* Main room background */}
      <img
        src={quietRoomImage}
        alt="A cozy wooden bedroom at night with a bookshelf, rainy window, bed and writing desk."
        width={1672}
        height={941}
        decoding="async"
        loading="eager"
        fetchPriority="high"
        draggable={false}
        className={cn("block h-auto w-full", "select-none")}
      />

      <AmbientEffects variant="dust" />

      {/* Warm desk lamp glow */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: reduceMotion ? 0.55 : [0.35, 0.65, 0.35],
        }}
        transition={{
          duration: 5,
          repeat: reduceMotion ? 0 : Infinity,
          ease: "easeInOut",
        }}
        className={cn(
          "pointer-events-none absolute",
          "left-[75%] top-[30%]",
          "h-[35%] w-[19%]",
          "rounded-full",
          "bg-[radial-gradient(ellipse,rgba(255,190,100,0.2),transparent_70%)]",
        )}
      />

      {/* Interactive objects */}
      {QUIET_ROOM_HOTSPOTS.map((hotspot) => (
        <RoomHotspot
          key={hotspot.id}
          hotspot={hotspot}
          icon={HOTSPOT_ICONS[hotspot.id]}
          onClick={actions[hotspot.id]}
          disabled={disabled}
        />
      ))}

      {/* Personal space indicator */}
      <div
        className={cn(
          "pointer-events-none absolute",
          "bottom-3 left-3 z-30",
          "flex items-center gap-2",
          "rounded-lg bg-[#161625]/80",
          "px-3 py-2 backdrop-blur-sm",
          "text-xs text-slate-300",
        )}
      >
        <FiLock />
        Personal space
      </div>
    </section>
  );
}
