# Product Requirements Document (PRD): Saudi Founding Day Interactive Kiosk Map

> **Companion Document:** See [DESIGN.md](./DESIGN.md) for the approved *"Sand, Clay & Sadu"* visual direction, color/typography tokens, large-TV ergonomics, and the **13-Region ASCII Heritage Pattern System**.

## 1. Overview & Vision
An interactive, high-performance touchscreen kiosk web application celebrating **Saudi Founding Day (يوم التأسيس)**. Visitors explore all **13 administrative regions of the Kingdom of Saudi Arabia** through an interactive vector map filled with distinctive regional ASCII heritage patterns, discover curated bilingual stories about each region (including when each region joined the Kingdom) and Founding Day, and optionally test their knowledge in a standalone Founding Day quiz.

The application is engineered **kiosk-first**: built to run at a consistent 60fps on a very large landscape touchscreen TV over venue Wi-Fi, with strict component consistency across sizing, styling tokens, and motion.

---

## 2. Target Audience, Hardware & Constraints
* **Primary Users:** Event and exhibition visitors interacting directly with a public touchscreen kiosk in **Arabic (`ar`, RTL)** or **English (`en`, LTR)**.
* **Delivery Scope:** **Kiosk screen only** (no QR codes or personal-device companion links).
* **Target Hardware & Display:**
  * Primary: **Very large landscape touchscreen TV** (unknown exact native resolution — must scale fluidly across `1920×1080`, `2560×1440`, `3840×2160` 4K, and OS DPI scaling without clipping, distortion, or blurry graphics).
  * Standing reach-zone ergonomics: primary controls placed in the lower/middle reach zones (`>= 64px` touch targets), never as small icons pinned to the top corners.
* **Connectivity:** Served over **venue Wi-Fi** (hosted on Vercel), with local static asset caching (Service Worker) so the experience stays fast and resilient during Wi-Fi fluctuations.
* **Kiosk Ergonomics:**
  * Zero hover-dependent interactions (touch-first).
  * `touch-action: manipulation`, `user-select: none`, and `overscroll-behavior: none` enforced globally.
  * Automatic **idle timeout reset** returning the kiosk to the Language Selection screen after a configurable period of inactivity (default: 60–90 seconds).
* **Internal Milestone Target:** Working build ready for physical kiosk testing in **January**.

---

## 3. Core User Flow & Functional Requirements

### 3.1. Screen 1 — Language Selection (Entry & Idle Screen)
* Full-screen landscape entry view presenting two clear, equal-weight choices in the comfortable lower-center reach zone: **العربية** and **English**.
* Selecting a language sets `lang` (`ar`/`en`) and `dir` (`rtl`/`ltr`) on the document root and transitions directly into the Interactive Kingdom Map with zero page reload.
* Doubles as the attract/reset screen when the kiosk idles between visitors.

### 3.2. Screen 2 — Interactive Map of the Kingdom (Primary Experience — 13 Regions)
* **Priority:** The interactive map is the **#1 core focus** of the entire experience.
* **Map Asset:** Pure inline vector SVG derived from SimpleMaps (`sa#admin1`, free commercial/personal license), optimized via SVGO and mapped to semantic region IDs:
  1. Riyadh (`riyadh` — الرياض)
  2. Makkah (`makkah` — مكة المكرمة)
  3. Madinah (`madinah` — المدينة المنورة)
  4. Qassim (`qassim` — القصيم)
  5. Eastern Province (`eastern` — المنطقة الشرقية)
  6. Asir (`asir` — عسير)
  7. Tabuk (`tabuk` — تبوك)
  8. Hail (`hail` — حائل)
  9. Northern Borders (`northern-borders` — الحدود الشمالية)
  10. Jazan (`jazan` — جازان)
  11. Najran (`najran` — نجران)
  12. Al-Bahah (`al-bahah` — الباحة)
  13. Al-Jawf (`al-jawf` — الجوف)
* **Signature Visual Fill (per [DESIGN.md](./DESIGN.md)):**
  * Each region is filled with a **4-tone earth base** (so adjacent regions always contrast cleanly) overlaid with its own **distinctive repeatable ASCII heritage pattern** rendered as a lightweight SVG `<pattern>` tile (`< 1KB` per region, razor-sharp at 4K+).
* **Interaction (Landscape Split-Canvas):**
  * Tapping any region immediately highlights it and smoothly opens the **Region Side Editorial Panel** (`~45%` width) while keeping the Kingdom map visible beside it (`~55%` width).
  * Includes a bottom reach-zone **Region Quick-Jump Strip** so smaller regions (such as Al-Bahah and Jazan) are effortless to tap on a large TV.
  * Geography and map orientation remain fixed when switching between Arabic (RTL) and English (LTR); only UI chrome, panel side, and text mirror.
