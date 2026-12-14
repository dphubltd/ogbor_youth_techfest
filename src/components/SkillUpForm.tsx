"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  SKILL_UP_OPTIONS,
  SKILL_UP_PAYMENT,
  SKILL_UP_RECEIPT,
  SKILL_UP_WHATSAPP_URL,
  emptySkillUpForm,
  isAllowedReceiptType,
  validateSkillUpForm,
  type SkillUpFieldErrors,
  type SkillUpFormValues,
  type SkillUpPaymentChoice,
} from "@/lib/skill-up";
import {
  clearSkillUpPayLater,
  saveSkillUpPayLater,
  useSkillUpPayLater,
} from "@/lib/skill-up-pay-later";
import { clearLearnerSession, saveLearnerSession } from "@/lib/learner-session";

const FIELD_CLASS =
  "w-full rounded-none border border-brand-ink/25 bg-brand-paper px-4 py-3.5 font-rounded text-sm leading-relaxed text-brand-ink outline-none placeholder:text-brand-ink/40 transition-all focus:border-brand-forest focus:ring-4 focus:ring-brand-forest/15";

const CHOICE_BASE =
  "relative flex min-h-12 cursor-pointer items-center gap-3.5 border px-4 py-3 font-rounded text-sm font-semibold leading-snug transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand-forest";

const CHOICE_IDLE =
  "border-brand-ink/20 bg-brand-paper text-brand-ink/75 hover:border-brand-forest hover:bg-brand-forest/5";

const CHOICE_SELECTED =
  "border-brand-forest bg-brand-forest/10 text-brand-ink font-bold shadow-xs";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink bg-brand-ink px-8 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-paper !no-underline transition-all hover:bg-brand-forest hover:!text-brand-paper focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest disabled:cursor-wait disabled:opacity-60";

const OUTLINE_BUTTON =
  "inline-flex items-center justify-center gap-3 border border-brand-ink/25 bg-transparent px-6 py-4 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] !text-brand-ink !no-underline transition-all hover:border-brand-forest hover:bg-brand-forest/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest";

const OPTION_CARD =
  "group flex h-full flex-col items-start gap-3 border border-brand-ink/25 bg-brand-paper p-6 text-left transition-all hover:-translate-y-0.5 hover:border-brand-forest hover:shadow-[5px_5px_0_#00592D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest";

const TRACK_FOCUS: Record<string, string> = {
  "Digital Marketing":
    "Social media, content marketing, advertising and brand growth",
  "Graphic Design": "Visual communication, branding and creative design",
  "AI Video and Image Generation":
    "AI-powered image creation, video production and content generation",
  "Web Development": "Website development, coding and web technologies",
  "Data Analytics": "Data organisation, analysis and visualisation",
  "Video Editing": "Video production, storytelling and professional editing",
};

const STEP_LABELS: Record<SkillUpPaymentChoice, readonly string[]> = {
  register: ["Your details", "Training interest"],
  pay_now: ["Your details", "Training interest", "Payment & receipt"],
};

type FieldName = keyof SkillUpFormValues;
type ServerFieldErrors = SkillUpFieldErrors & { receipt?: string };

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type FieldProps = {
  name: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  group?: boolean;
  children: React.ReactNode;
};

function Field({
  name,
  label,
  hint,
  error,
  required,
  group,
  children,
}: FieldProps) {
  const labelContent = (
    <>
      {label}{" "}
      {required && (
        <span className="ml-0.5 text-brand-forest" aria-hidden="true">
          *
        </span>
      )}
    </>
  );
  const labelClass =
    "font-display text-base font-extrabold leading-snug tracking-tight text-brand-ink sm:text-lg";

  return (
    <section id={name} className="scroll-mt-32">
      {group ? (
        <span id={`${name}-label`} className={labelClass}>
          {labelContent}
        </span>
      ) : (
        <label htmlFor={name} id={`${name}-label`} className={labelClass}>
          {labelContent}
        </label>
      )}
      {hint && (
        <p className="mt-1.5 max-w-2xl font-rounded text-xs leading-relaxed text-brand-muted">
          {hint}
        </p>
      )}
      <div className="mt-4">{children}</div>
      {error && (
        <p
          className="mt-2.5 flex items-center gap-1.5 font-rounded text-xs font-bold text-red-700"
          id={`${name}-error`}
          role="alert"
        >
          <span aria-hidden="true">⚠️</span> {error}
        </p>
      )}
    </section>
  );
}

