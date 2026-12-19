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
  - [x] Top-right **Test media** panel (`src/utils/testUploader.js`) implemented and toggled cleanly via `meta.showTestUploader` in `content.js` (currently `false` for clean production gift view; set `true` anytime to test audio/photos live).
- [x] **Phase 3: Chapter 6 (The Reveal — Permanent Stardust & Coordinated Word Portrait)**
  - [x] Deep `#090C0A` void matching the peony bouquet & chocolate cake; combines micro glowing stardust coordinates (`dustPoints`) with whole typeset words (`layoutTokens`, `5.3px` line spacing) colored from `/assets/photos/bh.jpg` (dropping wall/door/switchboard) and shifting from golden-blush stardust into Sakshi's true portrait colors as they fly top-to-bottom into coordinates.
  - [x] **Permanent Animation Only (No Final Photo Reveal)**: Removed the photo crossfade & warm flash so her animated stardust + whole-word portrait stays gleaming on screen permanently with delicate starlight shimmer & living breath (`IntersectionObserver`-scoped RAF loop).
  - [x] Whole-word horizontal baseline typesetting using `Newsreader Variable` (`200`–`800` weight) + `Noto Serif Devanagari Variable` + South Indian `Noto Serif` fonts; waits for `document.fonts.ready` & explicit `document.fonts.load(...)`.
  - [x] Timeline: 0–2s quiet cloud drift, 2–8.8s line-by-line top-to-bottom settle with slim baseline guide rule (inner face forms last), 9.2s+ permanent living shimmer + `"Happy Birthday, Sakshi"`, `CLOSING` line, soft petals, and `"Watch again"`.
  - [x] Visually verified legibility at `390x844` using `bh.jpg`.
