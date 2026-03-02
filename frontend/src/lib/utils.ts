const GITHUB_URL_REGEX =
  /^https?:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/;

export function isValidGitHubUrl(url: string): boolean {
  return GITHUB_URL_REGEX.test(url.trim());
}

export function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toString();
}

export function getScoreColor(score: number): string {
  if (score >= 70) return "#10b981"; // emerald
  if (score >= 40) return "#f59e0b"; // amber
  return "#ef4444"; // red
}
