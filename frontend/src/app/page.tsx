"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { startAnalysis, getStreamUrl } from "@/lib/api";
import { SECTION_CONFIG } from "@/lib/constants";
import type {
  AISectionState,
  AnalysisStatus,
  CompleteEvent,
  LanguageStats,
  QualityScore,
  RepoMetadata,
  TechStack,
} from "@/lib/types";
import { useSSE } from "@/hooks/useSSE";
import { useHistory } from "@/hooks/useHistory";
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
  const [analysisId, setAnalysisId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState<RepoMetadata | null>(null);
  const [stats, setStats] = useState<LanguageStats | null>(null);
  const [techStack, setTechStack] = useState<TechStack | null>(null);
  const [qualityScore, setQualityScore] = useState<QualityScore | null>(null);
  const [aiSections, setAISections] = useState<Record<string, AISectionState>>(
    {}
  );
  const [error, setError] = useState<string | null>(null);

  // Refs for values needed inside stable callbacks
  const repoUrlRef = useRef("");
  const metadataRef = useRef<RepoMetadata | null>(null);
  const qualityScoreRef = useRef(0);

  const { history, addEntry } = useHistory();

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
        metadataRef.current = event.metadata;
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

  const onFileTree = useCallback(() => {
    // File tree stored in backend cache — accessed via explore page
  }, []);

  const onDependencies = useCallback(() => {
    // Dependencies stored in backend cache — accessed via explore page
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
    qualityScoreRef.current = data.overall;
  }, []);

  const onComplete = useCallback(
    (event: CompleteEvent) => {
      setStatus("complete");
      setProgress(100);
      setStreamUrl(null);
      setAnalysisId(event.analysis_id);
      if (metadataRef.current) {
        addEntry({
          id: event.analysis_id,
          repoUrl: repoUrlRef.current,
          repoName: metadataRef.current.name,
          owner: metadataRef.current.owner,
          analyzedAt: new Date().toISOString(),
          qualityScore: qualityScoreRef.current,
        });
      }
    },
    [addEntry]
  );

  const onError = useCallback((event: { message: string }) => {
    setError(event.message);
    setStatus("error");
    setStreamUrl(null);
  }, []);

  useSSE(streamUrl, {
    onStatus,
    onStats,
    onTechStack,
    onFileTree,
    onDependencies,
    onAIChunk,
    onAISectionComplete,
    onQualityScore,
    onComplete,
    onError,
  });

  // Handle form submission
  async function handleAnalyze(url: string) {
    repoUrlRef.current = url;
    setStatus("analyzing");
    setProgress(0);
    setStatusMessage("Starting analysis...");
    setAnalysisId(null);
    setMetadata(null);
    setStats(null);
    setTechStack(null);
    setQualityScore(null);
    setAISections({});
    setError(null);
    metadataRef.current = null;
    qualityScoreRef.current = 0;

    try {
      const res = await startAnalysis(url);
      setAnalysisId(res.analysis_id);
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

            {/* Recent history */}
            {history.length > 0 && (
              <div className="mt-8 w-full max-w-2xl">
                <h2 className="mb-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Recent Analyses
                </h2>
                <div className="space-y-2">
                  {history.slice(0, 5).map((entry) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between rounded-lg border border-gray-800 bg-gray-900/50 px-4 py-2.5"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">
                          {entry.owner}/{entry.repoName}
                        </p>
                        <p className="text-xs text-gray-600">
                          {new Date(entry.analyzedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {entry.qualityScore > 0 && (
                          <span className="text-xs text-gray-400">
                            Score: {entry.qualityScore}
                          </span>
                        )}
                        <Link
                          href={`/explore/${entry.id}`}
                          className="rounded bg-gray-800 px-2.5 py-1 text-xs text-gray-300 hover:bg-gray-700 transition-colors"
                        >
                          View
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Analyzing / Complete */}
        {(status === "analyzing" || status === "complete") && (
          <div className="space-y-4 pt-4">
            {/* URL input during analysis */}
            {status === "analyzing" && (
              <URLInput onSubmit={handleAnalyze} isLoading={true} />
            )}

            {/* Explore button on complete */}
            {status === "complete" && analysisId && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-emerald-400 font-medium">
                  Analysis complete
                </p>
                <Link
                  href={`/explore/${analysisId}`}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-500 transition-colors"
                >
                  Explore Repository
                </Link>
              </div>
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