- [x] **Phase 4: Chapter 2 (Dil Se Dil Verse) & Chapter 3 (Landour — Beats a–g)**
  - [x] **Chapter 2** (`src/chapters/chapter2.js`): populated with user's 4 Devanagari lines (`"वो ताज़गी है जिससे फूल भी जले"` / `"चमक से चाँद भी ढले"` / `"है सादगी जैसे लोरी हो कोई"` / `"वो जैसे चाँदनी खिले"`) over Sakshi's portrait (`assets/photos/verse-sakshi.jpg`), positioned cleanly in the upper curtain space above her face on mobile and side-by-side editorial layout on desktop, with sequential timed + scroll poetic reveals, mood color/brightness shifts, and automatic crossfade into `dilSeDil` (`/assets/audio/dil-se-dil.mp3` + Test media upload slot, falling back smoothly to the piano prelude if the MP3 isn't added yet).
  - [x] **Removed Unused Landour Chapter (`#chapter-landour`)** from [src/main.js](file:///c:/Users/Bhanu%20Bisht/OneDrive/Desktop/bzzz/src/main.js) while keeping **Chapter 5 (`#chapter-tears` Calm River)** with user's exact Hinglish writing (minus tears/sadness/tsunami lines): `Opening Bouquet` -> `3D Cake` -> `22-Language Wishes` -> `Dil Se Dil Verse` -> `Gallery` -> `Calm River (Your Hinglish)` -> `Typographic Portrait Finale`.
- [x] **Phase 5: Chapter 4 (Gallery) & Chapter 5 (Calm River)**
  - [x] Editorial spread using Sakshi's real photos (`full-bleed` for `bh.jpg`, `inset` for `bl.jpg`) paired with `sakshi-saree-flash-landour.jpg` (`pair-left`) and `sakshi-saree-flash-curtains.jpg` (`pair-right`), slow scroll scale, tap-to-enlarge lightbox, and cohesive birthday captions.
  - [x] Chapter 5 (`src/chapters/chapter5.js`) using user's exact joyful Hinglish writing (`"Tu khush rha kr tbhi pura nature animals aur surroundings khush rhenge..."`, `"River ke pani m alg mithas hoti jb tu hasti"`, `"Toh malik bas aise hi hamesha khush rha kr..."`) + WebGL `riverShimmer` shader + `aaogeJabTum` crossfade.
- [x] **Phase 6: Audio Engine & Song Cues**
  - [x] Web Audio API + HTML5 Audio hybrid (`SoundDirector`), iOS unlock on `"Begin"`, preloads `chapter1-prelude.mp3`, streams user's 3 MP3 tracks (`/assets/audio/dil-se-dil.mp3`, `/assets/audio/aaoge-jab-tum.mp3`, `/assets/audio/dream-girl.mp3`) on demand, handles `loadedmetadata`/`playing` `startSec` seeking + `endSec` looping, `visibilitychange` interruptions, crossfades, and visible `"Mute"` + `"now playing"` bar.
  - [x] Verified exact lyric timestamp spans in `content.js`: `dilSeDil` (`43s–70s`), `aaogeJabTum` (`62s–112s`), `dreamGirl` (`24s–88s`).
- [x] **Phase 7: Polish, Performance & Documentation**
  - [x] `prefers-reduced-motion: reduce` verified (no scroll hijacking, no petal animation, settled static typographic portrait & finale visible).
  - [x] Tested in headless Chromium across `360x640`, `390x844`, `430x932`, and `1280x800`.
  - [x] `README.md` and `/assets/CREDITS.md` written.

## Caption Slots Marked `REPLACE ME` in `content.js`
- `chapter4.photos[0]` (`bh.jpg`): `"ek phool aur usse bhi pyari muskaan"` — **REPLACE ME**
- `chapter4.photos[1]` (`bl.jpg`): `"coffee ke saath thodi si masti aur open hair"` — **REPLACE ME**
- `chapter4.photos[2]` (`sakshi-saree-flash-landour.jpg`): `"shaam ki thandi hawa, hath mein phool aur woh noor"` — **REPLACE ME**
- `chapter4.photos[3]` (`sakshi-saree-flash-curtains.jpg`): `"bas yehi muskaan hamesha bani rahe"` — **REPLACE ME**

## Verification Results (Headless Chromium)
- **Production Bundle**: `dist/index.html` (`1.30 kB`), CSS (`32.61 kB` / `6.23 kB` gzip), JS (`235.97 kB` / `84.84 kB` gzip), built in `1.28s`.
- **`360x640`**: `0` horizontal overflow, preloader dismissed cleanly, `10` loaded font faces, `17 fps` (CPU SwiftShader), `3897 kB` transferred.
- **`390x844`**: `0` horizontal overflow, preloader dismissed cleanly, `10` loaded font faces, `13 fps` (CPU SwiftShader), `27248 kB` transferred (including streamed portrait images & MP3 audio through Chapter 6).
- **`430x932`**: `0` horizontal overflow, preloader dismissed cleanly, `10` loaded font faces, `10 fps` (CPU SwiftShader), `3897 kB` transferred.
- **`1280x800`**: `0` horizontal overflow, preloader dismissed cleanly, `10` loaded font faces, `3 fps` (CPU SwiftShader), `9897 kB` transferred.
- **`prefers-reduced-motion: reduce` (`390x844`)**: Verified static settled typographic portrait + `"Happy Birthday, Sakshi"` + `"Watch again"` rendered cleanly with `finaleVisibleReduced: 1`.

## Decisions & Assumptions
1. Used Vite + Vanilla JS + GSAP ScrollTrigger + Lenis + custom lightweight WebGL1/GLSL shaders instead of full Three.js to keep JS payload light (`70.42 kB` gzip).
2. Stripped `😭` emojis from LANDOUR prose while keeping every Hinglish word, spacing, and spelling verbatim.
3. Used a warm pearl paper radial plate (`#F2ECE2`) feathered into `--void-ink` for the typographic portrait hold so heavy `800` weight ink depicts dark hair/kurta and hairline `200` weight depicts bright facial highlights (avoiding negative X-ray inversion), before dissolving with a warm bloom into the real photograph.
4. Added a `?demo=1` query fallback using CC0 Wikimedia portrait `demo-portrait.jpg` solely for verifying the Chapter 6 luminance sampler at 390px while `/assets/photos/bh.jpg` awaits user placement; normal visits without `?demo=1` never show a stand-in face.

## Not Yet Verified (Requires Real Devices / Online Browser)
- Optional ambient sound tracks (`/assets/audio/ambient-*.mp3`) — music beds (`chapter1-prelude.mp3`, `dil-se-dil.mp3`, `aaoge-jab-tum.mp3`, `dream-girl.mp3`) are in place and configured, ambient SFX remain optional.
- Real mid-range Android Chrome and iOS Safari hardware FPS & hardware audio unlock (CPU SwiftShader runs far slower than real mobile GPUs).
- Online Google Fonts rendering for secondary Chapter 1 scripts (`Bengali`, `Urdu`, `Arabic`, `Japanese`, `Korean`, `Chinese`, `Russian`) inside an internet-connected browser.