* **Persistent Bottom Navigation Dock:**
  * Language switcher (`العربية | EN`).
  * Direct entry to the **Saudi Founding Day** module.
  * Region quick-jump strip.
  * *(Optional, pending confirmation)* Direct entry to the standalone **Founding Day Quiz**.

### 3.3. Screen 3 — Region & Founding Day Content
* **Content Ownership:** Bilingual (`ar` / `en`) texts and curated photography will be prepared by our team.
* **Region Editorial Panel:** Uses the selected region's ASCII pattern at subtle ambient opacity (`6%–9%`) as its header/backdrop texture, displays a prominent **"Joined the Kingdom" (تاريخ الانضمام للمملكة)** unification callout, and organizes content into 4 consistent sections/tabs:
  * **History & Archaeology (التاريخ والآثار)** — including how and when the region joined Saudi Arabia.
  * **Present (الحاضر)**
  * **Culture & Heritage (الثقافة والتراث)**
  * **Tourism & Landmarks (السياحة والمعالم)**
* **Saudi Founding Day View:** Dedicated bilingual storytelling module highlighting the history, heritage, and significance of **Saudi Founding Day (يوم التأسيس)**, accessible directly from the main navigation dock.

### 3.4. Screen 4 — Standalone Founding Day Quiz *(Secondary / Pending Final Yes/No)*
* **Scope:** Secondary to the map. If included, it is a **single standalone quiz specifically about Saudi Founding Day (يوم التأسيس)** (not per-region).
* **Instant Client-Side Grading:** All question evaluation and score calculation execute client-side (`0ms` latency) with **on-screen score & feedback only** (no QR codes).
* **Optional Future Backend Readiness:** Architecture still supports opt-in Astro server API routes (`@astrojs/vercel`, `export const prerender = false`) if venue analytics or leaderboard features are ever requested later, without slowing down static screens.

---

## 4. Component Consistency System (Size, Style & Animation)
Consistency across every screen and component is a core architectural requirement. All UI is built from a strict, shared set of primitives and semantic tokens documented in [DESIGN.md](./DESIGN.md).

### 4.1. Sizing & Spatial Consistency
* **Unified Fluid Scale:** All spacing, padding, gaps, typography, and component dimensions reference shared fluid tokens (`8px` base grid + `clamp()` scaling for large landscape TVs). No ad-hoc pixel values inside components.
* **Standardized Touch Targets:** Minimum `64px × 64px` interactive targets on kiosk displays (scaling up fluidly on 4K TVs).
* **Canonical Component Primitives:** Single source of truth for `Button`, `TabBar`, `RegionPanel`, `InfoCard`, `RegionDock`, and `QuizOption` with fixed size variants.

