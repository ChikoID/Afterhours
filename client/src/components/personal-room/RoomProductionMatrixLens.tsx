import { useTranslation } from "@/i18n/translation";
import { FiGrid } from "react-icons/fi";
import { ROOM_RESOURCE_DIMENSIONS } from "@afterhours/matrix";
import { cn } from "@/utils/cn";
import MatrixDisplay from "@/components/matrix-lens/MatrixDisplay";
import type { RoomIdleStatus, RoomInventoryItem } from "@/types/personal-room";

interface RoomProductionMatrixLensProps {
  status: RoomIdleStatus;
  inventory: RoomInventoryItem[];
  className?: string;
}

export function RoomProductionMatrixLens({
  status,
  inventory,
  className,
}: RoomProductionMatrixLensProps) {
  const { t: tr, label: localize } = useTranslation();
  const { production, settlement } = status;
  const hasDecorations = production.decorationIds.length > 0;

  return (
    <details
      className={cn(
        "min-w-0 overflow-hidden rounded-xl",
        "border border-lavender/20 bg-lavender/5",
        className,
      )}
    >
      <summary
        className={cn(
          "flex cursor-pointer list-none items-center gap-3",
          "p-4 text-sm font-medium text-violet-200",
          "hover:bg-white/5",
        )}
      >
        <FiGrid />
        Production Matrix Lens
      </summary>

      <div className="space-y-5 border-t border-white/10 p-4">
        <p className="text-xs text-slate-400">
          {tr("Calculations use your saved room configuration.")}
        </p>

        {hasDecorations ? (
          <>
            <div className="flex flex-wrap gap-2">
              {production.decorationIds.map((id, index) => {
                const item = inventory.find(
                  (entry) => entry.decoration.id === id,
                );
                const active = production.activeVector[index] === 1;

                return (
                  <span
                    key={id}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-xs",
                      active
                        ? "border-sage/30 bg-sage/10 text-sage"
                        : "border-white/10 text-slate-400",
                    )}
                  >
                    {index + 1}. {item?.decoration.name ?? tr("Decoration") + " " + id}
                    {" · "}
                    {active ? tr("Installed") : tr("Stored")}
                  </span>
                );
              })}
            </div>

            <p className="text-xs text-slate-400">
              {tr("Row order: Stardust, Moonlight, Warmth. Column order follows the decorations above.")}
            </p>

            <div
              className={cn(
                "grid min-w-0 gap-4",
                "sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]",
              )}
            >
              <MatrixDisplay
                label={tr("A: Production matrix")}
                matrix={production.productionMatrix}
                precision={0}
              />

              <MatrixDisplay
                label={tr("x: Activation vector")}
                matrix={production.activeMatrix}
                precision={0}
              />
            </div>
          </>
        ) : (
          <p className="rounded-xl bg-midnight/60 p-3 text-sm text-slate-400">
            {tr("No eligible decorations. Production is zero.")}
          </p>
        )}

        <div className="grid min-w-0 gap-4 sm:grid-cols-2">
          <MatrixDisplay
            label="r = A x x"
            matrix={production.productionPerMinute.map((value) => [value])}
            precision={0}
          />

          <MatrixDisplay
            label={"R = " + settlement.effectiveMinutes + " x r"}
            matrix={settlement.produced.map((value) => [value])}
            precision={0}
          />
        </div>

        <div className="overflow-x-auto rounded-xl border border-white/10">
          <table className="w-full text-left text-xs">
            <thead className="bg-midnight/60 text-slate-400">
              <tr>
                {[
                  tr("Resource"),
                  tr("Produced"),
                  tr("Credited"),
                  tr("Overflow"),
                  tr("Next balance"),
                ].map((label) => (
                  <th
                    key={label}
                    scope="col"
                    className="whitespace-nowrap p-3 font-medium"
                  >
                    {localize(label)}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {ROOM_RESOURCE_DIMENSIONS.map((name, index) => (
                <tr key={name} className="border-t border-white/5 tabular-nums">
                  <th
                    scope="row"
                    className="whitespace-nowrap p-3 font-medium text-slate-300"
                  >
                    {name}
                  </th>

                  <td className="p-3 text-slate-300">
                    {settlement.produced[index]}
                  </td>

                  <td className="p-3 text-sage">
                    +{settlement.credited[index]}
                  </td>

                  <td className="p-3 text-dusty-rose">
                    {settlement.overflow[index]}
                  </td>

                  <td className="p-3 text-warm-light">
                    {settlement.nextBalance[index]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="text-xs text-slate-400">
          {tr("Next balance becomes effective only after collection.")}
        </p>
      </div>
    </details>
  );
}
