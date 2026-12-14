# Auto-Grab University Public Info Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an `/api/grab-university` endpoint (Vite dev + Cloudflare Worker) and Sidebar UI so entering a university URL auto-populates name, address, phone, brand colors, export-safe `data:` logo, subject-matched courses, and public authority names.

**Spec:** `docs/superpowers/specs/2026-12-15-auto-grab-uni-design.md`

---

### Task 1: University Extractor & SSRF Guard (`src/server/uniExtractor.ts`)
- Create `src/server/uniExtractor.ts` with:
  - `validatePublicUrl(rawUrl: string): URL` (blocks `localhost`, RFC1918, loopback, link-local, non-http/https).
  - `extractUniversityMetadata(html: string, baseUrl: URL)` (JSON-LD, `og:site_name`, `theme-color`, CSS hex colors, `<address>`, `tel:`, logo candidates).
  - `extractSubpageLinks(html: string, baseUrl: URL): string[]` (max 3 same-origin catalog/academics/about/leadership/registrar links).
  - `extractCoursesFromHtml(html: string, subject: string): CourseItem[]`.
  - `extractAuthoritiesFromHtml(html: string)`.
  - `grabUniversityInfo(url: string, subject?: string, fetcher?: typeof fetch)` using `safeFetch` (`redirect: 'manual'`, max 3 hops).
- Test in `src/server/__tests__/uniExtractor.test.ts` (RED -> GREEN).

### Task 2: Vite Dev Middleware & Cloudflare Worker
- Add `apiGrabUniversityPlugin()` in `vite.config.ts` mounting `POST /api/grab-university` with Node `dns.lookup` private-IP check.
- Create `worker/index.ts` and `wrangler.toml` for Cloudflare Workers static assets + `/api/grab-university`.

### Task 3: UI Integration (`Sidebar.tsx`, `App.tsx`, `document.ts`, `usCurriculum.ts`) & `ask-claude` Review
- Add `logoSource: 'default' | 'manual' | 'grabbed'` and `grabbedCourses: CourseItem[] | null` to `DocumentMakerState` (`src/types/document.ts`, `src/data/usCurriculum.ts`).
- Add `Auto-Grab from University URL` panel in `Sidebar.tsx` + `handleGrabUniversity` in `App.tsx`.
- Update `App.test.tsx`, run `npx tsc --noEmit`, `npx vitest run`, `npm run build`, and run `ask-claude` (`claude -p`) review.
