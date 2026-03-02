"use client";

import { useCallback, useState } from "react";
import ReactMarkdown from "react-markdown";
import { compareRepos } from "@/lib/api";
import type { CompareResponse } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { QualityRadar } from "@/components/visualizations/QualityRadar";
import { ScoreGauge } from "@/components/visualizations/ScoreGauge";

const METRIC_LABELS: Record<string, string> = {
  documentation: "Documentation",
  testing: "Testing",
  code_structure: "Code Structure",
  dependency_health: "Dependencies",
  ci_cd: "CI/CD",
  security: "Security",
};

export default function ComparePage() {
  const [idA, setIdA] = useState("");
  const [idB, setIdB] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CompareResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleCompare = useCallback(async () => {
    if (!idA.trim() || !idB.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await compareRepos(idA.trim(), idB.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Comparison failed");
    } finally {
      setLoading(false);
    }
  }, [idA, idB]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    handleCompare();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-white">
        Compare Repositories
      </h1>
      <p className="mb-6 text-sm text-gray-500">
        Enter two analysis IDs from previous analyses to compare
      </p>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              Repository A (Analysis ID)
            </label>
            <input
              type="text"
              value={idA}
              onChange={(e) => setIdA(e.target.value)}
              placeholder="e.g. a1b2c3d4"
              className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-gray-500">
              Repository B (Analysis ID)
            </label>
            <input
              type="text"
              value={idB}
              onChange={(e) => setIdB(e.target.value)}
              placeholder="e.g. e5f6g7h8"
              className="w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !idA.trim() || !idB.trim()}
          className="mt-3 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? "Comparing..." : "Compare"}
        </button>
      </form>

      {error && (
        <div className="mt-4">
          <ErrorAlert message={error} />
        </div>
      )}

      {result && (
        <div className="mt-6 space-y-4">
          {/* Repo cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(["a", "b"] as const).map((side) => {
              const repo = result[`repo_${side}`];
              return (
                <Card key={side}>
                  <p className="mb-1 text-xs text-gray-500 uppercase font-medium">
                    Repo {side.toUpperCase()}
                  </p>
                  <p className="mb-3 font-semibold text-white">
                    {repo.owner}/{repo.name}
                  </p>
                  <div className="flex items-center gap-4">
                    <ScoreGauge score={repo.quality_score.overall} size={100} />
                    <span className="text-xs text-gray-400">
                      Overall quality score
                    </span>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Radar comparison */}
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-gray-300">
              Quality Comparison
            </h3>
            <QualityRadar
              breakdown={result.repo_a.quality_score.breakdown}
              breakdownB={result.repo_b.quality_score.breakdown}
              labelA={`${result.repo_a.owner}/${result.repo_a.name}`}
              labelB={`${result.repo_b.owner}/${result.repo_b.name}`}
            />
          </Card>

          {/* Metric table */}
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-gray-300">
              Metrics
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-gray-500 border-b border-gray-800">
                    <th className="pb-2 text-left font-medium">Metric</th>
                    <th className="pb-2 text-center font-medium">
                      {result.repo_a.owner}/{result.repo_a.name}
                    </th>
                    <th className="pb-2 text-center font-medium">
                      {result.repo_b.owner}/{result.repo_b.name}
                    </th>
                    <th className="pb-2 text-center font-medium">Winner</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(result.comparison).map(([key, metric]) => (
                    <tr
                      key={key}
                      className="border-b border-gray-800/50 last:border-0"
                    >
                      <td className="py-2 text-gray-400">
                        {METRIC_LABELS[key] || key}
                      </td>
                      <td
                        className={`py-2 text-center ${
                          metric.winner === "a"
                            ? "text-emerald-400 font-semibold"
                            : "text-gray-400"
                        }`}
                      >
                        {metric.a}
                      </td>
                      <td
                        className={`py-2 text-center ${
                          metric.winner === "b"
                            ? "text-emerald-400 font-semibold"
                            : "text-gray-400"
                        }`}
                      >
                        {metric.b}
                      </td>
                      <td className="py-2 text-center text-gray-500">
                        {metric.winner === "a"
                          ? "A"
                          : metric.winner === "b"
                            ? "B"
                            : "Tie"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* AI Summary */}
          {result.ai_summary && (
            <Card>
              <h3 className="mb-3 text-sm font-semibold text-gray-300">
                AI Summary
              </h3>
              <div className="prose prose-sm prose-invert max-w-none prose-headings:text-gray-200 prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-200">
                <ReactMarkdown>{result.ai_summary}</ReactMarkdown>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
