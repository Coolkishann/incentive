"use client";

import { useState } from "react";

export default function Page() {
  // ======================
  // INPUT STATES
  // ======================
  const [empId, setEmpId] = useState<number>(2);
  const [desiredEarning, setDesiredEarning] = useState<number>(30000);

  const [ratios, setRatios] = useState({
    nonPar: 30,
    par: 40,
    term: 30,
  });

  // ======================
  // RESPONSE STATE
  // ======================
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function isRatioValid() {
    return ratios.nonPar + ratios.par + ratios.term === 100;
  }

  // ======================
  // API CALL
  // ======================
  async function calculateIncentive() {
    setError(null);

    if (!isRatioValid()) {
      setError("Product ratios must total 100%");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/incentive/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          empId,
          desiredEarning,
          ratios: {
            nonPar: ratios.nonPar / 100,
            par: ratios.par / 100,
            term: ratios.term / 100,
          },
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch {
      setError("Failed to calculate incentive");
    } finally {
      setLoading(false);
    }
  }

  // ======================
  // UI
  // ======================
  return (
    <main style={{ padding: 24, maxWidth: 1100, margin: "0 auto" }}>
      <h1>Incentive Calculator</h1>

      {/* INPUTS */}
      <section style={{ marginTop: 24 }}>
        <label>EMP ID</label>
        <input
          type="number"
          value={empId}
          onChange={(e) => setEmpId(Number(e.target.value))}
        />

        <br />

        <label>Desired Earning (₹)</label>
        <input
          type="number"
          value={desiredEarning}
          onChange={(e) => setDesiredEarning(Number(e.target.value))}
        />

        <h3>Product Ratios (%)</h3>

        <input
          type="number"
          value={ratios.nonPar}
          onChange={(e) =>
            setRatios({ ...ratios, nonPar: Number(e.target.value) })
          }
        />
        <input
          type="number"
          value={ratios.par}
          onChange={(e) =>
            setRatios({ ...ratios, par: Number(e.target.value) })
          }
        />
        <input
          type="number"
          value={ratios.term}
          onChange={(e) =>
            setRatios({ ...ratios, term: Number(e.target.value) })
          }
        />

        <br />

        <button onClick={calculateIncentive}>
          {loading ? "Calculating..." : "Calculate"}
        </button>

        {error && <p style={{ color: "red" }}>{error}</p>}
      </section>

      {/* OUTPUT */}
      {result && (
        <section style={{ marginTop: 40 }}>
          <h2>Result</h2>

          <p>
            <strong>Employee:</strong> {result.employee.name}
          </p>

          <p>
            <strong>Current Achievement:</strong> ₹
            {result.achievement.currentAchievement}
          </p>

          <p>
            <strong>Final Incentive:</strong> ₹
            {result.achievement.finalIncentive}
          </p>

          <p>
            <strong>Deficit:</strong> ₹{result.target.deficit}
          </p>

          <h3 style={{ marginTop: 20 }}>Recommended Product Plan</h3>

          <table border={1} cellPadding={8} width="100%">
            <thead>
              <tr>
                <th>Category</th>
                <th>Ratio</th>
                <th>Required Premium</th>
              </tr>
            </thead>
            <tbody>
              {result?.recommendation?.products?.map((p: any, idx: number) => (
                <tr key={idx}>
                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: 8,
                    }}
                  >
                    {p.category}
                  </td>

                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: 8,
                      textAlign: "center",
                    }}
                  >
                    {p.ratio}%
                  </td>

                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: 8,
                      textAlign: "right",
                    }}
                  >
                    ₹{p.requiredPremium.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  );
}
