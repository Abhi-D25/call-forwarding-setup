"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Carrier, FORWARDING_TYPE_LABELS, ForwardingType, getCarrier } from "@/lib/carriers";
import { isValidPhone, normalizePhone } from "@/lib/format";
import { Customer, loadCustomer } from "@/lib/customer";
import { CALENDAR_URL, notifyGoLive, notifyIssue, scheduleSupportCall } from "@/lib/notifications";
import { SetupHeader } from "@/components/SetupHeader";
import { PhoneTypePicker } from "@/components/PhoneTypePicker";
import { CarrierGrid } from "@/components/CarrierGrid";
import { NotSureHelper } from "@/components/NotSureHelper";
import { StraightTalkNetworkPicker } from "@/components/StraightTalkNetworkPicker";
import { ForwardingTypePicker } from "@/components/ForwardingTypePicker";
import { ActivationScreen } from "@/components/ActivationScreen";
import { TestChecklist } from "@/components/TestChecklist";
import { SuccessScreen } from "@/components/SuccessScreen";
import { TroubleshootingSheet } from "@/components/TroubleshootingSheet";
import { ReportIssueModal } from "@/components/ReportIssueModal";

type Step =
  | "phoneType"
  | "carrier"
  | "notSure"
  | "straightTalkNetwork"
  | "forwarding"
  | "activate"
  | "test"
  | "done";

const STEP_INDEX: Record<Step, number> = {
  phoneType: 1,
  carrier: 2,
  notSure: 2,
  straightTalkNetwork: 2,
  forwarding: 3,
  activate: 4,
  test: 5,
  done: 5,
};

const TOTAL_STEPS = 5;

export default function SetupPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-brand-mute">Loading…</div>}>
      <SetupInner />
    </Suspense>
  );
}

function SetupInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [troubleOpen, setTroubleOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [submittingLive, setSubmittingLive] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [customerChecked, setCustomerChecked] = useState(false);

  useEffect(() => {
    setCustomer(loadCustomer());
    setCustomerChecked(true);
  }, []);

  const aiNumber = normalizePhone(params.get("aiNumber") ?? "");
  const step = (params.get("step") ?? "phoneType") as Step;
  const phoneType = params.get("phoneType") as "mobile" | "landline" | "voip" | null;
  const carrierId = params.get("carrier");
  const forwardingParam = params.get("forwarding");

  const carrier: Carrier | undefined = useMemo(() => {
    if (!carrierId) return undefined;
    return getCarrier(carrierId);
  }, [carrierId]);

  const forwardingTypes: ForwardingType[] = useMemo(() => {
    if (!forwardingParam) return [];
    return forwardingParam.split(",").filter(Boolean) as ForwardingType[];
  }, [forwardingParam]);

  const forwardingLabels = useMemo(
    () => forwardingTypes.map((t) => FORWARDING_TYPE_LABELS[t]),
    [forwardingTypes]
  );

  const pushParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(updates)) {
        if (v === null) next.delete(k);
        else next.set(k, v);
      }
      router.push(`/setup?${next.toString()}`);
    },
    [params, router]
  );

  const goTo = (s: Step) => pushParams({ step: s });
  const updateAiNumber = (n: string) => pushParams({ aiNumber: n });

  const backMap: Partial<Record<Step, Step>> = {
    carrier: "phoneType",
    notSure: "carrier",
    straightTalkNetwork: "carrier",
    forwarding: "carrier",
    activate: "forwarding",
    test: "activate",
  };

  const back = () => {
    const target = backMap[step];
    if (target) goTo(target);
    else router.push("/");
  };

  // Wait until we've tried to load the customer before guarding (prevents redirect flash)
  if (!customerChecked) {
    return <div className="p-6 text-sm text-brand-mute">Loading…</div>;
  }

  // Guard: aiNumber + customer required
  if (!isValidPhone(aiNumber) || !customer) {
    if (typeof window !== "undefined") {
      const q = new URLSearchParams();
      if (aiNumber) q.set("aiNumber", aiNumber);
      router.replace(q.toString() ? `/?${q.toString()}` : "/");
    }
    return null;
  }

  // Guard: carrier required for downstream steps
  if (
    (step === "forwarding" || step === "activate" || step === "test" || step === "done") &&
    !carrier
  ) {
    if (typeof window !== "undefined") {
      goTo("carrier");
    }
    return null;
  }

  if (step === "done" && carrier) {
    return (
      <SuccessScreen
        aiNumber={aiNumber}
        carrierName={carrier.name}
        onStartOver={() => router.push("/")}
      />
    );
  }

  const handleConfirmLive = async () => {
    if (!carrier) return;
    setSubmittingLive(true);
    setLiveError(null);
    const result = await notifyGoLive({
      customer,
      aiNumber,
      carrierName: carrier.name,
      forwardingLabels,
      accountManagerId: customer.accountManagerId,
    });
    setSubmittingLive(false);
    if (!result.ok) {
      setLiveError("We couldn't send the confirmation email. You're still live — please try again or continue anyway.");
      // Still advance on retry click — but for now let them retry
      return;
    }
    goTo("done");
  };

  const handleReportIssueSubmit = async (message: string, startIso: string) => {
    if (!carrier) return { ok: false, error: "Missing carrier context" };
    const ctx = {
      customer,
      aiNumber,
      carrierName: carrier.name,
      forwardingLabels,
      message: message || undefined,
      accountManagerId: customer.accountManagerId,
    };
    const [notifyRes, scheduleRes] = await Promise.all([
      notifyIssue(ctx),
      scheduleSupportCall({ ...ctx, startIso }),
    ]);
    if (!notifyRes.ok) {
      return { ok: false, error: "We couldn't send the report. Please try again." };
    }
    if (scheduleRes.ok) {
      return { ok: true, meetLink: scheduleRes.meetLink, startIso: scheduleRes.startIso };
    }
    // Notify went through but calendar failed — let the customer book manually.
    return { ok: true, fallbackUrl: CALENDAR_URL };
  };

  return (
    <>
      <SetupHeader
        step={STEP_INDEX[step]}
        totalSteps={TOTAL_STEPS}
        aiNumber={aiNumber}
        onAiNumberChange={updateAiNumber}
        onBack={step === "phoneType" ? undefined : back}
      />

      <main className="flex-1 flex flex-col">
        {step === "phoneType" && (
          <PhoneTypePicker
            onPick={(type) => pushParams({ phoneType: type, step: "carrier", carrier: null })}
          />
        )}

        {step === "carrier" && (phoneType === "mobile" || phoneType === "voip") && (
          <CarrierGrid
            category={phoneType}
            onPick={(c) => {
              if (c.requiresNetworkSelection) {
                pushParams({ carrier: c.id, step: "straightTalkNetwork" });
              } else if (c.category === "voip") {
                pushParams({ carrier: c.id, forwarding: "unconditional", step: "activate" });
              } else {
                pushParams({ carrier: c.id, step: "forwarding" });
              }
            }}
            onNotSure={phoneType === "mobile" ? () => goTo("notSure") : undefined}
          />
        )}

        {step === "carrier" && phoneType === "landline" && (
          <LandlineGate
            onContinue={() => pushParams({ carrier: "landline", step: "forwarding" })}
          />
        )}

        {step === "notSure" && <NotSureHelper onBack={() => goTo("carrier")} />}

        {step === "straightTalkNetwork" && (
          <StraightTalkNetworkPicker
            onPick={(underlyingId) =>
              pushParams({ carrier: underlyingId, step: "forwarding" })
            }
          />
        )}

        {step === "forwarding" && carrier && (
          <ForwardingTypePicker
            carrier={carrier}
            onContinue={(types) =>
              pushParams({ forwarding: types.join(","), step: "activate" })
            }
          />
        )}

        {step === "activate" && carrier && forwardingTypes.length > 0 && (
          <ActivationScreen
            carrier={carrier}
            forwardingTypes={forwardingTypes}
            aiNumber={aiNumber}
            onContinue={() => goTo("test")}
          />
        )}

        {step === "test" && (
          <TestChecklist
            aiNumber={aiNumber}
            submittingLive={submittingLive}
            liveError={liveError}
            onDone={handleConfirmLive}
            onReportIssue={() => setReportOpen(true)}
            onTrouble={() => setTroubleOpen(true)}
          />
        )}
      </main>

      <TroubleshootingSheet open={troubleOpen} onClose={() => setTroubleOpen(false)} />
      <ReportIssueModal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        onSubmit={handleReportIssueSubmit}
      />
    </>
  );
}

function LandlineGate({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="px-5 py-6 animate-fade-up">
      <h1 className="text-2xl font-bold text-brand-ink mb-2">Traditional landline</h1>
      <p className="text-sm text-brand-mute mb-6">
        If your business phone is provided by a local phone company (not a wireless carrier or
        VoIP platform), we'll use standard dial codes that work with most U.S. landline providers.
      </p>
      <button onClick={onContinue} className="btn-primary">
        Continue →
      </button>
    </div>
  );
}
