import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed, stateless learner pass issued only after a SKILL-UP payment receipt
 * has been accepted. It lets a paid learner open their own progress dashboard
 * without adding another login system.
 *
 * The signing secret comes from SKILL_UP_PROGRESS_SECRET, falling back to the
 * existing ADMIN_PASSWORD so local and deployed environments keep working
 * without another required variable.
 */

export type LearnerClaims = {
  id: string;
  email: string;
  fullName: string;
  track: string;
  paidAt: string;
};

function getSecret(): string {
  return (
    process.env.SKILL_UP_PROGRESS_SECRET?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    ""
  );
}

export function isLearnerPassConfigured(): boolean {
  return getSecret().length > 0;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

export function issueLearnerPass(claims: LearnerClaims): string | null {
  if (!isLearnerPassConfigured()) return null;

  const payload = Buffer.from(JSON.stringify(claims), "utf8").toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

function isClaims(value: unknown): value is LearnerClaims {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    /^\d+$/.test(record.id) &&
    typeof record.email === "string" &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email) &&
    typeof record.fullName === "string" &&
    typeof record.track === "string" &&
    typeof record.paidAt === "string"
  );
}

export function verifyLearnerPass(token: string | null): LearnerClaims | null {
  if (!token || !isLearnerPassConfigured()) return null;

  const [payload, signature, ...extra] = token.split(".");
  if (!payload || !signature || extra.length > 0) return null;

  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length) return null;
  if (!timingSafeEqual(expected, received)) return null;

  try {
    const decoded = Buffer.from(payload, "base64url").toString("utf8");
    const parsed: unknown = JSON.parse(decoded);
    return isClaims(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function readBearerToken(header: string | null): string | null {
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() ?? null;
}
