import type {
  AcademicOptions,
  CourseItem,
  IdCardLayout,
  PhotoShape,
  SealStyle,
  SignatureFont,
} from '../types/document';

export interface GrabbedAuthorities {
  deanName?: string;
  registrarName?: string;
}

export interface GrabbedStyleHints {
  idLayout?: IdCardLayout;
  useGradient?: boolean;
  photoShape?: PhotoShape;
  signatureFont?: SignatureFont;
  sealStyle?: SealStyle;
  idCardSubtitle?: string;
  headingFont?: 'serif' | 'sans';
}

export interface GrabbedUniversityData {
  name?: string;
  address?: string;
  phone?: string;
  website: string;
  institutionCode?: string;
  studentIdExample?: string;
  employeeIdExample?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logoDataUrl?: string;
  courses: CourseItem[];
  authorities: GrabbedAuthorities;
  academicOptions?: AcademicOptions;
  styleHints?: GrabbedStyleHints;
}

export interface LlmConfig {
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}

export interface GrabUniversityResponse {
  ok: boolean;
  data?: GrabbedUniversityData;
  warnings: string[];
  error?: string;
}

const MAX_REDIRECTS = 3;
const MAX_LOGO_BYTES = 1024 * 1024;
const MAX_HTML_BYTES = 1536 * 1024;

function isPrivateIpv4(a: number, b: number): boolean {
  if (a === 127 || a === 10 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  return false;
}

export function isPrivateOrReservedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower === '::1' ||
    lower === '::' ||
    /^fe80:/i.test(lower) ||
    /^f[cd][0-9a-f]{2}:/i.test(lower)
  ) {
    return true;
  }

  // IPv6-mapped IPv4 dotted-quad (::ffff:127.0.0.1)
  const v4MappedDotted = /^::ffff:(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(
    lower,
  );
  if (v4MappedDotted) {
    return isPrivateIpv4(Number(v4MappedDotted[1]), Number(v4MappedDotted[2]));
  }

  // IPv6-mapped IPv4 hex (::ffff:7f00:1)
  const v4MappedHex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(lower);
  if (v4MappedHex) {
    const hi = parseInt(v4MappedHex[1], 16);
    return isPrivateIpv4((hi >> 8) & 0xff, hi & 0xff);
  }

  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(lower);
  if (!ipv4) return false;
  return isPrivateIpv4(Number(ipv4[1]), Number(ipv4[2]));
}

export function validatePublicUrl(rawUrl: string): URL {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('University URL is required');
  }
  const normalized = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const parsed = new URL(normalized);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed');
  }
  if (isPrivateOrReservedHost(parsed.hostname)) {
    throw new Error('Private or loopback URLs are blocked');
  }
  return parsed;
}

export type HostCheckFn = (hostname: string) => Promise<void>;

async function readBoundedBytes(
  res: Response,
  maxBytes: number,
  timeoutMs: number,
): Promise<Uint8Array> {
  if (!res.body) {
    const buf = await res.arrayBuffer();
    if (buf.byteLength > maxBytes) {
      throw new Error('Response exceeds maximum allowed size');
    }
    return new Uint8Array(buf);
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  const deadline = Date.now() + timeoutMs;

  try {
    while (true) {
      if (Date.now() > deadline) {
        await reader.cancel();
        throw new Error('Response body read timed out');
      }
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel();
          throw new Error('Response exceeds maximum allowed size');
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

const RETRYABLE_STATUSES = new Set([429, 502, 503, 504]);

async function fetchAttempt(
  url: string,
  fetcher: typeof fetch,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetcher(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,image/*;q=0.8,*/*;q=0.5',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function safeFetch(
  targetUrl: URL,
  fetcher: typeof fetch,
  timeoutMs: number,
  hostCheck?: HostCheckFn,
  maxRetries = 1,
): Promise<{ response: Response; finalUrl: URL }> {
  let currentUrl = targetUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (hostCheck) {
      await hostCheck(currentUrl.hostname);
    }

    let res: Response | null = null;
    let lastErr: unknown = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        res = await fetchAttempt(currentUrl.toString(), fetcher, timeoutMs);
        if (RETRYABLE_STATUSES.has(res.status) && attempt < maxRetries) {
          const retryAfter = Number(res.headers.get('retry-after'));
          await res.body?.cancel();
          const delay =
            Number.isFinite(retryAfter) && retryAfter > 0
              ? Math.min(2000, retryAfter * 1000)
              : 300 * 2 ** attempt + Math.round(Math.random() * 150);
          await new Promise((r) => setTimeout(r, delay));
          continue;
        }
        break;
      } catch (err) {
        lastErr = err;
        if (attempt >= maxRetries) throw err;
        const delay = 300 * 2 ** attempt + Math.round(Math.random() * 150);
        await new Promise((r) => setTimeout(r, delay));
      }
    }

    if (!res) {
      throw lastErr ?? new Error('Fetch failed');
    }

    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      await res.body?.cancel();
      if (!location) {
        throw new Error(`Redirect (${res.status}) missing Location header`);
      }
      const nextUrl = new URL(location, currentUrl);
      currentUrl = validatePublicUrl(nextUrl.toString());
      continue;
    }

    return { response: res, finalUrl: currentUrl };
  }

  throw new Error('Too many redirects');
}

function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&ndash;/g, '–')
    .replace(/&mdash;/g, '—')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

function extractMetaContent(html: string, attrValue: string): string | undefined {
  const regex = new RegExp(
    `<meta[^>]+(?:name|property)=["']${attrValue}["'][^>]+content=["']([^"']+)["']|<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["']${attrValue}["']`,
    'i',
  );
  const match = regex.exec(html);
  const val = match?.[1] ?? match?.[2];
  return val ? decodeHtmlEntities(val) : undefined;
}

function normalizeColorValue(raw: string): string | undefined {
  const clean = raw.trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(clean)) return clean;
  if (/^#[0-9a-f]{3}$/.test(clean)) {
    return `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/.exec(
    clean,
  );
  if (rgb) {
    const toHex = (n: string) =>
      Math.max(0, Math.min(255, Number(n)))
        .toString(16)
        .padStart(2, '0');
    return `#${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`;
  }
  return undefined;
}

