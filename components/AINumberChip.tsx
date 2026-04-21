"use client";

import { useState } from "react";
import { formatPhone, isValidPhone, normalizePhone } from "@/lib/format";

type Props = {
  aiNumber: string;
  onChange: (next: string) => void;
};

export function AINumberChip({ aiNumber, onChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(aiNumber);

  const save = () => {
    if (isValidPhone(draft)) {
      onChange(normalizePhone(draft));
      setEditing(false);
    }
  };

  if (editing) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-white border border-brand-blue rounded-xl">
        <input
          type="tel"
          inputMode="numeric"
          autoFocus
          value={formatPhone(draft)}
          onChange={(e) => setDraft(normalizePhone(e.target.value))}
          onKeyDown={(e) => e.key === "Enter" && save()}
          className="flex-1 text-sm font-semibold outline-none bg-transparent min-w-0"
        />
        <button
          onClick={save}
          disabled={!isValidPhone(draft)}
          className="text-xs font-bold text-brand-blue disabled:opacity-40"
        >
          Save
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => {
        setDraft(aiNumber);
        setEditing(true);
      }}
      className="flex items-center gap-2 px-3 py-2 bg-white border border-brand-line rounded-xl text-xs transition-colors hover:border-brand-blue"
      aria-label="Edit AI receptionist number"
    >
      <span className="text-brand-mute">Forwarding to</span>
      <span className="font-semibold text-brand-ink">{formatPhone(aiNumber)}</span>
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" className="text-brand-mute">
        <path
          d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
