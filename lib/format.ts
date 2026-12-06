/**
 * Masks a phone number while keeping the country/leading prefix and last 3 digits.
 *
 * @param phone Raw phone string (e.g. `+91 98000 00101`).
 * @returns Masked phone string, or `•••••` if fewer than 5 digits are present.
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 5) return '•••••';
  const last3 = digits.slice(-3);
  if (digits.startsWith('91') && digits.length >= 12) {
    const prefix = digits.slice(2, 4);
    return `+91 ${prefix}••• ••${last3}`;
  }
  const prefix = digits.slice(0, 2);
  return `${prefix}••• ••${last3}`;
}
