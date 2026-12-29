# Design System & Visual Direction (`DESIGN.md`): Saudi Founding Day Interactive Map

> **Status:** Approved Visual System (*"Sand, Clay & Sadu"* + **Option A: Archival Postage-Stamp Storyboard**). Ready for FigCraft build & Phase 1 web implementation.

---

## 1. Visual World & Art Direction — *"Sand, Clay & Sadu"*
* **Surface Mode:** **Experience** (public exhibition / cultural installation on a very large landscape touchscreen TV).
* **Aesthetic Essence:** Warm, tactile **Saudi Founding Day (يوم التأسيس)** heritage — grounded in sunlit Najdi mud-brick architecture, raw desert parchment, halftone editorial print grain, roasted coffee umber, terracotta clay, and traditional Saudi Sadu geometric weaves.
* **Key Reference Synthesis:**
  1. **Founding Day Heritage Editorial:** Warm desert-sand parchment surfaces, deep coffee-umber typography, Founding Day crimson (`#8E2934`) dot-and-wave (`∴ 〰`) ornaments, and sunlit Diriyah mud-brick motifs.
  2. **Halftone Print & Grain:** Subtle dot-screen / textured paper framing that gives the digital TV screen the warmth of museum print rather than a cold corporate dashboard.
  3. **Layered 4-Tone Earth Map:** Adjacent regions separated by four harmonious earth tones (Birch Parchment, Terracotta Rust, Deep Espresso, Warm Taupe) so all 13 regions read clearly from across a room.
  4. **Signature ASCII Pattern Fill:** Every region's distinctive traditional weave pattern is translated into a **crisp, repeatable ASCII character pattern** that fills each region on the map and echoes subtly as the background texture of that region's content view.

---

## 2. Target Hardware & Large Landscape TV Ergonomics
* **Hardware:** Very large **landscape touchscreen TV** (e.g., 55"–86"+, unknown exact native resolution — must scale seamlessly across `1920×1080`, `2560×1440`, `3840×2160` 4K, and OS DPI scaling without clipping or blurry assets).
* **Resolution-Agnostic Scaling:**
  * Root typography, spacing, and component dimensions use fluid viewport-aware tokens (`clamp()` + `vmin` / `rem`), never fixed fragile pixel layouts.
  * All map shapes, ASCII patterns, and ornaments are vector-based (SVG) so they remain razor-sharp at 4K+ scale.
* **Standing Touchscreen Reach Zones:**
  * On a giant TV, the **top 12%** is hard for visitors to reach comfortably.
  * **Primary interactive controls** (Language toggle, Founding Day trigger, Region quick-jump bar, Close/Back actions, and Quiz trigger if included) are anchored in the **middle and lower reach zones** (`bottom` dock or mid-height side rail), never as tiny icons in the top corners.
  * **Touch Targets:** Minimum `64px × 64px` (fluidly scaling up to `80px+` on 4K) with generous spacing between tap targets to prevent mis-taps.
* **Landscape Split-Canvas Layout:**
  * **Idle / Map State:** Full landscape canvas dedicated to the 13-region map with generous breathing room and a clean bottom/side navigation dock.
  * **Region Selected State:** The map smoothly shifts/frames to one side (`~55%` width) while the **Region Editorial Panel** slides in cleanly from the opposite side (`~45%` width, mirrored automatically in RTL/LTR), keeping the Kingdom map visible at all times.
* **Venue Lighting Readability:** Exhibition halls often have bright overhead spotlights and screen glare. All text and interactive states maintain high contrast (`>= 7:1` for primary body copy, `>= 4.5:1` for secondary labels) on matte warm parchment or deep umber surfaces.

---

## 3. Color System & Semantic Tokens

All components consume **semantic CSS variables** defined in Tailwind CSS v4 (`@theme`). No hardcoded hex values inside component files.

### 3.1. Core Surfaces & Ink
| Token | Role | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--surface-canvas` | Primary Canvas | `#EAE0D0` | Main parchment background across all screens |
| `--surface-elevated` | Elevated Card / Panel | `#F4EDE1` | Region editorial panel, cards, modals |
| `--surface-tinted` | Subtle Halftone Block | `#DFD1BC` | Secondary containers, active tab tracks, metadata chips |
| `--surface-dark` | Deep Umber Surface | `#3D271E` | High-contrast hero cards, Founding Day callouts, dark badges |
| `--ink-primary` | Primary Text | `#2E1D16` | Headlines, body text, high-legibility labels |
| `--ink-secondary` | Secondary Text | `#63493B` | Subtitles, captions, region metadata |
| `--ink-on-dark` | Inverse Text | `#F5EDE0` | Text over `--surface-dark` or dark map regions |
| `--border-subtle` | Hairline Divider | `#CBB9A0` | Card borders, section dividers |
| `--border-strong` | Structural Stroke | `#4A3125` | Map region borders, active outlines, focus/selection rings |

