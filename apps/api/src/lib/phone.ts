export function normalizeKenyanPhone(input: string): string {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("254") && digits.length === 12) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 10) return `+254${digits.slice(1)}`;
  if (digits.length === 9 && /^[17]/.test(digits)) return `+254${digits}`;
  return `+${digits}`;
}

export function toMpesaMsisdn(input: string): string {
  return normalizeKenyanPhone(input).replace(/^\+/, "");
}

export function isValidKenyanPhone(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  return (
    (digits.startsWith("254") && /^254[17]\d{8}$/.test(digits)) ||
    (digits.startsWith("0") && /^0[17]\d{8}$/.test(digits)) ||
    (digits.length === 9 && /^[17]\d{8}$/.test(digits))
  );
}

export function whatsappLink(phone: string, text?: string): string {
  const msisdn = toMpesaMsisdn(phone);
  const q = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${msisdn}${q}`;
}