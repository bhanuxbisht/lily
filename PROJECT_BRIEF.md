# MASTER BRIEF: Birthday website for Sakshi

You are a senior art director and creative developer. Before writing any site code, do STEP 0.

## STEP 0: MEMORY FILES (do this first, keep them updated)
Create these files at the project root and re-read them before every work session:
1. PROJECT_BRIEF.md: copy this entire brief into it word for word (including all CONTENT BLOCKS). It is your source of truth.
2. DESIGN_PLAN.md: your palette (named hex values), type system, layout concept, motion rules, and a note on what you changed after checking your plan against the AVOID list.
3. PROGRESS.md: a checklist of every chapter and deliverable, with status, decisions made, assumptions, and things not yet verified. Update it after every chapter.
Do not ask me questions. Make reasonable assumptions, write them in PROGRESS.md, and build.

## 1. THE PERSON AND THE GIFT
- Name: Sakshi Yadav. Always call her "Sakshi".
- She loves dancing, South Indian films, and is cute, adorable and inspiring. I am a quiet admirer and big fan of hers. The tone is affectionate, respectful, warm, a little filmy. Never creepy, never over-the-top.
- She will open this once, on her phone. It is a private gift.
- Her favourite reference: Sita Ramam. Imagine her in light pink attire, open hair. Soft, luminous, dreamlike but real.

## 2. AVOID (hard rules)
- No cartoon, low-poly, clip-art or AI-generated-looking animals, flowers, people or scenery.
- No emoji in the UI, no confetti, no neon, no purple-blue gradients, no glassmorphism cards, no gradient-wash decoration, no identical rounded cards.
- No particle soup, no random floating single letters, no effects for their own sake.
- No fade-and-slide-up on every block. Motion only where it carries meaning, always slow.
- No ALL-CAPS tracked eyebrow labels, no numbered section markers, no generic hero.
- No cream-and-terracotta default look, no near-black with acid accent.
- Do not copy or fetch song lyrics from the web. Lyrics appear only if I paste them into content.js myself (see VERSE and SONG LINE slots).
Check your DESIGN_PLAN.md against this list and revise anything that looks like a default.

## 3. CONCEPT
A calm morning in Landour told as a slow vertical scroll: drizzle, mist, chai, a waterfall, rain turning to snow, and at the end her portrait set entirely in real typography. Real nature is the stage. Sakshi is the subject. It should feel like a quiet short film or a printed photo book.

## 4. VISUAL DIRECTION
- Real photography and real video only: misty deodar and oak forest, drizzle on a tin roof, steaming chai, waterfall, rabbits, birds, cows, a blooming cherry/"bloomberg" tree, a peacock, first snow. Use licensed Unsplash, Pexels or Pixabay media (record each source and license in /assets/CREDITS.md), or leave clearly named slots in /assets/media for my own footage.
- One consistent grade: soft, slightly desaturated, cool green shadows, warm highlights, fine film grain, gentle vignette.
- Palette (finalise after viewing the media): mist grey-green, deep forest, pearl white, and one accent of pale blush pink (the light pink saree, Sita Ramam mood). Name your exact hex values in DESIGN_PLAN.md.
- Falling petals: light pink, sparse, slow, soft-focus, photographic bokeh style (not vector clip-art). Density rises only at emotional peaks.
- Typography: an editorial variable serif with a weight axis (Newsreader, Fraunces or Cormorant Garamond) paired with a matching Devanagari serif (Noto Serif Devanagari or Tiro Devanagari Hindi), plus one quiet sans for UI. Real loaded fonts, a proper type scale, optical sizing, correct Devanagari shaping and line-height, no faux bold, no system fallbacks for display text. Set the text like a book. Left-aligned body text. Centre only on the finale.
- Layout: single column on mobile, full-bleed photography, generous negative space, text over soft scrims so it is always readable.

## 5. TECH
- Vite with vanilla JS (or Svelte). GSAP ScrollTrigger + Lenis for smooth, weighted scrolling. WebGL/Three.js only where it earns its place (rain-to-snow shader, depth transitions). Otherwise CSS, video and canvas.
- Portrait-first, tested at 360x640, 390x844 and 430x932. Use 100dvh, safe-area insets, touch gestures. Lazy-load, WebP/AVIF images, compressed H.264/WebM video. Cap DPR at 2. Target 60fps on a mid-range Android. Respect prefers-reduced-motion with an elegant still fallback.
- One content file (content.js): all text, captions, languages, media paths, audio paths, timings. I must never need to touch code to edit words.
- Themed preloader, README with run and deploy steps (Vercel/Netlify).

## 6. THE SCROLL STORY (chapters, in order, with slow quiet transitions)

### Chapter 0: Opening
Black screen. One line in serif: "Sakshi, this one is for you." Button "Begin" (this also unlocks audio on iOS). Petals start to fall very softly.

