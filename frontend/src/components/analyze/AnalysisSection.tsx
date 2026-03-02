"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

interface AnalysisSectionProps {
  title: string;
  content: string;
  isStreaming: boolean;
  isComplete: boolean;
}

export function AnalysisSection({
  title,
  content,
  isStreaming,
  isComplete,
}: AnalysisSectionProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-semibold text-gray-200">{title}</h3>
          {isStreaming && (
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
          )}
          {isComplete && (
            <span className="text-xs text-emerald-500">Done</span>
          )}
        </div>
        <span className="text-gray-500 text-xs">
          {isOpen ? "Hide" : "Show"}
        </span>
      </button>
      {isOpen && (
        <div className="border-t border-gray-800 px-4 pb-4 pt-3">
          <div className="prose prose-sm prose-invert max-w-none prose-headings:text-gray-200 prose-p:text-gray-300 prose-li:text-gray-300 prose-strong:text-gray-200 prose-code:text-blue-300 prose-code:bg-gray-800 prose-code:px-1 prose-code:rounded prose-pre:bg-gray-950 prose-pre:border prose-pre:border-gray-800">
            <ReactMarkdown>{content}</ReactMarkdown>
            {isStreaming && (
              <span className="inline-block h-4 w-1.5 bg-blue-400 animate-blink" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
