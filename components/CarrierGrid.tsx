"use client";

import { Carrier, carriersByCategory } from "@/lib/carriers";

type Props = {
  category: "mobile" | "voip";
  onPick: (carrier: Carrier) => void;
  onNotSure?: () => void;
};

// Brand color hints for each carrier card (subtle accent stripe — not logos)
const ACCENT: Record<string, string> = {
  att: "bg-[#00a8e0]",
  verizon: "bg-[#cd040b]",
  tmobile: "bg-[#e20074]",
  sprint: "bg-[#ffcf00]",
  uscellular: "bg-[#0033a0]",
  cricket: "bg-[#00bf63]",
  boost: "bg-[#f7941d]",
  straighttalk: "bg-[#ed1c24]",
  ringcentral: "bg-[#ff7a00]",
  vonage: "bg-[#ee1e24]",
  googlevoice: "bg-[#4285f4]",
  grasshopper: "bg-[#6bb446]",
  openphone: "bg-[#5046e5]",
  nextiva: "bg-[#d82e2e]",
  dialpad: "bg-[#7c3aed]",
  "8x8": "bg-[#ff3b30]",
};

export function CarrierGrid({ category, onPick, onNotSure }: Props) {
  const carriers = carriersByCategory(category);
  const isMobile = category === "mobile";

  return (
    <div className="px-5 py-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">
        {isMobile ? "Who's your carrier?" : "Which VoIP provider?"}
      </h1>
      <p className="text-sm text-brand-mute mb-6">
        {isMobile
          ? "Pick the carrier that bills your business line."
          : "Pick your business phone platform."}
      </p>

      <div className={isMobile ? "grid grid-cols-2 gap-3" : "space-y-3"}>
        {carriers.map((c) => (
          <button
            key={c.id}
            onClick={() => onPick(c)}
            className={
              isMobile
                ? "card-tappable p-4 relative overflow-hidden group min-h-[92px] flex flex-col justify-between"
                : "card-tappable flex items-center gap-4 group"
            }
          >
            {isMobile && (
              <span
                className={`absolute top-0 left-0 h-1 w-full ${ACCENT[c.id] ?? "bg-brand-navy"}`}
              />
            )}
            {!isMobile && (
              <span
                className={`w-2 h-10 rounded-full flex-shrink-0 ${ACCENT[c.id] ?? "bg-brand-navy"}`}
              />
            )}
            <div className={isMobile ? "" : "flex-1 min-w-0"}>
              <div className="font-bold text-brand-ink text-base leading-tight">{c.name}</div>
              {c.network && c.network !== (c.id as "att" | "verizon" | "tmobile") && (
                <div className="text-[10px] uppercase tracking-wider text-brand-mute mt-1 font-semibold">
                  Runs on {c.network === "att" ? "AT&T" : c.network === "tmobile" ? "T-Mobile" : "Verizon"}
                </div>
              )}
            </div>
            {!isMobile && (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-brand-mute flex-shrink-0">
                <path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        ))}
      </div>

      {isMobile && onNotSure && (
        <button
          onClick={onNotSure}
          className="mt-6 w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-brand-blue rounded-xl border border-dashed border-brand-line hover:bg-white transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          Not sure which carrier you have?
        </button>
      )}
    </div>
  );
}
