/**
 * Excel → Database Import Script
 * FINAL VERSION (Validated with real Excel structure)
 *
 * Run with:
 *   npx ts-node scripts/importExcel.ts
 */

import * as XLSX from "xlsx";
const { prisma } = require("../src/lib/db");

// ===============================
// CONFIG
// ===============================
const EXCEL_FILE_PATH = "./Personal.xlsx";
const EMPLOYEE_SHEET_NAME = "FLS Details";

// ===============================
// MAIN
// ===============================
async function importExcel() {
  console.log("📥 Reading Excel file...");

  const workbook = XLSX.readFile(EXCEL_FILE_PATH);

  // ===============================
  // 1. EMPLOYEES (FLS Details)
  // ===============================
  const flsSheet = workbook.Sheets[EMPLOYEE_SHEET_NAME];

  if (!flsSheet) {
    throw new Error(`Sheet '${EMPLOYEE_SHEET_NAME}' not found`);
  }

  /**
   * Based on preview:
   * Row 0 → report banner
   * Row 1 → ACTUAL HEADERS
   * Row 2+ → DATA
   */
  const HEADER_ROW_INDEX = 1;

  const employees: any[] = XLSX.utils.sheet_to_json(flsSheet, {
    range: HEADER_ROW_INDEX,
    defval: null,
  });

  console.log(
    "✅ Detected employee headers:",
    Object.keys(employees[0])
  );

  let employeeCount = 0;

  for (const emp of employees) {
    const empId = Number(emp["Emp Code"]);
    const name = emp["Name"];

    // Safety check
    if (!empId || Number.isNaN(empId) || !name) {
      console.warn("⚠️ Skipping invalid employee row:", emp);
      continue;
    }

    await prisma.employee.upsert({
      where: { id: empId },
      update: {
        name,
        bank: emp["Channel"] || "RBL Bank",
        channel: "Bancassurance",
        role: emp["Designation"] || "RM",
      },
      create: {
        id: empId,
        name,
        bank: emp["Channel"] || "RBL Bank",
        channel: "Bancassurance",
        role: emp["Designation"] || "RM",
      },
    });

    employeeCount++;
  }

  console.log(`👤 Imported ${employeeCount} employees`);

  // ===============================
  // 2. PRODUCT CREDIT RULES
  // ===============================
  const productCreditSheet =
    workbook.Sheets["Product Credit"];

  if (productCreditSheet) {
    const productCredits: any[] =
      XLSX.utils.sheet_to_json(productCreditSheet, {
        defval: null,
      });

    for (const row of productCredits) {
      if (!row["Category"]) continue;

      await prisma.productCreditRule.create({
        data: {
          category: row["Category"],
          baseCredit:
            Number(row["Base Credit %"]) / 100,
          maxCreditCap:
            Number(row["Max Credit %"]) / 100,
        },
      });
    }

    console.log("📊 Product credit rules imported");
  }


  // ===============================
// 3. POLICIES (NET NET EPI)
// ===============================
const policySheet = workbook.Sheets["Net Net EPI"];

if (policySheet) {
  const policies: any[] = XLSX.utils.sheet_to_json(policySheet, {
    defval: null,
  });

  for (const row of policies) {
    if (!row["Emp Code"] || !row["Product Type"]) continue;

    let category;
    switch (row["Product Type"]) {
      case "Non Par":
        category = "NON_PAR";
        break;
      case "Par":
        category = "PAR";
        break;
      case "Term":
        category = "TERM";
        break;
      default:
        continue;
    }

    await prisma.policy.create({
      data: {
        empId: Number(row["Emp Code"]),
        fynrp: Number(row["FYNRP"]) || 0,
        category,
      },
    });
  }
}


  // ===============================
  // 3. PERSISTENCY (FROM FLS)
  // ===============================
  let persistencyCount = 0;

  for (const emp of employees) {
    const empId = Number(emp["Emp Code"]);
    const factor = Number(emp["%"]);

    if (!empId || Number.isNaN(factor)) continue;

    await prisma.persistency.upsert({
      where: {
        empId_month: {
          empId,
          month: "2025-12", // Dec'25
        },
      },
      update: { factor },
      create: {
        empId,
        month: "2025-12",
        factor,
      },
    });

    persistencyCount++;
  }

  console.log(
    `📈 Persistency imported (${persistencyCount})`
  );

  console.log("✅ Excel import completed successfully");
}

// ===============================
// RUN
// ===============================
importExcel()
  .catch((e) => {
    console.error("❌ Import failed", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
