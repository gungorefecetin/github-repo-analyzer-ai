import type { QualityScore } from "@/lib/types";
import { getScoreColor } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

interface QualityScoreDisplayProps {
  qualityScore: QualityScore;
}

const BREAKDOWN_LABELS: Record<string, string> = {
  documentation: "Documentation",
  testing: "Testing",
  code_structure: "Code Structure",
  dependency_health: "Dependencies",
  ci_cd: "CI/CD",
  security: "Security",
};

export function QualityScoreDisplay({
  qualityScore,
}: QualityScoreDisplayProps) {
  const color = getScoreColor(qualityScore.overall);

  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-gray-300">
        Quality Score
      </h3>
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-center">
          <span className="text-4xl font-bold" style={{ color }}>
            {qualityScore.overall}
          </span>
          <span className="text-xs text-gray-500">/ 100</span>
        </div>
        <div className="flex-1 space-y-1.5">
          {Object.entries(qualityScore.breakdown).map(([key, value]) => (
            <div key={key} className="flex items-center gap-2 text-xs">
              <span className="w-24 text-gray-400">
                {BREAKDOWN_LABELS[key] || key}
              </span>
              <div className="h-1.5 flex-1 rounded-full bg-gray-800">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${value}%`,
                    backgroundColor: getScoreColor(value),
                  }}
                />
              </div>
              <span className="w-6 text-right text-gray-500">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
