"use client";

import { formatPhone } from "@/lib/format";

type Props = {
  aiNumber: string;
  carrierName: string;
  onStartOver: () => void;
};

export function SuccessScreen({ aiNumber, carrierName, onStartOver }: Props) {
  return (
    <div className="flex-1 flex flex-col px-6 py-10 animate-fade-up">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-brand-green flex items-center justify-center mb-6 shadow-cta">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path
              d="m5 12 5 5L20 7"
              stroke="white"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div className="text-xs font-bold text-brand-green uppercase tracking-widest mb-2">
          You're live
        </div>
        <h1 className="text-3xl font-black text-brand-ink leading-tight mb-3">
          Your AI receptionist is answering calls
        </h1>
        <p className="text-brand-mute text-base leading-relaxed mb-8 max-w-sm">
          Your {carrierName} line is now forwarding to {formatPhone(aiNumber)}. You can keep
          answering calls yourself whenever you want — the AI catches the rest.
        </p>

        <div className="card p-5 w-full max-w-sm text-left">
          <div className="text-xs font-bold text-brand-ink uppercase tracking-wider mb-2">
            Good to know
          </div>
          <ul className="space-y-2 text-sm text-brand-mute leading-relaxed">
            <li className="flex gap-2">
              <span className="text-brand-green font-bold">✓</span>
              <span>You don't need to share a new number — keep promoting your usual business line.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-brand-green font-bold">✓</span>
              <span>To stop forwarding later, dial your carrier's deactivation code or toggle it off in your phone settings.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-brand-green font-bold">✓</span>
              <span>If something stops working, come back here and re-run this flow.</span>
            </li>
          </ul>
        </div>
      </div>

      <button onClick={onStartOver} className="btn-secondary mt-8">
        Add another forwarding rule
      </button>
    </div>
  );
}
