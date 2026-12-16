"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

type AdminProgressDeleteButtonProps = {
  id: string;
  registrationId: string;
  learnerName: string;
};

export default function AdminProgressDeleteButton({
  id,
  registrationId,
  learnerName,
}: AdminProgressDeleteButtonProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setDeleting(true);
    setError("");

    try {
      const response = await fetch("/api/admin/skill-up/progress", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, registrationId }),
      });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !result.ok) {
        setError(result.error ?? "We could not delete that progress update.");
        return;
      }

      router.refresh();
    } catch {
      setError("We could not reach the server. Try again.");
    } finally {
      setDeleting(false);
    }
  };

  if (!confirming) {
    return (
      <div className="mt-4 flex justify-end border-t border-brand-ink/10 pt-3">
        <button
          type="button"
          onClick={() => {
            setError("");
            setConfirming(true);
          }}
          aria-label={`Delete ${learnerName || "this learner"}'s progress submission`}
          className="inline-flex items-center justify-center border border-red-700/40 px-4 py-2 font-hero text-[10px] font-extrabold uppercase tracking-[0.12em] text-red-700 transition-colors hover:border-red-700 hover:bg-red-700 hover:text-white"
        >
          Delete submission
        </button>
      </div>
    );
  }

  return (
    <div className="mt-4 border-t border-brand-ink/10 pt-3">
      <p className="m-0 text-[11px] font-bold leading-relaxed text-red-700">
        Permanently delete {learnerName || "this learner"}&apos;s note and video?
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center justify-center border border-red-700 bg-red-700 px-4 py-2 font-hero text-[10px] font-extrabold uppercase tracking-[0.12em] text-white transition-colors hover:bg-red-800 disabled:cursor-wait disabled:opacity-60"
        >
          {deleting ? "Deleting…" : "Yes, delete permanently"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={deleting}
          className="inline-flex items-center justify-center border border-brand-ink/25 px-4 py-2 font-hero text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-ink/70 transition-colors hover:border-brand-ink hover:text-brand-ink disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
      {error && (
        <p className="mt-2 text-[11px] font-bold leading-relaxed text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
