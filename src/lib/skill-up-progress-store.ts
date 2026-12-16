import { randomUUID } from "node:crypto";
import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import type { LearnerClaims } from "@/lib/skill-up-progress-token";
import {
  progressVideoExtension,
  sanitizeProgressFileName,
  type ProgressEntry,
} from "@/lib/skill-up-progress";

/**
 * Private Neon Object Storage store for paid-learner progress submissions.
 * Each learner gets a prefix keyed by their registration id; the signed pass
 * is verified before that prefix is ever used.
 */

const BUCKET = "uploads";
const ROOT_PREFIX = "skill-up/progress/";

type StoredProgressEntry = Omit<ProgressEntry, "videoUrl">;

function getFiles(): Files {
  return new Files({ adapter: neon({ bucket: BUCKET }) });
}

export function progressPrefixFor(registrationId: string): string {
  return `${ROOT_PREFIX}${registrationId}/`;
}

function isStoredEntry(value: unknown): value is StoredProgressEntry {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  const video = record.video;

  return (
    typeof record.id === "string" &&
    typeof record.registrationId === "string" &&
    typeof record.fullName === "string" &&
    typeof record.email === "string" &&
    typeof record.track === "string" &&
    typeof record.note === "string" &&
    typeof record.createdAt === "string" &&
    Boolean(video) &&
    typeof video === "object" &&
    !Array.isArray(video) &&
    typeof (video as Record<string, unknown>).key === "string" &&
    typeof (video as Record<string, unknown>).fileName === "string" &&
    typeof (video as Record<string, unknown>).mimeType === "string" &&
    typeof (video as Record<string, unknown>).size === "number"
  );
}

async function listKeys(prefix: string): Promise<string[]> {
  const files = getFiles();
  const keys: string[] = [];
  let cursor: string | undefined;

  do {
    const page = await files.list({ prefix, cursor });
    for (const item of page.items) {
      if (item.key.endsWith(".json")) keys.push(item.key);
    }
    cursor = page.cursor;
  } while (cursor);

  return keys;
}

async function listEntryKeys(
  prefix: string,
  entryPrefix: string,
): Promise<string[]> {
  const files = getFiles();
  const keys: string[] = [];
  let cursor: string | undefined;

  do {
    const page = await files.list({ prefix, cursor });
    for (const item of page.items) {
      if (item.key.startsWith(entryPrefix)) keys.push(item.key);
    }
    cursor = page.cursor;
  } while (cursor);

  return keys;
}

export async function saveProgressSubmission({
  claims,
  note,
  video,
  videoMimeType,
  videoFileName,
}: {
  claims: LearnerClaims;
  note: string;
  video: Blob;
  videoMimeType: string;
  videoFileName: string;
}): Promise<ProgressEntry> {
  const files = getFiles();
  const id = randomUUID();
  const prefix = progressPrefixFor(claims.id);
  const extension = progressVideoExtension(videoMimeType);
  const videoKey = `${prefix}${id}.${extension}`;
  const noteKey = `${prefix}${id}.json`;

  const entry: StoredProgressEntry = {
    id,
    registrationId: claims.id,
    fullName: claims.fullName,
    email: claims.email,
    track: claims.track,
    note,
    video: {
      key: videoKey,
      fileName: sanitizeProgressFileName(videoFileName),
      mimeType: videoMimeType,
      size: video.size,
    },
    createdAt: new Date().toISOString(),
  };

  await files.upload(videoKey, video, { contentType: videoMimeType });

  try {
    await files.upload(noteKey, JSON.stringify(entry), {
      contentType: "application/json",
    });
  } catch (error) {
    await files.delete(videoKey).catch(() => {});
    throw error;
  }

  return entry;
}

export async function listProgressSubmissions(
  prefix = ROOT_PREFIX,
): Promise<ProgressEntry[]> {
  const files = getFiles();
  const keys = await listKeys(prefix);

  const entries = await Promise.all(
    keys.map(async (key) => {
      try {
        const stored = await files.download(key);
        const text = await stored.text();
        const parsed: unknown = JSON.parse(text);
        return isStoredEntry(parsed) ? (parsed as ProgressEntry) : null;
      } catch {
        return null;
      }
    }),
  );

  return entries
    .filter((entry): entry is ProgressEntry => entry !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function signProgressVideo(
  key: string,
  expiresIn = 3600,
): Promise<string> {
  return getFiles().url(key, { expiresIn });
}

/**
 * Permanently removes a progress update: the note JSON and the uploaded video
 * object. Returns false when there is nothing left to delete.
 */
export async function deleteProgressSubmission({
  registrationId,
  id,
}: {
  registrationId: string;
  id: string;
}): Promise<boolean> {
  if (!/^\d+$/.test(registrationId) || !/^[a-zA-Z0-9-]{8,64}$/.test(id)) {
    return false;
  }

  const files = getFiles();
  const prefix = progressPrefixFor(registrationId);
  const noteKey = `${prefix}${id}.json`;
  const keys = new Set<string>();

  try {
    const stored = await files.download(noteKey);
    const parsed: unknown = JSON.parse(await stored.text());
    keys.add(noteKey);
    if (isStoredEntry(parsed) && parsed.video.key.startsWith(prefix)) {
      keys.add(parsed.video.key);
    }
  } catch {
    // The note may already be gone; the prefix scan below still removes any
    // video object that belongs to this update.
  }

  for (const key of await listEntryKeys(prefix, `${prefix}${id}.`)) {
    keys.add(key);
  }

  if (keys.size === 0) return false;

  const result = await files.delete([...keys]);
  if (result.errors && result.errors.length > 0) {
    console.error(
      "Failed to delete Skill-Up progress objects:",
      result.errors,
    );
    throw new Error("Some progress files could not be deleted.");
  }

  return result.results.length > 0;
}
