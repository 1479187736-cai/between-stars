export function isRealDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day &&
    year >= 1900 &&
    parsed.getTime() <= Date.now()
  );
}

export function usesDayFirst(locale: string) {
  const parts = new Intl.DateTimeFormat(locale, { month: "numeric", day: "numeric" }).formatToParts();
  return parts.find(part => part.type !== "literal")?.type === "day";
}

export function displayBirthday(input: string, dayFirst: boolean) {
  const raw = input.trim();
  const iso = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
  if (iso) {
    const [, year, month, day] = iso;
    const pair = dayFirst ? [day, month] : [month, day];
    return [...pair.map(value => value.padStart(2, "0")), year].join("/");
  }
  const parts = raw.match(/^(\d{1,2})[/.\-](\d{1,2})[/.\-](\d{4})$/);
  if (parts) return [parts[1].padStart(2, "0"), parts[2].padStart(2, "0"), parts[3]].join("/");
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

export function birthdayISO(value: string, dayFirst: boolean) {
  const [a, b, year] = value.split("/");
  if (!year || year.length !== 4) return "";
  return [year, dayFirst ? b : a, dayFirst ? a : b].join("-");
}
