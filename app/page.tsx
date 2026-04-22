"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatPhone, isValidPhone, normalizePhone } from "@/lib/format";
import { isValidEmail, isValidName } from "@/lib/validation";
import { loadCustomer, saveCustomer } from "@/lib/customer";

type Errors = {
  name?: string;
  email?: string;
  aiNumber?: string;
};

export default function WelcomePage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-brand-mute">Loading…</div>}>
      <WelcomeInner />
    </Suspense>
  );
}

function WelcomeInner() {
  const router = useRouter();
  const params = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [aiNumber, setAiNumber] = useState("");
  const [accountManagerId, setAccountManagerId] = useState<string | undefined>(undefined);
  const [submitted, setSubmitted] = useState(false);

  // Rehydrate previously-entered customer info if they come back, then apply
  // any URL overrides (AM-generated links take precedence so re-sent links
  // always reflect the latest values).
  useEffect(() => {
    const existing = loadCustomer();
    if (existing) {
      setName(existing.name);
      setEmail(existing.email);
      if (existing.accountManagerId) setAccountManagerId(existing.accountManagerId);
    }
    const urlAi = params.get("aiNumber");
    if (urlAi) setAiNumber(normalizePhone(urlAi));
    const urlName = params.get("name");
    if (urlName && isValidName(urlName)) setName(urlName.trim());
    const urlEmail = params.get("email");
    if (urlEmail && isValidEmail(urlEmail)) setEmail(urlEmail.trim());
    const urlAm = params.get("am");
    if (urlAm && urlAm.trim().length > 0) setAccountManagerId(urlAm.trim());
  }, [params]);

  const errors: Errors = {};
  if (!isValidName(name)) errors.name = "Please enter your full name.";
  if (!isValidEmail(email)) errors.email = "Please enter a valid email address.";
  if (!isValidPhone(aiNumber)) errors.aiNumber = "Please enter a valid 10-digit U.S. phone number.";

  const valid = Object.keys(errors).length === 0;
  const showErr = (k: keyof Errors) => submitted && errors[k];

  const start = () => {
    setSubmitted(true);
    if (!valid) return;
    saveCustomer({
      name: name.trim(),
      email: email.trim(),
      ...(accountManagerId ? { accountManagerId } : {}),
    });
    const q = new URLSearchParams({
      aiNumber: normalizePhone(aiNumber),
      step: "phoneType",
    });
    router.push(`/setup?${q.toString()}`);
  };

  return (
    <main className="flex-1 flex flex-col px-6 pt-10 pb-8">
      <header className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-navy flex items-center justify-center">
          <span className="text-white font-black text-lg">R</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-brand-navy tracking-tight">Robot Depot</div>
          <div className="text-xs text-brand-mute">AI Receptionist Setup</div>
        </div>
      </header>

      <div className="flex-1 flex flex-col animate-fade-up">
        <div className="mb-1 text-sm font-semibold text-brand-blue uppercase tracking-wider">
          You're almost live
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-brand-ink leading-tight mb-4">
          Forward your business line to your AI receptionist.
        </h1>
        <p className="text-brand-mute text-base leading-relaxed mb-8">
          Your customers keep calling your regular business number — the AI just picks up on your
          behalf. Takes about <span className="font-semibold text-brand-ink">2 minutes</span>.
        </p>

        <div className="space-y-4 mb-6">
          <Field
            id="name"
            label="Your name"
            type="text"
            autoComplete="name"
            placeholder="Jamie Rivera"
            value={name}
            onChange={setName}
            error={showErr("name") ? errors.name : undefined}
          />
          <Field
            id="email"
            label="Your email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="jamie@yourbusiness.com"
            value={email}
            onChange={setEmail}
            error={showErr("email") ? errors.email : undefined}
            hint="We'll use this if our team needs to reach you."
          />
          <Field
            id="ai-number"
            label="Your AI receptionist number"
            type="tel"
            inputMode="numeric"
            placeholder="(910) 555-0123"
            value={formatPhone(aiNumber)}
            onChange={(v) => setAiNumber(normalizePhone(v))}
            error={showErr("aiNumber") ? errors.aiNumber : undefined}
            hint="This was provided in your onboarding email. If you can't find it, check with your setup contact."
          />
        </div>

        <ul className="space-y-2.5 text-sm text-brand-ink">
          <Step n={1} label="Tell us your phone carrier" />
          <Step n={2} label="Choose what the AI handles" />
          <Step n={3} label="Activate with one tap" />
          <Step n={4} label="Test by calling yourself" />
        </ul>
      </div>

      <button onClick={start} className="btn-primary mt-8" aria-label="Start setup">
        Let's get started →
      </button>
    </main>
  );
}

function Field({
  id,
  label,
  type,
  autoComplete,
  inputMode,
  placeholder,
  value,
  onChange,
  error,
  hint,
}: {
  id: string;
  label: string;
  type: string;
  autoComplete?: string;
  inputMode?: "text" | "email" | "numeric" | "tel";
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-brand-ink mb-1.5">
        {label}
      </label>
      <input
        id={id}
        type={type}
        autoComplete={autoComplete}
        inputMode={inputMode}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full text-base font-medium rounded-xl border-2 px-4 py-3 outline-none transition-colors bg-white ${
          error ? "border-red-400 focus:border-red-500" : "border-brand-line focus:border-brand-blue"
        }`}
      />
      {error ? (
        <p className="text-xs text-red-600 mt-1.5 font-medium">{error}</p>
      ) : hint ? (
        <p className="text-xs text-brand-mute mt-1.5 leading-relaxed">{hint}</p>
      ) : null}
    </div>
  );
}

function Step({ n, label }: { n: number; label: string }) {
  return (
    <li className="flex items-center gap-3">
      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-brand-navy/10 text-brand-navy font-bold text-xs flex items-center justify-center">
        {n}
      </span>
      <span className="text-brand-ink/80">{label}</span>
    </li>
  );
}
