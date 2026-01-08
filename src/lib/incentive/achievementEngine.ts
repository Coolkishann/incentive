import { prisma } from "../../lib/db";
import { ProductCategory } from "@prisma/client";

export async function calculateEffectiveAchievement(empId: number) {
  const policies = await prisma.policy.findMany({
    where: { empId },
    select: {
      fynrp: true,
      category: true, // NON_PAR | PAR | TERM
    },
  });

  let totalCreditedBusiness = 0;

  for (const p of policies) {
    const rule = await prisma.productCreditRule.findFirst({
      where: { category: p.category as ProductCategory },
    });

    if (!rule) continue;

    const creditFactor = rule.maxCreditCap / 100;
    totalCreditedBusiness +=
      Number(p.fynrp ?? 0) * creditFactor;
  }

  return totalCreditedBusiness;
}
