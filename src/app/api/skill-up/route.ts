import { getPool, isDatabaseConfigured } from "@/lib/db";
import { issueLearnerPass } from "@/lib/skill-up-progress-token";
import {
  SKILL_UP_RECEIPT,
  isAllowedReceiptType,
  sanitizeReceiptFileName,
  validateSkillUpForm,
} from "@/lib/skill-up";

type ReceiptUpload = {
  data: Buffer;
  name: string;
  type: string;
};

export async function POST(request: Request) {
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const payload: Record<string, string> = {};
  for (const [key, value] of form.entries()) {
    if (typeof value === "string") payload[key] = value;
  }

  const result = validateSkillUpForm(payload);
  if (!result.ok) {
    return Response.json(
      { error: "Some answers need your attention.", errors: result.errors },
      { status: 400 },
    );
  }

  const {
    fullName,
    whatsapp,
    email,
    residence,
    otherResidence,
    track,
    additionalInfo,
    paymentChoice,
  } = result.data;

  let receipt: ReceiptUpload | null = null;

  if (paymentChoice === "pay_now") {
    const file = form.get("receipt");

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

    receipt = {
      data: Buffer.from(await file.arrayBuffer()),
      name: sanitizeReceiptFileName(file.name),
      type: file.type,
    };
  }

  if (!isDatabaseConfigured()) {
    return Response.json(
      { error: "Registration is not configured yet. Please try again later." },
      { status: 503 },
    );
  }

  try {
    const inserted = await getPool().query<{
      id: string;
      track: string;
    }>(
      `INSERT INTO skill_up_registrations
        (full_name, whatsapp, email, residence, other_residence, track,
         additional_info, payment_choice, receipt_file_name,
         receipt_mime_type, receipt_data, receipt_uploaded_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING id, track`,
      [
        fullName,
        whatsapp,
        email,
        residence,
        residence === "Other" ? otherResidence : "",
        track,
        additionalInfo,
        paymentChoice,
        receipt?.name ?? "",
        receipt?.type ?? "",
        receipt?.data ?? null,
        receipt ? new Date() : null,
      ],
    );

    const registrationId = String(inserted.rows[0]?.id ?? "");
    const finalTrack = inserted.rows[0]?.track ?? track;
    const learnerToken = receipt
      ? issueLearnerPass({
          id: registrationId,
          email,
          fullName,
          track: finalTrack,
          paidAt: new Date().toISOString(),
        })
      : null;

    return Response.json(
      {
        ok: true,
        id: registrationId || null,
        track: finalTrack,
        receiptUploaded: Boolean(receipt),
        learnerToken,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Failed to save Skill-Up registration:", error);
    return Response.json(
      { error: "We could not save your registration. Please try again." },
      { status: 500 },
    );
  }
}
