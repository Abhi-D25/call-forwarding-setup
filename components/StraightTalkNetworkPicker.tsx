"use client";

import { getCarrier } from "@/lib/carriers";

type Props = {
  onPick: (underlyingCarrierId: "att" | "verizon" | "tmobile") => void;
};

const OPTIONS = [
  { id: "att", label: "AT&T network" },
  { id: "tmobile", label: "T-Mobile network" },
  { id: "verizon", label: "Verizon network" },
] as const;

export function StraightTalkNetworkPicker({ onPick }: Props) {
  return (
    <div className="px-5 py-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">Which network does your SIM use?</h1>
      <p className="text-sm text-brand-mute mb-6">
        Straight Talk operates across three networks, and the dial codes differ. Here's how to check:
      </p>

      <div className="card p-4 bg-brand-amberSoft/60 border-brand-amber/30 mb-6">
        <div className="text-xs font-bold text-brand-amber uppercase tracking-wider mb-1">
          How to check
        </div>
        <div className="text-sm text-brand-ink leading-relaxed">
          Look at your SIM card packaging, or on Android dial{" "}
          <code className="code-chip text-xs">*#*#4636#*#*</code> → Phone info → Network type.
        </div>
      </div>

      <div className="space-y-3">
        {OPTIONS.map((opt) => {
          const carrier = getCarrier(opt.id);
          return (
            <button
              key={opt.id}
              onClick={() => onPick(opt.id)}
              className="card-tappable flex items-center justify-between"
            >
              <span className="font-bold text-brand-ink">{opt.label}</span>
              <span className="text-xs text-brand-mute">
                Uses {carrier?.codeStyle === "gsm" ? "**XX*[num]#" : "*72-style"} codes
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
