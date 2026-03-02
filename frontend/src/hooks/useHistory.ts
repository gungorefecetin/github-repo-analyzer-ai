"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { HistoryEntry } from "@/lib/types";

const STORAGE_KEY = "repolens_history";
const MAX_ENTRIES = 10;

const EMPTY: HistoryEntry[] = [];

let listeners: Array<() => void> = [];
let cachedSnapshot: HistoryEntry[] = EMPTY;

function readStorage(): HistoryEntry[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : EMPTY;
  } catch {
    return EMPTY;
  }
}

function emitChange() {
  cachedSnapshot = readStorage();
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners = [...listeners, listener];
  // Hydrate cache on first subscribe (client-side)
  if (cachedSnapshot === EMPTY && typeof window !== "undefined") {
    cachedSnapshot = readStorage();
  }
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

function getSnapshot(): HistoryEntry[] {
  return cachedSnapshot;
}

function getServerSnapshot(): HistoryEntry[] {
  return EMPTY;
}

function writeStorage(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage failures
  }
  emitChange();
}

export function useHistory() {
  const history = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addEntry = useCallback((entry: HistoryEntry) => {
    const prev = getSnapshot();
    const filtered = prev.filter((e) => e.id !== entry.id);
    const next = [entry, ...filtered].slice(0, MAX_ENTRIES);
    writeStorage(next);
  }, []);

  const removeEntry = useCallback((id: string) => {
    const prev = getSnapshot();
    const next = prev.filter((e) => e.id !== id);
    writeStorage(next);
  }, []);

  const clearHistory = useCallback(() => {
    writeStorage([]);
  }, []);

  return { history, addEntry, removeEntry, clearHistory };
}