### Chapter 1: Happy Birthday in many languages
Calm, typographic, not flashy. Over a soft-focus real flower or blossom photo, "Happy Birthday" appears one language at a time in its correct native script and a fitting typeface, slowly crossfading and drifting a few pixels. Order: Telugu, Tamil, Kannada, Malayalam (South Indian first, she loves South cinema), then Hindi, Bengali, Urdu, English, Spanish, French, Japanese, Korean, Arabic, Chinese, Russian, German, Italian, Swahili. Correct shaping for every script, including right-to-left for Urdu and Arabic. No orbiting, no spinning.

### Chapter 2: The verse (song slot)
Four lines from a song (the Dil Se Dil... song I named; fill the exact title and artist in content.js). I will paste the lines myself.
[VERSE_LINE_1: paste from my note]
[VERSE_LINE_2: paste from my note]
[VERSE_LINE_3: paste from my note]
[VERSE_LINE_4: paste from my note]
Design: large Devanagari serif, one line per scroll step over a dusk-lit mountain still. Mood per line: line 1, flowers turning away; line 2, moonlight dimming; line 3, a lullaby-soft pulse; line 4, moonlight blooming. Only a gentle opacity change. Add a showVerse flag in content.js. If the lines are empty, skip this chapter cleanly.

### Chapter 3: Landour (the longest chapter, seven beats, each a full-bleed real photo or loop)
Show my text broken into short captions across the beats, in my exact words (see LANDOUR block).
a. Arrival: misty hills after a drizzle, fresh air, a winding road, birds chirping.
b. The valley: rabbits, birds, the blooming "bloomberg" tree, cows. Real photos only.
c. Chai: a cup of tea, steam curling, the smell of tea and air. The girl in a light pink saree with open hair is NEVER drawn or cartoonised. Show her only through hands holding the cup, a saree edge in the breeze, or her real photos later.
d. Waiting for rain: the distant sound of a waterfall, layered mountains, clouds gathering. "Barso Re Megha" starts as a soft cue here (song title only, no lyrics on screen).
e. The rain: real rain footage, ripples, drops on leaves. She forgets everything and dances with joy "like Aishwarya." Show this as slow-motion rain on leaves, her words on screen, and one dancing moment represented by motion (fabric, petals and rain moving together), not a cartoon figure. The dedication lines about her eyes and hair appear here (see SONG LINE slots).
f. The peacock: a real peacock fanning near the frame, animals gathering. The line about the "8th wonder."
g. Snowfall: rain crossfades slowly into snow (one subtle shader transition). Everyone, animals and the narrator, stops in awe. The farmers' line appears: thanks to her the crops are good this year.

