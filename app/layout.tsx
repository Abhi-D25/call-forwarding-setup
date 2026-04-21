import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Robot Depot — Activate Your AI Receptionist",
  description:
    "Forward your business phone to your Robot Depot AI receptionist in under 2 minutes.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1e3a8a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="mx-auto w-full max-w-md min-h-dvh flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
