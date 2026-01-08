/**
 * INCENTIVE ENGINE
 * -----------------------------
 * Replaces Excel sheet:
 * - Output – Calc (CE)
 *
 * Responsibility:
 * - Calculate incentive target
 * - Calculate deficit
 * - Calculate achievement %
 * - Determine incentive slab rate
 *
 * IMPORTANT:
 * - This file contains ONLY pure business logic
 * - No DB calls
 * - No HTTP logic
 */

export interface IncentiveInput {
  desiredEarning: number;
  incentiveRate: number; // e.g. 0.06 (6%)
  currentAchievement: number;
}

export interface IncentiveResult {
  totalTarget: number;
  currentAchievement: number;
  achievementPercent: number;
  deficit: number;
}

/**
 * MAIN FUNCTION
 * Used by route.ts
 */
export function calculateIncentiveMetrics(
  input: IncentiveInput
): IncentiveResult {
  const {
    desiredEarning,
    incentiveRate,
    currentAchievement,
  } = input;

  // ===============================
  // 1. TOTAL TARGET
  // Excel: Desired Incentive / Rate
  // ===============================
  const totalTarget =
    desiredEarning / incentiveRate;

  // ===============================
  // 2. DEFICIT
  // Excel: Target - Achieved
  // ===============================
  const deficit = Math.max(
    totalTarget - currentAchievement,
    0
  );

  // ===============================
  // 3. ACHIEVEMENT %
  // Excel: Achieved / Target
  // ===============================
  const achievementPercent =
    totalTarget === 0
      ? 0
      : (currentAchievement / totalTarget) * 100;

  return {
    totalTarget,
    currentAchievement,
    achievementPercent,
    deficit,
  };
}

/**
 * UTILITY (OPTIONAL)
 * Calculates incentive earned so far
 */
export function calculateCurrentIncentiveEarned(
  currentAchievement: number,
  incentiveRate: number
): number {
  return currentAchievement * incentiveRate;
}
