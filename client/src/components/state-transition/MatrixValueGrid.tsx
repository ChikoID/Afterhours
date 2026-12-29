import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

interface MatrixValueGridProps {
  label: string;
  values: readonly (readonly number[])[];
  precision?: number;
  className?: string;
}

export function MatrixValueGrid({
  label,
  values,
  precision = 3,
  className,
}: MatrixValueGridProps) {
  const { label: localize } = useTranslation();
  return (
    <figure className={cn("flex flex-col items-center gap-3", className)}>
      <figcaption className="text-center text-xs text-slate-400">
        {localize(label)}
      </figcaption>

      <div
        className={cn(
          "rounded border-x-2 border-violet-300/50",
          "bg-slate-950/40 px-2 py-2",
        )}
      >
        <table aria-label={localize(label)} className="border-separate border-spacing-1">
          <tbody>
            {values.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((value, columnIndex) => (
                  <td
                    key={columnIndex}
                    className={cn(
                      "rounded-md bg-violet-400/5",
                      "px-2 py-2 text-center",
                      "font-mono text-xs tabular-nums",
                      "text-violet-100 sm:text-sm",
                    )}
                  >
                    {value.toFixed(precision)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
