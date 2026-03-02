"use client";

import { useCallback, useState } from "react";
import { startAnalysis, getStreamUrl } from "@/lib/api";
import { SECTION_CONFIG } from "@/lib/constants";
import type {
  AISectionState,
  AnalysisStatus,
  LanguageStats,
  QualityScore,
  RepoMetadata,
  TechStack,
} from "@/lib/types";
import { useSSE } from "@/hooks/useSSE";
import { ProgressBar } from "@/components/layout/ProgressBar";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { URLInput } from "@/components/analyze/URLInput";
import { RepoMetadataDisplay } from "@/components/analyze/RepoMetadata";
import { LanguageChart } from "@/components/analyze/LanguageChart";
import { TechStackDisplay } from "@/components/analyze/TechStackDisplay";
import { QualityScoreDisplay } from "@/components/analyze/QualityScoreDisplay";
import { AnalysisStream } from "@/components/analyze/AnalysisStream";

export default function HomePage() {
  const [status, setStatus] = useState<AnalysisStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<RepoMetadata | null>(null);
  const [stats, setStats] = useState<LanguageStats | null>(null);
  const [techStack, setTechStack] = useState<TechStack | null>(null);
  const [qualityScore, setQualityScore] = useState<QualityScore | null>(null);
  const [aiSections, setAISections] = useState<Record<string, AISectionState>>(
    {}
  );
  const [error, setError] = useState<string | null>(null);

  // SSE callbacks
  const onStatus = useCallback(
    (event: {
      phase: string;
      message: string;
      progress: number;
      metadata?: RepoMetadata;
    }) => {
      setProgress(event.progress);
      setStatusMessage(event.message);
      if (event.metadata) {
        setMetadata(event.metadata);
      }
    },
    []
  );

  const onStats = useCallback((data: LanguageStats) => {
    setStats(data);
  }, []);

  const onTechStack = useCallback((data: TechStack) => {
    setTechStack(data);
  }, []);

  const onAIChunk = useCallback(
    (event: { section: string; content: string }) => {
      setAISections((prev) => {
        const existing = prev[event.section];
        return {
          ...prev,
          [event.section]: {
            title:
              existing?.title ||
              SECTION_CONFIG[event.section]?.title ||
              event.section,
            content: (existing?.content || "") + event.content,
            isStreaming: true,
            isComplete: false,
          },
        };
      });
    },
    []
  );

  const onAISectionComplete = useCallback(
    (event: {
      section: string;
      data: { title: string; content: string };
    }) => {
      setAISections((prev) => ({
        ...prev,
        [event.section]: {
          title: event.data.title,
          content: event.data.content,
          isStreaming: false,
          isComplete: true,
        },
      }));
    },
    []
  );

  const onQualityScore = useCallback((data: QualityScore) => {
    setQualityScore(data);
  }, []);

  const onComplete = useCallback(() => {
    setStatus("complete");
    setProgress(100);
    setStreamUrl(null);
  }, []);

  const onError = useCallback((event: { message: string }) => {
    setError(event.message);
    setStatus("error");
    setStreamUrl(null);
  }, []);

  useSSE(streamUrl, {
    onStatus,
    onStats,
    onTechStack,
    onAIChunk,
    onAISectionComplete,
    onQualityScore,
    onComplete,
    onError,
  });

  // Handle form submission
  async function handleAnalyze(url: string) {
    setStatus("analyzing");
    setProgress(0);
    setStatusMessage("Starting analysis...");
    setMetadata(null);
    setStats(null);
    setTechStack(null);
    setQualityScore(null);
    setAISections({});
    setError(null);

    try {
      const res = await startAnalysis(url);
      setStreamUrl(getStreamUrl(res.analysis_id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to start analysis"
      );
      setStatus("error");
    }
  }

  return (
    <>
      <ProgressBar progress={status === "analyzing" ? progress : 0} />

      <div className="mx-auto max-w-5xl px-4 py-8">
        {/* Hero + Input */}
        {status === "idle" && (
          <div className="flex flex-col items-center pt-24 pb-16">
            <h1 className="mb-2 text-4xl font-bold text-white">RepoLens</h1>
            <p className="mb-8 text-gray-400">
              AI-powered GitHub repository analysis
            </p>
            <URLInput onSubmit={handleAnalyze} isLoading={false} />
            <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-3 text-center">
              <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
                <h3 className="mb-1 font-medium text-white">Architecture</h3>
                <p className="text-sm text-gray-500">
                  Understand project structure and patterns
                </p>
              </div>
              <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
                <h3 className="mb-1 font-medium text-white">Quality</h3>
                <p className="text-sm text-gray-500">
                  Score code quality across 6 dimensions
                </p>
              </div>
              <div className="rounded-lg border border-gray-800 bg-gray-900/50 p-6">
                <h3 className="mb-1 font-medium text-white">Insights</h3>
                <p className="text-sm text-gray-500">
                  Get AI-powered security and onboarding guides
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Analyzing / Complete */}
        {(status === "analyzing" || status === "complete") && (
          <div className="space-y-4 pt-4">
            {/* URL input during analysis */}
            {status === "analyzing" && (
              <URLInput onSubmit={handleAnalyze} isLoading={true} />
            )}

            {/* Status message */}
            {status === "analyzing" && statusMessage && (
              <p className="text-sm text-gray-500">{statusMessage}</p>
            )}

            {/* Metadata */}
            {metadata && <RepoMetadataDisplay metadata={metadata} />}

            {/* Stats + Tech Stack grid */}
            {(stats || techStack) && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {stats && <LanguageChart stats={stats} />}
                {techStack && <TechStackDisplay techStack={techStack} />}
              </div>
            )}

            {/* Quality Score */}
            {qualityScore && (
              <QualityScoreDisplay qualityScore={qualityScore} />
            )}

            {/* AI Sections */}
            <AnalysisStream sections={aiSections} />
          </div>
        )}

        {/* Error */}
        {status === "error" && error && (
          <div className="space-y-4 pt-4">
            <URLInput onSubmit={handleAnalyze} isLoading={false} />
            <ErrorAlert message={error} />
          </div>
        )}
      </div>
    </>
  );
}
