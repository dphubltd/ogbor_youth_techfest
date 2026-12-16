"use client";

import { useMemo, useSyncExternalStore } from "react";

/**
 * Browser-only helper for remembering a SKILL-UP "register now, pay later"
 * submission so returning visitors can be sent to the payment details page.
 *
 * The value never leaves the visitor's browser; it is read by client
 * components only after mount.
 */

export const SKILL_UP_PAY_LATER_KEY = "oytf.skill-up.pay-later";

const SKILL_UP_PAY_LATER_EVENT = "oytf:skill-up-pay-later";

const CHECKING_SNAPSHOT = "__oytf-skill-up-checking__";

export type SkillUpPayLater = {
  id: string;
  email: string;
  fullName: string;
  savedAt: string;
  track?: string;
};

function isPayLater(value: unknown): value is SkillUpPayLater {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    /^\d+$/.test(record.id) &&
    typeof record.email === "string" &&
    record.email.length > 0 &&
    typeof record.fullName === "string" &&
    typeof record.savedAt === "string"
  );
}

function parseSkillUpPayLater(raw: string | null): SkillUpPayLater | null {
  if (!raw) return null;

  try {
    const parsed: unknown = JSON.parse(raw);
    return isPayLater(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readRawSnapshot(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage.getItem(SKILL_UP_PAY_LATER_KEY);
  } catch {
    return null;
  }
}

function subscribeToPayLater(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === SKILL_UP_PAY_LATER_KEY) {
      callback();
    }
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(SKILL_UP_PAY_LATER_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(SKILL_UP_PAY_LATER_EVENT, callback);
  };
}

export function useSkillUpPayLater(): {
  ready: boolean;
  pending: SkillUpPayLater | null;
} {
  const raw = useSyncExternalStore(
    subscribeToPayLater,
    readRawSnapshot,
    () => CHECKING_SNAPSHOT,
  );

  return useMemo(() => {
    if (raw === CHECKING_SNAPSHOT) {
      return { ready: false, pending: null };
    }
    return { ready: true, pending: parseSkillUpPayLater(raw) };
  }, [raw]);
}

export function saveSkillUpPayLater(pending: SkillUpPayLater): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      SKILL_UP_PAY_LATER_KEY,
      JSON.stringify(pending),
    );
    window.dispatchEvent(new Event(SKILL_UP_PAY_LATER_EVENT));
  } catch {
    // Storage can be unavailable in private mode; the registration itself
    // still succeeds, the visitor just will not be redirected later.
  }
}

export function clearSkillUpPayLater(): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(SKILL_UP_PAY_LATER_KEY);
    window.dispatchEvent(new Event(SKILL_UP_PAY_LATER_EVENT));
  } catch {
    // Ignore storage failures.
  }
}