const GENERIC_FRAMEWORK_COLORS = new Set([
  '#0d6efd',
  '#007bff',
  '#0073aa',
  '#6c757d',
  '#212529',
  '#333333',
]);

export function extractColorsFromCss(cssText: string, seedColors: string[] = []): string[] {
  const colors = [...seedColors];
  const addColor = (raw: string) => {
    const hex = normalizeColorValue(raw);
    if (
      hex &&
      !isNeutralColor(hex) &&
      !GENERIC_FRAMEWORK_COLORS.has(hex) &&
      !colors.includes(hex)
    ) {
      colors.push(hex);
    }
  };

  const cssVarRegex =
    /--(?:[a-z0-9-]*?(?:primary|brand|accent|secondary|theme|main|navy|crimson|maroon|gold|orange))[a-z0-9-]*\s*:\s*(#[0-9a-fA-F]{3,6}|rgba?\([^)]+\))/gi;
  let m: RegExpExecArray | null;
  while ((m = cssVarRegex.exec(cssText)) !== null && colors.length < 6) {
    addColor(m[1]);
  }

  if (colors.length < 2) {
    const freq = new Map<string, number>();
    const anyHexRegex = /#[0-9a-fA-F]{6}\b/g;
    let hm: RegExpExecArray | null;
    while ((hm = anyHexRegex.exec(cssText)) !== null) {
      const hex = normalizeColorValue(hm[0]);
      if (hex && !isNeutralColor(hex) && !GENERIC_FRAMEWORK_COLORS.has(hex)) {
        freq.set(hex, (freq.get(hex) ?? 0) + 1);
      }
    }
    const sorted = Array.from(freq.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([hex]) => hex);
    for (const hex of sorted) {
      if (!colors.includes(hex) && colors.length < 4) {
        colors.push(hex);
      }
    }
  }

  return colors;
}

export function extractStylesheetLinks(html: string, baseUrl: URL): string[] {
  const urls: string[] = [];
  const linkRegex =
    /<link[^>]+rel=["'][^"']*stylesheet[^"']*["'][^>]+href=["']([^"']+)["']|<link[^>]+href=["']([^"']+)["'][^>]+rel=["'][^"']*stylesheet[^"']*["']/gi;
  const baseRoot = getRootDomain(baseUrl.hostname);
  let m: RegExpExecArray | null;
  while ((m = linkRegex.exec(html)) !== null && urls.length < 2) {
    const href = m[1] ?? m[2];
    if (!href) continue;
    try {
      const resolved = new URL(href, baseUrl);
      if (getRootDomain(resolved.hostname) !== baseRoot) continue;
      if (/font|awesome|bootstrap|tailwind|swiper/i.test(resolved.pathname)) {
        continue;
      }
      const str = resolved.toString();
      if (!urls.includes(str)) urls.push(str);
    } catch {
      // ignore invalid URL
    }
  }
  return urls;
}

function isNeutralColor(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max - min < 18 && (max > 225 || min < 30);
}

function collectJsonLdNodes(node: unknown, out: Record<string, unknown>[]): void {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) collectJsonLdNodes(item, out);
    return;
  }
  const obj = node as Record<string, unknown>;
  out.push(obj);
  if (Array.isArray(obj['@graph'])) {
    collectJsonLdNodes(obj['@graph'], out);
  }
}

