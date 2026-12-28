import { useState } from "react";
import { Link } from "react-router";
import {
  FiArrowLeft,
  FiCheck,
  FiLock,
  FiPackage,
  FiRotateCcw,
  FiShoppingBag,
  FiStar,
  FiMoon,
  FiHeart,
} from "react-icons/fi";

import { cn } from "@/utils/cn";
import { RoomIdleCollection } from "@/components/personal-room/RoomIdleCollection";
import { DecorationSprite } from "@/components/personal-room/DecorationSprite";
import { PersonalRoomScene } from "@/components/personal-room/PersonalRoomScene";
import {
  createPlacementDraft,
  findOccupant,
  isSamePlacement,
} from "@/components/personal-room/roomGrid";
import type {
  PersonalRoom,
  RoomDecoration,
  RoomPlacement,
  RoomResourceVector,
} from "@/types/personal-room";
import { RoomTransformationLens } from "@/components/personal-room/RoomTransformationLens";

const resources = [
  { name: "Stardust", icon: FiStar, color: "text-warm-light" },
  { name: "Moonlight", icon: FiMoon, color: "text-violet-300" },
  { name: "Warmth", icon: FiHeart, color: "text-dusty-rose" },
] as const;

const panel = "rounded-2xl border border-white/10 bg-panel/65 p-4 sm:p-5";
const button =
  "inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
const primary =
  "border-warm-light/50 bg-warm-light text-midnight enabled:hover:bg-amber-100";
const secondary = "border-white/10 text-slate-200 enabled:hover:bg-white/10";

function ResourceValues({
  value,
  rate = false,
}: {
  value: RoomResourceVector;
  rate?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {resources.map(({ name, icon: Icon, color }, index) => (
        <span
          key={name}
          className={cn("inline-flex items-center gap-1.5 tabular-nums", color)}
          title={name}
        >
          <Icon aria-hidden="true" /> <span className="sr-only">{name}: </span>
          {rate && "+"}
          {(value[index] ?? 0).toLocaleString()}
          {rate && "/min"}
        </span>
      ))}
    </div>
  );
}

