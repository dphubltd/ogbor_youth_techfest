"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { SkillUpRegistration } from "@/lib/skill-up-registrations";
import AdminRecordEditor from "@/components/AdminRecordEditor";

const COLUMNS: { key: keyof SkillUpRegistration; label: string }[] = [
  { key: "full_name", label: "Name" },
  { key: "whatsapp", label: "WhatsApp" },
  { key: "email", label: "Email" },
  { key: "residence", label: "Residence" },
  { key: "track", label: "Track" },
  { key: "payment_choice", label: "Payment option" },
  { key: "receipt_file_name", label: "Receipt" },
  { key: "additional_info", label: "Notes" },
  { key: "created_at", label: "Registered" },
];

function displayValue(value: SkillUpRegistration[keyof SkillUpRegistration]) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    return new Date(value).toLocaleString();
  }
  return String(value);
}

function csvCell(value: SkillUpRegistration[keyof SkillUpRegistration]) {
  const text = displayValue(value).replace(/"/g, '""');
  return `"${text}"`;
}

function paymentChoiceLabel(choice: string): string {
  return choice === "pay_now" ? "Pay now" : "Register only";
}

export default function SkillUpAdminSheet({
  registrations,
}: {
  registrations: SkillUpRegistration[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [editingRecord, setEditingRecord] = useState<SkillUpRegistration | null>(
    null,
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return registrations;

    return registrations.filter((row) =>
      [
        row.full_name,
        row.email,
        row.whatsapp,
        row.residence,
        row.other_residence,
        row.track,
        row.additional_info,
        paymentChoiceLabel(row.payment_choice),
        row.receipt_file_name,
      ].some((value) => value.toLowerCase().includes(term)),
    );
  }, [registrations, search]);

  const receiptsUploaded = registrations.filter((row) => row.has_receipt).length;
  const payNowCount = registrations.filter(
    (row) => row.payment_choice === "pay_now",
  ).length;

  function downloadCsv() {
    const header = COLUMNS.map((column) => csvCell(column.label)).join(",");
    const rows = filtered.map((row) =>
      COLUMNS.map((column) => {
        if (column.key === "payment_choice") {
          return csvCell(paymentChoiceLabel(row.payment_choice));
        }
        return csvCell(row[column.key]);
      }).join(","),
    );
    const blob = new Blob([[header, ...rows].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "oytf-skill-up-registrations.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function renderCell(row: SkillUpRegistration, key: keyof SkillUpRegistration) {
    if (key === "residence" && row.other_residence) {
      return `${row.residence} (${row.other_residence})`;
    }

    if (key === "payment_choice") {
      return paymentChoiceLabel(row.payment_choice);
    }

    if (key === "receipt_file_name") {
      if (!row.has_receipt) return "—";
      return (
        <a
          href={`/api/admin/skill-up/receipt/${row.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-bold underline decoration-current underline-offset-2"
          onClick={(event) => event.stopPropagation()}
        >
          {row.receipt_file_name || "View receipt"} ↗
        </a>
      );
    }

    return displayValue(row[key]);
  }

  return (
    <>
      <div className="oytf-admin-stats">
        <div>
          <strong>{registrations.length}</strong>
          <span>Skill-Up registrations</span>
          <small>Learners who submitted the form</small>
        </div>
        <div>
          <strong>{receiptsUploaded}</strong>
          <span>Receipts uploaded</span>
          <small>{payNowCount} chose to pay now</small>
        </div>
      </div>

      <section className="oytf-admin-search-panel" style={{ marginTop: 24 }}>
        <label htmlFor="skill-up-search">Filter Skill-Up registrations</label>
        <input
          id="skill-up-search"
          type="search"
          value={search}
          placeholder="Search name, email, WhatsApp, residence, track or payment option…"
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>
          {filtered.length} of {registrations.length} rows
        </span>
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          className="oytf-button oytf-button--outline"
          onClick={downloadCsv}
          disabled={filtered.length === 0}
        >
          DOWNLOAD CSV <span aria-hidden="true">↓</span>
        </button>
        <Link
          href="/admin/skill-up/progress"
          className="oytf-button oytf-button--outline"
        >
          VIEW LEARNER PROGRESS <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="oytf-admin-sheet oytf-admin-sheet--attendee">
        <div className="oytf-admin-sheet-bar">
          <span>SKILL-UP REGISTRATION SHEET</span>
          <span>
            {filtered.length} row{filtered.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="oytf-admin-sheet-scroll">
          <table>
            <thead>
              <tr>
                <th className="oytf-admin-row-number">#</th>
                {COLUMNS.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((row, index) => (
                <tr key={row.id} onClick={() => setEditingRecord(row)}>
                  <td className="oytf-admin-row-number">{index + 1}</td>
                  {COLUMNS.map((column) => (
                    <td key={column.key}>{renderCell(row, column.key)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="oytf-admin-empty">No Skill-Up registrations yet.</p>
          )}
        </div>
      </div>

      {editingRecord && (
        <AdminRecordEditor
          key={`skill-up-${editingRecord.id}`}
          kind="skill_up"
          record={editingRecord}
          onClose={() => setEditingRecord(null)}
          onSaved={() => {
            setEditingRecord(null);
            router.refresh();
          }}
          onDeleted={() => {
            setEditingRecord(null);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
