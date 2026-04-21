"use client";

import { useState } from "react";
import { Carrier, ForwardingType } from "@/lib/carriers";

type Choice = "recommended" | "allCalls";

type Props = {
  carrier: Carrier;
  onContinue: (types: ForwardingType[]) => void;
};

export function ForwardingTypePicker({ carrier, onContinue }: Props) {
  const supportsNoAnswer = !!carrier.codes?.noAnswer;
  const supportsBusy = !!carrier.codes?.busy;
  const supportsUnconditional = !!carrier.codes?.unconditional;

  // If carrier doesn't support noAnswer+busy, fall back to unconditional-only
  const recommendedAvailable = supportsNoAnswer && supportsBusy;
  const defaultChoice: Choice = recommendedAvailable ? "recommended" : "allCalls";
  const [choice, setChoice] = useState<Choice>(defaultChoice);
  const [whyOpen, setWhyOpen] = useState(false);

  const handleContinue = () => {
    if (choice === "recommended") {
      const list: ForwardingType[] = [];
      if (supportsNoAnswer) list.push("noAnswer");
      if (supportsBusy) list.push("busy");
      onContinue(list);
    } else {
      onContinue(["unconditional"]);
    }
  };

  return (
    <div className="px-5 py-6 animate-fade-up pb-32">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">What should the AI handle?</h1>
      <p className="text-sm text-brand-mute mb-6">
        You can change this anytime by re-running this flow.
      </p>

      <div className="space-y-3">
        {recommendedAvailable && (
          <OptionCard
            active={choice === "recommended"}
            onClick={() => setChoice("recommended")}
            badge="Recommended"
            title="Only calls I miss or can't answer"
            body="Your phone rings first. If you don't pick up within a few rings, or you're already on another call, the AI catches it. You stay in control of calls you can take yourself."
          />
        )}
        {supportsUnconditional && (
          <OptionCard
            active={choice === "allCalls"}
            onClick={() => setChoice("allCalls")}
            title="Every single call"
            body="Your phone never rings — the AI picks up every incoming call. Best for businesses that want the AI to handle everything and filter what matters to you."
          />
        )}
      </div>

      {recommendedAvailable && (
        <button
          onClick={() => setWhyOpen((o) => !o)}
          className="mt-5 text-sm font-semibold text-brand-blue flex items-center gap-1.5"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
            <path
              d="M12 8v4 M12 16h.01"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          {whyOpen ? "Hide" : "Why we recommend this"}
        </button>
      )}

      {whyOpen && (
        <div className="mt-3 p-4 rounded-xl bg-brand-navy/5 text-sm text-brand-ink/80 leading-relaxed animate-fade-up">
          Most businesses want to answer calls personally when they can — returning customers,
          important contacts, scheduled sales calls. With <b>"only calls I miss"</b>, your phone
          still rings as usual, and the AI only steps in when you truly can't answer. You get the
          best of both worlds with zero missed calls.
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 mx-auto max-w-md px-5 pb-6 pt-4 bg-gradient-to-t from-brand-paper via-brand-paper to-transparent">
        <button onClick={handleContinue} className="btn-primary">
          Continue →
        </button>
      </div>
    </div>
  );
}

function OptionCard({
  active,
  onClick,
  badge,
  title,
  body,
}: {
  active: boolean;
  onClick: () => void;
  badge?: string;
  title: string;
  body: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-5 rounded-2xl border-2 transition-all active:scale-[0.98] ${
        active
          ? "border-brand-blue bg-white shadow-cta"
          : "border-brand-line bg-white hover:border-brand-line"
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex-shrink-0 mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center ${
            active ? "border-brand-blue bg-brand-blue" : "border-brand-line"
          }`}
        >
          {active && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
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
        <div className="flex-1 min-w-0">
          {badge && (
            <span className="pill bg-brand-greenSoft text-brand-green mb-2">{badge}</span>
          )}
          <div className="font-bold text-brand-ink text-base mb-1">{title}</div>
          <div className="text-sm text-brand-mute leading-relaxed">{body}</div>
        </div>
      </div>
    </button>
  );
}