export function RoomResourceSummary({ room }: { room: PersonalRoom }) {
  return (
    <section
      aria-label="Stored room resources"
      className="grid grid-cols-1 gap-2 sm:grid-cols-3"
    >
      {resources.map(({ name, icon: Icon, color }, index) => (
        <div key={name} className={cn("flex items-center gap-3", panel)}>
          <span
            className={cn(
              "grid size-10 shrink-0 place-items-center rounded-xl bg-white/5 text-lg",
              color,
            )}
          >
            <Icon aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-xs text-slate-400">{name}</p>
            <p className="text-xl font-semibold tabular-nums text-starlight">
              {(room.balance[index] ?? 0).toLocaleString()}
            </p>
            <p className={cn("text-xs tabular-nums", color)}>
              +{room.productionPerMinute[index]}/min
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

interface RoomDecorationEditorProps {
  room: PersonalRoom;
  catalog: RoomDecoration[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  disabled: boolean;
  navigationLocked?: boolean;
  onSave: (placement: RoomPlacement) => Promise<boolean>;
  onRemove: (id: number) => Promise<boolean>;
  onUnlock: (id: number) => Promise<boolean>;
  onCollect: () => Promise<boolean>;
  onDraftChange?: (dirty: boolean) => void;
}

export function RoomDecorationEditor({
  room,
  catalog,
  selectedId,
  onSelect,
  disabled,
  navigationLocked = false,
  onSave,
  onRemove,
  onUnlock,
  onCollect,
  onDraftChange,
}: RoomDecorationEditorProps) {
  const selected = room.inventory.find(
    (item) => item.decoration.id === selectedId,
  );
  const saved = room.placements.find(
    (item) => item.decorationId === selectedId,
  );
  const active = selected?.isActive === true;
  const [draft, setDraft] = useState<RoomPlacement | null>(() =>
    selected && active
      ? createPlacementDraft(selected.decoration.id, room.placements)
      : null,
  );
  const [showGrid, setShowGrid] = useState(true);
  const [tab, setTab] = useState<"owned" | "catalog">("owned");
  const [touched, setTouched] = useState(false);
  const dirty = !!draft && !isSamePlacement(draft, saved);
  const canSave = active && !!draft && dirty && !disabled;
  const ownedIds = new Set(room.inventory.map((item) => item.decoration.id));
  const available = catalog.filter((item) => !ownedIds.has(item.id));

  function confirmDiscard() {
    return (
      !touched ||
      !dirty ||
      window.confirm("Discard your unsaved decoration changes?")
    );
  }

  function select(id: number) {
    if (!disabled && id !== selectedId && confirmDiscard()) {
      onDraftChange?.(false);
      onSelect(id);
    }
  }

  function changeCell(gridX: number, gridY: number) {
    if (!active || disabled || !selected) return;
    const occupant = findOccupant(room.placements, gridX, gridY);
    if (occupant && occupant.decorationId !== selected.decoration.id) return;
    const next: RoomPlacement = {
      decorationId: selected.decoration.id,
      gridX,
      gridY,
      rotationDegrees: draft?.rotationDegrees ?? 0,
      scalePercent: draft?.scalePercent ?? 100,
    };
    onDraftChange?.(!isSamePlacement(next, saved));
    setTouched(true);
    setDraft(next);
  }

  function updateTransform(
    patch: Partial<Pick<RoomPlacement, "rotationDegrees" | "scalePercent">>,
  ) {
    if (!active || disabled || !draft) return;
    const next = { ...draft, ...patch };
    onDraftChange?.(!isSamePlacement(next, saved));
    setTouched(true);
    setDraft(next);
  }

  function reset() {
    if (!selected || !active) return;
    setDraft(createPlacementDraft(selected.decoration.id, room.placements));
    onDraftChange?.(false);
    setTouched(false);
  }

  async function unlock(decoration: RoomDecoration) {
    if (disabled || !confirmDiscard()) return;
    if (await onUnlock(decoration.id)) onSelect(decoration.id);
  }

  return (
    <div className="space-y-5">
      <Link
        to="/world/quiet-room"
        onClick={(event) => {
          if (navigationLocked || !confirmDiscard()) event.preventDefault();
        }}
        className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-warm-light"
      >
        <FiArrowLeft /> Back to The Quiet Room
      </Link>
      <RoomResourceSummary room={room} />
      <RoomIdleCollection
        revision={room.revision}
        inventory={room.inventory}
        disabled={disabled}
        onCollect={() => {
          if (confirmDiscard()) {
            void onCollect();
          }
        }}
      />
      <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_310px]">
        <PersonalRoomScene
          room={room}
          selectedId={selectedId}
          draft={draft}
          editing={active}
          disabled={disabled}
          showGrid={showGrid}
          onCell={changeCell}
          onSelect={select}
          onToggleGrid={() => setShowGrid((value) => !value)}
        />
        <section className={panel} aria-label="Decoration editor">
          <h2 className="font-pixel text-xl text-warm-light">Arrange decor</h2>
          {selected ? (
            <>
              <div className="mt-4 flex items-center gap-3">
                <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-midnight/70">
                  <DecorationSprite
                    slug={selected.decoration.slug}
                    className="w-full"
                  />
                </div>
                <div>
                  <p className="font-semibold text-starlight">
                    {selected.decoration.name}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">
                    {selected.decoration.description}
                  </p>
                </div>
              </div>
              {!active && (
                <p className="mt-4 text-sm text-dusty-rose">
                  This decoration is retired. You can return it to inventory,
                  but cannot place it again.
                </p>
              )}
              {active && !draft && (
                <p className="mt-4 text-sm text-dusty-rose">
                  No free tiles. Return another decoration to inventory first.
                </p>
              )}
              {active && draft && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between rounded-lg bg-midnight/60 px-3 py-2 text-sm">
                    <span className="text-slate-400">Position</span>
                    <span className="font-medium text-violet-100">
                      Column {draft.gridX + 1} · Row {draft.gridY + 1}
                    </span>
                  </div>
                  <label className="block text-sm">
                    <span className="flex justify-between text-slate-300">
                      <span>Rotation</span>
                      <span className="tabular-nums text-warm-light">
                        {draft.rotationDegrees}°
                      </span>
                    </span>
                    <input
                      aria-label="Rotation"
                      type="range"
                      min={-180}
                      max={180}
                      step={1}
                      value={draft.rotationDegrees}
                      disabled={disabled}
                      onChange={(event) =>
                        updateTransform({
                          rotationDegrees: Number(event.target.value),
                        })
                      }
                      className="mt-2 w-full accent-lavender"
                    />
                  </label>
                  <label className="block text-sm">
                    <span className="flex justify-between text-slate-300">
                      <span>Size</span>
                      <span className="tabular-nums text-warm-light">
                        {draft.scalePercent}%
                      </span>
                    </span>
                    <input
                      aria-label="Size"
                      type="range"
                      min={50}
                      max={150}
                      step={1}
                      value={draft.scalePercent}
                      disabled={disabled}
                      onChange={(event) =>
                        updateTransform({
                          scalePercent: Number(event.target.value),
                        })
                      }
                      className="mt-2 w-full accent-lavender"
                    />
                  </label>
                  <RoomTransformationLens
                    rotationDegrees={draft.rotationDegrees}
                    scalePercent={draft.scalePercent}
                  />
                  <p className="text-xs leading-relaxed text-slate-400">
                    {dirty
                      ? "Preview only. Save to update your room."
                      : "Your layout is up to date."}
                  </p>
                  <button
                    type="button"
                    className={cn(button, primary, "w-full")}
                    disabled={!canSave}
                    onClick={() => {
                      if (draft) void onSave(draft);
                    }}
                  >
                    <FiCheck /> Save placement
                  </button>
                  <button
                    type="button"
                    className={cn(button, secondary, "w-full")}
                    disabled={disabled || !dirty}
                    onClick={reset}
                  >
                    <FiRotateCcw /> Reset preview
                  </button>
                </div>
              )}
              {saved && (
                <button
                  type="button"
                  className={cn(button, secondary, "mt-3 w-full")}
                  disabled={disabled}
                  onClick={() => {
                    if (confirmDiscard()) void onRemove(saved.decorationId);
                  }}
                >
                  <FiPackage /> Return to inventory
                </button>
              )}
            </>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Choose an owned decoration from the inventory below.
            </p>
          )}
        </section>
      </div>
      <section className={panel} aria-label="Decoration collection">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-pixel text-2xl text-warm-light">
              Decoration collection
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              {room.placements.length} placed · {room.inventory.length} owned
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-white/10 bg-midnight/60 p-1">
            {(["owned", "catalog"] as const).map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={tab === value}
                onClick={() => setTab(value)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm",
                  tab === value
                    ? "bg-lavender/20 text-violet-100"
                    : "text-slate-400 hover:text-starlight",
                )}
              >
                {value === "owned" ? <FiPackage /> : <FiShoppingBag />}
                {value === "owned" ? "Inventory" : "Catalog"}
              </button>
            ))}
          </div>
        </div>
        {tab === "owned" ? (
          room.inventory.length ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {room.inventory.map(({ decoration, isActive }) => {
                const placed = room.placements.some(
                  (item) => item.decorationId === decoration.id,
                );
                return (
                  <button
                    key={decoration.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={selectedId === decoration.id}
                    onClick={() => select(decoration.id)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl border p-3 text-left transition-colors disabled:opacity-60",
                      selectedId === decoration.id
                        ? "border-warm-light/60 bg-warm-light/8"
                        : "border-white/10 bg-midnight/50 hover:border-lavender/50",
                    )}
                  >
                    <DecorationSprite
                      slug={decoration.slug}
                      className="w-20 rounded-lg bg-black/15"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-starlight">
                        {decoration.name}
                      </p>
                      <p className="my-1 text-xs text-slate-400">
                        {!isActive
                          ? "Retired"
                          : placed
                            ? "Placed"
                            : "In inventory"}
                      </p>
                      <ResourceValues value={decoration.production} rate />
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-slate-400">
              No decorations owned yet. Open the catalog.
            </p>
          )
        ) : (
          <>
            <p className="mb-3 text-xs leading-relaxed text-slate-400">
              Unlock with virtual resources only. The server may credit
              accumulated production during an unlock.
            </p>
            {available.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {available.map((decoration) => (
                  <article
                    key={decoration.id}
                    className="flex flex-col rounded-xl border border-white/10 bg-midnight/50 p-3"
                  >
                    <div className="flex gap-3">
                      <DecorationSprite
                        slug={decoration.slug}
                        className="w-20 rounded-lg bg-black/15"
                      />
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium text-starlight">
                          {decoration.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-400">
                          {decoration.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 space-y-2">
                      <p className="text-xs text-slate-400">Cost</p>
                      <ResourceValues value={decoration.price} />
                      <p className="text-xs text-slate-400">
                        Production when placed
                      </p>
                      <ResourceValues value={decoration.production} rate />
                    </div>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => void unlock(decoration)}
                      className={cn(button, secondary, "mt-4 w-full")}
                    >
                      <FiLock /> Unlock
                    </button>
                  </article>
                ))}
              </div>
            ) : (
              <p className="text-sm text-sage">
                You own every available decoration.
              </p>
            )}
          </>
        )}
      </section>
    </div>
  );
}
