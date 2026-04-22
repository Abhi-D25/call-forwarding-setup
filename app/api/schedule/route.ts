import { NextResponse } from "next/server";
import { createSupportCallEvent } from "@/lib/calendar";
import { getAccountManagerById } from "@/lib/accountManagers";
import { isValidEmail } from "@/lib/validation";

export const runtime = "nodejs";

type Payload = {
  customer: { name: string; email: string };
  aiNumber: string;
  carrierName: string;
  forwardingLabels: string[];
  message?: string;
  accountManagerId?: string;
  startIso: string;
  durationMin?: number;
};

function validate(body: unknown): Payload | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid payload" };
  const b = body as Record<string, unknown>;

  const c = b.customer as { name?: unknown; email?: unknown } | undefined;
  if (!c || typeof c.name !== "string" || typeof c.email !== "string") {
    return { error: "Missing customer" };
  }
  if (c.name.trim().length < 2) return { error: "Invalid name" };
  if (!isValidEmail(c.email)) return { error: "Invalid email" };

  if (typeof b.aiNumber !== "string" || b.aiNumber.replace(/\D/g, "").length !== 10) {
    return { error: "Invalid aiNumber" };
  }
  if (typeof b.carrierName !== "string" || b.carrierName.length === 0) {
    return { error: "Invalid carrierName" };
  }
  if (!Array.isArray(b.forwardingLabels)) return { error: "Invalid forwardingLabels" };

  if (typeof b.startIso !== "string") return { error: "Invalid startIso" };
  const start = new Date(b.startIso);
  if (Number.isNaN(start.getTime())) return { error: "Invalid startIso" };
  if (start.getTime() < Date.now() - 60_000) {
    return { error: "startIso must be in the future" };
  }

  const durationMin =
    typeof b.durationMin === "number" && b.durationMin >= 15 && b.durationMin <= 120
      ? Math.round(b.durationMin)
      : 30;

  const accountManagerId =
    typeof b.accountManagerId === "string" && b.accountManagerId.trim().length > 0
      ? b.accountManagerId.trim()
      : undefined;

  const message = typeof b.message === "string" ? b.message.trim() : "";

  return {
    customer: { name: c.name.trim(), email: c.email.trim() },
    aiNumber: b.aiNumber.replace(/\D/g, "").slice(0, 10),
    carrierName: b.carrierName,
    forwardingLabels: b.forwardingLabels.filter((x): x is string => typeof x === "string"),
    startIso: start.toISOString(),
    durationMin,
    ...(accountManagerId ? { accountManagerId } : {}),
    ...(message ? { message } : {}),
  };
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const result = validate(body);
  if ("error" in result) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }

  const manager = getAccountManagerById(result.accountManagerId);
  const supportEmail = process.env.SUPPORT_EMAIL ?? "support@acti-vate.ai";

  try {
    const event = await createSupportCallEvent({
      startIso: result.startIso,
      durationMin: result.durationMin ?? 30,
      customer: result.customer,
      manager,
      supportEmail,
      aiNumber: result.aiNumber,
      carrierName: result.carrierName,
      forwardingLabels: result.forwardingLabels,
      message: result.message,
    });

    return NextResponse.json({
      ok: true,
      meetLink: event.meetLink,
      startIso: event.startIso,
      eventId: event.eventId,
      htmlLink: event.htmlLink,
    });
  } catch (err) {
    console.error("[schedule] Failed to create calendar event:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { ok: false, error: `Calendar: ${msg}` },
      { status: 500 }
    );
  }
}
