# Document & ID Card Maker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-side React + TypeScript Document & ID Card Maker in `E:\document maker` with Student/Teacher modes, US university curriculum auto-generation, ID card look customization, and per-document/stitched/ZIP PNG exports.

**Architecture:** A Vite + React + Tailwind SPA with a dark workspace UI (`TopBar`, `Sidebar`, `CanvasWorkspace`) and 12 dedicated full-resolution document/ID templates. Visible previews scale smoothly (`20%`–`190%`, default `55%`), while an offscreen 1:1 container holds all active-mode exportable templates so `html-to-image`, Canvas stitching, and `jszip` always export crisp, unclipped PNGs regardless of active tab or zoom.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS, `html-to-image`, `jszip`, `lucide-react`, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-15-document-maker-design.md`

## Global Constraints
- Client-side only; must build cleanly to static `dist/` via `npm run build` with zero backend dependencies.
- Top toolbar must never clip or overflow `Single:` buttons at 1440px desktop width.
- Every exportable document card must have its own `Download PNG` button; Teacher `Extra Documents` placeholder is UI-only and excluded from all exports.
- Exports must capture 1:1 unscaled DOM nodes (`pixelRatio: 2`), never CSS-zoomed wrappers.
- Line-items and extra fields auto-generate following US university curricula (4.0 GPA scale, semester terms, US tuition/salary breakdowns) matched to Major/Department.

## Review Focus
- **Empty/extreme row counts:** Setting course/fee/salary row counts to `1` or `8` must not produce `NaN` GPA, negative net pay, or broken table layouts (tested in Task 2).
- **Zoom independence of exports:** Exporting at `20%` or `190%` zoom must still produce full-resolution 1:1 PNGs (tested in Task 4).
- **Custom image upload & clear:** Uploading a data-URL logo/photo and clearing it back to default must not throw or render broken `<img>` tags (tested in Task 7).
- **Cross-tab Stitch/ZIP completeness:** Clicking `Grid`, `Horizontal`, or `Download ZIP` while on Tab 1 must still include Tab 2 and Tab 3 (when `+ID Card` is checked) documents (tested in Task 4 & Task 7).
- **Major-to-course matching & fallback:** Typing a custom Major not in the preset list must gracefully fall back to a general US university curriculum without crashing (tested in Task 2).

---

### Task 1: Project Scaffolding & Core Types

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`
- Create: `src/types/document.ts`

**Interfaces:**
- Produces: `AppMode`, `StudentTab`, `TeacherTab`, `DocumentId`, `IdCardStyle`, `DocumentStyle`, `DocumentMakerState`, `GeneratedRecords`, `CourseItem`, `FeeItem`, `SalaryLineItem` in `src/types/document.ts`.

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind + Vitest project**
  Run `npm create` / write `package.json` with `react`, `react-dom`, `lucide-react`, `html-to-image`, `jszip`, and devDependencies `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.
  Run: `npm install`
  Expected: `node_modules` installed, `npm run build` / `npx tsc --noEmit` ready.

- [ ] **Step 2: Define all shared TypeScript interfaces in `src/types/document.ts`**
  Include `AppMode ('student' | 'teacher')`, `StudentTab ('standard' | 'extra' | 'id')`, `TeacherTab ('core' | 'extra' | 'id')`, `IdCardLayout ('classic' | 'modern' | 'minimal')`, `PhotoShape ('square' | 'rounded' | 'circle')`, `SignatureFont ('cursive' | 'serif' | 'sans')`, `SealStyle ('red' | 'navy' | 'gold' | 'none')`, `IdCardStyle`, `DocumentStyle`, `CourseItem`, `FeeItem`, `SalaryLineItem`, `GeneratedRecords`, and `DocumentMakerState`.

- [ ] **Step 3: Verify TypeScript compilation**
  Run: `npx tsc --noEmit`
  Expected: Exit code 0 with zero errors.

---

### Task 2: US University Curriculum Engine & Randomizer

**Files:**
- Create: `src/data/usCurriculum.ts`
- Test: `src/data/__tests__/usCurriculum.test.ts`

**Interfaces:**
- Consumes: `src/types/document.ts`
- Produces:
  - `US_UNIVERSITIES`: preset array of US universities (name, address, default major/department)
  - `calculateGpa(courses: CourseItem[]): { totalCredits: number; totalQualityPoints: number; gpa: string }`
  - `generateCurriculumRecords(majorOrDept: string, counts: { courses: number; fees: number; salaryRows: number }, seed?: number): GeneratedRecords`
  - `createInitialState(): DocumentMakerState`
  - `randomizeState(prev: DocumentMakerState): DocumentMakerState`

- [ ] **Step 1: Write failing tests in `src/data/__tests__/usCurriculum.test.ts`**
  Assert:
  - `calculateGpa` computes `4.00` for all-`A` courses and handles empty array safely (`"0.00"`).
  - `generateCurriculumRecords("Computer Science", { courses: 5, fees: 4, salaryRows: 4 })` returns 5 CS/STEM courses, 4 fee items whose total equals payments (yielding `$0.00` balance), and positive net pay.
  - Unknown major `"Underwater Basket Weaving"` falls back to general US university courses without throwing.
  - Row counts clamped (`1` to `8`) never produce `NaN`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/data/__tests__/usCurriculum.test.ts`
  Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/data/usCurriculum.ts`**
  Include US university presets, major-specific US course catalogs (Computer Science, Business Administration, Mechanical Engineering, Biology, Economics, General Studies), 4.0 GPA scale (`A` through `C`), realistic US tuition/fee items, and US faculty salary earnings/deductions.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run src/data/__tests__/usCurriculum.test.ts`
  Expected: PASS (all tests green).