### 4.2. Style Token Consistency (Grayscale Build → Approved Theme Tokens)
* **Semantic Tokens Only:** All colors, surfaces, borders, radii, and typography sizes are driven strictly by Tailwind CSS v4 `@theme` variables (`src/styles/tokens.css`).
* **Build Strategy:** Scaffold and validate layout, ergonomics, and 60fps performance in **grayscale wireframe tokens first**, then switch cleanly to the approved *"Sand, Clay & Sadu"* tokens in [DESIGN.md](./DESIGN.md) without rewriting component markup.
* **Strict Logical Properties:** All directional spacing, borders, and panel slides use CSS logical properties (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`) for seamless Arabic (RTL) ↔ English (LTR) mirroring.

### 4.3. Animation & Motion Consistency
* **Single Motion Grammar:**
  * `--duration-instant` (`100ms`): tactile press feedback (`scale(0.97)` on `pointerdown` / `:active`).
  * `--duration-fast` (`180ms`): tab switches, region highlight, language toggle.
  * `--duration-base` (`240ms`): side editorial panel slide-in/out and screen transitions.
  * `--ease-kiosk`: `cubic-bezier(0.22, 1, 0.36, 1)` uniformly across all transitions.
* **Strict Performance Rules (GPU Compositor Only):**
  * Pure CSS transitions/keyframes only (no Framer Motion, GSAP, or heavy JS animation loops).
  * Animate **only** `transform` (`translate3d`, `scale`) and `opacity`.
  * **Prohibited:** `backdrop-filter: blur()`, animated `box-shadow`s, SVG `<filter>` drop-shadows, and layout-triggering animations (`width`, `height`, `top`, `left`).
  * Use `contain: layout style paint` on panels and overlays so animations never trigger repaints on the underlying SVG map.
  * Keep the SVG map mounted across view transitions to avoid DOM teardown/rebuild lag.

---

## 5. Technical Architecture

| Layer | Technology | Rationale |
| :--- | :--- | :--- |
| **Framework** | **Astro 5** (Static-first) | Pre-renders HTML/CSS with zero default JS overhead for instant kiosk boot. |
| **Interactivity** | **Preact** (~4KB) | Minimal runtime footprint; clean component model for region tabs, side panel, and optional quiz. |
| **State** | **Nano Stores** | Lightweight reactive state for locale, active screen, selected region, quiz state, and idle timer. |
| **Styling** | **Tailwind CSS v4** | Native `@theme` CSS variable tokens + built-in RTL/LTR logical utilities. |
| **Map & Patterns** | **Inline SVG** (`sa#admin1`, SVGO) + **SVG `<pattern>` ASCII Tiles** | Zero tile/WebGL overhead, crisp at 4K/8K, `< 1KB` per regional ASCII pattern, instant native hit-testing. |
| **Language** | **TypeScript (Strict)** | Type-safe bilingual data schemas and component contracts. |
| **Offline / Wi-Fi Safety** | **Service Worker Cache** | Caches static app shell, SVG, self-hosted WOFF2 fonts, and WebP/AVIF media locally against venue Wi-Fi drops. |
| **Optional Backend** | **Astro API Routes (`@astrojs/vercel`)** | Opt-in server endpoints (`export const prerender = false`) if ever needed later. |

### Planned Directory Structure
```text
src/
├── pages/
│   ├── index.astro              # Single-shell landscape kiosk entry point
│   └── api/                     # (Optional future) on-demand serverless endpoints
├── components/
│   ├── ui/                      # Canonical primitives (Button, TabBar, InfoCard, RegionDock, etc.)
│   ├── screens/                 # LanguageScreen, MapScreen, RegionPanel, FoundingDayView, QuizView
│   └── map/                     # SaudiMap (inline SVG + 13 ASCII <pattern> defs)
├── data/
│   ├── regions.ts               # Master index of the 13 regions (ids, names, unification year, tone, ASCII pattern)
│   ├── regions-paths.json       # Decoupled SVGO-optimized paths & viewBox
│   ├── content/                 # Per-region bilingual JSON (lazy-loaded) + founding-day.json
│   └── quizzes/                 # Bilingual standalone Founding Day quiz bank
├── i18n/                        # Bilingual UI dictionary & helpers (ar / en)
├── stores/                      # Nano Stores (appStore, mapStore, quizStore, idleStore)
└── styles/
    ├── tokens.css               # Single source of truth: spacing, sizing, colors, typography, motion
    └── global.css               # Kiosk resets, touch rules, containment helpers
```

---

## 6. Performance Acceptance Criteria
* **First Load:** Lightweight initial bundle; all static assets cached locally by Service Worker after first visit.
* **Touch Latency:** Immediate visual feedback (`<= 100ms`) on every tap with zero 300ms click delay.
* **Frame Rate:** Smooth `60fps` map selection, ASCII pattern rendering, and side-panel transitions on large-TV kiosk hardware with zero layout shift or repaint storms.
* **Offline Tolerance:** Full map browsing, region reading, Founding Day content, and quiz grading remain 100% functional if venue Wi-Fi temporarily drops.

---

## 7. Remaining Open Confirmations & Milestones

### Remaining Open Confirmations
1. **Founding Day Quiz:** Keep as a standalone Founding Day section, or omit completely.
2. **Idle Timeout Duration:** Confirm exact inactivity threshold (e.g., 60s vs 90s) before resetting to the Language Selection screen.
3. **Official Logos & Audio:** Confirm whether any official event logos must be placed and confirm completely silent kiosk mode.

### Planned Milestones (Target: Kiosk-Ready in January)
* **Phase 1 — Foundation & Grayscale Prototype:** Initialize Astro 5 + Preact + Nano Stores + Tailwind v4, define strict sizing/motion tokens (`tokens.css`), integrate the SVGO-optimized SimpleMaps 13-region SVG + 13 ASCII `<pattern>` engine, and build the landscape split-canvas shell in grayscale.
* **Phase 2 — Bilingual Content & Optional Founding Day Quiz:** Author and wire lazy-loaded Arabic/English content for all 13 regions (History & Archaeology, When Joined KSA, Present, Culture & Heritage, Tourism & Landmarks), the Founding Day module, idle-reset timer, and standalone Founding Day quiz (if kept).
* **Phase 3 — *"Sand, Clay & Sadu"* Visual Integration:** Apply all finalized tokens, self-hosted WOFF2 typography, halftone print texture, and curated regional photography per [DESIGN.md](./DESIGN.md) while verifying 60fps performance.
* **Phase 4 — Kiosk Hardening & TV Testing:** Add Service Worker offline caching and verify touch ergonomics, legibility, and frame rate across 1080p/4K landscape screens on the target kiosk TV.
