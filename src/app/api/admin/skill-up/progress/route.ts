import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  isAdminAuthenticated,
  isAdminConfigured,
} from "@/lib/admin-auth";
import { deleteProgressSubmission } from "@/lib/skill-up-progress-store";

type DeleteBody = {
  id?: unknown;
  registrationId?: unknown;
};

/**
 * Permanently removes a learner's progress note and video. Admin-only; the
 * learner-facing equivalent lives at /api/skill-up/progress.
 */
export async function DELETE(request: NextRequest) {
  if (!isAdminConfigured()) {
    return NextResponse.json(
      { error: "Admin access is not configured yet." },
      { status: 503 },
    );
  }

  if (!isAdminAuthenticated(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as DeleteBody | null;
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  const registrationId =
    typeof body?.registrationId === "string" ? body.registrationId.trim() : "";

  if (!id || !registrationId) {
    return NextResponse.json(
      { error: "Choose a progress update to delete." },
      { status: 400 },
    );
  }

  try {
    const deleted = await deleteProgressSubmission({ registrationId, id });

    if (!deleted) {
      return NextResponse.json(
        { error: "That progress update no longer exists." },
        { status: 404 },
      );
    }

    return NextResponse.json({ ok: true, deleted: id });
  } catch (error) {
    console.error("Failed to delete Skill-Up progress submission:", error);
    return NextResponse.json(
      { error: "We could not delete that progress update." },
      { status: 500 },
    );
  }
}
