/** Kenyan phone numbers: stored in one form, found in every usual spelling. */

/** Only digits and the signs people put between them. */
const looksLikePhone = (text: string) => /^[\d\s()+./-]+$/.test(text);

/** The digits after the country code: "+254 (0)199 000 101" → "199000101". */
const nationalPart = (text: string) =>
  text.replace(/\D/g, "").replace(/^00/, "").replace(/^(254)?0?/, "");

/** "0199 000 101", "254-199-000101", … → "+254199000101". Null if it is no Kenyan mobile number. */
export function toPhone(text: string): string | null {
  const national = nationalPart(text);
  return looksLikePhone(text) && /^[17]\d{8}$/.test(national)
    ? `+254${national}`
    : null;
}

/** True when the typed text is this phone number, or a part of it. */
export function phoneMatches(phone: string, typed: string): boolean {
  const digits = typed.replace(/\D/g, "");
  if (!looksLikePhone(typed) || digits.length < 3) return false;
  return (
    nationalPart(phone).startsWith(nationalPart(typed)) ||
    phone.includes(digits)
  );
}

/** "+254199000101" → "+254 199 000 101" */
export const formatPhone = (phone: string) =>
  phone.replace(/^(\+254)(\d{3})(\d{3})(\d{3})$/, "$1 $2 $3 $4");
