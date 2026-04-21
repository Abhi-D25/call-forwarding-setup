import type { Customer } from "./customer";

export const CALENDAR_URL = "https://calendar.app.google/aeBMRhZ4wD1jB9Sz7";

type BaseCtx = {
  customer: Customer;
  aiNumber: string;
  carrierName: string;
  forwardingLabels: string[];
};

type GoLivePayload = BaseCtx & { type: "goLive" };
type IssuePayload = BaseCtx & { type: "issue"; message?: string };

export type NotifyResult = { ok: true } | { ok: false; error: string };

async function post(payload: GoLivePayload | IssuePayload): Promise<NotifyResult> {
  try {
    const res = await fetch("/api/notify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error ?? `HTTP ${res.status}` };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Network error" };
  }
}

export function notifyGoLive(ctx: BaseCtx): Promise<NotifyResult> {
  return post({ type: "goLive", ...ctx });
}

export function notifyIssue(ctx: BaseCtx & { message?: string }): Promise<NotifyResult> {
  return post({ type: "issue", ...ctx });
}
