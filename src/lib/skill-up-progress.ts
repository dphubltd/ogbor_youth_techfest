/**
 * Shared definitions for the paid-learner progress dashboard.
 *
 * Safe to import from both client components and route handlers. No secrets or
 * server-only APIs belong in this file.
 */

export const SKILL_UP_PROGRESS_VIDEO = {
  maxBytes: 100 * 1024 * 1024,
  maxLabel: "100 MB",
  noteMaxLength: 5000,
  allowedTypes: [
    "video/mp4",
    "video/webm",
    "video/quicktime",
    "video/x-matroska",
    "video/x-msvideo",
  ],
} as const;

export type ProgressVideo = {
  key: string;
  fileName: string;
  mimeType: string;
  size: number;
};

export type ProgressEntry = {
  id: string;
  registrationId: string;
  fullName: string;
  email: string;
  track: string;
  note: string;
  video: ProgressVideo;
  createdAt: string;
  videoUrl?: string;
};

export function isAllowedProgressVideoType(type: string): boolean {
  return (SKILL_UP_PROGRESS_VIDEO.allowedTypes as readonly string[]).includes(
    type,
  );
}

export function progressVideoExtension(mimeType: string): string {
  switch (mimeType) {
    case "video/webm":
      return "webm";
    case "video/quicktime":
      return "mov";
    case "video/x-matroska":
      return "mkv";
    case "video/x-msvideo":
      return "avi";
    default:
      return "mp4";
  }
}

export function sanitizeProgressFileName(name: string): string {
  const cleaned = name.replace(/[^\w.() -]+/g, "_").trim();
  return (cleaned || `progress.${progressVideoExtension("video/mp4")}`).slice(
    0,
    200,
  );
}

export function formatVideoBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
