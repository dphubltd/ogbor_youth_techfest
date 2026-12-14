import { getPool, isDatabaseConfigured } from "@/lib/db";
import { issueLearnerPass } from "@/lib/skill-up-progress-token";
import {
  SKILL_UP_RECEIPT,
  isAllowedReceiptType,
  sanitizeReceiptFileName,
} from "@/lib/skill-up";

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const rawId = form.get("id");
  const rawEmail = form.get("email");
  const file = form.get("receipt");

  if (typeof rawId !== "string" || !/^\d+$/.test(rawId)) {
    return Response.json(
      { error: "We could not identify that registration." },
      { status: 400 },
    );
  }

  const email =
    typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json(
      {
        error: "Enter the email address you used to register.",
        errors: { email: "Enter a valid email address." },
      },
      { status: 400 },
    );
  }

  if (!file || typeof file === "string" || file.size === 0) {
    return Response.json(
      {
        error: "Please upload your payment receipt.",
        errors: { receipt: "Upload a screenshot or PDF of your payment." },
      },
      { status: 400 },
    );
  }

  if (!isAllowedReceiptType(file.type)) {
    return Response.json(
      {
        error: "That receipt file type is not supported.",
        errors: {
          receipt: "Upload a PNG, JPG, WEBP, GIF, HEIC or PDF file.",
        },
      },
      { status: 400 },
    );
  }

  if (file.size > SKILL_UP_RECEIPT.maxBytes) {
    return Response.json(
      {
        error: `Your receipt is too large. The maximum size is ${SKILL_UP_RECEIPT.maxLabel}.`,
        errors: {
          receipt: `Upload a file smaller than ${SKILL_UP_RECEIPT.maxLabel}.`,
        },
      },
      { status: 400 },
    );
  }

  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: "Payment is not configured yet. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const pool = getPool();

    const existing = await pool.query<{
      id: string;
      full_name: string;
      track: string;
      has_receipt: boolean;
    }>(
      `SELECT id, full_name, track, (receipt_data IS NOT NULL) AS has_receipt
       FROM skill_up_registrations
       WHERE id = $1 AND lower(email) = lower($2)`,
      [rawId, email],
    );

    const registration = existing.rows[0];

    if (!registration) {
      return Response.json(
        {
          error:
            "We could not match that email to this registration. Check the email you used and try again.",
          errors: { email: "No registration found with this email." },
        },
        { status: 404 },
      );
    }

    if (registration.has_receipt) {
      return Response.json(
        {
          error:
            "A receipt has already been uploaded for this registration. Contact the organisers if you need to replace it.",
        },
        { status: 409 },
      );
    }

    const fileName = sanitizeReceiptFileName(file.name);
    const mimeType = file.type;
    const data = Buffer.from(await file.arrayBuffer());

    await pool.query(
      `UPDATE skill_up_registrations
       SET payment_choice = 'pay_now',
           receipt_file_name = $2,
           receipt_mime_type = $3,
           receipt_data = $4,
           receipt_uploaded_at = now()
       WHERE id = $1`,
      [rawId, fileName, mimeType, data],
    );

    const learnerToken = issueLearnerPass({
      id: rawId,
      email,
      fullName: registration.full_name,
      track: registration.track,
      paidAt: new Date().toISOString(),
    });

    return Response.json(
      { ok: true, id: rawId, receiptUploaded: true, learnerToken },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to attach Skill-Up receipt:", error);
    return Response.json(
      { error: "We could not save your receipt. Please try again." },
      { status: 500 },
    );
  }
}
