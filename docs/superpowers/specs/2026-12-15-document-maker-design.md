# Document & ID Card Maker — Design Specification

## 1. Intent & Why
Build a client-side, browser-based **Document & ID Card Maker** in `E:\document maker` inspired by `https://anp.anonvexa.workers.dev/`, with richer customization: per-document single PNG download buttons, ID card look customization, and flexible document styling.

## 2. Goals, Non-Goals & Anti-Goals
### Goals
- Provide a responsive dark-themed workspace with live, zero-reload document and ID card previews.
- Support **Student Mode** (7 documents across 3 tabs) and **Teacher Mode** (5 documents + Extra tab across 3 tabs).
- Provide a **Download PNG** button directly on *every* document preview card (in addition to a non-clipping top toolbar).
- Provide rich **ID Card Look Customization** (layout presets, accent/gradient colors, photo frame shapes, barcode/QR/hologram overlays, signature font styles).
- Support **Stitch** (`Grid` and `Horizontal` combined PNG) and **ZIP** (`Download ZIP` with `+ID Card` toggle) client-side exports.
- Provide one-click **Randomize** for realistic sample institutions, people, IDs, dates, and color accents, plus image uploaders for University Logo and Person Photo.

### Non-Goals
- No backend server, user authentication, database, or cloud storage.
- No server-side PDF/PNG rendering; all exports happen in-browser.

### Anti-Goals
- Clipped or overflowing toolbar buttons at standard desktop widths (e.g., 1440px).
- Low-resolution blurry exports caused by capturing CSS-scaled preview containers instead of unscaled 1:1 DOM nodes.

## 3. Constraints
- **Stack:** React + Vite + TypeScript + Tailwind CSS.
- **Client-side Export:** `html-to-image` (capturing unscaled offscreen or un-transformed document refs at `pixelRatio: 2`) and `jszip`.
- **Static Deployment:** Must build cleanly to `dist/` via `npm run build` with no runtime server dependencies.

## 4. Approaches Considered
1. **React + Vite + TypeScript + Tailwind (Selected):** Modular components for each of the 12 templates, clean typed state for Student/Teacher data and ID card look settings, reliable client-side PNG/Canvas/ZIP export, and easy maintainability.
2. **Vanilla HTML/CSS/JS (Zero-Build):** No build step, but managing 12+ intricate templates, reactive state, and ID customization in raw DOM strings becomes brittle.

## 5. Architecture & UI Design

### 5.1 Workspace Layout
- **Theme:** Dark charcoal/slate workspace (`#0f1117` / `#181b23` panels) with subtle dotted-grid canvas background (`#12151c`), contrasted with crisp white paper-style document cards.
- **Top Control Bar:** Wrapping/scrollable-safe horizontal strip with:
  - `Mode:` `Student` | `Teacher` toggle
  - `Stitch:` `Grid` | `Horizontal` PNG export buttons
  - `ZIP:` `+ID Card` checkbox (checked by default) + `Download ZIP` button
  - `Single:` Quick-export pills for active mode documents (never clipped)
