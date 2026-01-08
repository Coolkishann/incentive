import { NextResponse } from "next/server";
import { prisma } from "../../../../lib/db";
import { ProductCategory } from "@prisma/client";
import { calculateEffectiveAchievement } from "../../../../lib/incentive/achievementEngine";
// import { getPersistencyFactor } from "../../../../lib/incentive/persistencyEngine";
import {
  applyPersistency,
  getDefaultPersistency,
} from "../../../../lib/incentive/persistencyEngine";

// const persistencyResult = applyPersistency({
//   incentiveEarned,
//   persistencyFactor,
// });

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const empId = Number(body.empId);
    const desiredEarning = Number(body.desiredEarning);
    const ratios = body.ratios;

    if (!empId || !desiredEarning) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });
    }

    if (ratios.nonPar + ratios.par + ratios.term !== 1) {
      return NextResponse.json(
        { error: "Ratios must sum to 1" },
        { status: 400 }
      );
    }

    // ===============================
    // 1. EMPLOYEE
    // ===============================
    const employee = await prisma.employee.findUnique({
      where: { id: empId },
    });

    if (!employee) {
      return NextResponse.json({ error: "Employee not found" }, { status: 404 });
    }

    // ===============================
    // 2. EFFECTIVE ACHIEVEMENT (EPI)
    // ===============================
    const effectiveAchievement =
      await calculateEffectiveAchievement(empId);

    // ===============================
    // 3. INCENTIVE SLAB
    // ===============================
    const slab = await prisma.incentiveSlab.findFirst({
      where: {
        role: employee.role,
        minBusiness: { lte: effectiveAchievement },
        maxBusiness: { gte: effectiveAchievement },
      },
      orderBy: { minBusiness: "desc" },
    });

    if (!slab) {
      return NextResponse.json(
        { error: "Incentive slab not configured" },
        { status: 500 }
      );
    }

    const incentiveRate = slab.incentiveRate;
    const incentiveEarned = effectiveAchievement * incentiveRate;

const persistencyRecord = await prisma.persistency.findFirst({
  where: { empId },
  orderBy: { month: "desc" },
});

// define persistencyFactor FIRST ✅
const persistencyFactor =
  persistencyRecord?.factor ?? getDefaultPersistency();

// now safely apply persistency ✅
const persistencyResult = applyPersistency({
  incentiveEarned,
  persistencyFactor,
});

// extract final incentive
const finalIncentive = persistencyResult.finalIncentive;
    // ===============================
    // 5. TARGET / DEFICIT
    // ===============================
    const totalTarget = desiredEarning / incentiveRate;

    const deficit = Math.max(
      0,
      totalTarget - effectiveAchievement
    );

    // ===============================
    // 6. CREDIT RULES (MAX CREDIT)
    // ===============================
    const creditRules = await prisma.productCreditRule.findMany();

    const creditMap = {
      nonPar:
        creditRules.find(r => r.category === ProductCategory.NON_PAR)
          ?.maxCreditCap ?? 100,

      par:
        creditRules.find(r => r.category === ProductCategory.PAR)
          ?.maxCreditCap ?? 100,

      term:
        creditRules.find(r => r.category === ProductCategory.TERM)
          ?.maxCreditCap ?? 100,
    };

    // ===============================
    // 7. PRODUCT RECOMMENDATION (EXCEL LOGIC)
    // ===============================
    const recommendations = [
      {
        category: "Non Par",
        ratio: ratios.nonPar * 100,
        businessTarget: deficit * ratios.nonPar,
        requiredPremium:
          (deficit * ratios.nonPar) / (creditMap.nonPar / 100),
      },
      {
        category: "Par",
        ratio: ratios.par * 100,
        businessTarget: deficit * ratios.par,
        requiredPremium:
          (deficit * ratios.par) / (creditMap.par / 100),
      },
      {
        category: "Term",
        ratio: ratios.term * 100,
        businessTarget: deficit * ratios.term,
        requiredPremium:
          (deficit * ratios.term) / (creditMap.term / 100),
      },
    ];

    // ===============================
    // 8. RESPONSE
    // ===============================
    return NextResponse.json({
      employee: {
        id: employee.id,
        name: employee.name,
        role: employee.role,
      },
      achievement: {
        effectiveAchievement,
        incentiveRate,
        incentiveEarned,
        persistencyFactor,
        finalIncentive,
      },
      target: {
        desiredEarning,
        totalTarget,
        deficit,
      },
      recommendation: {
        products: recommendations,
      },
    });
  } catch (error) {
    console.error("❌ Incentive calculation failed", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
