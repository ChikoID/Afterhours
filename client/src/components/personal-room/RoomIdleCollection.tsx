import { useEffect, useState } from "react";

import { FiClock, FiDownload, FiHeart, FiMoon, FiStar } from "react-icons/fi";

import { ROOM_MAX_IDLE_MINUTES } from "@afterhours/matrix";

import { cn } from "@/utils/cn";
import { personalRoomService } from "@/services/personal-room.service";
import { RoomProductionMatrixLens } from "@/components/personal-room/RoomProductionMatrixLens";

import type {
  RoomIdleStatus,
  RoomInventoryItem,
} from "@/types/personal-room";

interface RoomIdleCollectionProps {
  revision: number;
  inventory: RoomInventoryItem[];
  disabled?: boolean;
  className?: string;
  onCollect: () => void;
}

const resources = [
  {
    name: "Stardust",
    icon: FiStar,
    color: "text-warm-light",
  },
  {
    name: "Moonlight",
    icon: FiMoon,
    color: "text-violet-300",
  },
  {
    name: "Warmth",
    icon: FiHeart,
    color: "text-dusty-rose",
  },
] as const;

export function RoomIdleCollection({
  revision,
  inventory,
  disabled = false,
  className,
  onCollect,
}: RoomIdleCollectionProps) {
  const [status, setStatus] = useState<RoomIdleStatus | null>(null);

  const [error, setError] = useState("");

  useEffect(() => {
    if (disabled) return;

    let cancelled = false;

    let timer: ReturnType<typeof setTimeout> | undefined;

    async function refresh() {
      try {
        const result = await personalRoomService.getPendingProduction();

        if (cancelled) return;

        setStatus(result);
        setError("");
      } catch {
        if (cancelled) return;

        setError("Unable to check pending production.");
      } finally {
        if (!cancelled) {
          timer = setTimeout(() => void refresh(), 15_000);
        }
      }
    }

    void refresh();

    return () => {
      cancelled = true;

      if (timer !== undefined) {
        clearTimeout(timer);
      }
    };
  }, [revision, disabled]);

  const settlement =
    !error && status?.revision === revision ? status.settlement : null;

  const stale = !error && status !== null && status.revision !== revision;

  const progress = settlement
    ? Math.min(100, (settlement.effectiveMinutes / ROOM_MAX_IDLE_MINUTES) * 100)
    : 0;

  const hasOverflow = settlement?.overflow.some((value) => value > 0) ?? false;

  const canCollect =
    !disabled && (settlement === null || settlement.elapsedMinutes > 0);

  return (
    <section
      aria-label="Idle resource production"
      className={cn(
        "overflow-hidden rounded-2xl",
        "border border-lavender/20 bg-panel/65",
        "space-y-5 p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "grid size-11 place-items-center",
              "rounded-xl bg-lavender/15 text-lavender",
            )}
          >
            <FiClock size={20} />
          </div>

          <div>
            <h2 className="font-pixel text-xl text-warm-light">
              Idle production
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              Your sanctuary keeps producing while you rest.
            </p>
          </div>
        </div>

        <span className="text-xs tabular-nums text-slate-400">
          {settlement
            ? settlement.effectiveMinutes + " / 480 min"
            : "Checking production..."}
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Idle production duration"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
        className="h-2 overflow-hidden rounded-full bg-midnight"
      >
        <div
          className={cn(
            "h-full rounded-full",
            "bg-linear-to-r from-lavender to-warm-light",
            "transition-[width] duration-500",
          )}
          style={{ width: progress + "%" }}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {resources.map(({ name, icon: Icon, color }, index) => (
          <div
            key={name}
            className={cn(
              "flex items-center gap-3 rounded-xl",
              "border border-white/5 bg-midnight/60 p-3",
            )}
          >
            <Icon
              className={cn("shrink-0 text-lg", color)}
              aria-hidden="true"
            />

            <div>
              <p className="text-xs text-slate-400">{name}</p>

              <p className={cn("text-xl font-semibold tabular-nums", color)}>
                {settlement
                  ? "+" + (settlement.credited[index] ?? 0).toLocaleString()
                  : "—"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {settlement?.limitedByIdleCap && (
        <p className="text-xs text-warm-light">
          The maximum idle production duration has been reached.
        </p>
      )}

      {hasOverflow && (
        <p className="text-xs text-dusty-rose">
          Some resources cannot be collected because storage is full.
        </p>
      )}

      {error && (
        <p role="status" className="text-xs text-dusty-rose">
          {error}
        </p>
      )}

      {stale && (
        <p role="status" className="text-xs text-dusty-rose">
          Your room changed elsewhere. Collect to refresh its state.
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-400">Maximum idle duration: 8 hours</p>

        <button
          type="button"
          disabled={!canCollect}
          onClick={onCollect}
          className={cn(
            "inline-flex items-center justify-center gap-2",
            "w-full rounded-xl px-5 py-3 sm:w-auto",
            "bg-warm-light text-sm font-medium text-midnight",
            "transition-colors hover:bg-amber-100",
            "disabled:cursor-not-allowed disabled:opacity-50",
          )}
        >
          <FiDownload />
          Collect resources
        </button>
      </div>

      {status && settlement && (
        <RoomProductionMatrixLens
          status={status}
          inventory={inventory}
        />
      )}
    </section>
  );
}
