/** Phone numbers read digit by digit, so "(718) 487-2300" isn't read as a large number. */
export function speakablePhone(phone: string): string {
  return phone.replace(/\d/g, (d) => `${d} `).replace(/[()-]/g, " ").replace(/\s+/g, " ").trim();
}
