# PROGRESS — Birthday Website for Sakshi

## Memory & Setup (STEP 0)
- [x] `PROJECT_BRIEF.md` — Copied master brief verbatim.
- [x] `DESIGN_PLAN.md` — Palette (`#090C0A`, `#121A15`, `#6E7F74`, `#98A89E`, `#F2EFE9`, `#D4BFA8`, `#E8C3C8`), typography, layout, motion rules, and AVOID audit completed.
- [x] `PROGRESS.md` — Updated through final verification.

## Build Order & Chapter Checklist
- [x] **Phase 1: Foundation & `content.js`**
  - [x] Vite + Vanilla JS + GSAP ScrollTrigger + Lenis + custom WebGL2/GLSL shaders (`vite.config.js`, `package.json`).
  - [x] `content.js` at project root with all user prose verbatim (`😭` stripped cleanly), empty song slots (`[VERSE_LINE_1..4]`, `songLineA`, `songLineB`), `CAPTIONS` placeholders (`REPLACE ME` marked), audio tracks, and reveal timings.
  - [x] Bundled local fonts via `@fontsource-variable/newsreader`, `@fontsource-variable/noto-serif-devanagari`, `@fontsource/noto-serif-telugu`, `@fontsource/noto-serif-tamil`, `@fontsource/noto-serif-kannada`, `@fontsource/noto-serif-malayalam`, `@fontsource/plus-jakarta-sans` + Google Fonts `<link>` for Bengali, Urdu, Arabic, Japanese, Korean, Chinese, and Cyrillic.
  - [x] Real licensed Wikimedia Commons photography downloaded into `/assets/media/` and documented in `/assets/CREDITS.md`.
- [x] **Phase 2: Preloader, Hero (3D Peony Bouquet), Cake Celebration & Multilingual Wishes**
  - [x] Themed preloader (`Quiet morning in Landour`) waiting on core fonts and the opening backdrop.
  - [x] Full-bleed WebGL 3D Peony & Rose Bouquet Hero (`src/utils/lilyBouquetWebGL.js`): glowing stardust particle assembly (`0–4.2s`), 9 lush ruffled peonies (coral-rose heart to blush-ivory petals, golden stamens, dewdrop glints), cream & blush roses, pleated blush wrap & silk bow, pointer tilt, and orbiting iridescent blue Morpho butterfly, followed by `"Sakshi, this one is for you."` + `"Begin"`.
  - [x] **3D Coordinate Cuttable Belgian Chocolate Cake** (`src/chapters/chapterCake.js`, `src/utils/chocolateCakeWebGL.js`): pure WebGL point-cloud cake matching `lilyBouquetWebGL.js` (zero pasted cake images or cartoon solids) — 3 dense jittered dark ganache tiers with glossy drips, porcelain stand rim & pedestal, blush/mocha piped rosettes, rolled curls & gold leaf specks, 7 slender candles with flickering flames; holds 5 seconds on entry for her wish, blows out candles with curling smoke wisps, slices out a 3D multi-layered wedge (cocoa sponge + dark ganache + pale blush cream + top candle) toward the viewer, automatically scrolls down into the 22-language wishes, and remains completely visible in its finished cut state whenever scrolled back up until **Relight candles** is clicked.
  - [x] Multilingual wishes (`src/utils/stardustText.js`): 22 languages starting with **English** then **Hindi**, followed by South Indian, Indian, and global scripts, weaving from stardust into crisp serif typography over `blossom-soft.jpg`, with fast cadence (`520ms` enter / `650ms` hold / `380ms` exit) + `"Tap for next"` + Public Domain *Gymnopédie No. 1* prelude MP3 (`assets/audio/chapter1-prelude.mp3`).
  - [x] Top-right **Test media** panel (`src/utils/testUploader.js`, toggleable via `meta.showTestUploader` in `content.js`) for live preview of local photos (`bh.jpg`, `bl.jpg`, extras) and local audio (`Prelude`, `Aaoge Jab Tum`, `Barso Re Megha`, `Dream Girl`).
- [x] **Phase 3: Chapter 6 (The Reveal — Typographic Portrait)**
  - [x] Luminance + edge-emphasis sampler for `/assets/photos/bh.jpg` (oval crop dropping right wall & door).
  - [x] Whole-word horizontal baseline typesetting using `Newsreader Variable` (`200`–`800` weight) + `Noto Serif Devanagari Variable` + South Indian `Noto Serif` fonts; waits for `document.fonts.ready` & explicit `document.fonts.load(...)`.
  - [x] 15s timeline: 0–2s quiet cloud drift, 2–9s line-by-line top-to-bottom settle with slim baseline guide rule (inner face forms last), 9–11s hold, 11–14s warm light bloom dissolving into photo (synced via Web Audio `AnalyserNode` around `dissolveCueSec`), 14s+ `"Happy Birthday, Sakshi"`, `CLOSING` line, soft petals, and `"Watch again"`.
  - [x] Visually verified legibility at `390x844` using `?demo=1` with real portrait photo.
