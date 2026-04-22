import { randomUUID } from "node:crypto";
import { google } from "googleapis";
import type { AccountManager } from "./accountManagers";

export type Customer = {
  name: string;
  email: string;
};

export type CreateSupportCallInput = {
  startIso: string;
  durationMin: number;
  customer: Customer;
  manager: AccountManager | null;
  supportEmail: string;
  aiNumber: string;
  carrierName: string;
  forwardingLabels: string[];
  message?: string;
};

export type CreatedEvent = {
  eventId: string;
  meetLink: string;
  htmlLink: string;
  startIso: string;
};

function getOAuthClient() {
  const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_OAUTH_REFRESH_TOKEN;
  if (!clientId || !clientSecret || !refreshToken) {
    throw new Error(
      "Google Calendar auth not configured (missing GOOGLE_OAUTH_CLIENT_ID, _SECRET, or _REFRESH_TOKEN)"
    );
  }
  const client = new google.auth.OAuth2(clientId, clientSecret);
  client.setCredentials({ refresh_token: refreshToken });
  return client;
}

function buildDescription(input: CreateSupportCallInput): string {
  const lines = [
    `Support call for Robot Depot AI receptionist setup.`,
    ``,
    `Customer: ${input.customer.name} <${input.customer.email}>`,
    `AI number: ${input.aiNumber}`,
    `Carrier: ${input.carrierName}`,
    `Forwarding rules: ${input.forwardingLabels.join(", ") || "—"}`,
  ];
  if (input.manager) {
    lines.push(`Account manager: ${input.manager.name} <${input.manager.email}>`);
  }
  if (input.message) {
    lines.push(``, `Customer's message:`, input.message);
  }
  return lines.join("\n");
}

export async function createSupportCallEvent(
  input: CreateSupportCallInput
): Promise<CreatedEvent> {
  const auth = getOAuthClient();
  const calendar = google.calendar({ version: "v3", auth });

  const start = new Date(input.startIso);
  if (Number.isNaN(start.getTime())) {
    throw new Error(`Invalid startIso: ${input.startIso}`);
  }
  const end = new Date(start.getTime() + input.durationMin * 60_000);

  const attendees: { email: string; responseStatus?: string }[] = [
    { email: input.customer.email },
    { email: input.supportEmail },
  ];
  if (input.manager) attendees.push({ email: input.manager.email });

  const calendarId = process.env.GOOGLE_CALENDAR_ID || "primary";

  const resp = await calendar.events.insert({
    calendarId,
    sendUpdates: "all",
    conferenceDataVersion: 1,
    requestBody: {
      summary: `Go Live Support Needed: ${input.customer.name} - ${input.carrierName}`,
      description: buildDescription(input),
      start: { dateTime: start.toISOString() },
      end: { dateTime: end.toISOString() },
      attendees,
      conferenceData: {
        createRequest: {
          requestId: randomUUID(),
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
      reminders: { useDefault: true },
    },
  });

  const event = resp.data;
  const meetLink =
    event.conferenceData?.entryPoints?.find((ep) => ep.entryPointType === "video")?.uri ??
    event.hangoutLink ??
    "";
  if (!event.id) {
    throw new Error("Calendar event created but no event id returned");
  }
  if (!meetLink) {
    throw new Error("Calendar event created but no Meet link was attached");
  }

  return {
    eventId: event.id,
    meetLink,
    htmlLink: event.htmlLink ?? "",
    startIso: start.toISOString(),
  };
}
