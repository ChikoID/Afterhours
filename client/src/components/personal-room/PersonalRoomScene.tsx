import { useTranslation } from "@/i18n/translation";
import {
  ROOM_GRID_HEIGHT,
  ROOM_GRID_WIDTH,
  calculateRoomTransformation,
} from "@afterhours/matrix";
import { FiGrid } from "react-icons/fi";
import { cn } from "@/utils/cn";
import {
  PERSONAL_ROOM_IMAGE,
  getDecorationBaseline,
} from "@/config/personalRoomAssets";
import { DecorationSprite } from "@/components/personal-room/DecorationSprite";
import { ROOM_CELLS, findOccupant } from "@/components/personal-room/roomGrid";
import AmbientEffects from "@/components/common/AmbientEffects";
import type { PersonalRoom, RoomPlacement } from "@/types/personal-room";

interface PersonalRoomSceneProps {
  room: PersonalRoom;
  selectedId: number | null;
  draft: RoomPlacement | null;
  editing: boolean;
  disabled: boolean;
  showGrid: boolean;
  onCell: (x: number, y: number) => void;
  onSelect: (id: number) => void;
  onToggleGrid: () => void;
}

export function PersonalRoomScene({
  room,
  selectedId,
  draft,
  editing,
  disabled,
  showGrid,
  onCell,
  onSelect,
  onToggleGrid,
}: PersonalRoomSceneProps) {
  const { t: tr } = useTranslation();
  const preview = [
    ...room.placements.filter(
      (item) => !draft || item.decorationId !== draft.decorationId,
    ),
    ...(draft ? [draft] : []),
  ].sort((a, b) => a.gridY - b.gridY || a.gridX - b.gridX);
  const getItem = (id: number) =>
    room.inventory.find((item) => item.decoration.id === id);

  return (
    <section
      aria-label={tr("Personal room decoration scene")}
      className="min-w-0 rounded-2xl border border-white/10 bg-panel/70"
    >
      <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
        <div>
          <h2 className="font-pixel text-xl text-warm-light">{tr("Your sanctuary")}</h2>
          <p className="text-xs text-slate-400">
            {tr("Select a decoration, then a floor tile.")}
          </p>
        </div>
        <button
          type="button"
          aria-pressed={showGrid}
          onClick={onToggleGrid}
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium",
            showGrid
              ? "border-lavender/50 bg-lavender/15 text-violet-100"
              : "border-white/10 text-slate-300 hover:bg-white/5",
          )}
        >
          <FiGrid /> {tr("Grid")}
        </button>
      </div>
      <div className="overflow-x-auto">
        <div className="relative isolate min-w-135 overflow-hidden bg-[#191827]">
          <img
            src={PERSONAL_ROOM_IMAGE}
            alt={tr("A warm wooden sanctuary at night, with a rain-lit window and open floor.")}
            width={1672}
            height={941}
            decoding="async"
            loading="eager"
            fetchPriority="high"
            draggable={false}
            className="block h-auto w-full select-none"
          />
          <AmbientEffects variant="dust" />
          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0",
              "bg-[radial-gradient(ellipse_at_70%_25%,rgba(244,213,160,0.12),transparent_55%)]",
            )}
          />
          <div className="absolute left-[8%] right-[8%] top-[52%] bottom-[5%]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              {preview.map((placement) => {
                const item = getItem(placement.decorationId);
                if (!item) return null;
                const isDraft = draft?.decorationId === placement.decorationId;
                const baseline = getDecorationBaseline(item.decoration.slug);
                const transformation = calculateRoomTransformation(
                  placement.rotationDegrees,
                  placement.scalePercent,
                );
                return (
                  <div
                    key={placement.decorationId}
                    className="absolute w-[19%]"
                    style={{
                      left:
                        ((placement.gridX + 0.5) / ROOM_GRID_WIDTH) * 100 + "%",
                      top:
                        ((placement.gridY + 0.65) / ROOM_GRID_HEIGHT) * 100 +
                        "%",
                      transform: "translate(-50%, -" + baseline + "%)",
                      zIndex: placement.gridY + 1,
                    }}
                  >
                    <div
                      style={{
                        transform: transformation.cssMatrix,
                        transformOrigin: "50% " + baseline + "%",
                      }}
                    >
                      <DecorationSprite
                        slug={item.decoration.slug}
                        className={cn(
                          "w-full drop-shadow-[0_4px_3px_rgba(0,0,0,0.5)]",
                          isDraft &&
                            "drop-shadow-[0_0_6px_rgba(244,213,160,0.8)]",
                          !item.isActive && "opacity-60",
                        )}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <div
              className="absolute inset-0 z-20 grid"
              style={{
                gridTemplateColumns:
                  "repeat(" + ROOM_GRID_WIDTH + ", minmax(0, 1fr))",
                gridTemplateRows:
                  "repeat(" + ROOM_GRID_HEIGHT + ", minmax(0, 1fr))",
              }}
            >
              {ROOM_CELLS.map(({ gridX, gridY }) => {
                const occupant = findOccupant(room.placements, gridX, gridY);
                const occupied =
                  !!occupant && occupant.decorationId !== selectedId;
                const target = draft?.gridX === gridX && draft.gridY === gridY;
                const name = occupant
                  ? getItem(occupant.decorationId)?.decoration.name
                  : undefined;
                return (
                  <button
                    type="button"
                    key={gridX + ":" + gridY}
                    aria-label={
                      tr("Tile") + " " +
                      (gridX + 1) +
                      ", " +
                      (gridY + 1) +
                      (name ? ": " + name : "")
                    }
                    aria-pressed={target}
                    disabled={disabled || (editing ? occupied : !occupant)}
                    onClick={() =>
                      editing
                        ? onCell(gridX, gridY)
                        : occupant && onSelect(occupant.decorationId)
                    }
                    className={cn(
                      "relative min-h-0 min-w-0 border transition-colors focus-visible:z-30 focus-visible:outline-offset-[-3px]",
                      showGrid ? "border-white/20" : "border-transparent",
                      target &&
                        "border-amber-200 bg-amber-200/20 shadow-[inset_0_0_0_1px_#f4d5a0]",
                      !occupied &&
                        !disabled &&
                        "enabled:hover:border-warm-light enabled:hover:bg-warm-light/15",
                      occupied &&
                        editing &&
                        showGrid &&
                        "bg-black/15 cursor-not-allowed",
                    )}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-400">
        <span>{tr("8 x 6 floor tiles · One decoration per tile")}</span>
        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-sm border border-warm-light bg-warm-light/20" />{" "}
          {tr("Selected tile")}
        </span>
      </div>
    </section>
  );
}
