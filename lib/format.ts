export function normalizePhone(input: string): string {
  return input.replace(/\D/g, "").slice(0, 10);
}

export function isValidPhone(input: string): boolean {
  return normalizePhone(input).length === 10;
}

export function formatPhone(input: string): string {
  const digits = normalizePhone(input);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
