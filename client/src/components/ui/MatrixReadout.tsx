import type { Matrix } from "@afterhours/matrix";
import { cn } from "../../utils/cn";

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
  return (
    <div
      className={cn("overflow-x-auto rounded-xl bg-midnight p-4", className)}
    >
      <h3 className="mb-3 font-pixel text-lg text-lavender">{title}</h3>
      <table className="w-full border-collapse text-center font-mono text-xs">
        <caption className="sr-only">{title}</caption>

        <tbody>
          {matrix.map((row, rowIndex) => (
            <tr key={rowIndex}>
              {row.map((value, colIndex) => (
                <td
                  key={colIndex}
                  className="border border-white/10 p-2 text-starlight"
                >
                  {value.toFixed(3)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
