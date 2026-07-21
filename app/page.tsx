"use client";

import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

type Result = {
  control_rate: number;
  variant_rate: number;
  absolute_difference: number;
  relative_lift_pct: number | null;
  z_score: number;
  p_value: number;
  confidence_level: number;
  confidence_interval: [number, number];
  is_significant: boolean;
  verdict: string;
};

export default function Home() {
  const [form, setForm] = useState({
    control_visitors: 1000,
    control_conversions: 120,
    variant_visitors: 1000,
    variant_conversions: 150,
    confidence_level: 0.95,
  });
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (key: string, value: string) => {
    setForm((f) => ({ ...f, [key]: Number(value) }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API_URL}/api/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || "Request failed");
      }
      const data = await res.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 flex justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold mb-1">A/B Test Significance Calculator</h1>
        <p className="text-slate-500 mb-8">
          Enter visitor and conversion counts for a control and variant group to check statistical significance.
        </p>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 grid grid-cols-2 gap-5"
        >
          <fieldset className="col-span-2 grid grid-cols-2 gap-4 border border-slate-200 rounded-xl p-4">
            <legend className="px-2 text-sm font-semibold text-slate-600">Control</legend>
            <label className="text-sm">
              Visitors
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={form.control_visitors}
                onChange={(e) => handleChange("control_visitors", e.target.value)}
              />
            </label>
            <label className="text-sm">
              Conversions
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={form.control_conversions}
                onChange={(e) => handleChange("control_conversions", e.target.value)}
              />
            </label>
          </fieldset>

          <fieldset className="col-span-2 grid grid-cols-2 gap-4 border border-slate-200 rounded-xl p-4">
            <legend className="px-2 text-sm font-semibold text-slate-600">Variant</legend>
            <label className="text-sm">
              Visitors
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={form.variant_visitors}
                onChange={(e) => handleChange("variant_visitors", e.target.value)}
              />
            </label>
            <label className="text-sm">
              Conversions
              <input
                type="number"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                value={form.variant_conversions}
                onChange={(e) => handleChange("variant_conversions", e.target.value)}
              />
            </label>
          </fieldset>

          <label className="col-span-2 text-sm">
            Confidence level
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={form.confidence_level}
              onChange={(e) => handleChange("confidence_level", e.target.value)}
            >
              <option value={0.9}>90%</option>
              <option value={0.95}>95%</option>
              <option value={0.99}>99%</option>
            </select>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="col-span-2 bg-slate-900 text-white rounded-lg py-2.5 font-medium hover:bg-slate-800 disabled:opacity-50"
          >
            {loading ? "Calculating..." : "Run Test"}
          </button>
        </form>

        {error && (
          <div className="mt-6 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
            {error}
          </div>
        )}

        {result && (
          <div className="mt-6 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <div
              className={`inline-block px-3 py-1 rounded-full text-sm font-semibold mb-4 ${
                result.is_significant
                  ? "bg-green-100 text-green-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {result.verdict}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <BarRow label="Control rate" value={result.control_rate} />
              <BarRow label="Variant rate" value={result.variant_rate} />
            </div>

            <dl className="grid grid-cols-2 gap-y-2 text-sm">
              <dt className="text-slate-500">Absolute difference</dt>
              <dd className="text-right font-medium">
                {(result.absolute_difference * 100).toFixed(2)} pts
              </dd>

              <dt className="text-slate-500">Relative lift</dt>
              <dd className="text-right font-medium">
                {result.relative_lift_pct !== null ? `${result.relative_lift_pct}%` : "—"}
              </dd>

              <dt className="text-slate-500">Z-score</dt>
              <dd className="text-right font-medium">{result.z_score}</dd>

              <dt className="text-slate-500">P-value</dt>
              <dd className="text-right font-medium">{result.p_value}</dd>

              <dt className="text-slate-500">
                {Math.round(result.confidence_level * 100)}% confidence interval
              </dt>
              <dd className="text-right font-medium">
                [{(result.confidence_interval[0] * 100).toFixed(2)}%, {(result.confidence_interval[1] * 100).toFixed(2)}%]
              </dd>
            </dl>
          </div>
        )}
      </div>
    </main>
  );
}

function BarRow({ label, value }: { label: string; value: number }) {
  const pct = Math.min(value * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-slate-500">{label}</span>
        <span className="font-medium">{(value * 100).toFixed(2)}%</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5">
        <div className="bg-slate-900 h-2.5 rounded-full" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
