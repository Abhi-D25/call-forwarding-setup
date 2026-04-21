"use client";

type Props = {
  onBack: () => void;
};

export function NotSureHelper({ onBack }: Props) {
  return (
    <div className="px-5 py-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">Let's figure out your carrier</h1>
      <p className="text-sm text-brand-mute mb-6">
        Try any of these quick checks — whichever is easiest.
      </p>

      <div className="space-y-3">
        <Tip
          title="Check your monthly bill"
          body="The carrier name is at the top of your bill or in your banking app as the payee — AT&T, Verizon, T-Mobile, etc."
        />
        <Tip
          title="Check your SIM card packaging"
          body="If you still have it, the SIM packaging shows which carrier (or MVNO) you're on."
        />
        <Tip
          title="Android only: dial *#*#4636#*#*"
          body={
            <>
              Opens a hidden info screen. Go to <span className="font-semibold">Phone information</span>{" "}
              → <span className="font-semibold">Network type</span>. This is especially useful for
              Straight Talk, which rides on AT&T, Verizon, or T-Mobile.
            </>
          }
        />
        <Tip
          title="iPhone: Settings → Cellular → Carrier"
          body="Shows the carrier name your SIM is authenticated to."
        />
      </div>

      <button onClick={onBack} className="btn-secondary mt-8">
        ← Back to carrier list
      </button>
    </div>
  );
}

function Tip({ title, body }: { title: string; body: React.ReactNode }) {
  return (
    <div className="card p-4">
      <div className="font-semibold text-brand-ink text-sm mb-1">{title}</div>
      <div className="text-sm text-brand-mute leading-relaxed">{body}</div>
    </div>
  );
}
