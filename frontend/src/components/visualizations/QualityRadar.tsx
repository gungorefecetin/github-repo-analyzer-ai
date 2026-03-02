"use client";

import {
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { QualityBreakdown } from "@/lib/types";

interface QualityRadarProps {
  breakdown: QualityBreakdown;
  breakdownB?: QualityBreakdown;
  labelA?: string;
  labelB?: string;
}

const LABELS: Record<keyof QualityBreakdown, string> = {
  documentation: "Docs",
  testing: "Testing",
  code_structure: "Structure",
  dependency_health: "Deps",
  ci_cd: "CI/CD",
  security: "Security",
};

export function QualityRadar({
  breakdown,
  breakdownB,
  labelA = "Repo A",
  labelB = "Repo B",
}: QualityRadarProps) {
  const data = (Object.keys(LABELS) as Array<keyof QualityBreakdown>).map(
    (key) => ({
      subject: LABELS[key],
      A: breakdown[key],
      B: breakdownB ? breakdownB[key] : undefined,
    })
  );

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart
        data={data}
        margin={{ top: 8, right: 24, bottom: 8, left: 24 }}
      >
        <PolarGrid stroke="#374151" />
        <PolarAngleAxis
          dataKey="subject"
          tick={{ fill: "#9ca3af", fontSize: 11 }}
        />
        <Radar
          name={labelA}
          dataKey="A"
          stroke="#3b82f6"
          fill="#3b82f6"
          fillOpacity={0.2}
        />
        {breakdownB && (
          <Radar
            name={labelB}
            dataKey="B"
            stroke="#10b981"
            fill="#10b981"
            fillOpacity={0.2}
          />
        )}
        <Tooltip
          contentStyle={{
            background: "#1f2937",
            border: "1px solid #374151",
            borderRadius: "6px",
            fontSize: "12px",
          }}
          itemStyle={{ color: "#f3f4f6" }}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
