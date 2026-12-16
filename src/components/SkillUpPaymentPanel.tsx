"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  SKILL_UP_PAYMENT,
  SKILL_UP_RECEIPT,
  SKILL_UP_WHATSAPP_URL,
  isAllowedReceiptType,
} from "@/lib/skill-up";
import {
  clearSkillUpPayLater,
  useSkillUpPayLater,
} from "@/lib/skill-up-pay-later";
import { saveLearnerSession } from "@/lib/learner-session";

const FIELD_CLASS =
  "w-full rounded-none border border-brand-ink/25 bg-brand-paper px-4 py-3.5 font-rounded text-sm leading-relaxed text-brand-ink outline-none placeholder:text-brand-ink/40 transition-all focus:border-brand-forest focus:ring-4 focus:ring-brand-forest/15";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink bg-brand-ink px-8 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-paper !no-underline transition-all hover:bg-brand-forest hover:!text-brand-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest disabled:cursor-wait disabled:opacity-60";

const OUTLINE_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink/25 bg-transparent px-6 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-ink !no-underline transition-all hover:border-brand-forest hover:bg-brand-forest/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function PaymentDetails() {
  return (
    <div className="border-2 border-brand-ink bg-brand-sun/20 p-6 shadow-[6px_6px_0_#050B06]">
      <dl className="grid gap-5 sm:grid-cols-2">
        <div>
          <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
            Account Number
          </dt>
          <dd className="mt-1 font-display text-2xl font-black tracking-wider text-brand-forest">
            {SKILL_UP_PAYMENT.accountNumber}
          </dd>
        </div>
        <div>
          <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
            Bank
          </dt>
          <dd className="mt-1 font-display text-2xl font-black text-brand-forest">
            {SKILL_UP_PAYMENT.bank}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
            Account Name
          </dt>
          <dd className="mt-1 font-rounded text-base font-bold text-brand-ink">
            {SKILL_UP_PAYMENT.accountName}
          </dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-muted">
            Amount
          </dt>
          <dd className="mt-1 font-display text-3xl font-black text-brand-ink">
            {SKILL_UP_PAYMENT.amount}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function SkillUpPaymentPanel() {
  const router = useRouter();
  const { ready, pending } = useSkillUpPayLater();
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [serverError, setServerError] = useState("");
  const [paidFirstName, setPaidFirstName] = useState("");
  const [paidToken, setPaidToken] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle",
  );
  const receiptInputRef = useRef<HTMLInputElement>(null);

  const email = emailInput ?? pending?.email ?? "";

  const pendingFirstName =
    (pending?.fullName ?? "").trim().split(/\s+/)[0] || "there";

  const firstName = paidFirstName || "there";

  useEffect(() => {
    if (status !== "success" || !paidToken) return;

    const timer = window.setTimeout(() => {
      router.replace("/skill-up/progress");
    }, 4000);

    return () => window.clearTimeout(timer);
  }, [status, paidToken, router]);

  const handleReceiptChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) {
      setReceipt(null);
      setReceiptError("");
      return;
    }

    if (!isAllowedReceiptType(file.type)) {
      setReceipt(null);
      setReceiptError(
        "Upload a PNG, JPG, WEBP, GIF, HEIC or PDF file of your payment receipt.",
      );
      event.target.value = "";
      return;
    }

    if (file.size > SKILL_UP_RECEIPT.maxBytes) {
      setReceipt(null);
      setReceiptError(
        `That file is too large. The maximum size is ${SKILL_UP_RECEIPT.maxLabel}.`,
      );
      event.target.value = "";
      return;
    }

    setReceipt(file);
    setReceiptError("");
    setServerError("");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pending) return;

    setServerError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailError("Enter the email address you used to register.");
      return;
    }
    setEmailError("");

    if (!receipt) {
      setReceiptError("Upload a screenshot or PDF of your payment.");
      window.requestAnimationFrame(() => {
        receiptInputRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
      return;
    }
    setReceiptError("");
    setStatus("submitting");

    const formData = new FormData();
    formData.append("id", pending.id);
    formData.append("email", cleanEmail);
    formData.append("receipt", receipt);

    try {
      const response = await fetch("/api/skill-up/receipt", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        learnerToken?: string | null;
        error?: string;
        errors?: { receipt?: string; email?: string };
      };

      if (!response.ok || !result.ok) {
        if (result.errors?.receipt) setReceiptError(result.errors.receipt);
        if (result.errors?.email) setEmailError(result.errors.email);
        setServerError(
          result.error ?? "Something went wrong. Please try again.",
        );
        setStatus("idle");
        return;
      }

      setPaidFirstName(pendingFirstName);
      if (result.learnerToken) {
        saveLearnerSession({
          token: result.learnerToken,
          id: pending.id,
          email: cleanEmail,
          fullName: pending.fullName,
          track: pending.track ?? "",
        });
        setPaidToken(result.learnerToken);
      }
      clearSkillUpPayLater();
      setStatus("success");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError(
        "We could not reach the server. Check your connection and try again.",
      );
      setStatus("idle");
    }
  };

  const startAnotherRegistration = () => {
    clearSkillUpPayLater();
    router.push("/skill-up/register");
  };

  if (!ready) {
    return (
      <div className="mx-auto max-w-2xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12">
        <p className="font-rounded text-sm text-brand-muted">
          Loading your payment details…
        </p>
      </div>
    );
  }

  if (status === "success") {
    return (
      <div className="mx-auto max-w-2xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12">
        <span className="mb-4 inline-block bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
          Payment receipt received
        </span>
        <h1 className="font-display text-3xl font-black uppercase tracking-tight text-brand-ink sm:text-5xl">
          Thank you, <span className="text-brand-forest">{firstName}.</span>
        </h1>
        <p className="mt-5 font-rounded text-sm leading-relaxed text-brand-muted">
          We have attached your receipt
          {receipt ? (
            <>
              {" "}
              (<strong className="text-brand-ink">{receipt.name}</strong>){" "}
            </>
          ) : null}
          to your SKILL-UP registration. Our team will review your payment and
          confirm your place.
        </p>

        <div className="mt-8 border-2 border-brand-forest bg-brand-forest/5 p-6">
          <span className="block font-rounded text-xs font-extrabold uppercase tracking-[0.14em] text-brand-forest">
            {paidToken ? "Your dashboard is ready" : "One more step"}
          </span>
          <p className="mt-2 font-rounded text-sm leading-relaxed text-brand-ink/80">
            {paidToken
              ? "Your progress dashboard is opening automatically. Join our official Skill-Up WhatsApp group for training updates and payment confirmation."
              : "Join our official Skill-Up WhatsApp group so we can confirm your place and share training updates."}
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3.5 sm:flex-row">
          {paidToken && (
            <Link href="/skill-up/progress" className={PRIMARY_BUTTON}>
              Open my progress dashboard <span aria-hidden="true">→</span>
            </Link>
          )}
          <a
            href={SKILL_UP_WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={OUTLINE_BUTTON}
          >
            Join Skill-Up WhatsApp group <span aria-hidden="true">↗</span>
          </a>
          <Link href="/" className={OUTLINE_BUTTON}>
            Return Home
          </Link>
        </div>

        {paidToken && (
          <p
            className="mt-3 font-rounded text-xs font-bold uppercase tracking-[0.12em] text-brand-forest"
            role="status"
          >
            Taking you to your dashboard…
          </p>
        )}

        <button
          type="button"
          className="mt-5 font-rounded text-xs font-extrabold uppercase tracking-[0.12em] text-brand-ink/60 underline decoration-current underline-offset-4 transition-colors hover:text-brand-forest"
          onClick={startAnotherRegistration}
        >
          Register another learner
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl border border-brand-ink bg-brand-paper shadow-[8px_8px_0_#050B06]">
      <div className="border-b border-brand-ink/15 px-6 py-5 sm:px-10">
        <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
          Pay later
        </span>
        <h1 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-brand-ink sm:text-4xl">
          Complete your <span className="text-brand-forest">payment.</span>
        </h1>
        <p className="mt-3 max-w-2xl font-rounded text-sm leading-relaxed text-brand-muted">
          You registered for SKILL-UP Ogbor Hill and chose to pay later. Use the
          account details below, then upload your payment receipt so we can
          confirm your place.
        </p>
      </div>

      <div className="space-y-8 p-6 font-rounded text-brand-ink sm:p-10">
        <PaymentDetails />

        {!pending ? (
          <div className="border border-brand-ink/20 bg-brand-sun/10 p-6">
            <h2 className="font-display text-xl font-black uppercase tracking-tight text-brand-ink">
              We could not find a pending registration in this browser.
            </h2>
            <p className="mt-2 font-rounded text-sm leading-relaxed text-brand-muted">
              If you registered on another device or cleared your browser data,
              start a new registration or contact the organisers with the email
              you used so we can help attach your receipt.
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href="/skill-up/register" className={PRIMARY_BUTTON}>
                Start registration <span aria-hidden="true">→</span>
              </Link>
              <Link href="/skill-up" className={OUTLINE_BUTTON}>
                Back to Skill-Up
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="border border-brand-forest/20 bg-brand-forest/5 p-4">
              <p className="m-0 font-rounded text-xs leading-relaxed text-brand-ink/80">
                <strong className="text-brand-forest">Registered as:</strong>{" "}
                {pending.fullName} · {pending.email}
              </p>
            </div>

            <form className="space-y-7" onSubmit={handleSubmit} noValidate>
              <section>
                <label
                  htmlFor="payment-email"
                  className="font-display text-base font-extrabold leading-snug tracking-tight text-brand-ink sm:text-lg"
                >
                  Email used to register{" "}
                  <span className="ml-0.5 text-brand-forest" aria-hidden="true">
                    *
                  </span>
                </label>
                <p className="mt-1.5 max-w-2xl font-rounded text-xs leading-relaxed text-brand-muted">
                  We use this to match the receipt to your registration.
                </p>
                <input
                  id="payment-email"
                  name="email"
                  type="email"
                  value={email}
                  autoComplete="email"
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={
                    emailError ? "payment-email-error" : undefined
                  }
                  className={`mt-4 ${FIELD_CLASS}`}
                  onChange={(event) => {
                    setEmailInput(event.target.value);
                    setEmailError("");
                    setServerError("");
                  }}
                />
                {emailError && (
                  <p
                    className="mt-2.5 font-rounded text-xs font-bold text-red-700"
                    id="payment-email-error"
                    role="alert"
                  >
                    {emailError}
                  </p>
                )}
              </section>

              <section>
                <label
                  htmlFor="payment-receipt"
                  className="font-display text-base font-extrabold leading-snug tracking-tight text-brand-ink sm:text-lg"
                >
                  Upload your payment receipt{" "}
                  <span className="ml-0.5 text-brand-forest" aria-hidden="true">
                    *
                  </span>
                </label>
                <p className="mt-1.5 max-w-2xl font-rounded text-xs leading-relaxed text-brand-muted">
                  A screenshot or PDF of your payment. Maximum{" "}
                  {SKILL_UP_RECEIPT.maxLabel}; PNG, JPG, WEBP, GIF, HEIC or PDF.
                </p>
                <input
                  ref={receiptInputRef}
                  id="payment-receipt"
                  name="receipt"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif,application/pdf"
                  aria-invalid={Boolean(receiptError)}
                  aria-describedby={
                    receiptError ? "payment-receipt-error" : undefined
                  }
                  className="mt-4 block w-full cursor-pointer border border-dashed border-brand-ink/35 bg-brand-paper px-4 py-4 font-rounded text-xs font-bold text-brand-ink file:mr-4 file:cursor-pointer file:border-0 file:bg-brand-ink file:px-4 file:py-2.5 file:font-rounded file:text-[10px] file:font-extrabold file:uppercase file:tracking-[0.12em] file:text-brand-paper hover:file:bg-brand-forest"
                  onChange={handleReceiptChange}
                />
                {receipt && (
                  <p className="mt-3 flex items-center gap-2 font-rounded text-xs font-bold text-brand-forest">
                    <span aria-hidden="true">✓</span> {receipt.name} ·{" "}
                    {formatBytes(receipt.size)}
                  </p>
                )}
                {receiptError && (
                  <p
                    className="mt-2.5 font-rounded text-xs font-bold text-red-700"
                    id="payment-receipt-error"
                    role="alert"
                  >
                    {receiptError}
                  </p>
                )}
              </section>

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

              <div className="flex flex-col gap-4 border-t border-brand-ink/15 pt-7 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  className={PRIMARY_BUTTON}
                  disabled={status === "submitting"}
                >
                  {status === "submitting"
                    ? "Sending Receipt…"
                    : "Submit Payment Receipt"}
                  <span aria-hidden="true">
                    {status === "submitting" ? "⏳" : "→"}
                  </span>
                </button>
                <p className="max-w-xs font-rounded text-xs leading-relaxed text-brand-muted">
                  Your registration stays pending until we receive and confirm
                  your receipt.
                </p>
              </div>
            </form>

            <div className="border-t border-brand-ink/15 pt-5">
              <button
                type="button"
                className="font-rounded text-xs font-extrabold uppercase tracking-[0.12em] text-brand-ink/60 underline decoration-current underline-offset-4 transition-colors hover:text-brand-forest"
                onClick={startAnotherRegistration}
              >
                Register another learner
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
