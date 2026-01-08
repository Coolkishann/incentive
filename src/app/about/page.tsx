"use client";

import { useEffect, useState } from "react";

type IncentiveData = {
  empId: string;
  name: string;
  desiredEarning: number;
  totalTarget: string;
  totalBizAch: string;
  totalBizAchPercent: number;
  deficit: number;
  currentIncentive: number;
};

export default function IncentiveCalculatorPage() {
  const [data, setData] = useState<IncentiveData | null>(null);
  const [empId, setEmpId] = useState("");
  const [desiredEarning, setDesiredEarning] = useState("");

  useEffect(() => {
    async function fetchData() {
      const res = await fetch("/api/incentive");
      const json: IncentiveData = await res.json();
      setData(json);
      setEmpId(json.empId);
      setDesiredEarning(json.desiredEarning.toString());
    }
    fetchData();
  }, []);

  const RO_INPUT =
    "w-full h-9 px-3 text-sm border border-slate-200 rounded-md bg-slate-50/70 text-right text-slate-700 focus:outline-none cursor-default";

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl rounded-2xl border border-white/10 bg-white/5 shadow-[0_18px_60px_rgba(15,23,42,0.85)] backdrop-blur-xl">
        {/* Header */}
        <div className="rounded-t-2xl bg-gradient-to-r from-emerald-500 via-sky-500 to-indigo-500 px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-white tracking-wide">
            Incentive Calculator
          </h1>
          <span className="text-xs uppercase tracking-[0.25em] text-white/80">
            Performance Dashboard
          </span>
        </div>

        {/* Top section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-6 pt-6 pb-4">
          {/* Left block */}
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-200">
                Insert EMP ID
              </label>
              <input
                value={empId}
                onChange={(e) => setEmpId(e.target.value)}
                className="h-10 w-full rounded-md border border-amber-300 bg-amber-300/90 px-3 text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-200">
                Desired Earning
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs text-slate-700/70">
                  ₹
                </span>
                <input
                  value={desiredEarning}
                  onChange={(e) => setDesiredEarning(e.target.value)}
                  className="h-10 w-full rounded-md border border-amber-300 bg-amber-300/90 pl-6 pr-3 text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-amber-400"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-200">
                Total Target
              </label>
              <input
                value={data?.totalTarget ?? "#####"}
                readOnly
                className={RO_INPUT + " text-left"}
              />
            </div>
          </div>

          {/* Right block */}
          <div className="space-y-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-200">Name</label>
              <input
                value={data?.name ?? ""}
                readOnly
                className="h-10 w-full rounded-md border border-slate-200 bg-slate-50/90 px-3 text-sm font-medium text-slate-800 shadow-sm focus:outline-none cursor-default"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-medium text-slate-200">
                Total Biz Achievement
              </label>
              <div className="flex gap-3">
                <input
                  value={data?.totalBizAch ?? "#####"}
                  readOnly
                  className={RO_INPUT + " flex-1"}
                />
                <div className="flex items-center justify-center h-10 w-20 rounded-md border border-emerald-400 bg-emerald-400/10 text-sm font-semibold text-emerald-300">
                  {data ? `${data.totalBizAchPercent}%` : "68%"}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-rose-300">
                  Deficit
                </label>
                <input
                  value={data?.deficit?.toLocaleString() ?? "93,425"}
                  readOnly
                  className={
                    RO_INPUT + " text-rose-400 bg-rose-50/10 border-rose-300/40"
                  }
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-sky-200">
                  Current Incentive Earned
                </label>
                <input
                  value={data?.currentIncentive?.toLocaleString() ?? "0"}
                  readOnly
                  className={
                    RO_INPUT + " bg-sky-50/10 border-sky-300/40 text-sky-200"
                  }
                />
              </div>
            </div>
          </div>
        </div>

        {/* Product mix table */}
        <div className="px-6 pb-4">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-100">
              Product Mix Overview
            </h2>
            <span className="text-[11px] text-slate-400">
              Auto-filled from portfolio performance
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/40">
            <table className="w-full text-xs text-slate-200">
              <thead className="bg-slate-900/80">
                <tr>
                  <th className="px-3 py-3 text-left font-medium">Category</th>
                  <th className="px-3 py-3 text-right font-medium">
                    Current Biz
                  </th>
                  <th className="px-3 py-3 text-right font-medium">
                    Current Product Mix
                  </th>
                  <th className="px-3 py-3 text-right font-medium">
                    Product Mix After Recommendation
                  </th>
                </tr>
              </thead>
              <tbody>
                {["PAR", "NON PAR", "UL", "Term"].map((cat, idx) => (
                  <tr
                    key={cat}
                    className={
                      idx % 2 === 0 ? "bg-slate-800/40" : "bg-slate-800/60"
                    }
                  >
                    <td className="px-3 py-2 text-left text-[11px] font-semibold">
                      {cat}
                    </td>
                    <td className="px-3 py-2">
                      <input
                        readOnly
                        className="w-full bg-transparent text-right text-[11px] outline-none"
                        value={cat === "NON PAR" ? "#####" : "0"}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        readOnly
                        className="w-full bg-transparent text-right text-[11px] outline-none"
                        value={cat === "NON PAR" ? "100%" : "0%"}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <input
                        readOnly
                        className="w-full bg-transparent text-right text-[11px] outline-none"
                        value={
                          cat === "PAR"
                            ? "39%"
                            : cat === "NON PAR"
                            ? "50%"
                            : cat === "UL"
                            ? "11%"
                            : "0%"
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendation section */}
        <div className="px-6 pb-6 space-y-3">
          <p className="text-[11px] text-slate-300">
            Hit 100% binder target and sell one product or a mix of products
            with the suggested EPI in each category to unlock your desired
            incentive.
          </p>

          <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-900/40">
            <table className="w-full text-xs text-slate-200">
              <thead className="bg-slate-900/80">
                <tr>
                  <th className="px-3 py-3 text-left font-medium">Category</th>
                  <th className="px-3 py-3 text-left font-medium">Ratio</th>
                  <th className="px-3 py-3 text-left font-medium">
                    Recommended Product
                  </th>
                  <th className="px-3 py-3 text-right font-medium">
                    Recommended Premium
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-white/5 bg-slate-800/40">
                  <td className="px-3 py-3 text-[11px]">Non Par</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center rounded-full bg-amber-400/20 px-2 py-1 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/40">
                      30%
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[11px]">
                    HDFC Life Click 2 Achieve • HDFC Life Sanchay Plus • HDFC
                    Life Guaranteed Income
                  </td>
                  <td className="px-3 py-3 text-right text-[11px]">4,80,000</td>
                </tr>

                <tr className="border-t border-white/5 bg-slate-800/60">
                  <td className="px-3 py-3 text-[11px]">Par</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center rounded-full bg-amber-400/20 px-2 py-1 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/40">
                      40%
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[11px]">
                    Click to Achieve Par Advantage • HDFC Life Sanchay Par
                    Advantage • HDFC Life Sampoorna Jeevan
                  </td>
                  <td className="px-3 py-3 text-right text-[11px]">5,33,334</td>
                </tr>

                <tr className="border-t border-b border-white/5 bg-slate-800/40">
                  <td className="px-3 py-3 text-[11px]">Term</td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center rounded-full bg-amber-400/20 px-2 py-1 text-[10px] font-semibold text-amber-300 ring-1 ring-amber-400/40">
                      30%
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[11px]">
                    HDFC Life Click2Protect Supreme
                  </td>
                  <td className="px-3 py-3 text-right text-[11px]">1,50,000</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="text-[10px] text-slate-500">
            * Considered max credit on all products
          </div>
        </div>
      </div>
    </main>
  );
}
