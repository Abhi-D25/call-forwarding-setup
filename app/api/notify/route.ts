import { NextResponse } from "next/server";
import { Resend } from "resend";
import { getAccountManagerById } from "@/lib/accountManagers";
import { escapeHtml } from "@/lib/html";
import { isValidEmail } from "@/lib/validation";

export const runtime = "nodejs";

type GoLivePayload = {
  type: "goLive";
  customer: { name: string; email: string };
  aiNumber: string; // 10 digits
  carrierName: string;
  forwardingLabels: string[];
  accountManagerId?: string;
};

type IssuePayload = {
  type: "issue";
  customer: { name: string; email: string };
  aiNumber: string;
  carrierName: string;
  forwardingLabels: string[];
  message?: string;
  accountManagerId?: string;
};

type Payload = GoLivePayload | IssuePayload;

function formatPhoneForDisplay(digits: string): string {
  const clean = digits.replace(/\D/g, "").slice(0, 10);
  if (clean.length !== 10) return digits;
  return `(${clean.slice(0, 3)}) ${clean.slice(3, 6)}-${clean.slice(6)}`;
}

function validate(body: unknown): Payload | { error: string } {
  if (!body || typeof body !== "object") return { error: "Invalid payload" };
  const b = body as Record<string, unknown>;

  if (b.type !== "goLive" && b.type !== "issue") return { error: "Invalid type" };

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

  const accountManagerId =
    typeof b.accountManagerId === "string" && b.accountManagerId.trim().length > 0
      ? b.accountManagerId.trim()
      : undefined;

  const base = {
    customer: { name: c.name.trim(), email: c.email.trim() },
    aiNumber: b.aiNumber.replace(/\D/g, "").slice(0, 10),
    carrierName: b.carrierName,
    forwardingLabels: b.forwardingLabels.filter((x): x is string => typeof x === "string"),
    ...(accountManagerId ? { accountManagerId } : {}),
  };

  if (b.type === "goLive") {
    return { type: "goLive", ...base };
  }

  const message = typeof b.message === "string" ? b.message.trim() : "";
  return { type: "issue", ...base, message: message || undefined };
}

