export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const COLORS = {
  bg: {
    primary: "bg-gray-950",
    secondary: "bg-gray-900",
    tertiary: "bg-gray-800",
  },
  border: {
    primary: "border-gray-800",
    secondary: "border-gray-700",
  },
  text: {
    primary: "text-gray-100",
    secondary: "text-gray-400",
    muted: "text-gray-500",
  },
  accent: {
    blue: "text-blue-400",
    green: "text-emerald-400",
    red: "text-red-400",
    yellow: "text-amber-400",
  },
  score: {
    high: "#10b981", // emerald-500
    medium: "#f59e0b", // amber-500
    low: "#ef4444", // red-500
  },
  languages: [
    "#3b82f6", // blue
    "#10b981", // emerald
    "#f59e0b", // amber
    "#ef4444", // red
    "#8b5cf6", // violet
    "#ec4899", // pink
    "#06b6d4", // cyan
    "#f97316", // orange
    "#84cc16", // lime
    "#6366f1", // indigo
  ],
} as const;

export const SECTION_CONFIG: Record<
  string,
  { title: string; order: number }
> = {
  architecture: { title: "Architecture", order: 0 },
  quality: { title: "Code Quality", order: 1 },
  onboarding: { title: "Onboarding Guide", order: 2 },
  security: { title: "Security Review", order: 3 },
  suggestions: { title: "Suggestions", order: 4 },
};

export const TECH_STACK_CATEGORIES = [
  { key: "languages", label: "Languages" },
  { key: "frameworks", label: "Frameworks" },
  { key: "testing", label: "Testing" },
  { key: "linting", label: "Linting" },
  { key: "ci_cd", label: "CI/CD" },
  { key: "database", label: "Database" },
  { key: "containerization", label: "Containerization" },
  { key: "cloud", label: "Cloud" },
] as const;
