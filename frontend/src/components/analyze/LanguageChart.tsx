"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { LanguageStats } from "@/lib/types";
import { COLORS } from "@/lib/constants";
import { Card } from "@/components/ui/Card";

interface LanguageChartProps {
  stats: LanguageStats;
}

export function LanguageChart({ stats }: LanguageChartProps) {
  const data = Object.entries(stats.languages)
    .map(([name, info]) => ({
      name,
      value: info.lines,
      percentage: info.percentage,
      files: info.files,
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 10);

  return (
    <Card>
      <h3 className="mb-3 text-sm font-semibold text-gray-300">Languages</h3>
      <div className="flex items-center gap-4">
        <div className="h-48 w-48 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={35}
                outerRadius={70}
                dataKey="value"
                stroke="none"
              >
                {data.map((_, i) => (
                  <Cell
                    key={i}
                    fill={COLORS.languages[i % COLORS.languages.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "6px",
                  fontSize: "12px",
                }}
                itemStyle={{ color: "#f3f4f6" }}
                formatter={(value?: number, name?: string) => [
                  `${(value ?? 0).toLocaleString()} lines`,
                  name ?? "",
                ]}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-col gap-1.5 text-xs">
          {data.map((lang, i) => (
            <div key={lang.name} className="flex items-center gap-2">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{
                  backgroundColor:
                    COLORS.languages[i % COLORS.languages.length],
                }}
              />
              <span className="text-gray-300">{lang.name}</span>
              <span className="text-gray-500">{lang.percentage.toFixed(1)}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 flex gap-4 border-t border-gray-800 pt-3 text-xs text-gray-500">
        <span>{stats.total_files} files</span>
        <span>{stats.total_lines.toLocaleString()} lines</span>
        <span>~{stats.avg_file_size_lines} lines/file</span>
      </div>
    </Card>
  );
}
