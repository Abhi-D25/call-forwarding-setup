"use client";

import { useEffect } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
};

export function TroubleshootingSheet({ open, onClose }: Props) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center animate-fade-up" role="dialog">
      <button
        onClick={onClose}
        aria-label="Close troubleshooting"
        className="absolute inset-0 bg-brand-ink/50"
      />
      <div className="relative mx-auto w-full max-w-md bg-white rounded-t-3xl max-h-[85dvh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-brand-line px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-brand-ink text-lg">Troubleshooting</h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-ink active:bg-brand-line/60"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12 M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-6 space-y-5">
          <Section title="If your business phone rings instead of the AI">
            <p>
              Call forwarding may not have saved correctly. Try the dial-code method directly from
              the handset — this is the most reliable method across all carriers.
            </p>
            <p>
              <b>On iPhone:</b> Settings → Phone → Call Forwarding — confirm the toggle is ON and
              the number shown is your AI receptionist number.
            </p>
            <p>
              <b>On Android:</b> Phone app → Settings → Call Forwarding — confirm the forwarding
              number is correct.
            </p>
            <p>
              If the number saved incorrectly, simply re-enter the AI receptionist number and save
              again.
            </p>
          </Section>

          <Section title="If the dial code won't activate">
            <p>
              Some business plans require carrier support to enable forwarding first. Try the
              online portal or settings-menu method instead.
            </p>
            <p>
              GSM codes (T-Mobile, Boost) must end with <code className="code-chip">#</code> — your
              dialer may auto-strip it. Try the settings menu on those networks if the dial fails.
            </p>
          </Section>

          <Section title="Still stuck?">
            <p>
              Reply to your onboarding email and include:
            </p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Your carrier name</li>
              <li>What you heard when you tested</li>
              <li>The exact dial code or portal step that failed</li>
            </ul>
            <p>We'll get it sorted quickly.</p>
          </Section>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-bold text-brand-ink text-base mb-2">{title}</h3>
      <div className="text-sm text-brand-mute leading-relaxed space-y-2">{children}</div>
    </div>
  );
}
