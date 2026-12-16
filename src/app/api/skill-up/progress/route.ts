import { readBearerToken, verifyLearnerPass } from "@/lib/skill-up-progress-token";
import {
  SKILL_UP_PROGRESS_VIDEO,
  isAllowedProgressVideoType,
  sanitizeProgressFileName,
} from "@/lib/skill-up-progress";
import {
  deleteProgressSubmission,
  listProgressSubmissions,
  progressPrefixFor,
  saveProgressSubmission,
  signProgressVideo,
} from "@/lib/skill-up-progress-store";

async function withSignedVideos(entries: Awaited<ReturnType<typeof listProgressSubmissions>>) {
  return Promise.all(
    entries.map(async (entry) => ({
      ...entry,
      videoUrl: await signProgressVideo(entry.video.key),
    })),
  );
}

function unauthorized() {
  return Response.json(
    { error: "Your dashboard session has expired. Please register and pay again." },
    { status: 401 },
  );
}

export async function GET(request: Request) {
  const claims = verifyLearnerPass(
    readBearerToken(request.headers.get("authorization")),
  );
  if (!claims) return unauthorized();

  try {
    const entries = await listProgressSubmissions(
      progressPrefixFor(claims.id),
    );
    return Response.json({ ok: true, entries: await withSignedVideos(entries) });
  } catch (error) {
    console.error("Failed to list Skill-Up progress submissions:", error);
    return Response.json(
      { error: "We could not load your progress submissions." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const claims = verifyLearnerPass(
    readBearerToken(request.headers.get("authorization")),
  );
  if (!claims) return unauthorized();

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawNote = form.get("note");
  const note =
    typeof rawNote === "string" ? rawNote.trim().slice(0, 5000) : "";

  if (!note) {
    return Response.json(
      {
        error: "Write a short note about your progress.",
        errors: { note: "This field is required." },
      },
      { status: 400 },
    );
  }
  if (rawNote && typeof rawNote === "string" && rawNote.trim().length > SKILL_UP_PROGRESS_VIDEO.noteMaxLength) {
    return Response.json(
      {
        error: `Keep your progress note under ${SKILL_UP_PROGRESS_VIDEO.noteMaxLength} characters.`,
        errors: {
          note: `Use fewer than ${SKILL_UP_PROGRESS_VIDEO.noteMaxLength} characters.`,
        },
      },
      { status: 400 },
    );
  }

  const video = form.get("video");
  if (!video || typeof video === "string" || video.size === 0) {
    return Response.json(
      {
        error: "Please upload a video of your progress.",
        errors: { video: "Choose a video file." },
      },
      { status: 400 },
    );
  }

  if (!isAllowedProgressVideoType(video.type)) {
    return Response.json(
      {
        error: "That video format is not supported.",
        errors: { video: "Upload an MP4, WebM, MOV, MKV or AVI video." },
      },
      { status: 400 },
    );
  }

  if (video.size > SKILL_UP_PROGRESS_VIDEO.maxBytes) {
    return Response.json(
      {
        error: `Your video is too large. The maximum size is ${SKILL_UP_PROGRESS_VIDEO.maxLabel}.`,
        errors: {
          video: `Upload a video smaller than ${SKILL_UP_PROGRESS_VIDEO.maxLabel}.`,
        },
      },
      { status: 400 },
    );
  }

  try {
    const entry = await saveProgressSubmission({
      claims,
      note,
      video,
      videoMimeType: video.type,
      videoFileName: sanitizeProgressFileName(video.name),
    });

    return Response.json(
      {
        ok: true,
        entry: { ...entry, videoUrl: await signProgressVideo(entry.video.key) },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save Skill-Up progress submission:", error);
    return Response.json(
      { error: "We could not save your progress. Please try again." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const claims = verifyLearnerPass(
    readBearerToken(request.headers.get("authorization")),
  );
  if (!claims) return unauthorized();

  let body: { id?: unknown };
  try {
    body = (await request.json()) as { id?: unknown };
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) {
    return Response.json(
      { error: "Choose a progress update to delete." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteProgressSubmission({
      registrationId: claims.id,
      id,
    });

    if (!deleted) {
      return Response.json(
        { error: "That progress update no longer exists." },
        { status: 404 },
      );
    }

    return Response.json({ ok: true, deleted: id });
  } catch (error) {
    console.error("Failed to delete Skill-Up progress submission:", error);
    return Response.json(
      { error: "We could not delete that progress update. Please try again." },
      { status: 500 },
    );
  }
}
