"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { getAnalysis } from "@/lib/api";
import type { RepoAnalysis } from "@/lib/types";
import { Card } from "@/components/ui/Card";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { RepoMetadataDisplay } from "@/components/analyze/RepoMetadata";
import { LanguageChart } from "@/components/analyze/LanguageChart";
import { TechStackDisplay } from "@/components/analyze/TechStackDisplay";
import { AnalysisStream } from "@/components/analyze/AnalysisStream";
import { ScoreGauge } from "@/components/visualizations/ScoreGauge";
import { QualityRadar } from "@/components/visualizations/QualityRadar";
import { QualityBadges } from "@/components/visualizations/QualityBadges";

const FileTreeGraph = dynamic(
  () =>
    import("@/components/visualizations/FileTreeGraph").then(
      (m) => m.FileTreeGraph
    ),
  { ssr: false }
);

const DependencyGraph = dynamic(
  () =>
    import("@/components/visualizations/DependencyGraph").then(
      (m) => m.DependencyGraph
    ),
  { ssr: false }
);

type Tab = "overview" | "filetree" | "dependencies" | "ai";

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "filetree", label: "File Tree" },
  { id: "dependencies", label: "Dependencies" },
  { id: "ai", label: "AI Analysis" },
];

export default function ExplorePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [analysis, setAnalysis] = useState<RepoAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  useEffect(() => {
    if (!id) return;
    getAnalysis(id)
      .then(setAnalysis)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pt-32">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-600 border-t-blue-400" />
        <p className="mt-4 text-sm text-gray-500">Loading analysis...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl px-4 pt-8">
        <ErrorAlert message={error} />
        <button
          onClick={() => router.push("/")}
          className="mt-4 text-sm text-blue-400 hover:text-blue-300"
        >
          Back to home
        </button>
      </div>
    );
  }

  if (!analysis) return null;

  const aiSections = analysis.ai_analysis
    ? Object.fromEntries(
        Object.entries(analysis.ai_analysis)
          .filter(([, v]) => v != null)
          .map(([key, section]) => [
            key,
            {
              title: section!.title,
              content: section!.content,
              isStreaming: false,
              isComplete: true,
            },
          ])
      )
    : {};

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {analysis.metadata && (
        <RepoMetadataDisplay metadata={analysis.metadata} />
      )}

      {/* Tab navigation */}
      <div className="mt-4 flex gap-1 border-b border-gray-800">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? "border-b-2 border-blue-500 text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        {/* Overview Tab */}
        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {analysis.stats && <LanguageChart stats={analysis.stats} />}
              {analysis.tech_stack && (
                <TechStackDisplay techStack={analysis.tech_stack} />
              )}
            </div>
            {analysis.quality_score && (
              <Card>
                <h3 className="mb-4 text-sm font-semibold text-gray-300">
                  Quality Score
                </h3>
                <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
                  <ScoreGauge
                    score={analysis.quality_score.overall}
                    size={140}
                  />
                  <div className="flex-1 w-full">
                    <QualityRadar
                      breakdown={analysis.quality_score.breakdown}
                    />
                  </div>
                </div>
                <div className="mt-4 border-t border-gray-800 pt-4">
                  <p className="mb-3 text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Badges
                  </p>
                  <QualityBadges badges={analysis.quality_score.badges} />
                </div>
              </Card>
            )}
          </>
        )}

        {/* File Tree Tab */}
        {activeTab === "filetree" && (
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-gray-300">
              File Tree
            </h3>
            {analysis.file_tree ? (
              <FileTreeGraph tree={analysis.file_tree} />
            ) : (
              <p className="text-sm text-gray-500">
                No file tree data available
              </p>
            )}
          </Card>
        )}

        {/* Dependencies Tab */}
        {activeTab === "dependencies" && (
          <Card>
            <h3 className="mb-3 text-sm font-semibold text-gray-300">
              Dependency Graph
            </h3>
            {analysis.dependencies ? (
              <DependencyGraph graph={analysis.dependencies} />
            ) : (
              <p className="text-sm text-gray-500">
                No dependency data available
              </p>
            )}
          </Card>
        )}

        {/* AI Analysis Tab */}
        {activeTab === "ai" && <AnalysisStream sections={aiSections} />}
      </div>
    </div>
  );
}
