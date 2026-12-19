# DESIGN PLAN — Birthday Website for Sakshi

## 1. Visual & Editorial Concept
A quiet short film and printed photo book set in Landour on a misty morning after rain. Real photography and subtle cinema-grade video carry the stage; Sakshi is the subject. Every frame uses one consistent color grade: soft, slightly desaturated, cool deodar-green shadows, warm ivory-chai highlights, fine film grain, and a gentle edge vignette.

## 2. Color Palette (Named Hex Values)
- `--void-ink`: `#090C0A` — Opening screen void and outer cinema letterbox on wide viewports.
- `--deep-forest`: `#121A15` — Primary dark ground (Landour deodar shadow).
- `--pine-shadow`: `#1D2721` — Secondary container surface and modal backdrop.
- `--mist-grey-green`: `#6E7F74` — Muted atmospheric rule, guide lines, and secondary metadata.
- `--fog-sage`: `#98A89E` — Soft mist highlights and quiet UI labels (`now playing`, controls).
- `--pearl-white`: `#F2EFE9` — Primary editorial ink on dark frames (warm book paper tone, never harsh `#FFFFFF`).
- `--warm-chai`: `#D4BFA8` — Warm highlight ink for portrait typography and light-bloom accents.
- `--blush-saree`: `#E8C3C8` — Single pale blush pink accent (Sita Ramam saree mood, soft-focus petals, subtle active hairline).
- `--scrim-bottom`: `rgba(9, 12, 10, 0.72)` — Soft vertical edge scrim ensuring WCAG AA+ legibility over full-bleed stills.

## 3. Typography System
- **Primary Display & Editorial Serif**: `Newsreader` (Variable Font: `opsz` 6..72, `wght` 200..800, normal & italic). Chosen for its printed-book clarity and true continuous `wght` axis, which powers both poetic book captions and the variable-weight typographic portrait reveal.
- **Devanagari Serif**: `Noto Serif Devanagari` (Variable Font: `wght` 200..800) for Chapter 2 verse and Hindi/Devanagari words in Chapter 6. Line-height `1.62` to preserve ascenders (matras) and descenders without clipping.
- **Multilingual Script Pairings (Chapter 1)**:
  - South Indian scripts first: `Noto Serif Telugu`, `Noto Serif Tamil`, `Noto Serif Kannada`, `Noto Serif Malayalam`.
  - Additional scripts: `Noto Serif Bengali`, `Noto Nastaliq Urdu` (RTL, generous `line-height: 2.1`), `Noto Naskh Arabic` (RTL), `Noto Serif JP`, `Noto Serif KR`, `Noto Serif SC`, `Newsreader` (Latin & Cyrillic fallback via `Noto Serif` for Cyrillic).
- **Quiet UI Sans**: `Plus Jakarta Sans` (weights 400, 500) used strictly for small functional controls (`Begin`, `Mute`, `Now Playing`, `Watch again`, lightbox close).
- **Scale & Alignment**:
  - Mobile base (`360px`–`430px`): `clamp(1.0625rem, 4.3vw, 1.25rem)` body prose (`17px`–`20px`), `line-height: 1.68`, `max-width: 34ch`.
  - Display wishes: `clamp(1.75rem, 7.5vw, 2.5rem)`.
  - Left-aligned body prose throughout Landour, Gallery, and Tears chapters like a printed book.
  - Center-aligned only on Chapter 0 (Opening), Chapter 1 (Birthday greetings), Chapter 2 (Verse), and Chapter 6 (Finale).

## 4. Layout Concept
- **Portrait-First Stage**: Full-bleed `100vw` on phones; centered `430px` cinema column on desktop/tablet framed in `--void-ink`.
- **Full-Bleed Beats**: `100dvh` sections with `padding: env(safe-area-inset-top) 1.5rem env(safe-area-inset-bottom)`.
- **Gallery Editorial Spread (Chapter 4)**: Varied rhythm rather than uniform cards:
  1. Full-bleed edge-to-edge portrait (`bh.jpg`) with bottom soft scrim caption.
  2. Wide-margin inset frame (`bl.jpg`) with asymmetric editorial margin and handwritten-feeling italic serif caption.
  3. Side-by-side diptych pair (for additional photos configured in `content.js`, or graceful responsive layout if 2 photos exist).
  4. Tap any gallery image to open a calm, minimal full-screen lightbox with pinch/tap zoom.
