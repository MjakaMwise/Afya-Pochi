/** 32 signs without I, O, 0 and 1, which are easy to mix up. */
const SIGNS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** A code that looks random, is always the same for one number, and never repeats. */
export function shortCode(n: number, length: number): string {
  // An odd factor gives every number below 32^length its own code.
  let rest = (n * 48_271_007 + 19_088_743) % 32 ** length;
  let code = "";
  for (let i = 0; i < length; i++) {
    code += SIGNS[rest % 32];
    rest = Math.floor(rest / 32);
  }
  return code;
}

/** Starts with DEMO, so that nobody mistakes it for a real voucher. */
export const voucherCode = (n: number) =>
  `DEMO-${shortCode(n, 4)}-${shortCode(n * 7 + 3, 4)}`;

/** Stands for a parent in the clinic lists. */
export const patientToken = (n: number) => `PT-${shortCode(n + 5000, 5)}`;
