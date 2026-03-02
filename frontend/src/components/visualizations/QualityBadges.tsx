import type { QualityBadges as QualityBadgesType } from "@/lib/types";

interface QualityBadgesProps {
  badges: QualityBadgesType;
}

const BADGE_CONFIG: { key: keyof QualityBadgesType; label: string }[] = [
  { key: "has_readme", label: "README" },
  { key: "has_contributing", label: "CONTRIBUTING" },
  { key: "has_license", label: "LICENSE" },
  { key: "has_tests", label: "Tests" },
  { key: "has_ci", label: "CI/CD" },
  { key: "has_linting", label: "Linting" },
  { key: "has_types", label: "TypeScript" },
  { key: "has_docker", label: "Docker" },
  { key: "has_env_example", label: ".env.example" },
  { key: "has_gitignore", label: ".gitignore" },
];

export function QualityBadges({ badges }: QualityBadgesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {BADGE_CONFIG.map(({ key, label }) => {
        const active = badges[key];
        return (
          <span
            key={key}
            className={`rounded-full px-3 py-1 text-xs font-medium border ${
              active
                ? "border-emerald-800 bg-emerald-950/50 text-emerald-400"
                : "border-gray-800 bg-gray-900 text-gray-600"
            }`}
          >
            {active ? "+" : "-"} {label}
          </span>
        );
      })}
    </div>
  );
}
