import { useTranslation } from "@/i18n/translation";
import { cn } from "@/utils/cn";

interface MatrixDisplayProps {
  label: string;
  matrix: readonly (readonly number[])[];
  precision?: number;
  className?: string;
}

export default function MatrixDisplay({
  label,
  matrix,
  precision = 3,
  className,
}: MatrixDisplayProps) {
  const { label: localize } = useTranslation();
  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-slate-300">{localize(label)}</span>

        <span className="text-xs text-slate-500">
          {matrix.length} x {matrix[0]?.length ?? 0}
        </span>
      </div>

      <div className="max-w-full overflow-x-auto">
        <div
          className={cn(
            "inline-block min-w-max",
            "border-x-2 border-violet-300/40",
            "rounded-sm px-2 py-1",
          )}
        >
          <table>
            <tbody>
              {matrix.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((value, colIndex) => (
                    <td
                      key={colIndex}
                      className={cn(
                        "min-w-12 px-2 py-1.5",
                        "text-center font-mono",
                        "text-xs tabular-nums",
                        "text-violet-100",
                      )}
                    >
                      {Number(value.toFixed(precision))}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