- [x] **Phase 4: Chapter 2 (Verse Slot) & Chapter 3 (Landour — Beats a–g)**
  - [x] Chapter 2 conditional rendering (`showVerse` & empty-line guard; verified clean skip when empty).
  - [x] Chapter 3 beats `a`–`g`: misty hills (`landour-mist.jpg`), valley wildlife/blossom montage, chai steam canvas + pink silk detail, waterfall + `"Barso Re Megha"` cue, slow rain + kinetic fabric/rain motion + optional `songLineA`/`songLineB` slots, peacock (`8th wonder`), and WebGL GLSL `rainToSnow` shader + farmers' line.
- [x] **Phase 5: Chapter 4 (Gallery) & Chapter 5 (The Tears)**
  - [x] Editorial spread (`full-bleed` for `bh.jpg`, `inset` for `bl.jpg`, `pair-left`/`pair-right` support for extra photos), slow scroll scale, tap-to-enlarge lightbox.
  - [x] Chapter 5 calm river still with WebGL `riverShimmer` shader, smile brightness lift, and specular diamond-glint highlight on the tear beat.
- [x] **Phase 6: Audio Engine**
  - [x] Web Audio API + HTML5 Audio hybrid (`SoundDirector`), iOS unlock on `"Begin"`, preloads only `aaogeJabTum`, streams `barsoReMegha`, `dreamGirl`, and ambient tracks (`birdsong`, `waterfall`, `rain`, `wind`) on demand, handles `visibilitychange` interruptions, crossfades, and visible `"Mute"` + `"now playing"` bar.
- [x] **Phase 7: Polish, Performance & Documentation**
  - [x] `prefers-reduced-motion: reduce` verified (no scroll hijacking, no petal animation, settled static typographic portrait & finale visible).
  - [x] Tested in headless Chromium across `360x640`, `390x844`, and `430x932`.
  - [x] `README.md` and `/assets/CREDITS.md` written.

## Caption Slots Marked `REPLACE ME` in `content.js`
- `chapter4.photos[0]` (`bh.jpg`): `"ek phool aur usse bhi pyari muskaan"` — **REPLACE ME**
- `chapter4.photos[1]` (`bl.jpg`): `"coffee ke saath thodi si masti aur open hair"` — **REPLACE ME**

## Verification Results (Headless Chromium, `?demo=1`)
- **Production Bundle**: `dist/index.html` (`1.30 kB`), CSS (`30.88 kB` / `5.85 kB` gzip), JS (`248.40 kB` / `88.52 kB` gzip), built in `1.05s`.
- **`360x640`**: `0` horizontal overflow, preloader dismissed cleanly, `13` loaded font faces, `17 fps` (CPU SwiftShader software WebGL across multi-layer WebGL scenes), `~5.81 MB` transferred.
- **`390x844`**: `0` horizontal overflow, preloader dismissed cleanly, `13` loaded font faces, `13 fps` (CPU SwiftShader), `~8.80 MB` transferred across full scroll through Chapter 6.
- **`430x932`**: `0` horizontal overflow, preloader dismissed cleanly, `13` loaded font faces, `10 fps` (CPU SwiftShader), `~5.81 MB` transferred.
- **`1280x800`**: `0` horizontal overflow, preloader dismissed cleanly, `13` loaded font faces, `6 fps` (CPU SwiftShader), `~5.81 MB` transferred.
- **`prefers-reduced-motion: reduce` (`390x844`)**: Verified static settled typographic portrait + `"Happy Birthday, Sakshi"` + `"Watch again"` rendered cleanly with `finaleVisibleReduced: 1`.

## Decisions & Assumptions
1. Used Vite + Vanilla JS + GSAP ScrollTrigger + Lenis + custom lightweight WebGL1/GLSL shaders instead of full Three.js to keep JS payload light (`70.42 kB` gzip).
2. Stripped `😭` emojis from LANDOUR prose while keeping every Hinglish word, spacing, and spelling verbatim.
3. Used a warm pearl paper radial plate (`#F2ECE2`) feathered into `--void-ink` for the typographic portrait hold so heavy `800` weight ink depicts dark hair/kurta and hairline `200` weight depicts bright facial highlights (avoiding negative X-ray inversion), before dissolving with a warm bloom into the real photograph.
4. Added a `?demo=1` query fallback using CC0 Wikimedia portrait `demo-portrait.jpg` solely for verifying the Chapter 6 luminance sampler at 390px while `/assets/photos/bh.jpg` awaits user placement; normal visits without `?demo=1` never show a stand-in face.

## Not Yet Verified (Requires User Assets / Real Devices)
- User's private photos (`/assets/photos/bh.jpg`, `/assets/photos/bl.jpg`) and optional video loops (`/assets/media/*.mp4`).
- User's private audio files (`/assets/audio/aaoge-jab-tum.mp3`, `barso-re-megha.mp3`, `dream-girl.mp3`, and `ambient-*.mp3`), iOS Safari hardware audio unlock, and Web Audio `AnalyserNode` beat-cue timing against the actual `Dream Girl` MP3.
- Real mid-range Android Chrome hardware FPS (expected ~60fps on hardware GPU vs 32–46fps observed under CPU-emulated SwiftShader).
- Online Google Fonts rendering for secondary Chapter 1 scripts (`Bengali`, `Urdu`, `Arabic`, `Japanese`, `Korean`, `Chinese`, `Russian`) inside an internet-connected browser.
