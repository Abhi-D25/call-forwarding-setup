"use client";

import { useState } from "react";
import { Carrier, FORWARDING_TYPE_LABELS, FORWARDING_TYPE_SHORT, ForwardingType } from "@/lib/carriers";
import { buildCode } from "@/lib/buildCode";
import { formatPhone } from "@/lib/format";

type Props = {
  carrier: Carrier;
  forwardingTypes: ForwardingType[];
  aiNumber: string;
  onContinue: () => void;
};

export function ActivationScreen({ carrier, forwardingTypes, aiNumber, onContinue }: Props) {
  const [activatedTypes, setActivatedTypes] = useState<Set<ForwardingType>>(new Set());

  const hasDialCodes = !!carrier.codes && forwardingTypes.some((t) => carrier.codes?.[t]);
  const isVoip = carrier.category === "voip";
  const allActivated = forwardingTypes.every((t) => activatedTypes.has(t));

  const markActivated = (type: ForwardingType) => {
    setActivatedTypes((prev) => {
      const next = new Set(prev);
      next.add(type);
      return next;
    });
  };

  return (
    <div className="px-5 py-6 animate-fade-up pb-32">
      <div className="mb-6">
        <div className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-1">
          {carrier.name}
        </div>
        <h1 className="text-2xl font-bold text-brand-ink mb-2">
          {isVoip ? "Set up forwarding in your portal" : "Activate forwarding"}
        </h1>
        <p className="text-sm text-brand-mute">
          {hasDialCodes
            ? forwardingTypes.length > 1
              ? "Two quick dials — one for each forwarding type."
              : "One quick tap to send the forwarding code."
            : "Follow these steps in your account portal."}
        </p>
      </div>

      {/* Primary activation: dial codes */}
      {hasDialCodes &&
        forwardingTypes.map((type) => {
          const built = buildCode(carrier, type, aiNumber);
          if (!built) return null;
          const done = activatedTypes.has(type);
          return (
            <DialCard
              key={type}
              type={type}
              built={built}
              done={done}
              multi={forwardingTypes.length > 1}
              onActivate={() => markActivated(type)}
            />
          );
        })}

      {/* VoIP / landline without dial codes: portal-first */}
      {!hasDialCodes && carrier.portal && (
        <PortalCard
          carrier={carrier}
          aiNumber={aiNumber}
          onMarkDone={() => forwardingTypes.forEach(markActivated)}
          done={allActivated}
        />
      )}

      {/* Fallback methods */}
      {carrier.settingsSteps && (
        <Accordion title="Prefer to use your phone settings menu?">
          <ol className="space-y-2 text-sm text-brand-ink/80 list-decimal pl-5">
            {carrier.settingsSteps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
            <li className="leading-relaxed">
              When asked for a forwarding number, enter:{" "}
              <span className="code-chip">{aiNumber}</span>
            </li>
          </ol>
        </Accordion>
      )}

      {hasDialCodes && carrier.portal && (
        <Accordion title={`Prefer the ${carrier.name} online portal?`}>
          <a
            href={carrier.portal.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-blue mb-3"
          >
            Open {carrier.portal.label} ↗
          </a>
          <ol className="space-y-2 text-sm text-brand-ink/80 list-decimal pl-5">
            {carrier.portal.steps.map((step, i) => (
              <li key={i} className="leading-relaxed">
                {step}
              </li>
            ))}
            <li className="leading-relaxed">
              Forwarding number to enter:{" "}
              <span className="code-chip">{formatPhone(aiNumber)}</span>
            </li>
          </ol>
        </Accordion>
      )}

      {carrier.notes && carrier.notes.length > 0 && (
        <div className="card p-4 mt-6 bg-brand-amberSoft/60 border-brand-amber/30">
          <div className="text-xs font-bold text-brand-amber uppercase tracking-wider mb-2">
            Notes for {carrier.name}
          </div>
          <ul className="space-y-1.5 text-sm text-brand-ink/90 leading-relaxed">
            {carrier.notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 mx-auto max-w-md px-5 pb-6 pt-4 bg-gradient-to-t from-brand-paper via-brand-paper to-transparent">
        <button
          onClick={onContinue}
          className="btn-primary"
          disabled={!allActivated && hasDialCodes}
        >
          {allActivated || !hasDialCodes ? "I've activated it →" : "Activate all above to continue"}
        </button>
      </div>
    </div>
  );
}

function DialCard({
  type,
  built,
  done,
  multi,
  onActivate,
}: {
  type: ForwardingType;
  built: ReturnType<typeof buildCode> & {};
  done: boolean;
  multi: boolean;
  onActivate: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(built!.dialString);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked — ignore
    }
  };

  return (
    <div className="card p-5 mb-4">
      {multi && (
        <div className="flex items-center gap-2 mb-3">
          <span className="pill bg-brand-navy/10 text-brand-navy">
            {FORWARDING_TYPE_SHORT[type]}
          </span>
          <span className="text-xs text-brand-mute">{FORWARDING_TYPE_LABELS[type]}</span>
        </div>
      )}
      {!multi && (
        <div className="text-sm text-brand-mute mb-3">
          {FORWARDING_TYPE_LABELS[type]}
        </div>
      )}

      <div className="flex items-center gap-3 bg-brand-ink/5 rounded-xl py-3 px-4 mb-4">
        <span className="flex-1 font-mono text-lg font-bold text-brand-ink break-all text-center">
          {built!.display}
        </span>
        <button
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy dial code"}
          className={`flex-shrink-0 w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${
            copied
              ? "bg-brand-green border-brand-green text-white"
              : "bg-white border-brand-line text-brand-mute hover:text-brand-blue hover:border-brand-blue"
          }`}
        >
          {copied ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="m5 12 5 5L20 7"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <rect
                x="9"
                y="9"
                width="12"
                height="12"
                rx="2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          )}
        </button>
      </div>

      <a
        href={built!.telHref}
        onClick={() => {
          // Mark activated when user taps to dial. iOS doesn't always return focus reliably,
          // so we optimistically mark it so they can continue.
          setTimeout(onActivate, 400);
        }}
        className={`block w-full text-center rounded-2xl font-bold text-base py-4 shadow-cta transition-all active:scale-[0.98] ${
          done ? "bg-brand-green text-white" : "bg-brand-navy text-white"
        }`}
      >
        {done ? (
          <span className="inline-flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="m5 12 5 5L20 7"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Dialed — re-dial if needed
          </span>
        ) : (
          <span className="inline-flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"
                stroke="white"
                strokeWidth="2"
                strokeLinejoin="round"
              />
            </svg>
            Tap to dial
          </span>
        )}
      </a>

      {!done && (
        <div className="flex justify-end mt-3">
          <button onClick={onActivate} className="text-xs font-semibold text-brand-blue">
            Already did it
          </button>
        </div>
      )}
    </div>
  );
}

function PortalCard({
  carrier,
  aiNumber,
  onMarkDone,
  done,
}: {
  carrier: Carrier;
  aiNumber: string;
  onMarkDone: () => void;
  done: boolean;
}) {
  if (!carrier.portal) return null;

  return (
    <div className="card p-5 mb-4">
      <a
        href={carrier.portal.url}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary block text-center mb-4"
      >
        Open {carrier.portal.label} ↗
      </a>

      <ol className="space-y-2 text-sm text-brand-ink/90 list-decimal pl-5 mb-4">
        {carrier.portal.steps.map((step, i) => (
          <li key={i} className="leading-relaxed">
            {step}
          </li>
        ))}
        <li className="leading-relaxed">
          Forwarding number to enter:{" "}
          <span className="code-chip">{formatPhone(aiNumber)}</span>
        </li>
      </ol>

      <button
        onClick={onMarkDone}
        className={`w-full rounded-xl py-3 font-semibold text-sm transition-colors ${
          done
            ? "bg-brand-greenSoft text-brand-green"
            : "bg-brand-navy/5 text-brand-navy hover:bg-brand-navy/10"
        }`}
      >
        {done ? "✓ Saved in portal" : "I've saved the settings"}
      </button>
    </div>
  );
}

function Accordion({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="card mt-4 overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-5 py-4 flex items-center justify-between text-left"
      >
        <span className="font-semibold text-sm text-brand-ink">{title}</span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          className={`text-brand-mute transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && <div className="px-5 pb-5 animate-fade-up">{children}</div>}
    </div>
  );
}