---

### Task 3: Deterministic SVG Helpers (Barcode, QR Code, University Seal)

**Files:**
- Create: `src/utils/svgHelpers.ts`
- Test: `src/utils/__tests__/svgHelpers.test.ts`

**Interfaces:**
- Consumes: `SealStyle` from `src/types/document.ts`
- Produces:
  - `generateBarcodeBars(value: string): number[]`
  - `generateQrMatrix(value: string, size?: number): boolean[][]`
  - `getSealPalette(style: SealStyle): { stroke: string; fill: string; text: string } | null`

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/svgHelpers.test.ts`**
  Assert deterministic bar arrays for `"STU-2026-8492"`, `21x21` boolean matrix with finder patterns for `generateQrMatrix`, and `null` when `getSealPalette('none')` is called.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/utils/__tests__/svgHelpers.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/utils/svgHelpers.ts`**
  Deterministic hash-based bar widths and 21x21 QR-style matrix with 3 corner finder squares, plus seal color palettes (`red`, `navy`, `gold`).

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run src/utils/__tests__/svgHelpers.test.ts`
  Expected: PASS.

---

### Task 4: Client-Side PNG, Stitch & ZIP Export Pipeline

**Files:**
- Create: `src/utils/export.ts`
- Test: `src/utils/__tests__/export.test.ts`

**Interfaces:**
- Consumes: `DocumentId` from `src/types/document.ts`
- Produces:
  - `computeStitchLayout(rects: { width: number; height: number }[], mode: 'grid' | 'horizontal', gap?: number): { canvasWidth: number; canvasHeight: number; positions: { x: number; y: number; width: number; height: number }[] }`
  - `sanitizeFilename(name: string): string`
  - `exportElementAsPng(el: HTMLElement, filename: string): Promise<void>`
  - `exportStitchedPng(items: { el: HTMLElement; label: string }[], mode: 'grid' | 'horizontal', filename: string): Promise<void>`
  - `exportZipBundle(items: { el: HTMLElement; filename: string }[], zipFilename: string): Promise<void>`

- [ ] **Step 1: Write failing tests in `src/utils/__tests__/export.test.ts`**
  Assert:
  - `computeStitchLayout` places 2 items side-by-side in `horizontal` mode and wraps 2-per-row in `grid` mode with exact `gap` spacing.
  - `sanitizeFilename("Tuition Statement (Fall)")` returns `"Tuition_Statement_Fall"`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/utils/__tests__/export.test.ts`
  Expected: FAIL.

- [ ] **Step 3: Implement `src/utils/export.ts`**
  Use `html-to-image` (`toPng` with `pixelRatio: 2, cacheBust: true`), offscreen `<canvas>` stitching, and `jszip` for ZIP downloads.

- [ ] **Step 4: Run test to verify it passes**
  Run: `npx vitest run src/utils/__tests__/export.test.ts`
  Expected: PASS.

---

### Task 5: Student Document & ID Card Templates (7 Templates)

**Files:**
- Create: `src/components/templates/shared/OfficialSeal.tsx`
- Create: `src/components/templates/shared/IdCardElements.tsx`
- Create: `src/components/templates/student/TuitionStatement.tsx`
- Create: `src/components/templates/student/Transcript.tsx`
- Create: `src/components/templates/student/CourseSchedule.tsx`
- Create: `src/components/templates/student/AdmissionLetter.tsx`
- Create: `src/components/templates/student/EnrollmentCert.tsx`
- Create: `src/components/templates/student/StudentIdCard.tsx` (exports `StudentIdFront` and `StudentIdBack`)

