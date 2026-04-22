"use client";

import { isValidEmail, isValidName } from "./validation";

export type Customer = {
  name: string;
  email: string;
  accountManagerId?: string;
};

const KEY = "rd.customer";

export function saveCustomer(c: Customer): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    // sessionStorage blocked — ignore
  }
}

export function loadCustomer(): Customer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Customer;
    if (!parsed || typeof parsed !== "object") return null;
    if (!isValidName(parsed.name ?? "") || !isValidEmail(parsed.email ?? "")) return null;
    const accountManagerId =
      typeof parsed.accountManagerId === "string" && parsed.accountManagerId.trim().length > 0
        ? parsed.accountManagerId.trim()
        : undefined;
    return {
      name: parsed.name.trim(),
      email: parsed.email.trim(),
      ...(accountManagerId ? { accountManagerId } : {}),
    };
  } catch {
    return null;
  }
}

export function clearCustomer(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
