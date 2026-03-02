"use client";

import { useEffect, useRef } from "react";
import type {
  AIChunkEvent,
  AISectionCompleteEvent,
  CompleteEvent,
  DependencyGraph,
  ErrorEvent,
  LanguageStats,
  QualityScore,
  StatusEvent,
  TechStack,
} from "@/lib/types";

export interface SSECallbacks {
  onStatus?: (event: StatusEvent) => void;
  onFileTree?: (data: unknown) => void;
  onStats?: (data: LanguageStats) => void;
  onTechStack?: (data: TechStack) => void;
  onDependencies?: (data: DependencyGraph) => void;
  onAIChunk?: (event: AIChunkEvent) => void;
  onAISectionComplete?: (event: AISectionCompleteEvent) => void;
  onQualityScore?: (data: QualityScore) => void;
  onComplete?: (event: CompleteEvent) => void;
  onError?: (event: ErrorEvent) => void;
}

export function useSSE(
  streamUrl: string | null,
  callbacks: SSECallbacks
): void {
  const callbacksRef = useRef(callbacks);

  // Sync callbacks ref in an effect to satisfy React 19 rules
  useEffect(() => {
    callbacksRef.current = callbacks;
  });

  useEffect(() => {
    if (!streamUrl) return;

    const eventSource = new EventSource(streamUrl);

    eventSource.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        const cb = callbacksRef.current;

        switch (parsed.type) {
          case "status":
            cb.onStatus?.(parsed);
            break;
          case "file_tree":
            cb.onFileTree?.(parsed.data);
            break;
          case "stats":
            cb.onStats?.(parsed.data);
            break;
          case "tech_stack":
            cb.onTechStack?.(parsed.data);
            break;
          case "dependencies":
            cb.onDependencies?.(parsed.data);
            break;
          case "ai_chunk":
            cb.onAIChunk?.(parsed);
            break;
          case "ai_section_complete":
            cb.onAISectionComplete?.(parsed);
            break;
          case "quality_score":
            cb.onQualityScore?.(parsed.data);
            break;
          case "complete":
            cb.onComplete?.(parsed);
            break;
          case "error":
            cb.onError?.(parsed);
            break;
          case "heartbeat":
            break;
        }
      } catch {
        // Ignore malformed events
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [streamUrl]);
}
