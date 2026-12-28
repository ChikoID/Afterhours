/**
 * Fixed resource order:
 * [Stardust, Moonlight, Warmth]
 */
export type RoomResourceVector = [
  stardust: number,
  moonlight: number,
  warmth: number,
];

export type RoomActiveValue = 0 | 1;

export interface RoomProductionDecoration {
  id: number;

  production: RoomResourceVector;
}

export interface RoomProductionResult {
  decorationIds: number[];

  productionMatrix: number[][];

  activeVector: RoomActiveValue[];

  activeMatrix: number[][];

  productionPerMinute: RoomResourceVector;
}

export interface RoomIdleProductionResult {
  elapsedMinutes: number;

  effectiveMinutes: number;

  limitedByIdleCap: boolean;

  produced: RoomResourceVector;
}

export interface RoomSettlementInput {
  balance: RoomResourceVector;

  productionPerMinute: RoomResourceVector;

  lastSettledAtMs: number;

  nowMs: number;
}

export interface RoomSettlementResult extends RoomIdleProductionResult {
  previousBalance: RoomResourceVector;

  credited: RoomResourceVector;

  overflow: RoomResourceVector;

  nextBalance: RoomResourceVector;

  nextSettledAtMs: number;
}

export interface RoomProductionPreviewInput {
  decorationIds: number[];

  elapsedMinutes: number;
}

export interface RoomProductionPreviewResult {
  production: RoomProductionResult;

  idle: RoomIdleProductionResult;
}