- **Film Grade & Grain Layer**: Single fixed pointer-events-none overlay combining subtle vignette + animated 24fps fine monochrome grain texture (low opacity `0.035`), keeping GPU cost minimal.

## 5. Motion Rules
- **Weighted Scroll**: Lenis smooth scroll (`lerp: 0.065`, `smoothWheel: true`) synced cleanly to GSAP `ScrollTrigger`.
- **Meaningful Motion Only**:
  - *Chapter 0*: Quiet fade from `--void-ink` when "Begin" is pressed (simultaneously unlocking Web Audio API).
  - *Chapter 1*: Slow 1.6s opacity crossfade + 6px vertical drift per language; zero orbiting, zero rotation.
  - *Chapter 2*: Pure opacity modulation tied to scroll progress (flowers turning away -> soft warm dim; moonlight dimming -> cool reduction; lullaby -> slow 3.5s breath; moonlight blooming -> luminous lift). Skips cleanly when `showVerse === false` or lines are empty.
  - *Chapter 3 (Landour)*: Slow Ken Burns zoom (`scale: 1.0 -> 1.06`) over real stills/video; rising steam mist veil in beat c; fabric/petal/rain kinetic sweep in beat e; WebGL GLSL rain-to-snow crossfade shader transitioning beat f to beat g.
  - *Chapter 5 (Tears)*: Subtle water shimmer caustic over river still; gentle brightness lift on smile lines; single delicate specular diamond-glint highlight on the tear line.
  - *Chapter 6 (Reveal)*: Exact 15s Web-Audio-synced timeline:
    - `0–2s`: Loose, quiet cloud drift of whole words (`Sakshi`, multilingual `Happy Birthday`, Landour/Tears prose excerpts).
    - `2–9s`: Words ease line-by-line top-to-bottom into precomputed luminance-sampled baselines (`x`, `y`, `fontWeight`, `fontSize`), tracked by a hairline `#6E7F74` guide rule; face forms last.
    - `9–11s`: Still hold on complete typographic portrait.
    - `11–14s`: Warm light bloom (`--warm-chai` / `--blush-saree`) dissolves the typeset portrait into `bh.jpg`.
    - `14s+`: `"Happy Birthday, Sakshi"`, `CLOSING` prose, soft petals, and `"Watch again"`.
- **Petals**: Canvas 2D soft-focus radial bokeh petals in `--blush-saree`, DPR capped at 2. Baseline sparse (4–6 visible), rising gently to ~14 only at beat e (dance) and Chapter 6 finale.
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Disables Lenis smooth-scroll hijacking, halts petal drift, renders chapter states statically with crisp crossfades, and displays the settled typographic portrait / photo finale without kinetic scatter.

## 6. Check Against AVOID List (Revisions Made)
1. **Replaced default warm-cream / terracotta impulse**: Originally considered warm ivory + terracotta accents for chai/India mood; revised strictly to `--deep-forest` (`#121A15`), `--mist-grey-green` (`#6E7F74`), `--pearl-white` (`#F2EFE9`), and `--blush-saree` (`#E8C3C8`) so it breathes Landour mist and Sita Ramam light pink.
2. **Removed all section numbers and eyebrow headers**: Eliminated any `"CHAPTER 01"`, `"03 / LANDOUR"`, or ALL-CAPS tracked labels. Chapters flow seamlessly like film scenes with only typographic pacing.
3. **Stripped all emojis from narrative strings**: Kept the user's exact Hinglish spelling, punctuation, and slang (`😭` stripped cleanly at render/content level while preserving every word verbatim).
4. **No identical rounded cards or glassmorphism in Gallery/Audio bar**: Audio control uses bare fine serif/sans text with a hairline indicator; Gallery uses sharp editorial photo crops (0px border-radius, varied full-bleed / inset / pair layout), never frosted glass boxes or identical rounded cards.
5. **No fade-and-slide-up boilerplate**: Replaced generic `y: 20, opacity: 0` reveals with beat-specific meaning (light shifts, shader weather transitions, ken-burns, luminance-driven typographic settling).
6. **Whole words only in Chapter 6**: Ensured word tokenization preserves whole English, Hinglish, and Devanagari words (using `Intl.Segmenter` / whitespace tokens) and waits for `document.fonts.ready` so no single floating letters or fallback fonts appear.