### 3.2. Founding Day Accents
| Token | Role | Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--accent-crimson` | Founding Day Crimson | `#8E2934` | Primary CTA, active tab indicator, Founding Day ornaments (`∴ 〰`), selected region highlight |
| `--accent-terracotta` | Clay Terracotta | `#9E4429` | Secondary warm highlight, heritage badges, map warmth |
| `--accent-ochre` | Desert Gold / Ochre | `#C48332` | Subtle geometric highlights, timeline/unification year badges |
| `--accent-sage` | Muted Oasis Teal | `#4E7469` | Sparse woven pattern accent (northern/central Sadu detail) |

### 3.3. Four-Tone Map Region Base Palette
Inspired by the layered wooden Saudi map reference, the 13 regions are assigned to **4 balanced earth-tone bases** so no two bordering regions share the same base tone:

| Map Tone Token | Base Fill | ASCII Pattern Ink | Assigned Regions |
| :--- | :--- | :--- | :--- |
| `--map-tone-cream` | `#EDE0C2` | `#7A1F21` / `#4A3125` | Riyadh, Madinah, Al-Jawf, Al-Bahah, Jazan |
| `--map-tone-rust` | `#8C3B26` | `#F3E7CE` / `#D69435` | Eastern Province, Hail, Asir |
| `--map-tone-umber` | `#3E271F` | `#E8D5B5` / `#C48332` | Makkah, Qassim, Najran, Northern Borders |
| `--map-tone-taupe` | `#5E4B40` | `#EEDFC4` / `#C27622` | Tabuk |

---

## 4. Typography System (Bilingual RTL & LTR)
All fonts are **self-hosted WOFF2/OTF** (zero external font dependency over venue Wi-Fi).

* **Arabic Display (`--font-display-ar`):** **Palestine** (`Palestine-Regular.otf`) — bold, sculptural heritage display lettering with dramatic horizontal weight for screen titles (`اكتشف مناطق المملكة`), region names (`الرياض`), and section headings (`تاريخ الرياض`).
* **Arabic Body & Editorial (`--font-body-ar`):** **Amiri** (`Amiri-Regular` / `Amiri-Bold`) — refined classical Naskh editorial typeface delivering authentic warmth and effortless arm's-length readability on a large TV.
* **English Display (`--font-display-en`):** Warm humanist/editorial serif pairing smoothly with **Palestine**'s display authority.
* **English Body (`--font-body-en`):** Clean geometric/humanist sans-serif (e.g., *IBM Plex Sans* or *Plus Jakarta Sans*).
* **Pattern / Metadata Mono (`--font-ascii`):** Crisp monospace font (e.g., *IBM Plex Mono*) for technical labels and optional ASCII accents.

### Fluid Large-TV Type Scale
| Token | Fluid Size | Usage |
| :--- | :--- | :--- |
| `--text-hero` | `clamp(2.5rem, 4.2vw, 5.5rem)` | Language screen & Founding Day hero titles |
| `--text-title` | `clamp(1.75rem, 2.6vw, 3.5rem)` | Region panel headings & section headers |
| `--text-subtitle` | `clamp(1.25rem, 1.6vw, 2.1rem)` | Unification year callouts, card headings |
| `--text-body` | `clamp(1.05rem, 1.25vw, 1.6rem)` | Editorial paragraphs (max 55–65ch line length) |
| `--text-label` | `clamp(0.9rem, 1vw, 1.25rem)` | Tabs, chips, map labels, navigation buttons |

---

## 5. Signature System: 13-Region ASCII Heritage Pattern Map

Each of the **13 administrative regions** owns a **unique, repeatable ASCII pattern** distilled from traditional Saudi Sadu weaves, Najdi plasterwork, and regional heritage textiles (referencing the patterned Saudi map).

### 5.1. Dual Usage (Map Fill + Editorial Background)
1. **On the Interactive Map:** Each region `<path>` is filled with its assigned **earth-tone base + clipped ASCII `<pattern>` tile** at medium contrast (`~35%–50%` pattern ink opacity) so the map looks like a woven typographic tapestry while keeping region names completely legible.
   * **Active / Selected State:** Pattern ink brightens, border stroke switches to `--accent-crimson` / `--border-strong`, and a crisp tactile elevation lifts the region without heavy drop-shadow filters.
