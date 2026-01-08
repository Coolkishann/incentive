import { prisma } from "../src/lib/db";

async function seed() {
  // Employee
 await prisma.employee.upsert({
  where: { id: 2 },
  update: {},
  create: {
    id: 2,
    name: "Surya Sankar",
    bank: "RBL Bank",
    channel: "Bancassurance",
    role: "RM",
  },
});


  // Product credit rules
  await prisma.productCreditRule.createMany({
    data: [
      { category: "NON_PAR", baseCredit: 1.6, maxCreditCap: 1.6 },
      { category: "PAR", baseCredit: 2.2, maxCreditCap: 2.2 },
      { category: "TERM", baseCredit: 5.4, maxCreditCap: 5.4 },
    ],
  });

  // Incentive slab
  await prisma.incentiveSlab.create({
    data: {
      role: "RM",
      minBusiness: 0,
      maxBusiness: 1_000_000,
      incentiveRate: 0.06,
    },
  });

  // Persistency
  await prisma.persistency.create({
    data: {
      empId: 2,
      month: new Date().toISOString().slice(0, 7),
      factor: 0.6,
    },
  });

  console.log("✅ Seed completed");
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
