"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLearnerSession } from "@/lib/learner-session";
import { SKILL_UP_WHATSAPP_URL } from "@/lib/skill-up";
import {
  SKILL_UP_PROGRESS_VIDEO,
  formatVideoBytes,
  isAllowedProgressVideoType,
  type ProgressEntry,
} from "@/lib/skill-up-progress";

const FIELD_CLASS =
  "w-full rounded-none border border-brand-ink/25 bg-brand-paper px-4 py-3.5 font-rounded text-sm leading-relaxed text-brand-ink outline-none placeholder:text-brand-ink/40 transition-all focus:border-brand-forest focus:ring-4 focus:ring-brand-forest/15";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink bg-brand-ink px-8 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-paper !no-underline transition-all hover:bg-brand-forest hover:!text-brand-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest disabled:cursor-wait disabled:opacity-60";

const OUTLINE_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink/25 bg-transparent px-6 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-ink !no-underline transition-all hover:border-brand-forest hover:bg-brand-forest/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest";

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export default function SkillUpProgressDashboard() {
  const { ready, session } = useLearnerSession();
  const [entries, setEntries] = useState<ProgressEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [note, setNote] = useState("");
  const [video, setVideo] = useState<File | null>(null);
  const [videoError, setVideoError] = useState("");
  const [noteError, setNoteError] = useState("");
  const [serverError, setServerError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState("");
  const [deleteTargetId, setDeleteTargetId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const videoInputRef = useRef<HTMLInputElement>(null);

  const loadEntries = useCallback(async () => {
    if (!session?.token) return;

    try {
      const response = await fetch("/api/skill-up/progress", {
        headers: { Authorization: `Bearer ${session.token}` },
      });
      const result = (await response.json()) as {
        ok?: boolean;
        entries?: ProgressEntry[];
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setLoadError(
          result.error ?? "We could not load your progress submissions.",
        );
        return;
      }

      setEntries(result.entries ?? []);
      setLoadError("");
    } catch {
      setLoadError(
        "We could not reach the server. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, [session]);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;

    async function load() {
      if (!session?.token) {
        if (!cancelled) setLoading(false);
        return;
      }
      await loadEntries();
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [ready, session, loadEntries]);

  const handleVideoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setVideo(null);
      setVideoError("");
      return;
    }

    if (!isAllowedProgressVideoType(file.type)) {
      setVideo(null);
      setVideoError("Upload an MP4, WebM, MOV, MKV or AVI video.");
      event.target.value = "";
      return;
    }

    if (file.size > SKILL_UP_PROGRESS_VIDEO.maxBytes) {
      setVideo(null);
      setVideoError(
        `That file is too large. The maximum size is ${SKILL_UP_PROGRESS_VIDEO.maxLabel}.`,
      );
      event.target.value = "";
      return;
    }

    setVideo(file);
    setVideoError("");
    setServerError("");
    setSavedMessage("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!session?.token) return;

    const cleanNote = note.trim();
    setNoteError("");
    setVideoError("");
    setServerError("");
    setSavedMessage("");

    if (!cleanNote) {
      setNoteError("Write a short note about what you have learned.");
      return;
    }
    if (cleanNote.length > SKILL_UP_PROGRESS_VIDEO.noteMaxLength) {
      setNoteError(
        `Keep your note under ${SKILL_UP_PROGRESS_VIDEO.noteMaxLength} characters.`,
      );
      return;
    }
    if (!video) {
      setVideoError("Choose a video of your progress.");
      window.requestAnimationFrame(() => {
        videoInputRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
      return;
    }

    setSaving(true);

    const formData = new FormData();
    formData.append("note", cleanNote);
    formData.append("video", video);

    try {
      const response = await fetch("/api/skill-up/progress", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.token}` },
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        entry?: ProgressEntry;
        error?: string;
        errors?: { note?: string; video?: string };
      };

      if (!response.ok || !result.ok) {
        if (result.errors?.note) setNoteError(result.errors.note);
        if (result.errors?.video) setVideoError(result.errors.video);
        setServerError(
          result.error ?? "We could not save your progress. Please try again.",
        );
        return;
      }

      setNote("");
      setVideo(null);
      if (videoInputRef.current) videoInputRef.current.value = "";
      setSavedMessage("Your progress update has been saved.");
      await loadEntries();
    } catch {
      setServerError(
        "We could not reach the server. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (entry: ProgressEntry) => {
    if (!session?.token) return;

    setDeletingId(entry.id);
    setDeleteError("");

    try {
      const response = await fetch("/api/skill-up/progress", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: entry.id }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setDeleteError(
          result.error ?? "We could not delete that progress update.",
        );
        return;
      }

      setEntries((previous) => previous.filter((item) => item.id !== entry.id));
      setDeleteTargetId("");
    } catch {
      setDeleteError(
        "We could not reach the server. Check your connection and try again.",
      );
    } finally {
      setDeletingId("");
    }
  };

  if (!ready || loading) {
    return (
      <div className="mx-auto max-w-3xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12">
        <p className="font-rounded text-sm text-brand-muted">
          Loading your progress dashboard…
        </p>
      </div>
    );
  }
  if (!session) {
    return (
      <div className="mx-auto max-w-2xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12">
        <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
          Learner dashboard
        </span>
        <h1 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-brand-ink sm:text-4xl">
          Your progress <span className="text-brand-forest">lives here.</span>
        </h1>
        <p className="mt-5 font-rounded text-sm leading-relaxed text-brand-muted">
          This dashboard is available to learners whose SKILL-UP payment receipt
          has been received. Open it from the confirmation link shown after you
          upload your receipt, or register on this browser again.
        </p>
        <div className="mt-7 flex flex-col gap-3.5 sm:flex-row">
          <Link href="/skill-up/register" className={PRIMARY_BUTTON}>
            Register for Skill-Up <span aria-hidden="true">→</span>
          </Link>
          <Link href="/skill-up/payment" className={OUTLINE_BUTTON}>
            Upload payment receipt
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="border border-brand-ink bg-brand-paper p-6 shadow-[8px_8px_0_#00592D] sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-ink/15 pb-6">
          <div>
            <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
              Paid learner dashboard
            </span>
            <h1 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-brand-ink sm:text-4xl">
              Welcome back,{" "}
              <span className="text-brand-forest">
                {session.fullName.trim().split(/\s+/)[0] || "learner"}.
              </span>
            </h1>
            <p className="mt-3 font-rounded text-sm leading-relaxed text-brand-muted">
              {session.track ? `${session.track} track · ` : ""}
              {session.email}
            </p>
          </div>
          <div className="border-2 border-brand-forest bg-brand-forest/5 px-5 py-4 text-center">
            <strong className="block font-display text-3xl font-black text-brand-forest">
              {entries.length}
            </strong>
            <span className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
              Updates submitted
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 border border-brand-forest/20 bg-brand-forest/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0 font-rounded text-xs leading-relaxed text-brand-ink/80">
            Join the official Skill-Up WhatsApp group for training updates and
            payment confirmation.
          </p>
          <a
            href={SKILL_UP_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 border border-brand-forest px-4 py-2.5 font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] !text-brand-forest !no-underline transition-colors hover:bg-brand-forest hover:!text-brand-paper"
          >
            Join WhatsApp group <span aria-hidden="true">↗</span>
          </a>
        </div>

        <form className="mt-7 space-y-7" onSubmit={handleSubmit} noValidate>
          <div>
            <label
              htmlFor="progress-note"
              className="font-display text-base font-extrabold tracking-tight text-brand-ink sm:text-lg"
            >
              What did you learn or practise?{" "}
              <span className="ml-0.5 text-brand-forest" aria-hidden="true">
                *
              </span>
            </label>
            <p className="mt-1.5 font-rounded text-xs leading-relaxed text-brand-muted">
              Write a short update about your studies. Up to{" "}
              {SKILL_UP_PROGRESS_VIDEO.noteMaxLength} characters.
            </p>
            <textarea
              id="progress-note"
              name="note"
              rows={6}
              value={note}
              maxLength={SKILL_UP_PROGRESS_VIDEO.noteMaxLength}
              aria-invalid={Boolean(noteError)}
              aria-describedby={noteError ? "progress-note-error" : undefined}
              placeholder="For example: I practised building a landing page and learned how to layout a responsive grid…"
              className={`mt-4 ${FIELD_CLASS} resize-y`}
              onChange={(event) => {
                setNote(event.target.value);
                setNoteError("");
                setServerError("");
                setSavedMessage("");
              }}
            />
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
              <span className="font-rounded text-[11px] text-brand-muted">
                {note.length}/{SKILL_UP_PROGRESS_VIDEO.noteMaxLength}
              </span>
              {noteError && (
                <p
                  className="font-rounded text-xs font-bold text-red-700"
                  id="progress-note-error"
                  role="alert"
                >
                  {noteError}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="progress-video"
              className="font-display text-base font-extrabold tracking-tight text-brand-ink sm:text-lg"
            >
              Upload your progress video{" "}
              <span className="ml-0.5 text-brand-forest" aria-hidden="true">
                *
              </span>
            </label>
            <p className="mt-1.5 font-rounded text-xs leading-relaxed text-brand-muted">
              Record a short video showing what you practised. MP4, WebM, MOV,
              MKV or AVI. Maximum {SKILL_UP_PROGRESS_VIDEO.maxLabel}.
            </p>
            <input
              ref={videoInputRef}
              id="progress-video"
              name="video"
              type="file"
              accept="video/mp4,video/webm,video/quicktime,video/x-matroska,video/x-msvideo"
              aria-invalid={Boolean(videoError)}
              aria-describedby={videoError ? "progress-video-error" : undefined}
              className="mt-4 block w-full cursor-pointer border border-dashed border-brand-ink/35 bg-brand-paper px-4 py-4 font-rounded text-xs font-bold text-brand-ink file:mr-4 file:cursor-pointer file:border-0 file:bg-brand-ink file:px-4 file:py-2.5 file:font-rounded file:text-[10px] file:font-extrabold file:uppercase file:tracking-[0.12em] file:text-brand-paper hover:file:bg-brand-forest"
              onChange={handleVideoChange}
            />
            {video && (
              <p className="mt-3 font-rounded text-xs font-bold text-brand-forest">
                <span aria-hidden="true">✓</span> {video.name} ·{" "}
                {formatVideoBytes(video.size)}
              </p>
            )}
            {videoError && (
              <p
                className="mt-2.5 font-rounded text-xs font-bold text-red-700"
                id="progress-video-error"
                role="alert"
              >
                {videoError}
              </p>
            )}
          </div>

          {serverError && (
            <div
              className="border-l-4 border-red-700 bg-red-50 p-4"
              role="alert"
            >
              <p className="font-rounded text-xs font-bold leading-relaxed text-red-700">
                {serverError}
              </p>
            </div>
          )}
          {savedMessage && (
            <div
              className="border-l-4 border-brand-forest bg-brand-forest/5 p-4"
              role="status"
            >
              <p className="font-rounded text-xs font-bold leading-relaxed text-brand-forest">
                {savedMessage}
              </p>
            </div>
          )}

          <div className="flex flex-col gap-4 border-t border-brand-ink/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              className={PRIMARY_BUTTON}
              disabled={saving}
            >
              {saving ? "Saving update…" : "Submit progress update"}
              <span aria-hidden="true">{saving ? "⏳" : "→"}</span>
            </button>
            <p className="max-w-sm font-rounded text-xs leading-relaxed text-brand-muted">
              Only you and the Skill-Up organisers can see what you submit here.
            </p>
          </div>
        </form>
      </section>

      <section className="border border-brand-ink bg-brand-paper p-6 shadow-[8px_8px_0_#00592D] sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-ink/15 pb-5">
          <h2 className="font-display text-2xl font-black uppercase tracking-tight text-brand-ink">
            My progress updates
          </h2>
          <span className="font-rounded text-[11px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
            {entries.length} submission{entries.length === 1 ? "" : "s"}
          </span>
        </div>

        {loadError && (
          <div
            className="mt-6 border-l-4 border-red-700 bg-red-50 p-4"
            role="alert"
          >
            <p className="font-rounded text-xs font-bold leading-relaxed text-red-700">
              {loadError}
            </p>
          </div>
        )}

        {deleteError && (
          <div
            className="mt-6 border-l-4 border-red-700 bg-red-50 p-4"
            role="alert"
          >
            <p className="font-rounded text-xs font-bold leading-relaxed text-red-700">
              {deleteError}
            </p>
          </div>
        )}

        {entries.length === 0 ? (
          <p className="mt-6 font-rounded text-sm leading-relaxed text-brand-muted">
            You have not submitted a progress update yet. Write a note and upload
            your first video above.
          </p>
        ) : (
          <div className="mt-6 space-y-6">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="border-2 border-brand-ink/15 bg-brand-sun/10 p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-rounded text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-forest">
                    {formatDate(entry.createdAt)}
                  </span>
                  <a
                    href={entry.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-rounded text-[11px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/60 underline decoration-current underline-offset-4 transition-colors hover:text-brand-forest"
                  >
                    Open video ↗
                  </a>
                </div>
                <p className="mt-3 whitespace-pre-wrap font-rounded text-sm leading-relaxed text-brand-ink">
                  {entry.note}
                </p>
                {entry.videoUrl && (
                  <video
                    controls
                    preload="metadata"
                    src={entry.videoUrl}
                    className="mt-5 w-full border border-brand-ink/20 bg-brand-ink"
                  >
                    Your browser does not support embedded video. Use the
                    “Open video” link above.
                  </video>
                )}
                <p className="mt-3 font-rounded text-[11px] text-brand-muted">
                  {entry.video.fileName} · {formatVideoBytes(entry.video.size)}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-brand-ink/10 pt-4">
                  <p className="m-0 font-rounded text-[11px] text-brand-muted">
                    Deleting removes the note and video permanently.
                  </p>
                  {deleteTargetId === entry.id ? (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-rounded text-[11px] font-bold text-red-700">
                        Delete this update?
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(entry)}
                        disabled={deletingId === entry.id}
                        className="inline-flex items-center justify-center border border-red-700 bg-red-700 px-4 py-2 font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
                      >
                        {deletingId === entry.id ? "Deleting…" : "Yes, delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTargetId("")}
                        disabled={deletingId === entry.id}
                        className="inline-flex items-center justify-center border border-brand-ink/25 px-4 py-2 font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70 transition-colors hover:border-brand-ink hover:text-brand-ink disabled:opacity-60"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setDeleteError("");
                        setDeleteTargetId(entry.id);
                      }}
                      className="inline-flex items-center justify-center border border-red-700/40 px-4 py-2 font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white"
                    >
                      Delete update
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