- **Left Sidebar (`Input Data`):** Fixed-width (~340px) scrollable panel with:
  - Top `Randomize` button
  - Image uploaders: `University Logo` and `Student Photo` / `Teacher Photo` (with clear/reset option)
  - Collapsible/sectioned inputs:
    - `University Info` (`University Name`, `University Address`)
    - `Student Info` / `Teacher Info` (`Name`, `Student/Employee ID`, `Address`)
    - `Academic Info` / `Employment Info` (`Term`, `Major`, `Program`, `College` in Student mode; `Department`, `Position`, `College`, `Hire Date` in Teacher mode)
    - `Dates` (`Statement Date`, `Due Date`, `Issue Date`)
    - `ID Card Details` (`Card Subtitle`, `Card Issue Date`, `Card Valid Until`)
    - **`ID Card Look` (New):**
      - Layout Style: `Classic Banner` | `Modern Split` | `Minimal Dark`
      - Primary Color & Secondary Color pickers + quick preset swatches + `Gradient Header` toggle
      - Photo Shape: `Square` | `Rounded` | `Circle`
      - Security Overlays: `Barcode` toggle, `QR Code` toggle, `Hologram Watermark` toggle
      - Signature Font: `Cursive Script` | `Formal Serif` | `Clean Sans`
    - **`Document Style & Curriculum` (New):**
      - Official Seal/Stamp Style: `Red Official` | `Navy Classic` | `Gold Seal` | `None`
      - **US University Curriculum Generator:** Line-items (Transcript/Schedule courses, Tuition fees, Salary earnings/deductions) and template-specific fields (Passport No., GPA/Academic Standing, signatory names, Emergency Contact) are auto-generated following authentic US university curricula matched to the selected Major/Department (e.g., CS, Business, Engineering, Biology, Arts) on a 4.0 GPA scale, with sidebar row-count sliders/selectors and a **Regenerate Items** button (no manual per-row CRUD tables required).
- **Right Canvas Preview Area:**
  - Floating frosted tab bar at top center (`Canvas Selection`)
  - Side-by-side document cards, each with a top bar containing its title badge AND a direct **Download PNG** button (`⬇ PNG`)
  - Floating bottom-right zoom bar (`-`, `55%` default, `+`, range `20%`–`190%` in `10%` steps, plus `Reset`)

### 5.2 Export Scope & Composition (Builder Calls)
- **Single (`⬇ PNG` on every card & `Single:` top bar):** Exports the individual 1:1 unscaled document/ID card as a PNG (`pixelRatio: 2`).
- **Stitch (`Grid` | `Horizontal`):** Combines all exportable documents of the active mode across all tabs (including Front/Back ID cards when `+ID Card` is checked), keeping all 1:1 export nodes mounted offscreen and normalizing layout spacing across portrait documents and landscape CR80 ID cards.
- **ZIP (`Download ZIP`):** Bundles all active-mode exportable documents (plus ID cards when `+ID Card` is checked).
- **Teacher `Extra Documents` tab:** Renders a UI-only "Coming soon" placeholder card and is excluded from `Download PNG`, `Single:`, `Stitch`, and `ZIP`.

### 5.3 Document Templates
- **Student Mode (7 documents across 3 tabs):**
  1. **Standard Documents:** `Tuition Statement` (Account Statement table, payments, `$0.00` balance), `Transcript` (2-term course tables, term & cumulative GPA, Academic Standing), `Course Schedule` (course table, credits, days/time/location/instructor, total credits).
  2. **Extra Documents:** `Admission Letter` (Student ID, Passport No, Program, Major, College, Dean signature, Official Seal), `Enrollment Cert` (full-time enrollment certification, Anticipated Graduation Date, Academic Standing, Registrar signature).
  3. **Student ID Card:** `Student ID (Front)` & `Student ID (Back)` (CR80 aspect ratio, customizable layout/colors/photo/barcode/QR/hologram/signature).
- **Teacher Mode (5 documents + Extra tab across 3 tabs):**
  1. **Core Documents:** `Teaching Certificate` (college header, Areas of Specialization, Position, Date of Certification, Dean & Principal signatures, Certificate No.), `Employment Letter` (Reference No., Employee ID, Employment Details table, HR Director signature), `Salary Statement` (Pay Period, Employee Info, color-coded Earnings, Deductions, Net Pay blocks).
  2. **Extra Documents:** Placeholder/summary card noting upcoming or custom teacher documents.
  3. **Faculty ID Card:** `Faculty ID (Front)` & `Faculty ID (Back)` (with Emergency Contact block on back + all ID look customizations).

## 6. Left to the Builder
- Exact file/folder organization under `src/`.
- Realistic randomizer datasets (universities, names, addresses, courses, salary figures).
- Exact Tailwind utility classes, SVG seal/barcode/QR generation helpers, and filename sanitization.
