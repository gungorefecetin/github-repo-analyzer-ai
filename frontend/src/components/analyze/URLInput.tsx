"use client";

import { useState } from "react";
import { isValidGitHubUrl } from "@/lib/utils";

interface URLInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export function URLInput({ onSubmit, isLoading }: URLInputProps) {
  const [url, setUrl] = useState("");

  const isValid = url.length === 0 || isValidGitHubUrl(url);
  const canSubmit = isValidGitHubUrl(url) && !isLoading;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canSubmit) onSubmit(url.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="flex w-full max-w-2xl gap-3">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://github.com/vercel/next.js"
        className={`flex-1 rounded-lg border bg-gray-900 px-4 py-3 text-sm text-white placeholder-gray-500 outline-none transition-colors ${
          isValid ? "border-gray-700 focus:border-blue-500" : "border-red-500"
        }`}
        disabled={isLoading}
      />
      <button
        type="submit"
        disabled={!canSubmit}
        className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              className="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Analyzing
          </span>
        ) : (
          "Analyze"
        )}
      </button>
    </form>
  );
}
