import type { AISectionState } from "@/lib/types";
import { SECTION_CONFIG } from "@/lib/constants";
import { AnalysisSection } from "./AnalysisSection";

interface AnalysisStreamProps {
  sections: Record<string, AISectionState>;
}

export function AnalysisStream({ sections }: AnalysisStreamProps) {
  const ordered = Object.entries(sections).sort(([a], [b]) => {
    const orderA = SECTION_CONFIG[a]?.order ?? 99;
    const orderB = SECTION_CONFIG[b]?.order ?? 99;
    return orderA - orderB;
  });

  if (ordered.length === 0) return null;

  return (
    <div className="space-y-3">
      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">
        AI Analysis
      </h2>
      {ordered.map(([key, section]) => (
        <AnalysisSection
          key={key}
          title={section.title}
          content={section.content}
          isStreaming={section.isStreaming}
          isComplete={section.isComplete}
        />
      ))}
    </div>
  );
}
