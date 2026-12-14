# Auto-Grab University Public Info — Design Specification

## 1. Intent & Why
Allow users to enter any university website URL (e.g., `https://www.utexas.edu`) and automatically populate the Document & ID Card Maker with that institution's public identity, logo, brand UI colors, subject-matched curriculum, and public authority names.

## 2. Goals, Non-Goals & Anti-Goals
### Goals
- Add an **Auto-Grab University URL** input and **Grab Info** action in `Sidebar.tsx`.
- Implement a shared `/api/grab-university` TypeScript extractor that runs in **Vite dev middleware** locally and as a **Cloudflare Worker** (`worker/index.ts` + `wrangler.toml`) in production.
- Extract and map:
  - **Identity:** University name, physical address, phone, website.
  - **UI / Brand Info:** Primary and secondary brand hex colors (`theme-color`, CSS variables, stylesheet hues).
  - **Logo:** Official `apple-touch-icon`, header logo, or favicon converted server-side to a base64 `data:` URL so `html-to-image` PNG/ZIP exports never hit tainted-canvas CORS errors.
  - **Curriculum (Subject-Matched):** Public course codes and titles matching the active `major` / `department` from discovered catalog/academics pages, with automatic fallback to `usCurriculum.ts` when fewer than 2 courses are found.
  - **Authority Public Info:** Publicly listed officials (`President`, `Provost`, `Dean`, `Registrar`, `HR Director`) from about/leadership/registrar pages.
- Enforce SSRF protection (allow only `http:`/`https:` public domains; reject `localhost`, private/link-local IPv4/IPv6 ranges).

### Non-Goals
- No headless browser (Playwright/Puppeteer) rendering for JavaScript-only SPAs.
- No bypassing CAPTCHAs, anti-bot gates, or authenticated portals.

### Anti-Goals
- Never overwrite user-uploaded personal photos or signatures when grabbing university info.
- Never store raw cross-origin remote image URLs in `logoUrl` (must be `data:` URLs).
- Never crash or clear existing document data if a target site returns 403/timeout; surface a clear warning and keep partial results or existing defaults.

## 3. Approach Selected
**Option A: Lightweight Proxy Endpoint (`/api/grab-university`)** — Chosen over a 100% browser-only approach because `.edu` sites block cross-origin `fetch()` via CORS, and browser-only APIs cannot read live CSS brand colors, live course catalogs, or convert remote logos into export-safe `data:` URLs.

## 4. Architecture & Data Flow
### 4.1 API Contract (`POST /api/grab-university`)
- **Request JSON:** `{ url: string, subject?: string }`
- **Response JSON:**
  ```ts
  {
    ok: boolean;
    data?: {
      name?: string;
      address?: string;
      phone?: string;
      website: string;
      primaryColor?: string;
      secondaryColor?: string;
      logoDataUrl?: string;
      courses: CourseItem[];
      authorities: {
        deanName?: string;
        registrarName?: string;
        principalName?: string;
        hrDirectorName?: string;
      };
    };
    warnings: string[];
    error?: string;
  }
  ```

### 4.2 Server-Side Extraction (`src/server/uniExtractor.ts`)
- **Pure HTML/CSS Parsers (unit-testable without network):**
  - `validatePublicUrl(rawUrl: string): URL` — normalizes `https://`, blocks private/loopback/link-local hosts.
  - `extractUniversityMetadata(html: string, baseUrl: URL)` — parses JSON-LD (`CollegeOrUniversity`), `<meta>` (`og:site_name`, `theme-color`), `<title>`, `<address>`, `tel:` links, logo candidate URLs, and CSS hex colors.
  - `extractSubpageLinks(html: string, baseUrl: URL)` — finds same-origin links matching `academics|catalog|courses|curriculum` and `about|leadership|registrar|administration` (max 3 subpages).
  - `extractCoursesFromHtml(html: string, subject: string): CourseItem[]` — matches US-style course codes (`[A-Z]{2,5}\s+\d{3,4}[A-Z]?`) and titles, prioritizing matches near `subject` keywords, and assigns default credits/schedule/4.00 grade values so GPA math stays valid.
  - `extractAuthoritiesFromHtml(html: string)` — matches named officials near `President`, `Provost`, `Dean`, `Registrar`, or `Human Resources` headings/labels.
- **Network Orchestrator (`grabUniversityInfo(url, subject, fetcher?)`):**
  - Fetches homepage (6s timeout) + up to 3 subpages in parallel (5s timeout each) + best logo candidate converted to `data:` URL (max 512 KB).

### 4.3 UI Integration (`Sidebar.tsx` & `App.tsx`)
- Add an **Auto-Grab from University URL** card at the top of `Sidebar.tsx` with:
  - URL input (`placeholder="https://www.utexas.edu"`)
  - `Grab Info` button (disabled while loading, shows spinner)
  - Compact status/warning line (e.g., `"Grabbed UT Austin • 2 brand colors • 4 courses"` or partial warning)
- On success, `App.tsx` merges grabbed fields into `DocumentMakerState` (updating `university`, `logoUrl`, `idCardStyle.primaryColor/secondaryColor`, and `records` authorities/courses while preserving user photos/signatures).

## 5. Builder Calls (Settled for Implementation)
1. **Client-Side Curriculum Fallback & Term Mapping:** `/api/grab-university` returns only real scraped `courses` so `uniExtractor.ts` stays decoupled from `usCurriculum.ts`. In `App.tsx`, if `courses.length >= 2`, they populate `currentTermCourses` (sliced to `courseCount`, padded from `usCurriculum.ts` if needed) while `priorTermCourses` uses `usCurriculum.ts` for the same subject; if `< 2`, both terms fall back to `usCurriculum.ts`.
2. **SSRF, Redirects & External CDN Logos:** `safeFetch` uses `redirect: 'manual'` (up to 3 hops), re-running `validatePublicUrl` on each `Location` header. External CDN logos are allowed when they pass `validatePublicUrl` and `image/*` + 512 KB checks. Local Vite dev middleware also checks `dns.lookup` against private/loopback IPs.
3. **Partial Grab & Manual Logo Protection:** Track `logoSource: 'default' | 'manual' | 'grabbed'` in state. A new grab updates `logoUrl` only if `logoSource !== 'manual'`; if `logoSource === 'grabbed'` and the new grab finds no logo, reset `logoUrl` to `null` so a previous university's logo never leaks onto a new one. Missing authorities reset to `generateCurriculumRecords` defaults on a new university grab.
4. **Worker Protection:** `worker/index.ts` enforces same-origin `Sec-Fetch-Site` / `Origin` checks (when present) and strict outbound caps (1 homepage + max 3 subpages + 1 logo, 5–6s timeouts) with no extra KV/Turnstile setup required.

## 6. Left to the Builder
- Exact regex tuning for JSON-LD, `<address>`, and course-code extraction.
- `wrangler.toml` compatibility date and Cloudflare Worker `ASSETS` binding setup.
