import { composeTransformation } from "./transformation.js";
import { determinant2x2 } from "./determinant.js";

export function calculateRoomTransformation(
  rotationDegrees: number,
  scalePercent: number,
) {
  if (
    !Number.isInteger(rotationDegrees) ||
    rotationDegrees < -180 ||
    rotationDegrees > 180
  ) {
    throw new Error("Rotasi dekorasi tidak valid");
  }

  if (
    !Number.isInteger(scalePercent) ||
    scalePercent < 50 ||
    scalePercent > 150
  ) {
    throw new Error("Skala dekorasi tidak valid");
  }

  const scale = scalePercent / 100;

  const { scaling, rotation, combined } = composeTransformation({
    scaleX: scale,
    scaleY: scale,
    rotationDegrees,
    shearX: 0,
  });

  const determinant = determinant2x2(combined);

  const areaScale = Math.abs(determinant);

  const [[a, c], [b, d]] = combined;

  const cssValues = [a, b, c, d, 0, 0].map((value) =>
    Number(value.toFixed(12)),
  );

  return {
    scaling,
    rotation,
    combined,
    determinant,
    areaScale,
    cssMatrix: "matrix(" + cssValues.join(", ") + ")",
  };
}