### Chapter 4: Gallery ("Sakshi, as she is")
Her real photos as an editorial spread. Varied but consistent: one full-bleed, one inset with a wide margin, one pair side by side, slow scale on scroll, tap to enlarge. A short handwritten-style caption per photo from CAPTIONS. Files provided so far:
- bh.jpg (720x1280 portrait): she sits, looking down and smiling, hair half-tied with a small braid, dark embroidered kurta with white tassels, holding a small bouquet (a red rose with baby's breath in clear wrap), plain light wall, brown door at right, blue denim at bottom right. Used for the REVEAL and gallery.
- bl.jpg (960x1280): wide-angle shot in a cafe, she sits at a wooden table, long open hair, maroon puffer jacket with a fur hood over a pink top, smiling with a hand raised to her hair, takeaway cup in front of her, blue panelled walls behind. Her face is small and the lens warps it, so use it in the gallery only, never for the reveal.
More photos may be added to /assets/photos. Read them from content.js.

### Chapter 5: The tears (for nature's sake)
A calm river still. My text appears in beats (see TEARS block). The river brightens slightly on the smile lines. On the tear line, a single tear-drop becomes a diamond-like glint (a subtle highlight, not clip-art). Keep my humour.

### Chapter 6: The reveal (finale): her portrait set in real type
Reference photo: bh.jpg.
- Convert the photo to a luminance map. Crop to an oval around her face, hair, upper body and flower; drop the plain wall and door.
- Build the portrait from properly typeset text, set in horizontal lines like a printed page, using the variable serif. Brightness controls font weight and size: hair and kurta in heavy weight, face and highlights in hairline weight. One warm ink colour (or very subtly sampled from the photo).
- Text content: "Sakshi", "Happy Birthday" in the languages from Chapter 1, and short lines of MY OWN prose from the LANDOUR and TEARS blocks. Do NOT use song lyrics as the texture. Set whole words with correct kerning and correct Devanagari shaping. Never break words into single letters. Never use monospace or a fallback font. Wait for document.fonts.ready before sampling.
- Coordinates: precompute each word's target baseline and x position from the luminance grid. Words begin as a loose, quiet cloud of the same text, then ease line by line, top to bottom, into their coordinates. A slim guide line marks the current baseline. The face forms last.
- Timing (about 15 seconds total): 0-2s the cloud drifts; 2-9s words settle line by line; 9-11s hold; 11-14s the type slowly dissolves into the real photo with a short, soft, warm light bloom; 14s the final wish fades in. No explosion, no spin, no particle chaos.
- Test that it reads as her face on a 390px-wide screen. If it does not, increase line density or contrast until it does.
- Final screen: "Happy Birthday, Sakshi" in large serif, the CLOSING line, soft petal fall, and a "Watch again" button.

## 7. AUDIO
- Landour chapter: "Aaoge Jab Tum" plays softly as the bed, under real ambient sound (birdsong, waterfall, rain, wind) mixed very low. The rain sound swells as the rain begins. "Barso Re Megha" is a short cue from beat d to e.
- Reveal: "Dream Girl Dream Girl (Kisi Shayar Ki Ghazal)" starts as the text begins to settle. Time the dissolve to a beat or phrase change with the Web Audio API.
- I will supply the audio files in /assets/audio. Filenames go in content.js. Handle iOS audio unlock, interruptions, crossfades, and a visible mute button with a small "now playing" label. Preload only the first track, stream the rest.

## 8. CONTENT BLOCKS (use my words exactly, keep the Hinglish, do not translate or polish; strip emoji on screen)

### LANDOUR block (my words)
"hope u r aware of landour and its peak beauty , which can somehow make your worst day into the best and calmest one after a drizzle! Yooo the atmosphere and the fresh air , the animals all around ( from the rabbits to the birds chirping to the bloomberg tree and the cows 😭) and you in a pink saree or whatsoever is your fav one I toh sita ramam fan so it's all her light pink attire I can imagine u in , preety you open hair and out of suddenly while u enjoying the cup of tea ( the smell of tea plus air 😭😭) and now suddenly barso rey megha running in bgm music u waiting for rain , just beside you can hear the voice of a waterfall and the lowkey mountains are what setting the beauty to the nextttt lvl ! Suddenly indra dev n meri sunli and its barish all around and u forget everything around just seeing the nature view and animals enjoying u also stared dancing like aishwarya 😭 and lowkey me staring or niharna and dedicating a lines for your hairs and eyes !Yo the word limit reached here in the msg !! So dedaticting the verse here
Or you can hear the song in my NOTE ( aaoge jab tum ) a proper vibe 😭😭"

[SONG LINE A: two lines about her eyes, from the song; paste from my note]

"(Seeing u dance like that with that joy peacock will start dancing near youuu and you know that will be the 8th wonder ) even the indra dev will continuously pouring the rain and at last with all respect snow will be poured snow fall starts , all the animals including me will be amazed by that and farmers toh will be thanking you that apki wjeh se fasal shi hogyi 😭"

[SONG LINE B: the line about the rain falling "jhoom jhoom ke"; paste from my note, placed between the dance and the peacock]

Mapping of this block to beats: first part to beats a to d; the "suddenly barish" and dancing part to beat e; the dedication SONG LINE A at beat e; the peacock and "8th wonder" to beat f; the snow, animals, and farmers to beat g.

### TEARS block (my words)
"Tu khush rha kr tbhi pura nature animals aur surroundings khush rhenge , ek tazzgi rahegi hawa m wrna delhi jese haal hojayenge !River ke pani m alg mithas hoti jb tu hasti aur river k pass tere udaas pan m gira hua ek aashu ka kaan bhi diamond saman hota ! Ma gagan apni putri k aashu bilkul nhi dekh skti aur selab ( tsunami ) le aati h
Toh malik ap khudkeliye dukhi rho chalega lekin todha nature k bare m socho , apke ek aasu se pura jagat k L lg jate !"

### CAPTIONS block
One short line per gallery photo in my voice (Hinglish, light, affectionate). If I have not supplied them, write placeholder captions in content.js and mark them clearly as "REPLACE ME" in PROGRESS.md.

### CLOSING block
"Stay this cute, keep dancing, keep inspiring. From your biggest fan."

## 9. DELIVERABLES
- Complete working project: /src, /assets (photos, media, audio, fonts), /shaders, content.js, README.md, CREDITS.md, PROJECT_BRIEF.md, DESIGN_PLAN.md, PROGRESS.md.
- Build order: (1) content.js and design plan, (2) Opening plus Chapter 1, (3) Chapter 6 reveal (the hardest), (4) Chapter 3 Landour, (5) gallery and tears chapter, (6) audio, (7) polish and performance.
- Test at 360x640, 390x844 and 430x932. Report frame rate and total page weight. List everything you could not verify.

## 10. ACCEPTANCE CHECKLIST (verify before saying done)
- No cartoon visuals, no emoji in the UI, no generic template look.
- Every script renders correctly with real loaded fonts.
- The reveal reads as her face at 390px wide and uses whole typeset words only.
- My text appears exactly as written.
- No lyrics on screen unless I pasted them.
- Reduced-motion fallback works. Audio works on iOS Safari and Android Chrome.
