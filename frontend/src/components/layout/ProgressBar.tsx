"use client";

interface ProgressBarProps {
  progress: number;
}

export function ProgressBar({ progress }: ProgressBarProps) {
  if (progress <= 0) return null;

  return (
    <div className="fixed top-14 right-0 left-0 z-40 h-1 bg-gray-900">
      <div
        className="h-full bg-blue-500 transition-all duration-500 ease-out animate-progress-pulse"
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
    </div>
  );
}
