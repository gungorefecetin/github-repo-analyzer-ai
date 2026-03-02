import { API_URL } from "./constants";
import type { AnalyzeResponse, CompareResponse, RepoAnalysis } from "./types";

export async function startAnalysis(
  repoUrl: string,
  branch?: string
): Promise<AnalyzeResponse> {
  const res = await fetch(`${API_URL}/api/analyze`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repo_url: repoUrl, branch: branch || null }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function getAnalysis(
  analysisId: string
): Promise<RepoAnalysis> {
  const res = await fetch(`${API_URL}/api/repo/${analysisId}`);

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function compareRepos(
  repoA: string,
  repoB: string
): Promise<CompareResponse> {
  const res = await fetch(`${API_URL}/api/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ repo_a: repoA, repo_b: repoB }),
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export function getStreamUrl(analysisId: string): string {
  return `${API_URL}/api/stream/${analysisId}`;
}
