import { useTranslation } from "@/i18n/translation";
import { useEffect, useState } from "react";
import { FiCheck, FiMoon, FiStar, FiSun, FiRefreshCw } from "react-icons/fi";
import {
  calculateRoomProduction,
  calculateRoomIdleProduction,
  ROOM_RESOURCE_DIMENSIONS,
  ROOM_MAX_IDLE_MINUTES,
  ROOM_MAX_PLACEMENTS,
} from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import { personalRoomService } from "@/services/personal-room.service";
import type { RoomDecoration } from "@/types/personal-room";
import MatrixReadout from "@/components/ui/MatrixReadout";
import MatrixVerification from "@/components/matrix-dashboard/MatrixVerification";

const RESOURCE_ICONS = [FiStar, FiMoon, FiSun];
const RESOURCE_COLORS = ["text-lavender", "text-sky-300", "text-warm-light"];

export default function ProductionMatrixWorkbench() {
  const { t: tr, label: localize } = useTranslation();
  const [catalog, setCatalog] = useState<RoomDecoration[]>([]);
  const [activeIds, setActiveIds] = useState<number[]>([]);
  const [minutes, setMinutes] = useState(60);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    void personalRoomService
      .getCatalog()
      .then((decorations) => {
        if (cancelled) return;

        setCatalog(decorations);
        setActiveIds(
          decorations
            .filter((item) => item.isStarter)
            .slice(0, ROOM_MAX_PLACEMENTS)
            .map((item) => item.id),
        );
      })
      .catch(() => {
        if (!cancelled) {
          setError("Unable to load decoration catalog.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((previous) => previous + 1);
  }

  function toggleDecoration(id: number) {
    setActiveIds((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      if (previous.length >= ROOM_MAX_PLACEMENTS) {
        return previous;
      }

      return [...previous, id];
    });
  }

  if (loading) {
    return (
      <p
        role="status"
        className="rounded-xl bg-panel p-6 text-sm text-starlight/60"
      >
        {tr("Preparing production simulator...")}
      </p>
    );
  }

  if (error) {
    return (
      <div role="alert" className="space-y-4 rounded-xl bg-panel p-6">
        <p className="text-sm text-dusty-rose">{localize(error)}</p>

        <button
          type="button"
          onClick={retry}
          className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2"
        >
          <FiRefreshCw /> {tr("Try again")}
        </button>
      </div>
    );
  }

  if (catalog.length === 0) {
    return (
      <p className="rounded-xl bg-panel p-6 text-sm text-starlight/60">
        {tr("No decorations available in the catalog.")}
      </p>
    );
  }

  const production = calculateRoomProduction(catalog, activeIds);
  const idle = calculateRoomIdleProduction(
    production.productionPerMinute,
    minutes,
  );

  async function verify() {
    const remote = await personalRoomService.previewProduction({
      decorationIds: activeIds,
      elapsedMinutes: minutes,
    });

    return (
      JSON.stringify(remote.production.productionPerMinute) ===
        JSON.stringify(production.productionPerMinute) &&
      JSON.stringify(remote.idle.produced) === JSON.stringify(idle.produced) &&
      remote.idle.effectiveMinutes === idle.effectiveMinutes
    );
  }

  return (
    <section className="min-w-0 space-y-6 rounded-2xl border border-white/10 bg-panel/80 p-5 sm:p-6">
      <header>
        <h2 className="font-pixel text-2xl text-warm-light">
          Production Simulator
        </h2>

        <p className="mt-2 text-sm text-starlight/60">
          {tr("Simulate decoration combinations without modifying your room.")}
        </p>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm text-starlight/70">
          {tr("Decorations (")}{activeIds.length}/{ROOM_MAX_PLACEMENTS})
        </h3>

        <button
          type="button"
          onClick={() => setActiveIds([])}
          className="rounded-lg border border-white/10 px-3 py-2 text-xs"
        >
          {tr("Clear selection")}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {catalog.map((item) => {
          const active = activeIds.includes(item.id);

          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              disabled={!active && activeIds.length >= ROOM_MAX_PLACEMENTS}
              onClick={() => toggleDecoration(item.id)}
              className={cn(
                "min-w-0 rounded-xl border p-4 text-left transition-colors",
                "disabled:opacity-50",
                active
                  ? "border-sage/40 bg-sage/10"
                  : "border-white/10 bg-midnight hover:bg-white/5",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-medium text-starlight">{item.name}</h3>

                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-md border",
                    active
                      ? "border-sage bg-sage text-midnight"
                      : "border-white/20",
                  )}
                >
                  {active && <FiCheck />}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap gap-3">
                {item.production.map((amount, index) => {
                  const Icon = RESOURCE_ICONS[index];

                  return (
                    <span
                      key={index}
                      title={ROOM_RESOURCE_DIMENSIONS[index]}
                      className={cn(
                        "inline-flex items-center gap-1 text-xs",
                        RESOURCE_COLORS[index],
                      )}
                    >
                      <Icon /> +{amount}
                    </span>
                  );
                })}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-3 rounded-xl bg-midnight p-5">
        <label className="block space-y-3">
          <span className="flex justify-between text-sm">
            {tr("Idle duration")}
            <span className="text-lavender">{minutes} {tr("minutes")}</span>
          </span>

          <input
            type="range"
            min={0}
            max={600}
            step={15}
            value={minutes}
            onChange={(event) => setMinutes(Number(event.target.value))}
            className="w-full accent-lavender"
          />
        </label>

        {idle.limitedByIdleCap && (
          <p className="text-xs text-warm-light">
            {tr("Production is limited to")} {ROOM_MAX_IDLE_MINUTES} {tr("minutes.")}
          </p>
        )}

        <p className="text-xs text-starlight/50">
          {tr("Effective duration:")} {idle.effectiveMinutes} {tr("minutes")}
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {ROOM_RESOURCE_DIMENSIONS.map((label, index) => {
          const Icon = RESOURCE_ICONS[index];

          return (
            <div
              key={label}
              className="min-w-0 rounded-xl border border-white/5 bg-midnight p-5"
            >
              <Icon size={24} className={cn(RESOURCE_COLORS[index])} />

              <p
                className={cn(
                  "mt-3 font-pixel text-3xl",
                  RESOURCE_COLORS[index],
                )}
              >
                {idle.produced[index].toLocaleString()}
              </p>

              <p className="text-sm text-starlight/70">{localize(label)}</p>

              <p className="mt-2 text-xs text-starlight/50">
                +{production.productionPerMinute[index]} {tr("per minute")}
              </p>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl bg-midnight p-4 text-center font-mono text-lavender">
        r = P × a &nbsp; | &nbsp; R = t × r
      </div>

      <div className="grid min-w-0 gap-3 lg:grid-cols-2">
        <MatrixReadout
          title={`Production Matrix (3 × ${catalog.length})`}
          matrix={production.productionMatrix}
          className="min-w-0"
        />

        <MatrixReadout
          title={tr("Activation Vector")}
          matrix={production.activeMatrix}
          className="min-w-0 max-h-80 overflow-y-auto"
        />

        <MatrixReadout
          title={tr("Production per Minute")}
          matrix={production.productionPerMinute.map((value) => [value])}
        />

        <MatrixReadout
          title={tr("Accumulated Resources")}
          matrix={idle.produced.map((value) => [value])}
        />
      </div>

      <MatrixVerification
        inputKey={JSON.stringify([activeIds, minutes])}
        verify={verify}
      />
    </section>
  );
}