export function extractUsAddressFromText(
  html: string,
  strictMode = false,
): string | undefined {
  // 0. Microdata / vCard structured address
  const prop = (name: string) => {
    const m = new RegExp(
      `(?:itemprop=["']${name}["']|class=["'][^"']*${name}[^"']*["'])[^>]*>([^<]{2,60})<`,
      'i',
    ).exec(html);
    return m?.[1]?.trim();
  };
  const microParts = [
    prop('streetAddress') ?? prop('street-address'),
    prop('addressLocality') ?? prop('locality'),
    [
      prop('addressRegion') ?? prop('region'),
      prop('postalCode') ?? prop('postal-code'),
    ]
      .filter(Boolean)
      .join(' '),
  ].filter(Boolean);
  if (microParts.length >= 2) {
    return microParts.join(', ');
  }

  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ', ')
    .replace(/<\/(?:p|div|li|span|td|address|footer)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ ]+/g, ' ')
    .replace(/[ ]*,\s*/g, ', ');

  // 1. Explicit "Address:" / "Campus Address:" label
  const labeledAddr =
    /(?:Campus Address|Mailing Address|Office Address|Address)\s*:\s*([^\n]{8,130})/i.exec(
      plain,
    );
  if (labeledAddr) {
    const candidate = labeledAddr[1].replace(/,\s*$/, '').trim();
    if (candidate.length >= 8 && !/^https?:/i.test(candidate)) {
      return candidate;
    }
  }

  // 2. Match "123 Main St, City, ST 12345"
  const fullUsAddr =
    /\b(\d{1,5}\s+[A-Za-z0-9.\s'-]{3,45}),\s*([A-Za-z.\s'-]{2,28}),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b/;
  const m1 = fullUsAddr.exec(plain);
  if (m1) {
    return `${m1[1].trim()}, ${m1[2].trim()}, ${m1[3]} ${m1[4]}`;
  }

  // 3. International / postal-code address (reject 4-digit years like 1990-2099 unless hyphenated like Dhaka-1229)
  const intlAddr =
    /\b([A-Za-z0-9.#\s'-]{4,55},\s*[A-Za-z.\s'-]{2,28}[-\s](\d{4,6})(?:,\s*[A-Za-z.\s'-]{2,30})?)\b/;
  const mIntl = intlAddr.exec(plain);
  if (mIntl) {
    const num = Number(mIntl[2]);
    const isLikelyYear = num >= 1900 && num <= 2099 && !mIntl[1].includes('-');
    if (!isLikelyYear && !strictMode) {
      return mIntl[1].replace(/\n/g, ', ').trim();
    }
  }

  // 4. Fallback: "City, ST 12345"
  if (!strictMode) {
    const cityStateZip =
      /\b([A-Za-z.\s'-]{2,28}),\s*([A-Z]{2})\s+(\d{5}(?:-\d{4})?)\b/;
    const m2 = cityStateZip.exec(plain);
    if (m2) {
      return `${m2[1].trim()}, ${m2[2]} ${m2[3]}`;
    }
  }

  return undefined;
}

export function extractUniversityMetadata(
  html: string,
  baseUrl: URL,
): {
  name?: string;
  address?: string;
  phone?: string;
  primaryColor?: string;
  secondaryColor?: string;
  logoCandidates: string[];
} {
  let name: string | undefined;
  let address: string | undefined;
  let phone: string | undefined;
  const logoCandidates: string[] = [];

  // 1. JSON-LD CollegeOrUniversity / EducationalOrganization (ignore Article/Event/BreadcrumbList)
  const ldRegex =
    /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let ldMatch: RegExpExecArray | null;
  while ((ldMatch = ldRegex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(ldMatch[1]);
      const items: Record<string, unknown>[] = [];
      collectJsonLdNodes(parsed, items);
      for (const item of items) {
        const rawType = item['@type'];
        const typeStr = Array.isArray(rawType)
          ? rawType.join(' ')
          : typeof rawType === 'string'
            ? rawType
            : '';
        const isOrg = /CollegeOrUniversity|EducationalOrganization|University|Organization/i.test(
          typeStr,
        );
        const isWebsite = /WebSite/i.test(typeStr);
        if (!isOrg && !isWebsite) continue;

        if (!name && typeof item.name === 'string') {
          name = decodeHtmlEntities(item.name);
        }
        if (!isOrg) continue;

        if (!phone && typeof item.telephone === 'string') {
          phone = item.telephone.trim();
        }
        if (!address && item.address && typeof item.address === 'object') {
          const a = item.address as Record<string, unknown>;
          const parts = [
            a.streetAddress,
            a.addressLocality,
            [a.addressRegion, a.postalCode].filter(Boolean).join(' '),
          ].filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
          if (parts.length > 0) address = parts.join(', ');
        }
        if (typeof item.logo === 'string') {
          try {
            logoCandidates.push(new URL(item.logo, baseUrl).toString());
          } catch {
            // ignore invalid logo URL
          }
        }
      }
    } catch {
      // ignore malformed JSON-LD
    }
  }

  // 2. Meta tags & <title>
  if (!name) {
    const siteName = extractMetaContent(html, 'og:site_name');
    if (siteName) name = decodeHtmlEntities(siteName);
  }
  if (!name) {
    const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    if (titleMatch?.[1]) {
      name = decodeHtmlEntities(titleMatch[1]);
    }
  }
  if (name) {
    const rawName = decodeHtmlEntities(name);
    const segments = rawName
      .split(/\s*(?:\||::|–|—|\s-\s)\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !/^(?:home|welcome|official website|index)$/i.test(s));
    const uniSegments = segments.filter((s) =>
      /univ|college|institute|tech|academy|school/i.test(s),
    );
    const preferred =
      uniSegments.find((s) => /^[\x20-\x7E]+$/.test(s)) ??
      uniSegments[0] ??
      segments.find((s) => /^[\x20-\x7E]+$/.test(s)) ??
      segments[0];
    if (preferred) name = preferred;
  }

  // 3. <address>, <footer>, or US street/city/state/zip text fallback
  if (!address) {
    const addrMatch = /<address[^>]*>([\s\S]*?)<\/address>/i.exec(html);
    if (addrMatch?.[1]) {
      address =
        extractUsAddressFromText(addrMatch[1]) ??
        (() => {
          const cleaned = decodeHtmlEntities(addrMatch[1].replace(/<[^>]+>/g, ' '));
          return cleaned.length >= 10 && cleaned.length <= 160 ? cleaned : undefined;
        })();
    }
  }
  if (!address) {
    const footerMatch = /<footer[^>]*>([\s\S]*?)<\/footer>/i.exec(html);
    if (footerMatch?.[1]) {
      address = extractUsAddressFromText(footerMatch[1]);
    }
  }
  if (!address) {
    address = extractUsAddressFromText(html);
  }
  if (!phone) {
    const telMatch = /href=["']tel:([^"']+)["']/i.exec(html);
    if (telMatch?.[1]) {
      phone = telMatch[1].replace(/^tel:/i, '').trim();
    }
  }

  // 4. Logo candidates (apple-touch-icon, og:image, header logo, icon)
  const linkRegex =
    /<link[^>]+rel=["']([^"']*(?:apple-touch-icon|icon)[^"']*)["'][^>]+href=["']([^"']+)["']|<link[^>]+href=["']([^"']+)["'][^>]+rel=["']([^"']*(?:apple-touch-icon|icon)[^"']*)["']/gi;
  const iconUrls: string[] = [];
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRegex.exec(html)) !== null) {
    const rel = (linkMatch[1] ?? linkMatch[4] ?? '').toLowerCase();
    const href = linkMatch[2] ?? linkMatch[3];
    if (!href) continue;
    try {
      const resolved = new URL(href, baseUrl).toString();
      if (rel.includes('apple-touch-icon')) {
        logoCandidates.push(resolved);
      } else {
        iconUrls.push(resolved);
      }
    } catch {
      // ignore invalid URL
    }
  }

  const imgLogoRegex =
    /<img[^>]+(?:alt|class|id)=["'][^"']*logo[^"']*["'][^>]+src=["']([^"']+)["']|<img[^>]+src=["']([^"']*logo[^"']*)["']/gi;
  let imgMatch: RegExpExecArray | null;
  while ((imgMatch = imgLogoRegex.exec(html)) !== null) {
    const src = imgMatch[1] ?? imgMatch[2];
    if (!src) continue;
    try {
      logoCandidates.push(new URL(src, baseUrl).toString());
    } catch {
      // ignore invalid URL
    }
  }

  const ogImg = extractMetaContent(html, 'og:image');
  if (ogImg) {
    try {
      logoCandidates.push(new URL(ogImg, baseUrl).toString());
    } catch {
      // ignore
    }
  }
  logoCandidates.push(...iconUrls);

  // 5. Brand colors (theme-color, CSS custom properties, inline hex)
  const seedColors: string[] = [];
  const themeColor = extractMetaContent(html, 'theme-color');
  if (themeColor) {
    const hex = normalizeColorValue(themeColor);
    if (hex && !isNeutralColor(hex)) seedColors.push(hex);
  }
  const colors = extractColorsFromCss(html, seedColors);

  return {
    name,
    address,
    phone,
    primaryColor: colors[0],
    secondaryColor: colors[1],
    logoCandidates: Array.from(new Set(logoCandidates)),
  };
}

