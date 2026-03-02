from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


# --- Request Models ---

class AnalyzeRequest(BaseModel):
    repo_url: str
    branch: Optional[str] = None


class CompareRequest(BaseModel):
    repo_a: str  # analysis_id or URL
    repo_b: str  # analysis_id or URL


# --- Response Models ---

class AnalyzeResponse(BaseModel):
    analysis_id: str
    status: str = "processing"
    stream_url: str


# --- Data Models ---

class FileTreeNode(BaseModel):
    name: str
    type: str  # "file" or "directory"
    path: str
    size: Optional[int] = None
    language: Optional[str] = None
    extension: Optional[str] = None
    children: Optional[List["FileTreeNode"]] = None


class LanguageInfo(BaseModel):
    files: int
    lines: int
    percentage: float


class LanguageStats(BaseModel):
    languages: Dict[str, LanguageInfo]
    total_files: int
    total_lines: int
    avg_file_size_lines: int


class TechStack(BaseModel):
    languages: List[str] = Field(default_factory=list)
    frameworks: List[str] = Field(default_factory=list)
    testing: List[str] = Field(default_factory=list)
    linting: List[str] = Field(default_factory=list)
    ci_cd: List[str] = Field(default_factory=list)
    package_manager: Optional[str] = None
    database: List[str] = Field(default_factory=list)
    containerization: List[str] = Field(default_factory=list)
    cloud: List[str] = Field(default_factory=list)


class DependencyNode(BaseModel):
    id: str
    label: str
    group: str
    size: int
    language: str


class DependencyEdge(BaseModel):
    source: str
    target: str


class DependencyGraph(BaseModel):
    nodes: List[DependencyNode]
    edges: List[DependencyEdge]


class QualityBadges(BaseModel):
    has_readme: bool = False
    has_contributing: bool = False
    has_license: bool = False
    has_tests: bool = False
    has_ci: bool = False
    has_linting: bool = False
    has_types: bool = False
    has_docker: bool = False
    has_env_example: bool = False
    has_gitignore: bool = False


class QualityBreakdown(BaseModel):
    documentation: int
    testing: int
    code_structure: int
    dependency_health: int
    ci_cd: int
    security: int


class QualityScore(BaseModel):
    overall: int
    breakdown: QualityBreakdown
    badges: QualityBadges


class RepoMetadata(BaseModel):
    name: str
    owner: str
    description: Optional[str] = ""
    stars: int = 0
    forks: int = 0
    default_branch: str = "main"
    language: Optional[str] = None
    created_at: Optional[str] = None
    updated_at: Optional[str] = None
    topics: List[str] = Field(default_factory=list)
    license: Optional[str] = None
    open_issues: int = 0
    size_kb: int = 0


# --- Full Analysis Response ---

class AISection(BaseModel):
    title: str
    content: str


class AIAnalysis(BaseModel):
    architecture: Optional[AISection] = None
    quality: Optional[AISection] = None
    onboarding: Optional[AISection] = None
    security: Optional[AISection] = None
    suggestions: Optional[AISection] = None


class FullAnalysisResponse(BaseModel):
    analysis_id: str
    repo_url: str
    repo_name: str
    owner: str
    analyzed_at: Optional[str] = None
    metadata: Optional[RepoMetadata] = None
    file_tree: Optional[Dict[str, Any]] = None
    stats: Optional[Dict[str, Any]] = None
    tech_stack: Optional[Dict[str, Any]] = None
    dependencies: Optional[Dict[str, Any]] = None
    ai_analysis: Optional[AIAnalysis] = None
    quality_score: Optional[Dict[str, Any]] = None


# --- Compare Response ---

class MetricComparison(BaseModel):
    a: int
    b: int
    winner: str


class CompareResponse(BaseModel):
    repo_a: Dict[str, Any]
    repo_b: Dict[str, Any]
    comparison: Dict[str, MetricComparison]
    ai_summary: Optional[str] = None


# Enable self-referencing model
FileTreeNode.model_rebuild()