2. **Inside the Region Editorial Panel:** The **same region's ASCII pattern** is reused at very subtle ambient opacity (`6%–9%`) behind the panel header or full background, creating an unmistakable visual link between the map tile and the region's story.

### 5.2. Performance-First Rendering Architecture (60fps on Large TV)
* **Never render thousands of DOM `<span>` elements.**
* Each region's ASCII pattern is defined as a tiny, repeating **SVG `<pattern>`** (e.g., `64×64` or `96×96` user units with `patternUnits="userSpaceOnUse"`) containing 4–6 compact `<text>` rows in `--font-ascii` — or pre-baked at build time into ultra-lightweight data-URI SVG tiles (`< 1KB` each) used in both SVG `fill="url(#pat-riyadh)"` and CSS `background-image`.
* Result: **Zero layout cost, razor-sharp at 4K/8K, instant 0ms switching, 60fps on underpowered kiosk hardware.**

### 5.3. The 13 Regional ASCII Pattern Blueprints
Each tile below is a repeatable monospace motif (seamless horizontally and vertically):

#### 1. Riyadh (`riyadh` — الرياض)
* **Inspiration:** Bold horizontal Najdi Sadu bands with central diamond medallions & crimson stripes.
* **Base Tone:** `--map-tone-cream` | **Pattern Ink:** Crimson `#8E2934` & Umber `#3E271F`
```text
════════════
· ◇ ◆ ◇ ◆ ◇ ·
═══ ◈ ═══ ◈ ═
· ◇ ◆ ◇ ◆ ◇ ·
════════════
```

#### 2. Eastern Province (`eastern` — المنطقة الشرقية)
* **Inspiration:** Tall vertical ochre/amber geometric columns with nested diamonds & chevron ribs.
* **Base Tone:** `--map-tone-rust` | **Pattern Ink:** Desert Ochre `#D69435` & Cream `#F3E7CE`
```text
║ ╱╲ ║ ◈ ║ ╱╲ ║
║ ╲╱ ║ ◇ ║ ╲╱ ║
║ ◈  ║ ╱╲ ║  ◈ ║
║ ◇  ║ ╲╱ ║  ◇ ║
```

#### 3. Makkah (`makkah` — مكة المكرمة)
* **Inspiration:** Hijazi Roshan latticework & rhythmic zigzag vertical weaves.
* **Base Tone:** `--map-tone-umber` | **Pattern Ink:** Warm Linen `#E8D5B5` & Crimson `#A83B3B`
```text
/\/\/\/\
| ◇  ◇ |
\/\/\/\/
| ◆  ◆ |
```

#### 4. Madinah (`madinah` — المدينة المنورة)
* **Inspiration:** Architectural geometric arches, stepped triangles & calm woven horizontal bands.
* **Base Tone:** `--map-tone-cream` | **Pattern Ink:** Umber `#4A3125` & Terracotta `#9E4429`
```text
▲▼▲▼▲▼▲▼
── ┼ ── ┼ ──
▼▲▼▲▼▲▼▲
·· ◇ ·· ◇ ··
```

#### 5. Qassim (`qassim` — القصيم)
* **Inspiration:** Dense Najdi palm-and-stepped-diamond tapestry with tight geometric borders.
* **Base Tone:** `--map-tone-umber` | **Pattern Ink:** Ochre `#C48332` & Sage `#4E7469`
```text
+---+---+
| ╳ | ◈ |
+---+---+
| ◈ | ╳ |
```

#### 6. Asir (`asir` — عسير)
* **Inspiration:** *Al-Qatt Al-Asiri* rhythmic serrated triangles, dotted crests & festive layered chevrons.
* **Base Tone:** `--map-tone-rust` | **Pattern Ink:** Warm Cream `#F5EDE0` & Espresso `#2E1D16`
```text
/\/\/\/\
·▲·▲·▲·▲·
--------
·▼·▼·▼·▼·
```

#### 7. Tabuk (`tabuk` — تبوك)
* **Inspiration:** Northwestern desert cross-stitch bands (`X` chains) with warm terracotta diamond sparks.
* **Base Tone:** `--map-tone-taupe` | **Pattern Ink:** Ochre `#D69435` & Terracotta `#C45A32`
```text
XXXXXXXX
· ◆ · ◇ ·
--------
· ◇ · ◆ ·
```

