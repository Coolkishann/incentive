/**
 * CREDIT ENGINE
 * -----------------------------
 * Replaces Excel sheets:
 * - Net Net EPI
 * - Product Credit
 * - Rider
 * - Support
 *
 * Responsibility:
 * - Calculate FYNRP per policy
 * - Apply base credit
 * - Apply rider & support credit
 * - Enforce category credit caps
 */
import { prisma } from "../../lib/db";
// import { ProductCategory } from "@prisma/client";

import {
  ProductCategory,
  Policy,
  ProductCreditRule,
  RiderCreditRule,
  SupportCreditRule,
} from "@prisma/client";

/**
 * Input type for credit calculation
 */
interface CreditCalculationInput {
  policy: Policy;
  productRule: ProductCreditRule;
  riderRules: RiderCreditRule[];
  supportRules: SupportCreditRule[];
}

/**
 * Output per policy (for audit & debugging)
 */
export interface PolicyCreditResult {
  policyId: number;
  premium: number;
  appliedCreditPercent: number;
  fynrp: number;
}

/**
 * MAIN FUNCTION
 * Used by route.ts
 */
export function calculatePolicyFYNRP(
  input: CreditCalculationInput
): PolicyCreditResult {
  const { policy, productRule, riderRules, supportRules } = input;

  // ===============================
  // 1. BASE CREDIT (Product Credit Sheet)
  // ===============================
  let totalCredit = productRule.baseCredit; // e.g. 1.20 (120%)

  // ===============================
  // 2. RIDER CREDIT (Rider Sheet)
  // ===============================
  for (const rider of riderRules) {
    totalCredit += rider.creditPercent;
  }

  // ===============================
  // 3. SUPPORT / CAMPAIGN CREDIT
  // ===============================
  const policyDate = policy.issueDate;

  for (const support of supportRules) {
    if (
      policyDate >= support.validFrom &&
      policyDate <= support.validTo
    ) {
      totalCredit += support.creditPercent;
    }
  }

  // ===============================
  // 4. CREDIT CAP (VERY IMPORTANT)
  // Excel: Max Credit Caps
  // ===============================
  const cappedCredit = Math.min(
    totalCredit,
    productRule.maxCreditCap
  );

  // ===============================
  // 5. FYNRP CALCULATION
  // FYNRP = Premium × Credit %
  // ===============================
  const fynrp = policy.premium * cappedCredit;

  return {
    policyId: policy.id,
    premium: policy.premium,
    appliedCreditPercent: cappedCredit,
    fynrp,
  };
}
export async function getCreditFactor(
  category: ProductCategory
): Promise<number> {
  const rule = await prisma.productCreditRule.findFirst({
    where: { category },
  });

  if (!rule) {
    throw new Error(
      `Credit rule not found for category ${category}`
    );
  }

  // ✅ Use maxCreditCap (as per your schema)
  return rule.maxCreditCap / 100;
}
/**
 * AGGREGATE FUNCTION
 * Calculates TOTAL FYNRP for employee
 */
export function calculateTotalFYNRP(
  results: PolicyCreditResult[]
): number {
  return results.reduce(
    (sum, r) => sum + r.fynrp,
    0
  );
}
