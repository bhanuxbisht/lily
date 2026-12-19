# Sakshi — A Quiet Morning in Landour

A portrait-first editorial scroll story crafted for Sakshi Yadav's birthday: Landour mist after drizzle, steaming chai, waterfall and rain turning to snow, an editorial photo spread, a river story, and a final portrait set entirely in real typography.

## Project Structure

- `content.js` — Single source of truth for all words, captions, 18 birthday languages, song slots (`VERSE_LINE_1..4`, `SONG LINE A`, `SONG LINE B`), media paths, audio paths, and reveal timings. You never need to touch code to edit words.
- `src/` — Modular chapters (`chapter0_1.js` .. `chapter6.js`), WebGL shader runner (`utils/webgl.js`), Web Audio director (`utils/audio.js`), bokeh petals (`utils/petals.js`), and styles (`styles/`).
- `shaders/` — GLSL vertex & fragment shaders (`rainToSnow.*`, `riverShimmer.*`).
- `assets/`
  - `photos/` — Place `bh.jpg` (used for Gallery + Chapter 6 typographic reveal), `bl.jpg` (used in Gallery), and any extra portrait photos here.
  - `media/` — Real nature, tea, blossom, animal, rain, snow, and river stills (and optional `.mp4` loops such as `landour-mist.mp4`, `landour-waterfall.mp4`, `landour-rain.mp4`).
  - `audio/` — Place `aaoge-jab-tum.mp3`, `barso-re-megha.mp3`, `dream-girl.mp3`, and optional ambient loops (`ambient-birdsong.mp3`, `ambient-waterfall.mp3`, `ambient-rain.mp3`, `ambient-wind.mp3`) here.
  - `CREDITS.md` — Attribution and license ledger for all sourced media.
- `PROJECT_BRIEF.md`, `DESIGN_PLAN.md`, `PROGRESS.md` — Art direction, palette/type system, and build tracking.

## Adding Your Personal Assets Before Sharing

1. **Photos**: Copy `bh.jpg` and `bl.jpg` into `/assets/photos/`. Update the placeholder captions (`REPLACE ME`) in `content.js` under `chapter4.photos`.
2. **Lyrics Slots (Optional)**: Paste your four verse lines in `content.js` under `chapter2.lines` (along with the exact song title and artist) and your two eye/rain lines in `chapter3.beats` (`songLineA`, `songLineB`). Empty slots are skipped automatically.
3. **Audio**: Copy MP3 files matching the filenames in `content.js` (`audio.tracks` and `audio.ambient`) into `/assets/audio/`.

## Local Development

```bash
npm install
npm run dev
```

Open the local URL on your computer or phone on the same network (use `npx vite --host`).

## Production Build

```bash
npm run build
npm run preview
```

## Deploying (Vercel or Netlify)

### Vercel
1. Push this directory to a private GitHub repository (or run `npx vercel` directly).
2. Framework Preset: **Vite**
3. Build Command: `npm run build`
4. Output Directory: `dist`

### Netlify
1. Connect your repository in Netlify (or drag-and-drop the `dist/` folder after `npm run build`).
2. Build Command: `npm run build`
3. Publish Directory: `dist`

## Accessibility & Performance Notes

- Built portrait-first with `100dvh`, `env(safe-area-inset-*)`, DPR capped at `2`, and lazy-loaded media.
- Respects `prefers-reduced-motion: reduce` with a still editorial fallback (no scroll hijacking, no petal motion, settled static typographic portrait).
- Preloads only the first audio track (`Aaoge Jab Tum`) and streams all subsequent tracks/ambient layers on demand.