#### 8. Hail (`hail` — حائل)
* **Inspiration:** Bold red-and-cream Shammar Sadu towering stepped diamonds (*Shajarah* tree motif).
* **Base Tone:** `--map-tone-rust` | **Pattern Ink:** Cream `#F4EDE1` & Espresso `#2E1D16`
```text
  ▲    ▲  
 ╱◆╲  ╱◆╲ 
╱◈ ◈╲╱◈ ◈╲
╲◆ ╱╲◆ ╱
  ▼    ▼  
```

#### 9. Northern Borders (`northern-borders` — الحدود الشمالية)
* **Inspiration:** Fine horizontal desert-gold beaded rows & braided diamond bands.
* **Base Tone:** `--map-tone-umber` | **Pattern Ink:** Ochre `#D69435` & Cream `#EDE0C2`
```text
··········
◇═◇═◇═◇═◇═
≡≡≡≡≡≡≡≡≡≡
◆─◆─◆─◆─◆─
```

#### 10. Jazan (`jazan` — جازان)
* **Inspiration:** Coastal & mountain woven vertical stripes with sharp diagonal ticks.
* **Base Tone:** `--map-tone-cream` | **Pattern Ink:** Crimson `#8E2934` & Umber `#3E271F`
```text
|| / || \ ||
|| ◇ || ◆ ||
|| \ || / ||
|| · || · ||
```

#### 11. Najran (`najran` — نجران)
* **Inspiration:** Layered mud-palace horizontal friezes with fine alternating dots & diamond lozenges.
* **Base Tone:** `--map-tone-umber` | **Pattern Ink:** Sand `#DFD1BC` & Warm Taupe `#9A8575`
```text
━━━━━━━━━━
· ◈ · ◈ · ◈
──────────
▲ ▼ ▲ ▼ ▲ ▼
```

#### 12. Al-Bahah (`al-bahah` — الباحة)
* **Inspiration:** Stone-tower (*Al-Dhee Ayn*) stepped checkerboard & terraced mountain weave.
* **Base Tone:** `--map-tone-cream` | **Pattern Ink:** Terracotta `#9E4429` & Espresso `#3E271F`
```text
▓░▓░▓░▓░
─◇─◇─◇─◇
░▓░▓░▓░▓
─◆─◆─◆─◆
```

#### 13. Al-Jawf (`al-jawf` — الجوف)
* **Inspiration:** Wide olive-and-sage horizontal ribbons punctuated by spaced double diamonds.
* **Base Tone:** `--map-tone-cream` | **Pattern Ink:** Sage `#4E7469` & Umber `#4A3125`
```text
━━━━━━━━━━
  ◈    ◈  
··▲▼··▲▼··
  ◇    ◇  
```

---

## 6. Surface Craft, Ornaments & Kiosk GPU Rules
* **Halftone & Paper Texture:** Implemented via a single lightweight, pre-tiled SVG/WebP noise overlay (`< 4KB`, `pointer-events: none`) rather than expensive CSS filter chains.
* **Founding Day Editorial Ornaments:** Subtle dot-clusters (`∴`), horizontal wave dividers (`〰`), and Najdi triangular notches used sparingly as section separators — never cluttering reading zones.
* **Strict GPU Performance Rules:**
  * **Allowed animations:** `transform` (`translate3d`, `scale`) and `opacity` ONLY.
  * **Strictly banned:** `backdrop-filter: blur()`, animated `box-shadow` spreads, SVG `<filter>` drop-shadows, and layout-triggering transitions (`width`, `height`, `top`, `left`).
  * **Containment:** Apply `contain: layout style paint` to the Region Editorial Panel, modals, and bottom dock so opening/scrolling content never repaints the SVG map.

---

## 7. Component Consistency Contract (Size, Style & Motion)

### 7.1. Unified Spatial & Sizing Scale
* **Grid Base:** `8px` fluid scale (`--space-1` through `--space-12`).
* **Radii:** Consistent, restrained heritage geometry:
  * `--radius-sm`: `6px` (chips, badges)
  * `--radius-md`: `12px` (buttons, tabs, cards)
  * `--radius-lg`: `20px` (editorial panels, modals)
