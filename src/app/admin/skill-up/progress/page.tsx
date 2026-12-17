import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import AdminProgressDeleteButton from "@/components/AdminProgressDeleteButton";
import {
  ADMIN_COOKIE,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { SKILL_UP_OPTIONS } from "@/lib/skill-up";
import {
  listProgressSubmissions,
  signProgressVideo,
} from "@/lib/skill-up-progress-store";
import { formatVideoBytes } from "@/lib/skill-up-progress";

export const metadata: Metadata = {
  title: "SKILL-UP Learner Progress | Ogbor Youth Tech Fest",
  description: "Review notes and progress videos submitted by paid learners.",
  robots: { index: false, follow: false },
};

type ProgressSearchParams = {
  course?: string | string[] | undefined;
};

function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

function courseFromParam(value: string | string[] | undefined): string {
  return typeof value === "string" ? value.trim() : "";
}

async function AdminProgressContent({
  searchParams,
}: {
  searchParams: Promise<ProgressSearchParams>;
}) {
  await connection();

  const cookieStore = await cookies();
  const authenticated = isAdminConfigured()
    ? isAdminAuthenticated(cookieStore.get(ADMIN_COOKIE)?.value)
    : false;

  if (!authenticated) {
    return (
      <div className="oytf-admin-state">
        <div className="oytf-admin-login">
          <span>ADMIN ACCESS</span>
          <h2>Sign in required</h2>
          <p>Sign in to the admin dashboard before reviewing learner progress.</p>
          <Link href="/admin" className="oytf-button">
            GO TO ADMIN SIGN IN <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    );
  }

  let rows: Awaited<ReturnType<typeof listProgressSubmissions>> = [];
  let error = "";

  try {
    rows = await listProgressSubmissions();
  } catch (caught) {
    console.error("Failed to list Skill-Up progress for admin:", caught);
    error = "We could not load learner progress submissions.";
  }

  const knownCourses: string[] = [...SKILL_UP_OPTIONS.tracks];
  const extraCourses = Array.from(
    new Set(
      rows
        .map((entry) => entry.track.trim())
        .filter((track) => track && !knownCourses.includes(track)),
    ),
  );
  const courses = [...knownCourses, ...extraCourses];

  const counts = new Map<string, number>();
  for (const entry of rows) {
    const track = entry.track.trim();
    if (!track) continue;
    counts.set(track, (counts.get(track) ?? 0) + 1);
  }

  const requestedCourse = courseFromParam((await searchParams).course);
  const selectedCourse = courses.includes(requestedCourse)
    ? requestedCourse
    : "";
  const courseRows = selectedCourse
    ? rows.filter((entry) => entry.track.trim() === selectedCourse)
    : [];

  const entries = selectedCourse
    ? await Promise.all(
        courseRows.map(async (entry) => ({
          ...entry,
          videoUrl: await signProgressVideo(entry.video.key).catch(() => ""),
        })),
      )
    : [];

  return (
    <div className="oytf-admin-main">
      <div className="oytf-admin-stats">
        <div>
          <strong>{rows.length}</strong>
          <span>Progress submissions</span>
          <small>Notes and videos from paid learners</small>
        </div>
        <div>
          <strong>{courses.length}</strong>
          <span>Courses</span>
          <small>Select a course to review its progress</small>
        </div>
        <div>
          <strong>{entries.length}</strong>
          <span>{selectedCourse ? "In this course" : "No course selected"}</span>
          <small>{selectedCourse || "Choose a course below"}</small>
        </div>
      </div>

      {error && (
        <div className="mt-6 border-l-4 border-red-700 bg-red-50 p-4 font-hero text-sm text-red-700">
          {error}
        </div>
      )}

      {!selectedCourse ? (
        <section className="oytf-admin-sheet" style={{ marginTop: 24 }}>
          <div className="oytf-admin-sheet-bar">
            <span>CHOOSE A COURSE</span>
            <span>Progress is grouped by course</span>
          </div>

          <div className="p-5">
            <p className="m-0 max-w-2xl font-hero text-sm leading-relaxed text-brand-ink/70">
              Select the course you want to review. Progress notes and videos
              are only shown after a course is selected.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {courses.map((course) => {
                const count = counts.get(course) ?? 0;
                return (
                  <Link
                    key={course}
                    href={`/admin/skill-up/progress?course=${encodeURIComponent(course)}`}
                    className="flex min-h-[132px] flex-col gap-2 border border-brand-ink/20 bg-white p-4 shadow-[4px_4px_0_#00592D] transition-colors hover:border-brand-forest hover:bg-brand-forest/5"
                  >
                    <span className="text-[9px] font-black uppercase tracking-[0.14em] text-brand-muted">
                      Course
                    </span>
                    <strong className="font-display text-lg font-black leading-tight tracking-tight text-brand-ink">
                      {course}
                    </strong>
                    <span className="mt-auto text-[11px] font-bold text-brand-muted">
                      {count} submission{count === 1 ? "" : "s"} · open progress
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-b border-brand-ink/15 pb-4">
            <div>
              <p className="m-0 text-[9px] font-black uppercase tracking-[0.14em] text-brand-muted">
                Course progress
              </p>
              <h2 className="m-0 font-display text-2xl font-black uppercase tracking-tight text-brand-ink sm:text-3xl">
                {selectedCourse}
              </h2>
            </div>
            <Link
              href="/admin/skill-up/progress"
              className="font-hero text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-forest underline decoration-brand-forest/30 underline-offset-4 transition-colors hover:text-brand-ink"
            >
              ← Choose another course
            </Link>
          </div>

          <div
            className="oytf-admin-sheet oytf-admin-sheet--attendee"
            style={{ marginTop: 24 }}
          >
            <div className="oytf-admin-sheet-bar">
              <span>{selectedCourse.toUpperCase()} PROGRESS</span>
              <span>
                {entries.length} submission{entries.length === 1 ? "" : "s"}
              </span>
            </div>

            {entries.length === 0 ? (
              <p className="oytf-admin-empty">
                No progress submissions in this course yet.
              </p>
            ) : (
              <div className="grid gap-5 p-5 lg:grid-cols-2">
                {entries.map((entry) => (
                  <article
                    key={entry.id}
                    className="border-2 border-brand-ink/20 bg-brand-paper p-5 font-hero shadow-[5px_5px_0_#00592D]"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <strong className="font-display text-lg font-black uppercase tracking-tight text-brand-ink">
                          {entry.fullName || "Skill-Up learner"}
                        </strong>
                        <p className="mt-1 text-xs text-brand-muted">
                          {entry.email}
                          {entry.track ? ` · ${entry.track}` : ""}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-wide text-brand-forest">
                        {formatDate(entry.createdAt)}
                      </span>
                    </div>

                    <p className="mt-4 whitespace-pre-wrap border-l-4 border-brand-sun pl-4 text-sm leading-relaxed text-brand-ink/80">
                      {entry.note}
                    </p>

                    {entry.videoUrl ? (
                      <video
                        controls
                        preload="metadata"
                        src={entry.videoUrl}
                        className="mt-4 w-full border border-brand-ink/20 bg-brand-ink"
                      >
                        Your browser does not support embedded video.{" "}
                        <a
                          href={entry.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open the video
                        </a>
                        .
                      </video>
                    ) : (
                      <p className="mt-4 text-xs font-bold text-red-700">
                        This video link has expired. Reload the page to get a
                        fresh link.
                      </p>
                    )}

                    <p className="mt-3 text-[11px] text-brand-muted">
                      {entry.video.fileName} ·{" "}
                      {formatVideoBytes(entry.video.size)} · Registration #
                      {entry.registrationId}
                    </p>

                    <AdminProgressDeleteButton
                      id={entry.id}
                      registrationId={entry.registrationId}
                      learnerName={entry.fullName}
                    />
                  </article>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default function AdminProgressPage({
  searchParams,
}: {
  searchParams: Promise<ProgressSearchParams>;
}) {
  return (
    <main className="min-h-screen bg-brand-sun font-hero text-brand-ink">
      <header className="flex flex-wrap items-center justify-between gap-5 border-b border-brand-ink/15 px-[4%] py-3.5 xl:px-[max(4%,calc((100%-1400px)/2))]">
        <strong className="font-hero text-[18px] uppercase tracking-[-0.06em]">
          OGBOR <span className="text-brand-forest">YOUTH TECH FEST</span>
        </strong>
        <nav className="flex flex-wrap items-center gap-[18px] text-[11px] font-extrabold uppercase text-brand-ink/60">
          <Link className="transition-colors hover:text-brand-forest" href="/">
            Home
          </Link>
          <Link className="transition-colors hover:text-brand-forest" href="/admin">
            Admin
          </Link>
          <Link
            className="transition-colors hover:text-brand-forest"
            href="/admin/skill-up"
          >
            Skill-Up registrations
          </Link>
        </nav>
      </header>

      <Suspense
        fallback={
          <div className="oytf-admin-state">Loading learner progress…</div>
        }
      >
        <AdminProgressContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
