// --- Data Models (mirrors backend/models/schemas.py) ---

export interface FileTreeNode {
  name: string;
  type: "file" | "directory";
  path: string;
  size?: number;
  language?: string;
  extension?: string;
  children?: FileTreeNode[];
}

export interface LanguageInfo {
  files: number;
  lines: number;
  percentage: number;
}

export interface LanguageStats {
  languages: Record<string, LanguageInfo>;
  total_files: number;
  total_lines: number;
  avg_file_size_lines: number;
}

export interface TechStack {
  languages: string[];
  frameworks: string[];
  testing: string[];
  linting: string[];
  ci_cd: string[];
  package_manager?: string;
  database: string[];
  containerization: string[];
  cloud: string[];
}

export interface DependencyNode {
  id: string;
  label: string;
  group: string;
  size: number;
  language: string;
}

export interface DependencyEdge {
  source: string;
  target: string;
}

export interface DependencyGraph {
  nodes: DependencyNode[];
  edges: DependencyEdge[];
}

export interface QualityBadges {
  has_readme: boolean;
  has_contributing: boolean;
  has_license: boolean;
  has_tests: boolean;
  has_ci: boolean;
  has_linting: boolean;
  has_types: boolean;
  has_docker: boolean;
  has_env_example: boolean;
  has_gitignore: boolean;
}

export interface QualityBreakdown {
  documentation: number;
  testing: number;
  code_structure: number;
  dependency_health: number;
  ci_cd: number;
  security: number;
}

export interface QualityScore {
  overall: number;
  breakdown: QualityBreakdown;
  badges: QualityBadges;
}

export interface RepoMetadata {
  name: string;
  owner: string;
  description?: string;
  stars: number;
  forks: number;
  default_branch: string;
  language?: string;
  created_at?: string;
  updated_at?: string;
  topics: string[];
  license?: string;
  open_issues: number;
  size_kb: number;
}

export interface AISection {
  title: string;
  content: string;
}

export interface AIAnalysis {
  architecture?: AISection;
  quality?: AISection;
  onboarding?: AISection;
  security?: AISection;
  suggestions?: AISection;
}

// --- API Response Models ---

export interface AnalyzeResponse {
  analysis_id: string;
  status: string;
  stream_url: string;
}

// --- SSE Event Types ---

export interface StatusEvent {
  type: "status";
  phase: string;
  message: string;
  progress: number;
  metadata?: RepoMetadata;
}

export interface DataEvent<T = unknown> {
  type: string;
  data: T;
}

export interface AIChunkEvent {
  type: "ai_chunk";
  section: string;
  content: string;
}

export interface AISectionCompleteEvent {
  type: "ai_section_complete";
  section: string;
  data: AISection;
}

export interface CompleteEvent {
  type: "complete";
  analysis_id: string;
  duration_ms: number;
  progress: number;
}

export interface ErrorEvent {
  type: "error";
  message: string;
}

export type SSEEvent =
  | StatusEvent
  | DataEvent
  | AIChunkEvent
  | AISectionCompleteEvent
  | CompleteEvent
  | ErrorEvent;

// --- UI State Types ---

export interface AISectionState {
  title: string;
  content: string;
  isStreaming: boolean;
  isComplete: boolean;
}

export type AnalysisStatus = "idle" | "analyzing" | "complete" | "error";

// --- Full Analysis Response (GET /api/repo/:id) ---

export interface RepoAnalysis {
  analysis_id: string;
  repo_url: string;
  repo_name: string;
  owner: string;
  status: string;
  metadata?: RepoMetadata;
  file_tree?: FileTreeNode;
  stats?: LanguageStats;
  tech_stack?: TechStack;
  dependencies?: DependencyGraph;
  ai_analysis?: AIAnalysis;
  quality_score?: QualityScore;
  duration_ms?: number;
}

// --- Compare ---

export interface CompareMetric {
  a: number;
  b: number;
  winner: "a" | "b" | "tie";
}

export interface CompareResponse {
  repo_a: {
    name: string;
    owner: string;
    quality_score: QualityScore;
  };
  repo_b: {
    name: string;
    owner: string;
    quality_score: QualityScore;
  };
  comparison: Record<string, CompareMetric>;
  ai_summary: string | null;
}

// --- History ---

export interface HistoryEntry {
  id: string;
  repoUrl: string;
  repoName: string;
  owner: string;
  analyzedAt: string;
  qualityScore: number;
}
