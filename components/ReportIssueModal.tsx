"use client";

import { useEffect, useState } from "react";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (message: string) => Promise<{ ok: boolean; error?: string }>;
};

export function ReportIssueModal({ open, onClose, onSubmit }: Props) {
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      setMessage("");
      setError(null);
      setSubmitting(false);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    const res = await onSubmit(message.trim());
    if (!res.ok) {
      setSubmitting(false);
      setError(res.error ?? "Couldn't send — please try again.");
      return;
    }
    // Parent handles navigation to calendar; don't reset here
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center animate-fade-up" role="dialog">
      <button
        onClick={submitting ? undefined : onClose}
        aria-label="Close"
        className="absolute inset-0 bg-brand-ink/60"
      />
      <div className="relative mx-auto w-full max-w-md bg-white rounded-t-3xl max-h-[90dvh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-brand-line px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-brand-ink text-lg">Report an issue</h2>
          <button
            onClick={onClose}
            disabled={submitting}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-ink active:bg-brand-line/60 disabled:opacity-40"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12 M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-5">
          <p className="text-sm text-brand-mute leading-relaxed mb-5">
            Our team will be notified right away and you'll be taken to a calendar to book a quick
            support call.
          </p>

          <label htmlFor="issue-msg" className="block text-sm font-semibold text-brand-ink mb-1.5">
            What went wrong?{" "}
            <span className="text-brand-mute font-normal">(optional)</span>
          </label>
          <textarea
            id="issue-msg"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={submitting}
            placeholder="E.g. 'Dial code didn't activate' or 'My phone still rings'. Leave blank if you just want to book a call."
            className="w-full text-sm rounded-xl border-2 border-brand-line focus:border-brand-blue outline-none px-4 py-3 transition-colors resize-none bg-white leading-relaxed"
          />
          <p className="text-xs text-brand-mute mt-1.5 leading-relaxed">
            You can also describe the issue on the call — it's okay to skip this.
          </p>

          {error && (
            <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary mt-6"
          >
            {submitting ? "Sending…" : "Send & book a call"}
          </button>
          <button
            onClick={onClose}
            disabled={submitting}
            className="btn-ghost mt-2 w-full"
          >
            Never mind, go back
          </button>
        </div>
      </div>
    </div>
  );
}
