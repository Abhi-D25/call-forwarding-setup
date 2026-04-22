"use client";

import { useMemo, useState } from "react";
import { formatPhone, isValidPhone, normalizePhone } from "@/lib/format";
import { isValidEmail, isValidName } from "@/lib/validation";
import { listAccountManagers } from "@/lib/accountManagers";

export default function ManagerPage() {
  const managers = useMemo(() => listAccountManagers(), []);

  const [managerId, setManagerId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [aiNumber, setAiNumber] = useState("");
  const [copied, setCopied] = useState(false);

  const link = useMemo(() => {
    if (typeof window === "undefined") return "";
    if (!managerId) return "";
    const params = new URLSearchParams();
    params.set("am", managerId);
    if (isValidName(customerName)) params.set("name", customerName.trim());
    if (isValidEmail(customerEmail)) params.set("email", customerEmail.trim());
    if (isValidPhone(aiNumber)) params.set("aiNumber", normalizePhone(aiNumber));
    return `${window.location.origin}/?${params.toString()}`;
  }, [managerId, customerName, customerEmail, aiNumber]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable (insecure context, permissions) — fall back to selection
      const el = document.getElementById("link-output") as HTMLInputElement | null;
      el?.select();
    }
  };

  return (
    <main className="flex-1 flex flex-col px-6 pt-10 pb-8">
      <header className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-brand-navy flex items-center justify-center">
          <span className="text-white font-black text-lg">R</span>
        </div>
        <div className="leading-tight">
          <div className="font-bold text-brand-navy tracking-tight">Robot Depot</div>
          <div className="text-xs text-brand-mute">Account Manager Tools</div>
        </div>
      </header>

      <div className="flex-1 flex flex-col animate-fade-up">
        <div className="mb-1 text-sm font-semibold text-brand-blue uppercase tracking-wider">
          Internal
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-brand-ink leading-tight mb-4">
          Generate a go-live link for your customer.
        </h1>
        <p className="text-brand-mute text-base leading-relaxed mb-8">
          Pick yourself from the list, optionally pre-fill the customer's info, and copy the link to
          paste into their onboarding email. You'll be CC'd automatically on their go-live or issue
          email.
        </p>

        {managers.length === 0 ? (
          <div className="card p-5 mb-6 bg-brand-amberSoft border-brand-amber/30">
            <div className="text-sm font-semibold text-brand-ink mb-1">
              No account managers configured
            </div>
            <div className="text-xs text-brand-mute leading-relaxed">
              Add entries to <code className="code-chip">lib/accountManagers.ts</code> and redeploy.
            </div>
          </div>
        ) : (
          <div className="space-y-4 mb-6">
            <div>
              <label
                htmlFor="manager"
                className="block text-sm font-semibold text-brand-ink mb-1.5"
              >
                Account manager <span className="text-red-600">*</span>
              </label>
              <select
                id="manager"
                value={managerId}
                onChange={(e) => setManagerId(e.target.value)}
                className="w-full text-base font-medium rounded-xl border-2 px-4 py-3 outline-none transition-colors bg-white border-brand-line focus:border-brand-blue"
              >
                <option value="">Select yourself…</option>
                {managers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </select>
            </div>

            <Field
              id="customer-name"
              label="Customer name"
              type="text"
              autoComplete="off"
              placeholder="Jamie Rivera"
              value={customerName}
              onChange={setCustomerName}
              hint="Optional — pre-fills the welcome page."
            />
            <Field
              id="customer-email"
              label="Customer email"
              type="email"
              autoComplete="off"
              inputMode="email"
              placeholder="jamie@yourbusiness.com"
              value={customerEmail}
              onChange={setCustomerEmail}
              hint="Optional — pre-fills the welcome page."
            />
            <Field
              id="ai-number"
              label="AI receptionist number"
              type="tel"
              inputMode="numeric"
              placeholder="(910) 555-0123"
              value={formatPhone(aiNumber)}
              onChange={(v) => setAiNumber(normalizePhone(v))}
              hint="Optional — the number you provisioned for them."
            />
          </div>
        )}

        {managers.length > 0 && (
          <div>
            <label
              htmlFor="link-output"
              className="block text-sm font-semibold text-brand-ink mb-1.5"
            >
              Shareable link
            </label>
            <div className="card p-4">
              <input
                id="link-output"
                readOnly
                value={link || "Select yourself to generate a link…"}
                onFocus={(e) => e.currentTarget.select()}
                className="w-full text-sm font-mono text-brand-ink bg-transparent outline-none truncate"
              />
            </div>
            <p className="text-xs text-brand-mute mt-1.5 leading-relaxed">
              The customer can still edit any pre-filled field before starting.
            </p>
          </div>
        )}
      </div>

      {managers.length > 0 && (
        <button
          onClick={copy}
          disabled={!link}
          className="btn-primary mt-8"
          aria-label="Copy link"
        >
          {copied ? "Copied ✓" : "Copy link"}
        </button>
      )}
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
        className="w-full text-base font-medium rounded-xl border-2 px-4 py-3 outline-none transition-colors bg-white border-brand-line focus:border-brand-blue"
      />
      {hint && <p className="text-xs text-brand-mute mt-1.5 leading-relaxed">{hint}</p>}
    </div>
  );
}
