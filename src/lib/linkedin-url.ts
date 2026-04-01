/**
 * Ensure a LinkedIn profile URL uses https:// and parses as a normal browser URL.
 * Accepts values from screenshots like `linkedin.com/in/handle` or `www.linkedin.com/...`.
 */
export function normalizeLinkedInUrl(raw: string): string {
  let s = raw.trim();
  if (!s) return "";

  if (s.startsWith("http://")) s = `https://${s.slice(7)}`;
  if (!/^https?:\/\//i.test(s)) s = `https://${s}`;

  try {
    const u = new URL(s);
    const host = u.hostname.toLowerCase();
    const isLinkedIn =
      host === "linkedin.com" ||
      host === "www.linkedin.com" ||
      host.endsWith(".linkedin.com");
    if (!isLinkedIn) {
      u.protocol = "https:";
      return u.href;
    }
    u.protocol = "https:";
    if (host === "linkedin.com") {
      u.hostname = "www.linkedin.com";
    }
    return u.href;
  } catch {
    return raw.trim();
  }
}