function getRootDomain(hostname: string): string {
  const parts = hostname.toLowerCase().split('.').filter(Boolean);
  if (parts.length <= 2) return parts.join('.');
  return parts.slice(-2).join('.');
}

export function extractSubpageLinks(html: string, baseUrl: URL): string[] {
  const catalogLinks: string[] = [];
  const registrarLinks: string[] = [];
  const leadershipLinks: string[] = [];
  const infoLinks: string[] = [];
  const hrefRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>/gi;
  const catalogKeywords =
    /(?:catalog|bulletin|guide|courses|curriculum|academics|programs|degrees|preview_program|catoid=)/i;
  const registrarKeywords = /registrar/i;
  const leadershipKeywords =
    /(?:leadership|administration|provost|dean|executive|officers|governance)/i;
  const infoKeywords = /(?:contact|about|directory|admissions)/i;
  const baseRoot = getRootDomain(baseUrl.hostname);

  let match: RegExpExecArray | null;
  while ((match = hrefRegex.exec(html)) !== null) {
    const href = match[1];
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) continue;
    try {
      const resolved = new URL(href, baseUrl);
      if (getRootDomain(resolved.hostname) !== baseRoot) continue;
      if (
        resolved.origin === baseUrl.origin &&
        resolved.pathname === baseUrl.pathname
      ) {
        continue;
      }
      const fullTarget = `${resolved.hostname} ${resolved.pathname} ${resolved.search}`;
      const str = resolved.toString();

      if (registrarKeywords.test(fullTarget)) {
        if (!registrarLinks.includes(str) && registrarLinks.length < 1) {
          registrarLinks.push(str);
        }
      } else if (leadershipKeywords.test(fullTarget)) {
        if (!leadershipLinks.includes(str) && leadershipLinks.length < 1) {
          leadershipLinks.push(str);
        }
      } else if (catalogKeywords.test(fullTarget)) {
        if (!catalogLinks.includes(str) && catalogLinks.length < 2) {
          catalogLinks.push(str);
        }
      } else if (infoKeywords.test(fullTarget)) {
        if (!infoLinks.includes(str) && infoLinks.length < 1) {
          infoLinks.push(str);
        }
      }

      if (
        catalogLinks.length >= 2 &&
        registrarLinks.length >= 1 &&
        leadershipLinks.length >= 1 &&
        infoLinks.length >= 1
      ) {
        break;
      }
    } catch {
      // ignore invalid link
    }
  }
  const combinedInfo = [...registrarLinks, ...leadershipLinks, ...infoLinks];
  if (combinedInfo.length === 0) {
    combinedInfo.push(`${baseUrl.origin}/contact`);
  }
  return [...catalogLinks, ...combinedInfo];
}

const NON_COURSE_PREFIXES = new Set([
  'PO',
  'BOX',
  'ZIP',
  'FAX',
  'TEL',
  'EXT',
  'STE',
  'BLDG',
  'ROOM',
  'RM',
  'HWY',
  'US',
  'NO',
  'ID',
  'REF',
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
  'EST',
  'VOL',
  'FIG',
  'PG',
  'SEC',
  'ART',
  'REQ',
  'MIN',
  'MAX',
  'GPA',
]);

export function extractCoursesFromHtml(
  html: string,
  subject: string,
): CourseItem[] {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:td|th|span|a)>/gi, ' \t ')
    .replace(/<\/(?:li|tr|p|div|h[1-6])>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/\u00a0/g, ' ')
    .replace(/[ ]+/g, ' ');

  const subjectTokens = subject
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length >= 3);

  const courseRegex =
    /\b([A-Z]{2,5})\s*(\d{3,4}[A-Z]?)(?:[ ]*(?:[-–:.]|[ \t]*\t[ \t]*)[ ]*|[ ]+)([A-Z][a-z][A-Za-z0-9,&'()/ ]{3,70})/g;
  const matches: { item: CourseItem; score: number }[] = [];
  const seenCodes = new Set<string>();

  const defaultSlots = [
    { days: 'MWF', time: '09:00 AM - 09:50 AM', location: 'MAIN 204', instructor: 'Faculty Staff' },
    { days: 'TTh', time: '11:00 AM - 12:15 PM', location: 'HALL 118', instructor: 'Faculty Staff' },
    { days: 'MWF', time: '10:00 AM - 10:50 AM', location: 'SCI 302', instructor: 'Faculty Staff' },
    { days: 'TTh', time: '02:00 PM - 03:15 PM', location: 'ACAD 105', instructor: 'Faculty Staff' },
  ];

  let m: RegExpExecArray | null;
  while ((m = courseRegex.exec(text)) !== null) {
    const deptPrefix = m[1].trim();
    if (NON_COURSE_PREFIXES.has(deptPrefix)) continue;
    const code = `${deptPrefix} ${m[2].trim()}`;
    const title = m[3].split(/\n|\.|;|\t/)[0].trim();
    if (seenCodes.has(code) || title.length < 4) continue;
    seenCodes.add(code);

    const lowerTitle = `${code} ${title}`.toLowerCase();
    const score = subjectTokens.reduce(
      (acc, token) => acc + (lowerTitle.includes(token) ? 2 : 0),
      0,
    );

    const slot = defaultSlots[matches.length % defaultSlots.length];
    matches.push({
      score,
      item: {
        code,
        title,
        grade: 'A',
        credits: 3,
        qualityPoints: 12,
        ...slot,
      },
    });
  }

  return matches
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((x) => x.item);
}

const NON_PERSON_WORDS = new Set([
  'Office',
  'Services',
  'Service',
  'Portal',
  'System',
  'University',
  'College',
  'School',
  'Department',
  'Students',
  'Student',
  'Affairs',
  'Admissions',
  'Information',
  'Calendar',
  'Catalog',
  'Directory',
  'Home',
  'About',
  'Contact',
  'Faculty',
  'Staff',
  'Academic',
  'Campus',
  'Online',
  'Program',
  'Programs',
  'Dean',
  'Registrar',
  'Provost',
  'President',
  'Director',
]);

function isLikelyPersonName(candidate: string): boolean {
  const words = candidate
    .replace(/^(?:Dr\.|Prof\.|Mr\.|Ms\.|Mrs\.)\s*/i, '')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length < 2 || words.length > 4) return false;
  return words.every((w) => !NON_PERSON_WORDS.has(w.replace(/[.,]/g, '')));
}