* **Borders:** Consistent `1.5px` subtle borders (`--border-subtle`) and `2px` active/map borders (`--border-strong`).
* **Canonical Primitives (Single Source of Truth):**
  * `Button` (`md`, `lg`, `kiosk-xl`)
  * `TabBar` (for Region sections: History & Unification / Present / Culture & Heritage / Tourism & Landmarks)
  * `RegionPanel` (slide-in side drawer with ASCII pattern header band)
  * `InfoCard` (editorial content + photography cards)
  * `RegionDock` (bottom quick-select strip for small regions like Al-Bahah & Jazan)

### 7.2. Unified Motion Grammar
* `--duration-instant: 100ms` — immediate tactile press (`scale(0.97)` on `pointerdown` / `:active`).
* `--duration-fast: 180ms` — tab switch, region highlight, language mirror transition.
* `--duration-base: 240ms` — side editorial panel slide-in/out, screen transitions.
* `--ease-kiosk: cubic-bezier(0.22, 1, 0.36, 1)` — used uniformly on every transition.

---

## 8. Landscape Screen Architecture (Approved Option A System)

1. **Screen 1 — Language Selection & Idle Attract Screen:**
   * Warm parchment canvas (`#EAE0D0`) with subtle halftone grain, Founding Day emblem/title in **Palestine**, and a calm ambient preview of the Sadu-patterned Kingdom map.
   * Two large, equal-weight touch buttons in the comfortable lower-center reach zone: **العربية** and **English**.
2. **Screen 2 — Interactive Kingdom Map (`اكتشف مناطق المملكة`):**
   * **Left 60%:** Full 13-region SVG map (`saudi-sadu-map-earth.svg`) in the 4-tone earth palette (`#F0E5D1`, `#DFCEB4`, `#CAA387`, `#B68C70`) with calm, low-contrast regional Sadu SVG patterns clipped inside each region and crisp **Amiri** region labels.
   * **Right 40% (RTL):** Sculptural **Palestine** display title (`اكتشف مناطق المملكة`) + **Amiri** subtitle (`انقر على أي منطقة للاستكشاف`) + Founding Day crimson dot-and-wave accent (`∴ 〰`).
   * **Consistent Bottom-Right Control Dock (`right: 64px, y=948, h=68px`):** Anchored in the exact same standing reach-zone position across **every screen** (`قصة يوم التأسيس`, `اختبار يوم التأسيس`, `EN | العربية` on the map; `خريطة المملكة →`, region back, and `EN | العربية` on all sub-screens).
3. **Screen 3 — Region Hub (`الرياض` — 4 Illustrated Category Cards):**
   * **Left 45%:** Bold **Palestine** region title (`الرياض`), crimson unification badge (`١٧٢٧م — ١٩٠٢م`), isolated regional silhouette filled with its authentic Sadu pattern (`riyadh-sadu-earth.svg`).
   * **Right 55%:** 2×2 tactile grid of large rounded touch cards (`تاريخ`, `حاضر`, `ثقافة`, `السياحة`), with the consistent **bottom-right control dock** (`خريطة المملكة →`, `EN | العربية`) directly underneath.
4. **Screen 4 — Region Story Screen (Approved Option A: *"Archival Postage-Stamp Storyboard"*):**
   * **Left 46% (Deep Umber `#3D271E` Visual Collage):** Full-height archival collage with two slightly tilted **sepia archival photographs** framed inside **serrated kraft-paper postage stamps**, a **torn-parchment title ribbon** (`الرياض` in **Palestine** + crimson unification tag `١٧٢٧م — ١٩٠٢م`), and a larger **golden-hour landmark postage stamp** below.
   * **Right 54% (Warm Parchment `#EAE0D0` Editorial Reader):** Whisper-soft (`8%`) regional Sadu geometric watermark, clean RTL top tabs (`تاريخ` with crimson underline, `حاضر`, `السياحة`, `ثقافة`), bold **Palestine** heading (`تاريخ الرياض`), **3 scannable Amiri era chapter blocks** (`حجر اليمامة` · `الدرعية ١٧٢٧م` · `توحيد المملكة ١٩٠٢م`), and the consistent **bottom-right control dock** (`خريطة المملكة →`, `الرياض`, `EN | العربية`) in the exact same `(right: 64px, y=948)` spot.
   * **Tourism Tab (`السياحة`):** Uses the same Option A split layout with a 2×2 serrated postage-stamp landmark gallery on the right.
5. **Screen 5 — Founding Day Story & Standalone Quiz:**
   * Founding Day editorial storytelling screen and *(if confirmed)* centered landscape Founding Day quiz with instant 0ms client-side grading and on-screen score (no QR).
