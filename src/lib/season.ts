/**
 * Christmas season: 25 Nov – 6 Jan.
 * Preview any time with `?season=xmas`, or turn it off with `?season=off`.
 */
export function isChristmasSeason(date = new Date()): boolean {
  if (typeof window !== "undefined") {
    const force = new URLSearchParams(window.location.search).get("season");
    if (force === "xmas") return true;
    if (force === "off") return false;
  }
  const m = date.getMonth();
  const d = date.getDate();
  return m === 11 || (m === 10 && d >= 25) || (m === 0 && d <= 6);
}
