/** One CSV cell. Text that a spreadsheet would run as a formula is kept as text. */
const cell = (value: string | number): string => {
  const text = String(value);
  const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export const toCsv = (rows: (string | number)[][]): string =>
  rows.map((row) => row.map(cell).join(",")).join("\r\n");
