export function analyticsDay(now = new Date()) {
  // The operator dashboard uses UTC+8, which has no daylight-saving transitions.
  return new Date(now.getTime() + 8 * 60 * 60_000).toISOString().slice(0, 10);
}
