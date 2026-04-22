"use client";

import { useEffect, useState } from "react";
import { SchedulePicker } from "./SchedulePicker";

type SubmitResult = {
  ok: boolean;
  meetLink?: string;
  startIso?: string;
  error?: string;
  fallbackUrl?: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (message: string, startIso: string) => Promise<SubmitResult>;
};

type Phase = "message" | "schedule" | "sending" | "success" | "partial";

export function ReportIssueModal({ open, onClose, onSubmit }: Props) {
  const [phase, setPhase] = useState<Phase>("message");
  const [message, setMessage] = useState("");
  const [startIso, setStartIso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirmedStart, setConfirmedStart] = useState<string | null>(null);
  const [fallbackUrl, setFallbackUrl] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      setPhase("message");
      setMessage("");
      setStartIso(null);
      setError(null);
      setConfirmedStart(null);
      setFallbackUrl(null);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  const handleNext = () => {
    setError(null);
    setPhase("schedule");
  };

  const handleSchedule = async () => {
    if (!startIso) return;
    setError(null);
    setPhase("sending");
    const res = await onSubmit(message.trim(), startIso);
    if (!res.ok) {
      setError(res.error ?? "Couldn't send — please try again.");
      setPhase("schedule");
      return;
    }
    if (res.meetLink && res.startIso) {
      setConfirmedStart(res.startIso);
      setPhase("success");
    } else {
      setFallbackUrl(res.fallbackUrl ?? null);
      setPhase("partial");
    }
  };

  const sending = phase === "sending";
  const locked = sending || phase === "success" || phase === "partial";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center animate-fade-up" role="dialog">
      <button
        onClick={locked && phase !== "success" && phase !== "partial" ? undefined : onClose}
        aria-label="Close"
        className="absolute inset-0 bg-brand-ink/60"
      />
      <div className="relative mx-auto w-full max-w-md bg-white rounded-t-3xl max-h-[90dvh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-brand-line px-5 py-4 flex items-center justify-between">
          <h2 className="font-bold text-brand-ink text-lg">
            {phase === "success"
              ? "Call booked"
              : phase === "partial"
              ? "We got your report"
              : "Report an issue"}
          </h2>
          <button
            onClick={onClose}
            disabled={sending}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-brand-ink active:bg-brand-line/60 disabled:opacity-40"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M6 6l12 12 M18 6 6 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-5 py-5">
          {phase === "message" && (
            <>
              <p className="text-sm text-brand-mute leading-relaxed mb-5">
                Tell us what went wrong, then pick a time for a quick support call. We'll send a
                calendar invite with a Google Meet link.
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
                placeholder="E.g. 'Dial code didn't activate' or 'My phone still rings'. Leave blank if you just want to book a call."
                className="w-full text-sm rounded-xl border-2 border-brand-line focus:border-brand-blue outline-none px-4 py-3 transition-colors resize-none bg-white leading-relaxed"
              />
              <p className="text-xs text-brand-mute mt-1.5 leading-relaxed">
                You can also describe the issue on the call — it's okay to skip this.
              </p>

              <button onClick={handleNext} className="btn-primary mt-6">
                Next: choose a time
              </button>
              <button onClick={onClose} className="btn-ghost mt-2 w-full">
                Never mind, go back
              </button>
            </>
          )}

          {(phase === "schedule" || phase === "sending") && (
            <>
              <p className="text-sm text-brand-mute leading-relaxed mb-5">
                Pick any day and time that works for you. We'll send a Google Calendar invite with a
                Meet link to you, your account manager, and our support team.
              </p>

              <SchedulePicker onChange={setStartIso} disabled={sending} />

              {error && (
                <div className="mt-4 p-3 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                onClick={handleSchedule}
                disabled={sending || !startIso}
                className="btn-primary mt-6"
              >
                {sending ? "Scheduling…" : "Schedule call"}
              </button>
              <button
                onClick={() => setPhase("message")}
                disabled={sending}
                className="btn-ghost mt-2 w-full"
              >
                Back
              </button>
            </>
          )}

          {phase === "success" && confirmedStart && (
            <>
              <div className="p-4 rounded-2xl bg-brand-greenSoft border border-brand-green/30 mb-5">
                <div className="text-xs font-bold uppercase tracking-wider text-brand-green mb-1">
                  Confirmed
                </div>
                <div className="text-sm font-semibold text-brand-ink">
                  {new Date(confirmedStart).toLocaleString(undefined, {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </div>
              </div>
              <p className="text-sm text-brand-mute leading-relaxed mb-5">
                A calendar invite with the Meet link is on its way to your inbox.
              </p>
              <button onClick={onClose} className="btn-primary">
                Close
              </button>
            </>
          )}

          {phase === "partial" && (
            <>
              <p className="text-sm text-brand-ink leading-relaxed mb-4">
                Your report was sent to our support team. We hit a snag creating the calendar
                invite automatically.
              </p>
              {fallbackUrl ? (
                <>
                  <p className="text-sm text-brand-mute leading-relaxed mb-5">
                    You can book a time manually instead:
                  </p>
                  <a
                    href={fallbackUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center justify-center"
                  >
                    Open booking calendar
                  </a>
                </>
              ) : (
                <p className="text-sm text-brand-mute leading-relaxed mb-5">
                  Someone from our team will reach out shortly.
                </p>
              )}
              <button onClick={onClose} className="btn-ghost mt-2 w-full">
                Close
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