**Interfaces:**
- Consumes: `DocumentMakerState` from `src/types/document.ts`, `src/utils/svgHelpers.ts`, `src/data/usCurriculum.ts`
- Produces: 7 fixed-size (`816x1056` for letter docs, `540x340` CR80 for ID cards) printable React components.

- [ ] **Step 1: Create shared `OfficialSeal.tsx` and `IdCardElements.tsx` (Barcode, QR, Hologram overlay, Photo frame, Signature renderer)**
- [ ] **Step 2: Implement `TuitionStatement.tsx`, `Transcript.tsx`, and `CourseSchedule.tsx`**
- [ ] **Step 3: Implement `AdmissionLetter.tsx`, `EnrollmentCert.tsx`, and `StudentIdCard.tsx` (`StudentIdFront` & `StudentIdBack` supporting `IdCardStyle` layouts, colors, gradients, photo shapes, barcode/QR/hologram, and signature fonts)**
- [ ] **Step 4: Verify TypeScript compilation**
  Run: `npx tsc --noEmit`
  Expected: Exit code 0.

---

### Task 6: Teacher Document & Faculty ID Card Templates (5 Templates + Extra Placeholder)

**Files:**
- Create: `src/components/templates/teacher/TeachingCertificate.tsx`
- Create: `src/components/templates/teacher/EmploymentLetter.tsx`
- Create: `src/components/templates/teacher/SalaryStatement.tsx`
- Create: `src/components/templates/teacher/ExtraPlaceholder.tsx`
- Create: `src/components/templates/teacher/FacultyIdCard.tsx` (exports `FacultyIdFront` and `FacultyIdBack`)

**Interfaces:**
- Consumes: `DocumentMakerState` from `src/types/document.ts`, `OfficialSeal.tsx`, `IdCardElements.tsx`
- Produces: 5 exportable teacher/faculty components + 1 UI-only `ExtraPlaceholder` component.

- [ ] **Step 1: Implement `TeachingCertificate.tsx`, `EmploymentLetter.tsx`, and `SalaryStatement.tsx`**
- [ ] **Step 2: Implement `ExtraPlaceholder.tsx` (UI-only card) and `FacultyIdCard.tsx` (`FacultyIdFront` & `FacultyIdBack` with Emergency Contact block + full `IdCardStyle` customization)**
- [ ] **Step 3: Verify TypeScript compilation**
  Run: `npx tsc --noEmit`
  Expected: Exit code 0.

---

### Task 7: Workspace UI (`TopBar`, `Sidebar`, `DocumentCard`, `CanvasWorkspace`, `App`) & Integration Tests

**Files:**
- Create: `src/components/TopBar.tsx`
- Create: `src/components/Sidebar.tsx`
- Create: `src/components/DocumentCard.tsx`
- Create: `src/components/CanvasWorkspace.tsx`
- Modify: `src/App.tsx`, `src/main.tsx`
- Test: `src/components/__tests__/App.test.tsx`

**Interfaces:**
- Consumes: All templates, `src/data/usCurriculum.ts`, `src/utils/export.ts`, `src/types/document.ts`
- Produces: Complete interactive application with `Download PNG` on every exportable card, non-clipping `TopBar`, `ID Card Look` & `Curriculum` controls in `Sidebar`, zoomable dotted-grid `CanvasWorkspace` (`20%`–`190%`, default `55%`), and offscreen 1:1 export container.

- [ ] **Step 1: Write integration tests in `src/components/__tests__/App.test.tsx`**
  Assert:
  - Switching `Mode` between `Student` and `Teacher` updates tabs and visible document cards.
  - Editing `Student Name` updates the live preview immediately.
  - Every exportable document card renders a `Download PNG` button, while Teacher `Extra Documents` placeholder does not.
  - `ID Card Look` controls (layout preset, photo shape, barcode/QR toggles) update the rendered ID card classes/elements.
  - Zoom `+` / `-` buttons step by `10%` from `55%` within `20%`–`190%`.

- [ ] **Step 2: Run test to verify it fails**
  Run: `npx vitest run src/components/__tests__/App.test.tsx`
  Expected: FAIL.

- [ ] **Step 3: Implement `TopBar.tsx`, `Sidebar.tsx`, `DocumentCard.tsx`, `CanvasWorkspace.tsx`, and wire `App.tsx`**

- [ ] **Step 4: Run full test suite and production build**
  Run: `npx vitest run` and `npm run build`
  Expected: All tests PASS and `npm run build` outputs `dist/` with exit code 0.

- [ ] **Step 5: Run `ask-claude` (`claude -p`) final review & browser verification**
  Run `claude -p` (read-only review per `ask-claude` skill) to verify code quality and edge cases, then launch dev server and visually verify in browser.
