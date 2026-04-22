#!/usr/bin/env node
// One-time OAuth 2.0 "installed application" flow to obtain a refresh token
// for the Google Calendar API.
//
// Prerequisites:
//   1. In Google Cloud Console, create an OAuth 2.0 Client ID of type
//      "Desktop app" (no redirect URI config needed — Google permits
//      http://localhost loopback for this client type).
//   2. Ensure the Google Calendar API is enabled on the same project.
//   3. Configure the OAuth consent screen (User type: Internal). Add the
//      scope https://www.googleapis.com/auth/calendar.events.
//
// Usage:
//   GOOGLE_OAUTH_CLIENT_ID=... \
//   GOOGLE_OAUTH_CLIENT_SECRET=... \
//   node scripts/get-refresh-token.mjs
//
// The script opens a browser window, asks you to sign in as the Workspace
// user whose calendar will host support-call events (e.g. support@acti-vate.ai),
// and on success prints the refresh token to stdout. Paste that value as
// GOOGLE_OAUTH_REFRESH_TOKEN in .env.local and in Vercel.

import { createServer } from "node:http";
import { exec } from "node:child_process";
import { google } from "googleapis";

const PORT = 3939;
const REDIRECT_URI = `http://localhost:${PORT}/callback`;
const SCOPE = "https://www.googleapis.com/auth/calendar.events";

const clientId = process.env.GOOGLE_OAUTH_CLIENT_ID;
const clientSecret = process.env.GOOGLE_OAUTH_CLIENT_SECRET;

if (!clientId || !clientSecret) {
  console.error(
    "Missing GOOGLE_OAUTH_CLIENT_ID or GOOGLE_OAUTH_CLIENT_SECRET in environment.\n" +
      "Export both before running this script, e.g.\n\n" +
      "  GOOGLE_OAUTH_CLIENT_ID=xxx.apps.googleusercontent.com \\\n" +
      "  GOOGLE_OAUTH_CLIENT_SECRET=GOCSPX-xxx \\\n" +
      "  node scripts/get-refresh-token.mjs\n"
  );
  process.exit(1);
}

const oauth2Client = new google.auth.OAuth2(clientId, clientSecret, REDIRECT_URI);

const authUrl = oauth2Client.generateAuthUrl({
  access_type: "offline",
  prompt: "consent",
  scope: [SCOPE],
});

function openBrowser(url) {
  const cmd =
    process.platform === "darwin"
      ? `open "${url}"`
      : process.platform === "win32"
      ? `start "" "${url}"`
      : `xdg-open "${url}"`;
  exec(cmd, (err) => {
    if (err) {
      console.log("\nCouldn't auto-open a browser. Open this URL manually:\n");
      console.log(url, "\n");
    }
  });
}

const server = createServer(async (req, res) => {
  if (!req.url?.startsWith("/callback")) {
    res.writeHead(404).end("not found");
    return;
  }

  const url = new URL(req.url, `http://localhost:${PORT}`);
  const code = url.searchParams.get("code");
  const error = url.searchParams.get("error");

  if (error) {
    res.writeHead(400, { "Content-Type": "text/html" }).end(
      `<h2>Authorization denied</h2><p>${error}</p><p>You can close this tab.</p>`
    );
    console.error(`\nAuthorization denied: ${error}`);
    server.close();
    process.exit(1);
  }

  if (!code) {
    res.writeHead(400).end("missing code");
    return;
  }

  try {
    const { tokens } = await oauth2Client.getToken(code);
    if (!tokens.refresh_token) {
      res.writeHead(500, { "Content-Type": "text/html" }).end(
        `<h2>No refresh token returned</h2>
         <p>This usually means you've already granted consent for this OAuth client.</p>
         <p>Revoke access at <a href="https://myaccount.google.com/permissions">myaccount.google.com/permissions</a> and try again.</p>`
      );
      console.error(
        "\nNo refresh token returned. Google only issues refresh tokens on the FIRST consent per (client, user) pair.\n" +
          "Revoke access at https://myaccount.google.com/permissions for your OAuth client and re-run."
      );
      server.close();
      process.exit(1);
    }

    res.writeHead(200, { "Content-Type": "text/html" }).end(
      `<h2>Success ✅</h2><p>Refresh token printed in your terminal. You can close this tab.</p>`
    );

    console.log("\n" + "=".repeat(60));
    console.log("GOOGLE_OAUTH_REFRESH_TOKEN=" + tokens.refresh_token);
    console.log("=".repeat(60) + "\n");
    console.log("Paste that into .env.local and your Vercel project env.\n");

    server.close();
    process.exit(0);
  } catch (err) {
    res.writeHead(500).end("token exchange failed");
    console.error("\nToken exchange failed:", err);
    server.close();
    process.exit(1);
  }
});

server.listen(PORT, () => {
  console.log(`\nListening on ${REDIRECT_URI}`);
  console.log("Opening browser for consent…");
  console.log("(If it doesn't open, visit this URL manually:)\n");
  console.log(authUrl + "\n");
  openBrowser(authUrl);
});