type TextFieldProps = {
  name: FieldName;
  label: string;
  value: string;
  type?: "text" | "email" | "tel";
  placeholder?: string;
  hint?: string;
  required?: boolean;
  autoComplete?: string;
  error?: string;
  onChange: (name: FieldName, value: string) => void;
};

function TextField({
  name,
  label,
  value,
  type = "text",
  placeholder,
  hint,
  required,
  autoComplete,
  error,
  onChange,
}: TextFieldProps) {
  return (
    <Field
      name={name}
      label={label}
      hint={hint}
      error={error}
      required={required}
    >
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={FIELD_CLASS}
        onChange={(event) => onChange(name, event.target.value)}
      />
    </Field>
  );
}

export default function SkillUpForm() {
  const router = useRouter();
  const [stage, setStage] = useState<"choice" | "form">("choice");
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<SkillUpFormValues>(emptySkillUpForm);
  const [errors, setErrors] = useState<SkillUpFieldErrors>({});
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptError, setReceiptError] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success">(
    "idle",
  );
  const [serverError, setServerError] = useState("");
  const [submittedTrack, setSubmittedTrack] = useState("");
  const [learnerToken, setLearnerToken] = useState("");
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const receiptInputRef = useRef<HTMLInputElement>(null);
  const { ready: payLaterReady, pending: pendingPayLater } =
    useSkillUpPayLater();

  useEffect(() => {
    if (pendingPayLater && status === "idle") {
      router.replace("/skill-up/payment");
    }
  }, [pendingPayLater, status, router]);

  const paymentChoice = values.paymentChoice;
  const isPayNow = paymentChoice === "pay_now";
  const stepLabels = paymentChoice ? STEP_LABELS[paymentChoice] : [];
  const lastStep = Math.max(stepLabels.length - 1, 0);

  const setField = (name: FieldName, value: string) => {
    setValues((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => {
      if (!previous[name]) return previous;
      const next = { ...previous };
      delete next[name];
      return next;
    });
    setServerError("");
  };

  const choosePayment = (choice: SkillUpPaymentChoice) => {
    setValues(emptySkillUpForm(choice));
    setErrors({});
    setReceipt(null);
    setReceiptError("");
    setServerError("");
    setStep(0);
    setStage("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validateStep = (target: number): SkillUpFieldErrors => {
    const result = validateSkillUpForm(values);
    const allErrors = result.ok ? {} : result.errors;

    const fieldsByStep: Record<number, FieldName[]> = {
      0: ["fullName", "whatsapp", "email", "residence", "otherResidence"],
      1: ["track"],
      2: [],
    };

    const stepErrors: SkillUpFieldErrors = {};
    for (const field of fieldsByStep[target] ?? []) {
      if (allErrors[field]) stepErrors[field] = allErrors[field];
    }
    return stepErrors;
  };

  const focusFirstError = (nextErrors: SkillUpFieldErrors) => {
    const firstInvalid = Object.keys(nextErrors)[0];
    if (!firstInvalid) return;
    window.requestAnimationFrame(() => {
      const element = document.getElementById(firstInvalid);
      element?.scrollIntoView({ behavior: "smooth", block: "center" });
      if (element instanceof HTMLInputElement) element.focus();
    });
  };

  const handleContinue = () => {
    const stepErrors = validateStep(step);
    if (Object.keys(stepErrors).length > 0) {
      setErrors((previous) => ({ ...previous, ...stepErrors }));
      focusFirstError(stepErrors);
      return;
    }
    setErrors({});
    setStep((current) => Math.min(current + 1, lastStep));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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
    setServerError("");

    const validation = validateSkillUpForm(values);
    if (!validation.ok) {
      setErrors(validation.errors);
      if (validation.errors.track) {
        setStep(1);
      } else {
        setStep(0);
      }
      focusFirstError(validation.errors);
      return;
    }

    if (validation.data.paymentChoice === "pay_now" && !receipt) {
      setReceiptError("Upload a screenshot or PDF of your payment.");
      setStep(STEP_LABELS.pay_now.length - 1);
      setStatus("idle");
      window.requestAnimationFrame(() => {
        receiptInputRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
      return;
    }

    setErrors({});
    setReceiptError("");
    setStatus("submitting");

    const formData = new FormData();
    formData.append("fullName", validation.data.fullName);
    formData.append("whatsapp", validation.data.whatsapp);
    formData.append("email", validation.data.email);
    formData.append("residence", validation.data.residence);
    formData.append("otherResidence", validation.data.otherResidence);
    formData.append("track", validation.data.track);
    formData.append("additionalInfo", validation.data.additionalInfo);
    formData.append("paymentChoice", validation.data.paymentChoice);

    if (validation.data.paymentChoice === "pay_now" && receipt) {
      formData.append("receipt", receipt);
    }

    try {
      const response = await fetch("/api/skill-up", {
        method: "POST",
        body: formData,
      });
      const result = (await response.json()) as {
        ok?: boolean;
        id?: string | null;
        track?: string;
        learnerToken?: string | null;
        error?: string;
        errors?: ServerFieldErrors;
      };

      if (!response.ok || !result.ok) {
        const fieldErrors: ServerFieldErrors = result.errors ?? {};
        const { receipt: receiptMessage, ...rest } = fieldErrors;
        setErrors(rest);

        if (receiptMessage) {
          setReceiptError(receiptMessage);
          setStep(STEP_LABELS.pay_now.length - 1);
        } else if (rest.track) {
          setStep(1);
        } else if (
          rest.fullName ||
          rest.whatsapp ||
          rest.email ||
          rest.residence ||
          rest.otherResidence
        ) {
          setStep(0);
        }

        setServerError(
          result.error ?? "Something went wrong. Please try again.",
        );
        setStatus("idle");
        return;
      }

      if (validation.data.paymentChoice === "register" && result.id) {
        saveSkillUpPayLater({
          id: String(result.id),
          email: validation.data.email,
          fullName: validation.data.fullName,
          savedAt: new Date().toISOString(),
          track: result.track ?? validation.data.track,
        });
        clearLearnerSession();
      } else {
        clearSkillUpPayLater();
        if (result.learnerToken && result.id) {
          saveLearnerSession({
            token: result.learnerToken,
            id: String(result.id),
            email: validation.data.email,
            fullName: validation.data.fullName,
            track: result.track ?? validation.data.track,
          });
          setLearnerToken(result.learnerToken);
        } else {
          clearLearnerSession();
        }
      }

      setSubmittedTrack(result.track ?? validation.data.track);
      setStatus("success");
      setShowWhatsAppModal(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setServerError(
        "We could not reach the server. Check your connection and try again.",
      );
      setStatus("idle");
    }
  };

  if (!payLaterReady || (pendingPayLater && status === "idle")) {
    return (
      <div className="mx-auto max-w-2xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12">
        <p className="font-rounded text-sm text-brand-muted">
          Checking your registration…
        </p>
      </div>
    );
  }

  if (status === "success") {
    const firstName = values.fullName.trim().split(/\s+/)[0] || "there";

    return (
      <>
        <div
          className="mx-auto max-w-2xl border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D] sm:p-12"
          role="status"
        >
          <span className="mb-4 inline-block bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
            Skill-Up registration received
          </span>
          <h2 className="font-display text-3xl font-black uppercase tracking-tight text-brand-ink sm:text-5xl">
            Thank you, <span className="text-brand-forest">{firstName}.</span>
          </h2>

          <p className="mt-5 font-rounded text-sm leading-relaxed text-brand-muted">
            You have successfully registered for SKILL-UP Ogbor Hill
            {submittedTrack ? (
              <>
                {" "}
                on the{" "}
                <strong className="text-brand-ink">{submittedTrack}</strong>{" "}
                track
              </>
            ) : null}
            .{" "}
            {isPayNow
              ? "Your payment receipt has been received. Join our WhatsApp group so we can confirm your place and share training updates."
              : "You chose to register now and pay later. Join our WhatsApp group for updates and payment confirmation when you are ready."}
          </p>

          {isPayNow ? (
            <div className="mt-8 border-2 border-brand-forest bg-brand-forest/5 p-6">
              <span className="block font-rounded text-xs font-extrabold uppercase tracking-[0.14em] text-brand-forest">
                Payment receipt received
              </span>
              <p className="mt-2 font-rounded text-sm leading-relaxed text-brand-ink/80">
                {receipt ? (
                  <>
                    We received{" "}
                    <strong className="text-brand-ink">{receipt.name}</strong>{" "}
                    ({formatBytes(receipt.size)}). We will review your payment
                    and confirm your place.
                  </>
                ) : (
                  "We will review your payment and confirm your place."
                )}
              </p>
            </div>
          ) : (
            <div className="mt-8 border-2 border-dashed border-brand-forest bg-brand-sun/10 p-6">
              <span className="block font-rounded text-xs font-extrabold uppercase tracking-[0.14em] text-brand-muted">
                Payment details for when you are ready
              </span>
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                    Account number
                  </dt>
                  <dd className="mt-0.5 font-display text-lg font-black tracking-wide text-brand-forest">
                    {SKILL_UP_PAYMENT.accountNumber}
                  </dd>
                </div>
                <div>
                  <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                    Bank
                  </dt>
                  <dd className="mt-0.5 font-display text-lg font-black text-brand-forest">
                    {SKILL_UP_PAYMENT.bank}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                    Account name
                  </dt>
                  <dd className="mt-0.5 font-rounded text-sm font-bold text-brand-ink">
                    {SKILL_UP_PAYMENT.accountName}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                    Amount
                  </dt>
                  <dd className="mt-0.5 font-display text-xl font-black text-brand-ink">
                    {SKILL_UP_PAYMENT.amount}
                  </dd>
                </div>
              </dl>
            </div>
          )}

          <p className="mt-6 font-rounded text-sm leading-relaxed text-brand-muted">
            Join our official Skill-Up WhatsApp group so we can confirm your place
            and share training updates.
          </p>

          <div className="mt-6 flex flex-col gap-3.5 sm:flex-row">
            <a
              href={SKILL_UP_WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={PRIMARY_BUTTON}
            >
              Join Skill-Up WhatsApp group <span aria-hidden="true">↗</span>
            </a>
            {isPayNow && learnerToken && (
              <Link href="/skill-up/progress" className={OUTLINE_BUTTON}>
                Open my progress dashboard <span aria-hidden="true">→</span>
              </Link>
            )}
            <Link href="/" className={OUTLINE_BUTTON}>
              Return Home
            </Link>
            {!isPayNow && (
              <Link href="/skill-up/payment" className={OUTLINE_BUTTON}>
                Upload payment receipt
              </Link>
            )}
          </div>
        </div>

        {showWhatsAppModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-brand-ink/60 p-5"
            role="presentation"
          >
            <div
              className="relative w-full max-w-md border border-brand-ink bg-brand-paper p-8 shadow-[8px_8px_0_#00592D]"
              role="dialog"
              aria-modal="true"
              aria-labelledby="skill-up-whatsapp-title"
              aria-describedby="skill-up-whatsapp-description"
            >
              <span className="inline-block bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
                One more step
              </span>
              <h2
                id="skill-up-whatsapp-title"
                className="mt-4 font-display text-2xl font-black uppercase leading-tight tracking-tight text-brand-ink sm:text-3xl"
              >
                Join the Skill-Up{" "}
                <span className="text-brand-forest">WhatsApp group.</span>
              </h2>
              <p
                id="skill-up-whatsapp-description"
                className="mt-3 font-rounded text-sm leading-relaxed text-brand-muted"
              >
                {isPayNow
                  ? "Your registration and receipt are in. Join our official WhatsApp group for updates and confirmation."
                  : "Your registration is in. Join our official WhatsApp group for updates and to submit your proof of payment when you are ready."}
              </p>

              <a
                href={SKILL_UP_WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${PRIMARY_BUTTON} mt-6 w-full`}
                onClick={() => setShowWhatsAppModal(false)}
              >
                Join WhatsApp group <span aria-hidden="true">↗</span>
              </a>
              <button
                type="button"
                className="mt-3 w-full py-3 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] text-brand-ink/60 transition-colors hover:text-brand-forest"
                onClick={() => setShowWhatsAppModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (stage === "choice") {
    return (
      <div className="mx-auto max-w-4xl">
        <div className="border border-brand-ink bg-brand-paper shadow-[8px_8px_0_#050B06]">
          <div className="border-b border-brand-ink/15 px-6 py-5 sm:px-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
                Ogbor Youth Tech Fest
              </span>
              <span className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-muted">
                Step 1 of 2 · Choose an option
              </span>
            </div>

            <h1 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-brand-ink sm:text-4xl">
              SKILL-UP <span className="text-brand-forest">registration.</span>
            </h1>
            <p className="mt-3 max-w-2xl font-rounded text-sm leading-relaxed text-brand-muted">
              Thank you for your interest in the SKILL-UP Programme, an
              eight-session practical training initiative designed to equip
              young people with relevant digital skills and opportunities in the
              digital economy.
            </p>
          </div>

          <div className="p-6 sm:p-10">
            <h2 className="font-display text-2xl font-black uppercase leading-tight tracking-tight text-brand-ink sm:text-3xl">
              How would you like to{" "}
              <span className="text-brand-forest">register?</span>
            </h2>
            <p className="mt-3 max-w-2xl font-rounded text-sm leading-relaxed text-brand-muted">
              Choose whether you want to pay the{" "}
              <strong className="text-brand-ink">
                {SKILL_UP_PAYMENT.amount}
              </strong>{" "}
              participation fee now or simply register and pay later. You can
              register more than once with the same email address if you are
              signing up for someone else.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className={OPTION_CARD}
                onClick={() => choosePayment("pay_now")}
              >
                <span className="bg-brand-forest px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.18em] text-brand-paper">
                  Pay now
                </span>
                <span className="font-display text-xl font-black uppercase leading-tight tracking-tight text-brand-ink">
                  Pay now
                </span>
                <span className="font-rounded text-sm leading-relaxed text-brand-muted">
                  Fill the form, make your payment, and upload your receipt
                  before submitting your registration.
                </span>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 font-rounded text-xs font-extrabold uppercase tracking-[0.12em] text-brand-forest">
                  Choose pay now <span aria-hidden="true">→</span>
                </span>
              </button>

              <button
                type="button"
                className={OPTION_CARD}
                onClick={() => choosePayment("register")}
              >
                <span className="bg-brand-ink/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.18em] text-brand-ink">
                  Just register
                </span>
                <span className="font-display text-xl font-black uppercase leading-tight tracking-tight text-brand-ink">
                  Register now, pay later
                </span>
                <span className="font-rounded text-sm leading-relaxed text-brand-muted">
                  Submit your details without a receipt. We will share the
                  payment details so you can complete your fee later.
                </span>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 font-rounded text-xs font-extrabold uppercase tracking-[0.12em] text-brand-forest">
                  Choose just register <span aria-hidden="true">→</span>
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="border border-brand-ink bg-brand-paper shadow-[8px_8px_0_#050B06]">
        <div className="border-b border-brand-ink/15 px-6 py-5 sm:px-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
              Ogbor Youth Tech Fest
            </span>
            <span className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-muted">
              Section {step + 1} of {stepLabels.length}
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-black uppercase leading-none tracking-tight text-brand-ink sm:text-4xl">
            SKILL-UP <span className="text-brand-forest">registration.</span>
          </h1>
          <p className="mt-3 max-w-2xl font-rounded text-sm leading-relaxed text-brand-muted">
            {isPayNow
              ? "You chose to pay now. Complete your details, choose a track, then make your payment and upload your receipt before submitting."
              : "You chose to register now and pay later. Complete your details and choose a track to reserve your place."}
          </p>

          <div className={`mt-6 grid gap-2 ${isPayNow ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {stepLabels.map((label, index) => {
              const state =
                index === step ? "current" : index < step ? "done" : "todo";
              return (
                <div
                  key={label}
                  className={`border px-3 py-2.5 ${
                    state === "current"
                      ? "border-brand-forest bg-brand-forest/10"
                      : state === "done"
                        ? "border-brand-forest/40 bg-brand-forest/5"
                        : "border-brand-ink/15 bg-transparent"
                  }`}
                >
                  <span className="block font-display text-[9px] font-black uppercase tracking-[0.16em] text-brand-forest">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-0.5 block font-rounded text-[11px] font-bold text-brand-ink/75">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <form
          className="p-6 font-rounded text-brand-ink sm:p-10"
          onSubmit={handleSubmit}
          noValidate
        >
          {step === 0 && (
            <div className="space-y-8">
              <div className="border border-brand-forest/20 bg-brand-forest/5 p-4">
                <p className="m-0 font-rounded text-xs leading-relaxed text-brand-ink/80">
                  <strong className="text-brand-forest">
                    Programme details:
                  </strong>{" "}
                  Duration: 8 sessions · Period: January 2027 – February 2027 ·
                  Participation fee: {SKILL_UP_PAYMENT.amount} · One course per
                  learner.
                </p>
              </div>

              <TextField
                name="fullName"
                label="Full Name"
                value={values.fullName}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                error={errors.fullName}
                onChange={setField}
              />
              <TextField
                name="whatsapp"
                label="WhatsApp Number"
                value={values.whatsapp}
                type="tel"
                placeholder="0800 000 0000"
                autoComplete="tel"
                required
                error={errors.whatsapp}
                onChange={setField}
              />
              <TextField
                name="email"
                label="Email Address"
                value={values.email}
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                hint="Please put an email address you use and check regularly."
                required
                error={errors.email}
                onChange={setField}
              />

              <Field
                name="residence"
                label="What part of Aba do you reside?"
                required
                group
                error={errors.residence}
              >
                <div
                  className="grid gap-2.5 sm:grid-cols-2"
                  role="radiogroup"
                  aria-labelledby="residence-label"
                  aria-describedby={
                    errors.residence ? "residence-error" : undefined
                  }
                >
                  {SKILL_UP_OPTIONS.residences.map((option) => {
                    const selected = values.residence === option;
                    return (
                      <label
                        className={`${CHOICE_BASE} ${
                          selected ? CHOICE_SELECTED : CHOICE_IDLE
                        }`}
                        key={option}
                        htmlFor={`residence-${slug(option)}`}
                      >
                        <input
                          id={`residence-${slug(option)}`}
                          type="radio"
                          name="residence"
                          value={option}
                          checked={selected}
                          className="sr-only"
                          onChange={() => setField("residence", option)}
                        />
                        <span
                          aria-hidden="true"
                          className={`grid size-4 shrink-0 place-items-center rounded-full border transition-all ${
                            selected
                              ? "border-brand-forest bg-brand-forest ring-2 ring-brand-forest/20"
                              : "border-brand-ink/40 bg-brand-paper"
                          }`}
                        >
                          {selected && (
                            <span className="size-1.5 rounded-full bg-brand-paper" />
                          )}
                        </span>
                        <span className="flex-1">{option}</span>
                      </label>
                    );
                  })}
                </div>

                {values.residence === "Other" && (
                  <div className="mt-4 border-l-2 border-brand-forest bg-brand-forest/5 p-4">
                    <label
                      htmlFor="otherResidence"
                      className="mb-2 block font-rounded text-xs font-extrabold uppercase tracking-wider text-brand-ink"
                    >
                      Please specify where you reside
                    </label>
                    <input
                      id="otherResidence"
                      name="otherResidence"
                      type="text"
                      value={values.otherResidence}
                      aria-invalid={Boolean(errors.otherResidence)}
                      aria-describedby={
                        errors.otherResidence
                          ? "otherResidence-error"
                          : undefined
                      }
                      className={FIELD_CLASS}
                      onChange={(event) =>
                        setField("otherResidence", event.target.value)
                      }
                    />
                    {errors.otherResidence && (
                      <p
                        className="mt-2 font-rounded text-xs font-bold text-red-700"
                        id="otherResidence-error"
                        role="alert"
                      >
                        {errors.otherResidence}
                      </p>
                    )}
                  </div>
                )}
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-8">
              <Field
                name="track"
                label="Which digital skill would you like to learn?"
                hint="Each learner selects one course from the six available training tracks."
                required
                group
                error={errors.track}
              >
                <div
                  className="grid gap-2.5"
                  role="radiogroup"
                  aria-labelledby="track-label"
                  aria-describedby={errors.track ? "track-error" : undefined}
                >
                  {SKILL_UP_OPTIONS.tracks.map((option) => {
                    const selected = values.track === option;
                    return (
                      <label
                        className={`${CHOICE_BASE} items-start ${
                          selected ? CHOICE_SELECTED : CHOICE_IDLE
                        }`}
                        key={option}
                        htmlFor={`track-${slug(option)}`}
                      >
                        <input
                          id={`track-${slug(option)}`}
                          type="radio"
                          name="track"
                          value={option}
                          checked={selected}
                          className="sr-only"
                          onChange={() => setField("track", option)}
                        />
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border transition-all ${
                            selected
                              ? "border-brand-forest bg-brand-forest ring-2 ring-brand-forest/20"
                              : "border-brand-ink/40 bg-brand-paper"
                          }`}
                        >
                          {selected && (
                            <span className="size-1.5 rounded-full bg-brand-paper" />
                          )}
                        </span>
                        <span className="flex-1">
                          <span className="block">{option}</span>
                          <span className="mt-0.5 block font-rounded text-[11px] font-normal leading-snug text-brand-muted">
                            {TRACK_FOCUS[option]}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </Field>

              <Field
                name="additionalInfo"
                label="Is there anything else you would like the organisers to know?"
                error={errors.additionalInfo}
              >
                <textarea
                  id="additionalInfo"
                  name="additionalInfo"
                  rows={4}
                  value={values.additionalInfo}
                  placeholder="Anything else you would like us to know?"
                  className={`${FIELD_CLASS} min-h-32 resize-y`}
                  onChange={(event) =>
                    setField("additionalInfo", event.target.value)
                  }
                />
              </Field>
            </div>
          )}

          {step === 2 && isPayNow && (
            <div className="space-y-8">
              <div>
                <span className="bg-brand-forest/10 px-2.5 py-1 font-display text-[10px] font-black uppercase tracking-[0.2em] text-brand-forest">
                  Payment &amp; receipt
                </span>
                <h2 className="mt-4 font-display text-2xl font-black uppercase leading-tight tracking-tight text-brand-ink sm:text-3xl">
                  Make your payment to complete{" "}
                  <span className="text-brand-forest">registration.</span>
                </h2>
                <p className="mt-3 font-rounded text-sm leading-relaxed text-brand-muted">
                  Please make your payment of{" "}
                  <strong className="text-brand-ink">
                    {SKILL_UP_PAYMENT.amount} only
                  </strong>{" "}
                  using the account details below, then upload a screenshot or
                  PDF of your payment receipt. Your registration will be saved
                  when you submit.
                </p>
              </div>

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

              <Field
                name="receipt"
                label="Upload your payment receipt"
                hint={`A screenshot or PDF of your payment. Maximum ${SKILL_UP_RECEIPT.maxLabel}; PNG, JPG, WEBP, GIF, HEIC or PDF.`}
                required
                error={receiptError}
              >
                <input
                  ref={receiptInputRef}
                  id="receipt"
                  name="receipt"
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif,application/pdf"
                  aria-invalid={Boolean(receiptError)}
                  aria-describedby={receiptError ? "receipt-error" : undefined}
                  className="block w-full cursor-pointer border border-dashed border-brand-ink/35 bg-brand-paper px-4 py-4 font-rounded text-xs font-bold text-brand-ink file:mr-4 file:cursor-pointer file:border-0 file:bg-brand-ink file:px-4 file:py-2.5 file:font-rounded file:text-[10px] file:font-extrabold file:uppercase file:tracking-[0.12em] file:text-brand-paper hover:file:bg-brand-forest"
                  onChange={handleReceiptChange}
                />
                {receipt && (
                  <p className="mt-3 flex items-center gap-2 font-rounded text-xs font-bold text-brand-forest">
                    <span aria-hidden="true">✓</span> {receipt.name} ·{" "}
                    {formatBytes(receipt.size)}
                  </p>
                )}
              </Field>

              <div className="border border-brand-ink/15 p-5">
                <p className="m-0 font-rounded text-xs font-extrabold uppercase tracking-[0.14em] text-brand-forest">
                  Your registration summary
                </p>
                <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                      Full name
                    </dt>
                    <dd className="mt-0.5 font-rounded text-sm font-bold text-brand-ink">
                      {values.fullName}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                      WhatsApp
                    </dt>
                    <dd className="mt-0.5 font-rounded text-sm font-bold text-brand-ink">
                      {values.whatsapp}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                      Email
                    </dt>
                    <dd className="mt-0.5 break-all font-rounded text-sm font-bold text-brand-ink">
                      {values.email}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                      Track
                    </dt>
                    <dd className="mt-0.5 font-rounded text-sm font-bold text-brand-ink">
                      {values.track}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="font-rounded text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-muted">
                      Residence
                    </dt>
                    <dd className="mt-0.5 font-rounded text-sm font-bold text-brand-ink">
                      {values.residence === "Other"
                        ? values.otherResidence
                        : values.residence}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {serverError && (
            <div
              className="mt-8 border-l-4 border-red-700 bg-red-50 p-4"
              role="alert"
            >
              <p className="font-rounded text-xs font-bold leading-relaxed text-red-700">
                {serverError}
              </p>
            </div>
          )}

          <div className="mt-10 flex flex-col gap-4 border-t border-brand-ink/15 pt-8 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-3">
              {step > 0 && (
                <button
                  type="button"
                  className={OUTLINE_BUTTON}
                  onClick={() => {
                    setStep((current) => Math.max(current - 1, 0));
                    setServerError("");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={status === "submitting"}
                >
                  <span aria-hidden="true">←</span> Back
                </button>
              )}
              {step === 0 && (
                <button
                  type="button"
                  className={OUTLINE_BUTTON}
                  onClick={() => {
                    setStage("choice");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  disabled={status === "submitting"}
                >
                  <span aria-hidden="true">←</span> Change option
                </button>
              )}
              {step < lastStep ? (
                <button
                  type="button"
                  className={PRIMARY_BUTTON}
                  onClick={handleContinue}
                >
                  Continue <span aria-hidden="true">→</span>
                </button>
              ) : (
                <button
                  type="submit"
                  className={PRIMARY_BUTTON}
                  disabled={status === "submitting"}
                >
                  {status === "submitting"
                    ? "Submitting Registration…"
                    : isPayNow
                      ? "Submit & Send Receipt"
                      : "Submit Registration"}
                  <span aria-hidden="true">
                    {status === "submitting" ? "⏳" : "→"}
                  </span>
                </button>
              )}
            </div>
            <p className="max-w-xs font-rounded text-xs leading-relaxed text-brand-muted">
              {isPayNow
                ? "By submitting, you confirm that the details are correct and that the receipt matches your payment."
                : "By submitting, you confirm that the details above are correct."}
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}