export function extractAuthoritiesFromHtml(html: string): GrabbedAuthorities {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:li|tr|p|div|h[1-6]|td|th|span)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ \t]+/g, ' ');

  const namePattern =
    '((?:Dr\\.|Prof\\.|Mr\\.|Ms\\.|Mrs\\.)?[ ]*[A-Z][a-z]+(?:[ ]+[A-Z]\\.?)?(?:[ ]+[A-Z][a-zA-Z\'-]+){1,2})';

  const findRole = (roleRegex: string): string | undefined => {
    // Pattern 1: "Role: Name" / "Role — Name" / "Role\nName"
    const forwardRe = new RegExp(
      `(?:${roleRegex})[ ]*(?:[:\\-–—,\\n]|is|serves as)?[ ]*${namePattern}`,
      'g',
    );
    let m: RegExpExecArray | null;
    while ((m = forwardRe.exec(text)) !== null) {
      const candidate = m[1].replace(/\s+/g, ' ').trim();
      if (isLikelyPersonName(candidate)) return candidate;
    }

    // Pattern 2: "Name, Role" / "Name — Role" / "Name\nRole" (common on university leadership pages)
    const reverseRe = new RegExp(
      `${namePattern}[ ]*(?:,|\\-|–|—|\\n)[ \\n]*(?:the[ ]+)?(?:${roleRegex})\\b`,
      'g',
    );
    while ((m = reverseRe.exec(text)) !== null) {
      const candidate = m[1].replace(/\s+/g, ' ').trim();
      if (isLikelyPersonName(candidate)) return candidate;
    }

    return undefined;
  };

  return {
    registrarName: findRole(
      'Office of the University Registrar|Office of the Registrar|Vice Provost and University Registrar|University Registrar|Registrar',
    ),
    deanName: findRole(
      'Dean of Admissions|Dean of Faculty|Dean of Students|Dean of the College|Dean of Academic Affairs|Dean of [A-Z][A-Za-z &]+|Acting Dean|Associate Dean|Dean',
    ),
  };
}

