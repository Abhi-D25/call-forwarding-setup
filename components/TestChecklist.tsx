"use client";

import { useState } from "react";
import { formatPhone } from "@/lib/format";

type Props = {
  aiNumber: string;
  submittingLive?: boolean;
  liveError?: string | null;
  onDone: () => void;
  onReportIssue: () => void;
  onTrouble: () => void;
};

const CHECKS = [
  {
    id: "called",
    title: "Called your business number from a different phone",
    body: "Use a friend's phone, a personal mobile, or a landline — anything that's not the business line you just set up.",
  },
  {
    id: "aiAnswered",
    title: "The AI answered (not your regular voicemail or ringing)",
    body: "You should hear the AI receptionist's opening message instead of your own voice.",
  },
  {
    id: "promptSounded",
    title: "The AI's opening message sounded right",
    body: "It should greet callers with your business context. Hang up once you've confirmed.",
  },
];

export function TestChecklist({
  aiNumber,
  submittingLive,
  liveError,
  onDone,
  onReportIssue,
  onTrouble,
}: Props) {
  const [checked, setChecked] = useState<Set<string>>(new Set());

  const toggle = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allChecked = CHECKS.every((c) => checked.has(c.id));

  return (
    <div className="px-5 py-6 animate-fade-up pb-44">
      <div className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">
        Final step
      </div>
      <h1 className="text-2xl font-bold text-brand-ink mb-2">Let's make sure it works</h1>
      <p className="text-sm text-brand-mute mb-6">
        Call your own business number from a different phone. Takes 30 seconds.
      </p>

      <div className="card p-5 mb-5 bg-brand-navy text-white">
        <div className="text-[10px] uppercase tracking-widest text-white/60 font-bold mb-1">
          You'll be calling
        </div>
        <div className="font-bold text-xl">Your business number</div>
        <div className="text-sm text-white/70 mt-1">Not the AI number ({formatPhone(aiNumber)})</div>
      </div>

      <ul className="space-y-3">
        {CHECKS.map((c) => {
          const isChecked = checked.has(c.id);
          return (
            <li key={c.id}>
              <button
                onClick={() => toggle(c.id)}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all active:scale-[0.99] ${
                  isChecked ? "border-brand-green bg-brand-greenSoft/40" : "border-brand-line bg-white"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex-shrink-0 mt-0.5 w-6 h-6 rounded-md border-2 flex items-center justify-center transition-colors ${
                      isChecked ? "border-brand-green bg-brand-green" : "border-brand-line"
                    }`}
                  >
                    {isChecked && (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                        <path
                          d="m5 12 5 5L20 7"
                          stroke="white"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-brand-ink text-sm mb-1">{c.title}</div>
                    <div className="text-xs text-brand-mute leading-relaxed">{c.body}</div>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <button
        onClick={onTrouble}
        className="mt-5 text-sm font-semibold text-brand-mute hover:text-brand-ink transition-colors inline-flex items-center gap-1.5"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
          <path
            d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3 M12 17h.01"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        Self-help troubleshooting tips
      </button>

      <div className="fixed bottom-0 left-0 right-0 mx-auto max-w-md px-5 pb-6 pt-4 bg-gradient-to-t from-brand-paper via-brand-paper to-transparent space-y-3">
        {liveError && (
          <div className="rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 px-4 py-3">
            {liveError}
          </div>
        )}

        <button
          onClick={onReportIssue}
          disabled={submittingLive}
          className="w-full rounded-2xl border-2 border-brand-amber/40 bg-brand-amberSoft text-brand-amber font-semibold text-sm py-3 transition-all active:scale-[0.98] inline-flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path
              d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M12 9v4 M12 17h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Report an issue &amp; book a support call
        </button>

        <button
          onClick={onDone}
          className="btn-primary"
          disabled={!allChecked || submittingLive}
        >
          {submittingLive ? (
            <span className="inline-flex items-center gap-2">
              <Spinner />
              Notifying our team…
            </span>
          ) : allChecked ? (
            "Confirm — I'm live 🚀"
          ) : (
            `Check all ${CHECKS.length} to finish`
          )}
        </button>
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path
        d="M22 12a10 10 0 0 1-10 10"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
