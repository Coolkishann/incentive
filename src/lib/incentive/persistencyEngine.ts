/**
 * PERSISTENCY ENGINE
 * -----------------------------
 * Replaces Excel sheet:
 * - FLS Details
 *
 * Responsibility:
 * - Apply persistency factor on incentive earned
 * - Enforce safe defaults
 *
 * IMPORTANT:
 * - Pure business logic only
 * - No database access
 * - No HTTP / API logic
 */

export interface PersistencyInput {
  incentiveEarned: number;   // incentive before persistency
  persistencyFactor: number; // e.g. 0.60 (60%)
}

export interface PersistencyResult {
  incentiveEarned: number;
  persistencyFactor: number;
  finalIncentive: number;
}

/**
 * MAIN FUNCTION
 * Used by route.ts
 */
export function applyPersistency(
  input: PersistencyInput
): PersistencyResult {
  const { incentiveEarned, persistencyFactor } = input;

  // ===============================
  // 1. SAFETY CHECKS
  // ===============================
  const safeFactor =
    persistencyFactor >= 0 && persistencyFactor <= 1
      ? persistencyFactor
      : 1;

  // ===============================
  // 2. FINAL INCENTIVE
  // Excel: Incentive × Persistency %
  // ===============================
  const finalIncentive =
    incentiveEarned * safeFactor;

  return {
    incentiveEarned,
    persistencyFactor: safeFactor,
    finalIncentive,
  };
}

/**
 * OPTIONAL HELPER
 * Returns default persistency factor
 * Used when no FLS record exists
 */
export function getDefaultPersistency(): number {
  return 1; // 100% if not configured
}
