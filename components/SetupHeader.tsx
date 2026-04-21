"use client";

import { AINumberChip } from "./AINumberChip";
import { ProgressStepper } from "./ProgressStepper";

type Props = {
  step: number;
  totalSteps: number;
  aiNumber: string;
  onAiNumberChange: (next: string) => void;
  onBack?: () => void;
};

export function SetupHeader({ step, totalSteps, aiNumber, onAiNumberChange, onBack }: Props) {
  return (
    <header className="sticky top-0 z-20 bg-brand-paper/90 backdrop-blur-md border-b border-brand-line px-5 py-3">
      <div className="flex items-center justify-between mb-3">
        <button
          onClick={onBack}
          disabled={!onBack}
          className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-ink transition-colors active:bg-brand-line/60 disabled:opacity-0"
          aria-label="Back"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="m15 18-6-6 6-6"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <AINumberChip aiNumber={aiNumber} onChange={onAiNumberChange} />
      </div>
      <ProgressStepper current={step} total={totalSteps} />
    </header>
  );
}