export function extractInstitutionCodeFromHtml(
  html: string,
): string | undefined {
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');

  const codeRegex =
    /\b(?:FAFSA(?:\s+School)?\s+Code|Federal\s+School\s+Code|Title\s+IV\s+Code|CEEB\s+Code|Institution\s+Code|School\s+Code|College\s+Board\s+Code)\s*(?:is|:|#|-)?\s*([0-9A-Z]{4,8})\b/i;
  const match = codeRegex.exec(plain);
  return match?.[1]?.toUpperCase();
}

export function extractAcademicOptionsFromHtml(html: string): AcademicOptions {
  const plain = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/(?:li|tr|p|div|h[1-6]|a|option)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/[ ]+/g, ' ');

  const programs = new Set<string>();
  const majors = new Set<string>();
  const faculties = new Set<string>();

  const programRegex =
    /\b(Bachelor of (?:Science|Arts|Engineering|Business Administration|Fine Arts)|Master of (?:Science|Arts|Business Administration|Engineering|Public Health)|Doctor of Philosophy|Associate of (?:Science|Arts)|B\.S\.|B\.A\.|B\.B\.A\.|BBA|B\.Sc\.|M\.S\.|M\.Sc\.|M\.B\.A\.|MBA|Ph\.D\.)\b/g;
  let pm: RegExpExecArray | null;
  while ((pm = programRegex.exec(plain)) !== null && programs.size < 10) {
    const raw = pm[1].trim();
    const normalized =
      raw === 'BBA' || raw === 'B.B.A.'
        ? 'Bachelor of Business Administration (BBA)'
        : raw === 'MBA' || raw === 'M.B.A.'
          ? 'Master of Business Administration (MBA)'
          : raw;
    programs.add(normalized);
  }

  const facultyRegex =
    /\b((?:College|School|Faculty) of [A-Z][A-Za-z&, ]{3,48})\b/g;
  let fm: RegExpExecArray | null;
  while ((fm = facultyRegex.exec(plain)) !== null && faculties.size < 12) {
    const clean = fm[1].split(/\n|\.|;/)[0].trim();
    if (clean.length >= 10 && clean.length <= 55) {
      faculties.add(clean);
    }
  }

  const knownMajors = [
    'Computer Science',
    'Data Science',
    'Electrical Engineering',
    'Mechanical Engineering',
    'Civil Engineering',
    'Chemical Engineering',
    'Biomedical Engineering',
    'Aerospace Engineering',
    'Industrial Engineering',
    'Business Administration',
    'Business',
    'Finance',
    'Accounting',
    'Marketing',
    'Entrepreneurship',
    'Operations Management',
    'Information Systems',
    'Real Estate',
    'Economics',
    'Statistics',
    'Biology',
    'Chemistry',
    'Physics',
    'Mathematics',
    'Psychology',
    'Neuroscience',
    'Sociology',
    'Political Science',
    'Public Health',
    'History',
    'English',
    'Nursing',
    'Architecture',
  ];
  const lowerPlain = plain.toLowerCase();
  for (const m of knownMajors) {
    if (lowerPlain.includes(m.toLowerCase()) && majors.size < 16) {
      majors.add(m);
    }
  }

  return {
    programs: Array.from(programs),
    majors: Array.from(majors),
    faculties: Array.from(faculties),
  };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function fetchLogoDataUrl(
  candidates: string[],
  fetcher: typeof fetch,
  hostCheck?: HostCheckFn,
): Promise<string | undefined> {
  for (const candidate of candidates.slice(0, 8)) {
    try {
      const url = validatePublicUrl(candidate);
      const { response } = await safeFetch(url, fetcher, 4000, hostCheck);
      if (!response.ok) {
        await response.body?.cancel();
        continue;
      }
      const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
      const lowerPath = url.pathname.toLowerCase();
      const isImageExt = /\.(png|jpe?g|svg|webp|gif|ico)$/.test(lowerPath);
      if (
        !contentType.startsWith('image/') &&
        !(contentType.includes('octet-stream') && isImageExt)
      ) {
        await response.body?.cancel();
        continue;
      }
      const bytes = await readBoundedBytes(response, MAX_LOGO_BYTES, 4000);
      if (bytes.byteLength === 0) continue;
      const mime = contentType.startsWith('image/')
        ? contentType.split(';')[0].trim()
        : lowerPath.endsWith('.svg')
          ? 'image/svg+xml'
          : 'image/png';
      return `data:${mime};base64,${arrayBufferToBase64(bytes.buffer as ArrayBuffer)}`;
    } catch {
      // try next candidate
    }
  }
  return undefined;
}

export async function grabCurriculumFromUrl(
  rawUrl: string,
  subject = '',
  fetcher: typeof fetch = fetch,
  hostCheck?: HostCheckFn,
  llmConfig?: LlmConfig,
): Promise<{ ok: boolean; courses: CourseItem[]; error?: string }> {
  let targetUrl: URL;
  try {
    targetUrl = validatePublicUrl(rawUrl);
  } catch (err) {
    return {
      ok: false,
      courses: [],
      error: err instanceof Error ? err.message : 'Invalid curriculum URL',
    };
  }

  try {
    const result = await safeFetch(targetUrl, fetcher, 6000, hostCheck);
    if (!result.response.ok) {
      await result.response.body?.cancel();
      return {
        ok: false,
        courses: [],
        error: `Curriculum page returned HTTP ${result.response.status}`,
      };
    }
    const bytes = await readBoundedBytes(result.response, MAX_HTML_BYTES, 6000);
    const html = new TextDecoder().decode(bytes);
    const courses = extractCoursesFromHtml(html, subject);
    if (courses.length >= 2) {
      return { ok: true, courses };
    }
    const llm = await enrichWithLlm(html, subject, llmConfig, fetcher);
    return {
      ok: true,
      courses: llm?.courses && llm.courses.length >= 2 ? llm.courses : courses,
    };
  } catch (err) {
    return {
      ok: false,
      courses: [],
      error:
        err instanceof Error
          ? err.message
          : 'Failed to reach curriculum page',
    };
  }
}

function stripHtmlForLlm(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function enrichWithLlm(
  pages: string | string[],
  subject: string,
  llmConfig?: LlmConfig,
  fetcher: typeof fetch = fetch,
): Promise<Partial<GrabbedUniversityData> | null> {
  const apiKey = llmConfig?.apiKey?.trim();
  if (!apiKey) return null;

  const baseUrl = (llmConfig?.baseUrl?.trim() || 'https://api.openai.com/v1').replace(
    /\/+$/,
    '',
  );
  const model = llmConfig?.model?.trim() || 'gpt-4o-mini';

  const pageList = Array.isArray(pages) ? pages : [pages];
  const snippet = pageList
    .filter((p) => p.trim().length > 0)
    .map((page, idx) => stripHtmlForLlm(page).slice(0, idx === 0 ? 4500 : 2000))
    .join('\n\n')
    .slice(0, 11000);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetcher(`${baseUrl}/chat/completions`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content:
              'Extract structured university data as JSON with keys: name, address, phone, institutionCode, studentIdExample (realistic sample ID matching this university actual student ID format), employeeIdExample (realistic sample faculty/employee ID), primaryColor (hex), secondaryColor (hex), deanName, registrarName, courses (array of {code, title, credits}), programs (string[]), majors (string[]), faculties (string[]), idLayout ("classic"|"modern"|"minimal"), useGradient (boolean), photoShape ("square"|"rounded"|"circle"), signatureFont ("cursive"|"serif"|"sans"), sealStyle ("brand"|"red"|"navy"|"gold"), idCardSubtitle (short uppercase card subtitle). Omit unknown fields.',
          },
          {
            role: 'user',
            content: `Target subject/major: ${subject || 'General'}\n\nUniversity page text:\n${snippet}`,
          },
        ],
      }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content;
    if (!content) return null;
    const parsed = JSON.parse(content) as Record<string, unknown>;

    const courses: CourseItem[] = Array.isArray(parsed.courses)
      ? parsed.courses
          .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === 'object'))
          .slice(0, 8)
          .map((c, idx) => ({
            code: String(c.code ?? `COURSE ${101 + idx}`),
            title: String(c.title ?? 'University Course'),
            grade: 'A',
            credits: Number(c.credits) || 3,
            qualityPoints: (Number(c.credits) || 3) * 4,
            days: idx % 2 === 0 ? 'MWF' : 'TTh',
            time: idx % 2 === 0 ? '10:00 AM - 10:50 AM' : '11:00 AM - 12:15 PM',
            location: 'MAIN 204',
            instructor: 'Faculty Staff',
          }))
      : [];

    return {
      name: typeof parsed.name === 'string' ? parsed.name : undefined,
      address: typeof parsed.address === 'string' ? parsed.address : undefined,
      phone: typeof parsed.phone === 'string' ? parsed.phone : undefined,
      institutionCode:
        typeof parsed.institutionCode === 'string'
          ? parsed.institutionCode
          : undefined,
      studentIdExample:
        typeof parsed.studentIdExample === 'string'
          ? parsed.studentIdExample.trim()
          : undefined,
      employeeIdExample:
        typeof parsed.employeeIdExample === 'string'
          ? parsed.employeeIdExample.trim()
          : undefined,
      primaryColor:
        typeof parsed.primaryColor === 'string' &&
        /^#[0-9a-f]{6}$/i.test(parsed.primaryColor)
          ? parsed.primaryColor
          : undefined,
      secondaryColor:
        typeof parsed.secondaryColor === 'string' &&
        /^#[0-9a-f]{6}$/i.test(parsed.secondaryColor)
          ? parsed.secondaryColor
          : undefined,
      courses,
      authorities: {
        deanName:
          typeof parsed.deanName === 'string' ? parsed.deanName : undefined,
        registrarName:
          typeof parsed.registrarName === 'string'
            ? parsed.registrarName
            : undefined,
      },
      academicOptions: {
        programs: Array.isArray(parsed.programs)
          ? parsed.programs.map(String)
          : [],
        majors: Array.isArray(parsed.majors) ? parsed.majors.map(String) : [],
        faculties: Array.isArray(parsed.faculties)
          ? parsed.faculties.map(String)
          : [],
      },
      styleHints: {
        idLayout:
          parsed.idLayout === 'classic' ||
          parsed.idLayout === 'modern' ||
          parsed.idLayout === 'minimal'
            ? parsed.idLayout
            : undefined,
        useGradient:
          typeof parsed.useGradient === 'boolean'
            ? parsed.useGradient
            : undefined,
        photoShape:
          parsed.photoShape === 'square' ||
          parsed.photoShape === 'rounded' ||
          parsed.photoShape === 'circle'
            ? parsed.photoShape
            : undefined,
        signatureFont:
          parsed.signatureFont === 'cursive' ||
          parsed.signatureFont === 'serif' ||
          parsed.signatureFont === 'sans'
            ? parsed.signatureFont
            : undefined,
        sealStyle:
          parsed.sealStyle === 'brand' ||
          parsed.sealStyle === 'red' ||
          parsed.sealStyle === 'navy' ||
          parsed.sealStyle === 'gold'
            ? parsed.sealStyle
            : undefined,
        idCardSubtitle:
          typeof parsed.idCardSubtitle === 'string' &&
          parsed.idCardSubtitle.trim().length > 2
            ? parsed.idCardSubtitle.trim().slice(0, 40)
            : undefined,
      },
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export interface GrabFacultyResponse {
  ok: boolean;
  facultyName?: string;
  deanName?: string;
  courses: CourseItem[];
  academicOptions?: AcademicOptions;
  primaryColor?: string;
  secondaryColor?: string;
  error?: string;
}

export async function grabFacultyFromUrl(
  rawUrl: string,
  subject = '',
  fetcher: typeof fetch = fetch,
  hostCheck?: HostCheckFn,
  llmConfig?: LlmConfig,
): Promise<GrabFacultyResponse> {
  let targetUrl: URL;
  try {
    targetUrl = validatePublicUrl(rawUrl);
  } catch (err) {
    return {
      ok: false,
      courses: [],
      error: err instanceof Error ? err.message : 'Invalid faculty URL',
    };
  }

  try {
    const result = await safeFetch(targetUrl, fetcher, 6000, hostCheck);
    if (!result.response.ok) {
      await result.response.body?.cancel();
      return {
        ok: false,
        courses: [],
        error: `Faculty page returned HTTP ${result.response.status}`,
      };
    }
    const bytes = await readBoundedBytes(result.response, MAX_HTML_BYTES, 6000);
    const html = new TextDecoder().decode(bytes);
    const meta = extractUniversityMetadata(html, result.finalUrl);
    const academicOptions = extractAcademicOptionsFromHtml(html);
    const courses = extractCoursesFromHtml(html, subject);
    const authorities = extractAuthoritiesFromHtml(html);
    const llm = await enrichWithLlm(html, subject, llmConfig, fetcher);

    const facultyName =
      academicOptions.faculties[0] ??
      llm?.academicOptions?.faculties?.[0] ??
      meta.name;

    return {
      ok: true,
      facultyName,
      deanName: llm?.authorities?.deanName ?? authorities.deanName,
      courses: llm?.courses && llm.courses.length >= 2 ? llm.courses : courses,
      academicOptions: {
        programs: Array.from(
          new Set([
            ...(llm?.academicOptions?.programs ?? []),
            ...academicOptions.programs,
          ]),
        ),
        majors: Array.from(
          new Set([
            ...(llm?.academicOptions?.majors ?? []),
            ...academicOptions.majors,
          ]),
        ),
        faculties: Array.from(
          new Set([
            ...(facultyName ? [facultyName] : []),
            ...(llm?.academicOptions?.faculties ?? []),
            ...academicOptions.faculties,
          ]),
        ),
      },
      primaryColor: llm?.primaryColor ?? meta.primaryColor,
      secondaryColor: llm?.secondaryColor ?? meta.secondaryColor,
    };
  } catch (err) {
    return {
      ok: false,
      courses: [],
      error:
        err instanceof Error
          ? err.message
          : 'Failed to reach faculty page',
    };
  }
}

export async function grabUniversityInfo(
  rawUrl: string,
  subject = '',
  fetcher: typeof fetch = fetch,
  hostCheck?: HostCheckFn,
  llmConfig?: LlmConfig,
): Promise<GrabUniversityResponse> {
  const warnings: string[] = [];

  let targetUrl: URL;
  try {
    targetUrl = validatePublicUrl(rawUrl);
  } catch (err) {
    return {
      ok: false,
      warnings,
      error: err instanceof Error ? err.message : 'Invalid URL',
    };
  }

  let homeHtml = '';
  let finalUrl = targetUrl;
  try {
    let result = await safeFetch(targetUrl, fetcher, 6000, hostCheck);
    const isApex = targetUrl.hostname.split('.').length === 2;
    if (!result.response.ok && isApex && result.response.status >= 500) {
      await result.response.body?.cancel();
      const wwwUrl = new URL(targetUrl.toString());
      wwwUrl.hostname = `www.${targetUrl.hostname}`;
      result = await safeFetch(wwwUrl, fetcher, 6000, hostCheck);
    }
    if (!result.response.ok) {
      await result.response.body?.cancel();
      const hint =
        result.response.status === 530 || result.response.status === 403
          ? ' (origin unreachable or blocked by site firewall — try the full www. URL or use a US University Preset)'
          : '';
      return {
        ok: false,
        warnings,
        error: `University site returned HTTP ${result.response.status}${hint}`,
      };
    }
    finalUrl = result.finalUrl;
    const bytes = await readBoundedBytes(result.response, MAX_HTML_BYTES, 6000);
    homeHtml = new TextDecoder().decode(bytes);
  } catch (err) {
    return {
      ok: false,
      warnings,
      error:
        err instanceof Error
          ? err.message
          : 'Failed to reach university website',
    };
  }

  const meta = extractUniversityMetadata(homeHtml, finalUrl);
  const subpageUrls = extractSubpageLinks(homeHtml, finalUrl);
  const stylesheetUrls = extractStylesheetLinks(homeHtml, finalUrl);

  const [subpageHtmls, cssTexts] = await Promise.all([
    Promise.all(
      subpageUrls.map(async (subUrl) => {
        try {
          const u = validatePublicUrl(subUrl);
          const { response } = await safeFetch(u, fetcher, 5000, hostCheck);
          if (!response.ok) {
            await response.body?.cancel();
            return '';
          }
          const bytes = await readBoundedBytes(response, MAX_HTML_BYTES, 5000);
          return new TextDecoder().decode(bytes);
        } catch {
          return '';
        }
      }),
    ),
    Promise.all(
      stylesheetUrls.map(async (cssUrl) => {
        try {
          const u = validatePublicUrl(cssUrl);
          const { response } = await safeFetch(u, fetcher, 3500, hostCheck);
          if (!response.ok) {
            await response.body?.cancel();
            return '';
          }
          const bytes = await readBoundedBytes(response, 256 * 1024, 3500);
          return new TextDecoder().decode(bytes);
        } catch {
          return '';
        }
      }),
    ),
  ]);

  const combinedCss = cssTexts.join('\n');
  const headingFontMatch =
    /(?:h1|h2|--font-heading|--font-serif)[^{]*\{[^}]*font-family\s*:\s*([^;}{]+)/i.exec(
      `${homeHtml}\n${combinedCss}`,
    );
  const detectedHeadingFont: 'serif' | 'sans' | undefined = headingFontMatch
    ? /georgia|merriweather|garamond|times|playfair|baskerville|crimson|libre|serif/i.test(
        headingFontMatch[1],
      ) && !/sans-serif/i.test(headingFontMatch[1])
      ? 'serif'
      : 'sans'
    : undefined;
  const mergedColors = extractColorsFromCss(
    combinedCss,
    [meta.primaryColor, meta.secondaryColor].filter((c): c is string => Boolean(c)),
  );
  const primaryColor = mergedColors[0] ?? meta.primaryColor;
  const secondaryColor =
    mergedColors[1] ?? meta.secondaryColor ?? (primaryColor ? '#1e293b' : undefined);

  const combinedHtml = [homeHtml, ...subpageHtmls].join('\n');
  const courses = extractCoursesFromHtml(combinedHtml, subject);
  const authorities = extractAuthoritiesFromHtml(combinedHtml);
  const academicOptions = extractAcademicOptionsFromHtml(combinedHtml);
  const institutionCode = extractInstitutionCodeFromHtml(combinedHtml);
  const fallbackAddress =
    meta.address ?? extractUsAddressFromText(subpageHtmls.join('\n'));
  const logoDataUrl = await fetchLogoDataUrl(
    meta.logoCandidates,
    fetcher,
    hostCheck,
  );
  const llm = await enrichWithLlm(
    [homeHtml, ...subpageHtmls],
    subject,
    llmConfig,
    fetcher,
  );

  const finalName = llm?.name ?? meta.name;
  const finalAddress = llm?.address ?? fallbackAddress;
  const finalCourses =
    llm?.courses && llm.courses.length >= 2 ? llm.courses : courses;
  const finalDeanName = llm?.authorities?.deanName ?? authorities.deanName;
  const finalRegistrarName =
    llm?.authorities?.registrarName ?? authorities.registrarName;

  if (!finalName) warnings.push('University name not found; kept existing.');
  if (!finalAddress) warnings.push('Address not found; kept existing.');
  if (!logoDataUrl) warnings.push('Logo unavailable; kept default crest.');
  if (!finalDeanName || !finalRegistrarName) {
    warnings.push(
      'Dean or Registrar name not listed on crawled pages; using fallback.',
    );
  }
  if (finalCourses.length < 2) {
    warnings.push('No live course catalog matched; using US curriculum fallback.');
  }

  return {
    ok: true,
    warnings,
    data: {
      name: finalName,
      address: finalAddress,
      phone: llm?.phone ?? meta.phone,
      website: finalUrl.hostname.replace(/^www\./, ''),
      institutionCode: llm?.institutionCode ?? institutionCode,
      studentIdExample: llm?.studentIdExample,
      employeeIdExample: llm?.employeeIdExample,
      primaryColor: llm?.primaryColor ?? primaryColor,
      secondaryColor: llm?.secondaryColor ?? secondaryColor,
      logoDataUrl,
      courses: finalCourses,
      authorities: {
        deanName: finalDeanName,
        registrarName: finalRegistrarName,
      },
      academicOptions: {
        programs: Array.from(
          new Set([
            ...(llm?.academicOptions?.programs ?? []),
            ...academicOptions.programs,
          ]),
        ),
        majors: Array.from(
          new Set([
            ...(llm?.academicOptions?.majors ?? []),
            ...academicOptions.majors,
          ]),
        ),
        faculties: Array.from(
          new Set([
            ...(llm?.academicOptions?.faculties ?? []),
            ...academicOptions.faculties,
          ]),
        ),
      },
      styleHints: {
        ...llm?.styleHints,
        headingFont: llm?.styleHints?.headingFont ?? detectedHeadingFont,
      },
    },
  };
}
