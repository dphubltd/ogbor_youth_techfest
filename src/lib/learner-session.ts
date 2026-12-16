"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Browser-only store for the signed pass issued after a SKILL-UP receipt is
 * accepted. The pass is what opens the paid-learner progress dashboard.
 */

export const LEARNER_SESSION_KEY = "oytf.skill-up.learner";

const LEARNER_SESSION_EVENT = "oytf:learner-session";

const CHECKING_SNAPSHOT = "__oytf-learner-checking__";

export type LearnerSession = {
  token: string;
  id: string;
  email: string;
  fullName: string;
  track: string;
};

function isSession(value: unknown): value is LearnerSession {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.token === "string" &&
    record.token.includes(".") &&
    typeof record.id === "string" &&
    /^\d+$/.test(record.id) &&
    typeof record.email === "string" &&
    typeof record.fullName === "string" &&
    typeof record.track === "string"
  );
}

function parseSession(raw: string | null): LearnerSession | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readSnapshot(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LEARNER_SESSION_KEY);
  } catch {
    return null;
  }
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === LEARNER_SESSION_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  window.addEventListener(LEARNER_SESSION_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(LEARNER_SESSION_EVENT, callback);
  };
}

export function useLearnerSession(): {
  ready: boolean;
  session: LearnerSession | null;
} {
  const raw = useSyncExternalStore(
    subscribe,
    readSnapshot,
    () => CHECKING_SNAPSHOT,
  );

  return useMemo(() => {
    if (raw === CHECKING_SNAPSHOT) return { ready: false, session: null };
    return { ready: true, session: parseSession(raw) };
  }, [raw]);
}

export function saveLearnerSession(session: LearnerSession): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      LEARNER_SESSION_KEY,
      JSON.stringify(session),
    );
    window.dispatchEvent(new Event(LEARNER_SESSION_EVENT));
  } catch {
    // Progress access is still available through the current page; the learner
    // just won't be remembered on the next visit.
  }
}

export function clearLearnerSession(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(LEARNER_SESSION_KEY);
    window.dispatchEvent(new Event(LEARNER_SESSION_EVENT));
  } catch {
    // Ignore storage failures.
  }
}