function renderGoLive(
  p: GoLivePayload,
  amName: string | null
): { subject: string; html: string; text: string } {
  const pretty = formatPhoneForDisplay(p.aiNumber);
  const subject = `✅ Live: ${p.customer.name} — ${p.carrierName} — ${pretty}`;

  const text = [
    `A customer has completed the AI receptionist setup and confirmed their system is live.`,
    ``,
    `Customer`,
    `  Name:   ${p.customer.name}`,
    `  Email:  ${p.customer.email}`,
    ...(amName ? [`  Account manager: ${amName}`] : []),
    ``,
    `Forwarding setup`,
    `  Carrier:        ${p.carrierName}`,
    `  AI number:      ${pretty}`,
    `  Rules activated: ${p.forwardingLabels.join(", ") || "—"}`,
    `  Confirmed at:   ${new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT`,
    ``,
    `They passed all three test checks (called their number, AI answered, opening prompt sounded right).`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; color: #0f172a;">
      <div style="background: #059669; color: white; padding: 20px 24px; border-radius: 12px 12px 0 0;">
        <div style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85;">Go-live confirmed</div>
        <div style="font-size: 20px; font-weight: 700; margin-top: 4px;">${escapeHtml(p.customer.name)} is live on ${escapeHtml(p.carrierName)}</div>
      </div>
      <div style="background: white; border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
        <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Customer</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(p.customer.name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(p.customer.email)}" style="color: #2563eb; text-decoration: none;">${escapeHtml(p.customer.email)}</a></td></tr>
          ${amName ? `<tr><td style="padding: 6px 0; color: #64748b;">Account manager</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(amName)}</td></tr>` : ""}
          <tr><td style="padding: 6px 0; color: #64748b;">Carrier</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(p.carrierName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">AI number</td><td style="padding: 6px 0; font-family: ui-monospace, Menlo, monospace;">${escapeHtml(pretty)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Rules activated</td><td style="padding: 6px 0;">${escapeHtml(p.forwardingLabels.join(", ") || "—")}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Confirmed at</td><td style="padding: 6px 0;">${escapeHtml(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }))} PT</td></tr>
        </table>
        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b;">
          The customer passed all three test checks (called their number, AI answered, opening prompt sounded right).
        </div>
      </div>
      <div style="margin-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">
        Sent automatically by Robot Depot Setup Flow. Do not reply.
      </div>
    </div>
  `;

  return { subject, html, text };
}

function renderIssue(
  p: IssuePayload,
  amName: string | null
): { subject: string; html: string; text: string } {
  const pretty = formatPhoneForDisplay(p.aiNumber);
  const subject = `🚨 Setup Issue: ${p.customer.name} — ${p.carrierName} — ${pretty}`;

  const text = [
    `A customer reported an issue during the AI receptionist setup flow and is being redirected to book a support call.`,
    ``,
    `Customer`,
    `  Name:   ${p.customer.name}`,
    `  Email:  ${p.customer.email}`,
    ...(amName ? [`  Account manager: ${amName}`] : []),
    ``,
    `Forwarding setup attempted`,
    `  Carrier:        ${p.carrierName}`,
    `  AI number:      ${pretty}`,
    `  Rules attempted: ${p.forwardingLabels.join(", ") || "—"}`,
    `  Reported at:    ${new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })} PT`,
    ``,
    `Message from customer:`,
    p.message ? p.message : "(no message provided — customer chose to book a call directly)",
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; color: #0f172a;">
      <div style="background: #b45309; color: white; padding: 20px 24px; border-radius: 12px 12px 0 0;">
        <div style="font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.85;">Setup issue reported</div>
        <div style="font-size: 20px; font-weight: 700; margin-top: 4px;">${escapeHtml(p.customer.name)} needs help with ${escapeHtml(p.carrierName)}</div>
      </div>
      <div style="background: white; border: 1px solid #e2e8f0; border-top: none; padding: 24px; border-radius: 0 0 12px 12px;">
        <table style="width: 100%; font-size: 14px; border-collapse: collapse;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 140px;">Customer</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(p.customer.name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Email</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(p.customer.email)}" style="color: #2563eb; text-decoration: none;">${escapeHtml(p.customer.email)}</a></td></tr>
          ${amName ? `<tr><td style="padding: 6px 0; color: #64748b;">Account manager</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(amName)}</td></tr>` : ""}
          <tr><td style="padding: 6px 0; color: #64748b;">Carrier</td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(p.carrierName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">AI number</td><td style="padding: 6px 0; font-family: ui-monospace, Menlo, monospace;">${escapeHtml(pretty)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Rules attempted</td><td style="padding: 6px 0;">${escapeHtml(p.forwardingLabels.join(", ") || "—")}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;">Reported at</td><td style="padding: 6px 0;">${escapeHtml(new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }))} PT</td></tr>
        </table>
        <div style="margin-top: 20px;">
          <div style="font-size: 12px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">
            Message from customer
          </div>
          <div style="background: #fef3c7; border: 1px solid #fde68a; border-radius: 8px; padding: 14px; font-size: 14px; color: #0f172a; white-space: pre-wrap;">${p.message ? escapeHtml(p.message) : `<span style="color: #94a3b8; font-style: italic;">No message provided — customer chose to book a call directly.</span>`}</div>
        </div>
        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #e2e8f0; font-size: 13px; color: #64748b;">
          The customer has been redirected to the support calendar to book a call. Please follow up to confirm the booking and resolve the issue.
        </div>
      </div>
      <div style="margin-top: 16px; font-size: 12px; color: #94a3b8; text-align: center;">
        Sent automatically by Robot Depot Setup Flow. Do not reply.
      </div>
    </div>
  `;

  return { subject, html, text };
}

export async function POST(req: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NOTIFY_FROM ?? "Robot Depot Setup <no-reply@acti-vate.ai>";
  const to = process.env.NOTIFY_TO ?? "support@acti-vate.ai";
  const cc = process.env.NOTIFY_CC ?? "info@acti-vate.ai";

  if (!apiKey) {
    return NextResponse.json(
      { ok: false, error: "Server not configured (missing RESEND_API_KEY)" },
      { status: 500 }
    );
  }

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
  const ccList = manager ? [cc, manager.email] : [cc];

  const rendered =
    result.type === "goLive"
      ? renderGoLive(result, manager?.name ?? null)
      : renderIssue(result, manager?.name ?? null);

  try {
    const resend = new Resend(apiKey);
    const send = await resend.emails.send({
      from,
      to: [to],
      cc: ccList,
      replyTo: result.customer.email,
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    });

    if (send.error) {
      console.error("[notify] Resend error:", send.error);
      return NextResponse.json(
        { ok: false, error: "Failed to send email" },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, id: send.data?.id });
  } catch (err) {
    console.error("[notify] Unexpected error:", err);
    return NextResponse.json({ ok: false, error: "Internal error" }, { status: 500 });
  }
}
