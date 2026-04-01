/**
 * Domains for Google favicon service — keys match `firm` row keys (lowercase trimmed).
 * Curated seeds + common alternates; unknown firms use initials fallback only.
 */
export const FIRM_LOGO_DOMAIN: Record<string, string> = {
  "rbc capital markets": "rbc.com",
  "td securities": "td.com",
  "bmo capital markets": "bmo.com",
  "cibc capital markets": "cibc.com",
  "scotiabank global banking and markets": "scotiabank.com",
  "national bank financial": "nbc.ca",
  "desjardins capital markets": "desjardins.com",
  "hsbc securities canada": "hsbc.com",
  "j.p. morgan (canada)": "jpmorgan.com",
  "citi global markets canada": "citi.com",
  "morgan stanley canada": "morganstanley.com",
  "goldman sachs canada (toronto)": "goldmansachs.com",
  "barclays capital canada": "barclays.com",
  canaccord: "canaccordgenuity.com",
  "canaccord genuity": "canaccordgenuity.com",
  "eight capital": "eightcapital.com",
  "cormark securities": "cormark.com",
  "raymond james": "raymondjames.ca",
  "stifel canada": "stifel.com",
  "macquarie capital": "macquarie.com",
  "peters & co.": "petersco.com",
  "gmp securities": "gmp.com",
  "echelon wealth partners": "echelonwealth.com",
  "jefferies canada": "jefferies.com",
  "blair franklin capital": "blairfranklin.com",
  "infor financial": "inforfinancial.com",
  "perella weinberg partners canada": "perella.com",
  "wells fargo securities canada": "wellsfargo.com",
  "versant partners": "versantpartners.com",
  "laurentian bank securities": "laurentianbank.ca",
  "ontario teachers' pension plan": "otpp.com",
  "ontario teachers pension plan": "otpp.com",
  otpp: "otpp.com",
  "cpp investments (cppib)": "cppinvestments.com",
  "brookfield asset management": "brookfield.com",
  onex: "onex.com",
  "altas partners": "altas.com",
  "birch hill equity partners": "birchhill.com",
  novacap: "novacap.ca",
  "torquest partners": "torquest.com",
  "northleaf capital partners": "northleafcapital.com",
  "teralys capital": "teralys.com",
  optrust: "optrust.com",
  omers: "omers.com",
  "psp investments": "psp-investments.com",
  aimco: "aimco.ca",
  sagard: "sagard.com",
  "fengate asset management": "fengate.com",
  "mccain capital partners": "mccaincapital.com",
  "kkr canada": "kkr.com",
  "stepstone group": "stepstonegroup.com",
  "carlyle canada": "carlyle.com",
  "power capital partners": "powercapital.ca",
  "apollo global management canada": "apollo.com",
};

/** Google favicon proxy; `pixelSize` up to 256 for sharper marks on retina. */
export function googleFaviconUrl(domain: string, pixelSize: number = 128): string {
  const sz = Math.min(256, Math.max(16, Math.round(pixelSize)));
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${sz}`;
}

/** Initials-style placeholder when no domain is known or favicon fails. */
export function firmInitialsAvatarUrl(displayName: string): string {
  const q = displayName.trim().slice(0, 48) || "?";
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(q)}&size=128&background=f4f4f5&color=18181b&bold=true`;
}

export function getFirmLogoDomain(firmKey: string): string | undefined {
  return FIRM_LOGO_DOMAIN[firmKey];
}

/**
 * Resolve a favicon domain for arbitrary contact `firm` strings (not only canonical keys).
 * Tries exact lowercase match, then substring matches against the curated map.
 */
export function resolveFirmLogoDomain(firmRaw: string): string | undefined {
  const k = firmRaw.trim().toLowerCase();
  if (!k) return undefined;
  if (FIRM_LOGO_DOMAIN[k]) return FIRM_LOGO_DOMAIN[k];
  if (k.length < 3) return undefined;
  for (const [name, domain] of Object.entries(FIRM_LOGO_DOMAIN)) {
    if (k.includes(name)) return domain;
    if (name.length >= 8 && name.includes(k)) return domain;
  }
  return undefined;
}
