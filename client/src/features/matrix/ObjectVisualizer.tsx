import type { Matrix } from "@afterhours/matrix";

import { cn } from "../../utils/cn";

type ObjectVisualizerProps = {
  originalPoints: Matrix;
  transformedPoints: Matrix;
  color: string;
  className?: string;
};

const CENTER_X = 180;
const CENTER_Y = 140;

function toSvgPoints(matrix: Matrix): string {
  return matrix[0]
    .map((x, index) => {
      const y = matrix[1][index];

      return [CENTER_X + x, CENTER_Y - y].join(",");
    })
    .join(" ");
}

export default function ObjectVisualizer({
  originalPoints,
  transformedPoints,
  color,
  className,
}: ObjectVisualizerProps) {
  return (
    <div className={cn("overflow-hidden rounded-2xl bg-midnight", className)}>
      <svg
        viewBox="0 0 360 280"
        role="img"
        aria-label="Visualisasi koordinat objek awal dan hasil transformasi"
        className="w-full"
      >
        {/* Grid vertikal */}
        {Array.from({ length: 19 }, (_, index) => (
          <line
            key={`vertical-${index}`}
            x1={index * 20}
            y1={0}
            x2={index * 20}
            y2={280}
            stroke="white"
            strokeOpacity={0.05}
          />
        ))}

        {/* Grid horizontal */}
        {Array.from({ length: 15 }, (_, index) => (
          <line
            key={`horizontal-${index}`}
            x1={0}
            y1={index * 20}
            x2={360}
            y2={index * 20}
            stroke="white"
            strokeOpacity={0.05}
          />
        ))}

        {/* Sumbu koordinat */}
        <line
          x1={0}
          y1={CENTER_Y}
          x2={360}
          y2={CENTER_Y}
          stroke="#9381BD"
          strokeOpacity={0.5}
        />

        <line
          x1={CENTER_X}
          y1={0}
          x2={CENTER_X}
          y2={280}
          stroke="#9381BD"
          strokeOpacity={0.5}
        />

        {/* Objek hasil transformasi */}
        <polygon
          points={toSvgPoints(transformedPoints)}
          fill={color}
          fillOpacity={0.6}
          stroke={color}
          strokeWidth={2}
        />

        {/* Objek sebelum transformasi */}
        <polygon
          points={toSvgPoints(originalPoints)}
          fill="none"
          stroke="#F4D5A0"
          strokeWidth={1.5}
          strokeDasharray="5 4"
        />

        {/* Vertex hasil transformasi */}
        {transformedPoints[0].map((x, index) => (
          <circle
            key={index}
            cx={CENTER_X + x}
            cy={CENTER_Y - transformedPoints[1][index]}
            r={3}
            fill="#F4D5A0"
          />
        ))}

        <text x={345} y={132} fill="#9381BD" fontSize={12}>
          x
        </text>

        <text x={188} y={15} fill="#9381BD" fontSize={12}>
          y
        </text>
      </svg>

      <div className="flex flex-wrap gap-4 px-4 pb-4 text-xs">
        <span className="text-warm-light">┄ Objek awal</span>

        <span style={{ color }}>■ Hasil transformasi</span>
      </div>
    </div>
  );
}
