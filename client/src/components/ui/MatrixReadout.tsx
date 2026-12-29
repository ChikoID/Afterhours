import { useTranslation } from "@/i18n/translation";
import type { Matrix } from "@afterhours/matrix";
import { cn } from "@/utils/cn";

type MatrixReadoutProps = {
  title: string;
  matrix: Matrix;
  className?: string;
};

export default function MatrixReadout({
  title,
  matrix,
  className,
}: MatrixReadoutProps) {
  const { t: tr } = useTranslation();
  return (
    <div
      className={cn(
        "min-w-0 rounded-xl border border-white/5 bg-midnight p-4",
        className,
      )}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-pixel text-lg text-lavender">
          {title}
        </h3>

        <span className="rounded-md bg-white/5 px-2 py-1 font-mono text-xs text-starlight/60">
          {matrix.length} × {matrix[0]?.length ?? 0}
        </span>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label={tr("{title} values", { title: title })}
        className="max-w-full overflow-x-auto"
      >
        {matrix.length === 0 || !matrix[0]?.length ? (
          <p className="py-3 text-sm text-starlight/50">
            {tr("Empty matrix")}
          </p>
        ) : (
          <table className="w-full border-collapse text-center font-mono text-xs tabular-nums sm:text-sm">
            <caption className="sr-only">{title}</caption>

            <tbody>
              {matrix.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((value, columnIndex) => (
                    <td
                      key={columnIndex}
                      className={cn(
                        "min-w-14 whitespace-nowrap border",
                        "border-white/10 px-3 py-3 text-starlight",
                        columnIndex % 2 === 0 && "bg-white/3",
                      )}
                    >
                      {Number.isInteger(value)
                        ? value.toString()
                        : value.toFixed(3)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
