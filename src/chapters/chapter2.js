import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 2: Poetic Devanagari verse over Sakshi's portrait,
 * auto-playing the Dil Se Dil cue and revealing lines across smooth time + scroll.
 */
export function createChapter2(content, { parent, sound, reducedMotion }) {
  const cfg = content.chapter2;
  const nonEmptyLines = (cfg?.lines || []).filter((l) => l.text && l.text.trim().length > 0);

  if (!cfg?.showVerse || nonEmptyLines.length === 0) {
    return null;
  }

  const section = document.createElement('section');
  section.className = 'chapter-verse';
  section.id = 'chapter-verse';
  parent?.appendChild(section);

  const sticky = document.createElement('div');
  sticky.className = 'verse-sticky';

  const mediaFrame = document.createElement('div');
  mediaFrame.className = 'verse-media-frame';

  const img = document.createElement('img');
  img.className = 'verse-portrait';
  img.src = cfg.backdrop;
  img.alt = cfg.backdropAlt;
  img.loading = 'lazy';
  img.decoding = 'async';

  const scrim = document.createElement('div');
  scrim.className = 'verse-scrim';

  mediaFrame.append(img, scrim);

  const textCol = document.createElement('div');
  textCol.className = 'verse-text-col';

  const linesWrap = document.createElement('div');
  linesWrap.className = 'verse-lines';

  const lineEls = nonEmptyLines.map((line, i) => {
    const p = document.createElement('p');
    p.className = 'verse-line';
    if (reducedMotion || i === 0) p.classList.add('is-lit');
    p.dataset.mood = line.mood || '';
    p.lang = 'hi';
    p.textContent = line.text;
    linesWrap.appendChild(p);
    return p;
  });

  textCol.appendChild(linesWrap);

  if (cfg.showAttribution !== false && (cfg.songTitle || cfg.artist)) {
    const attrWrap = document.createElement('div');
    attrWrap.className = 'verse-attr-wrap';
    const attr = document.createElement('p');
    attr.className = 'verse-attribution';
    attr.textContent = [cfg.songTitle, cfg.artist].filter(Boolean).join(' — ');
    const rule = document.createElement('span');
    rule.className = 'verse-music-rule';
    rule.setAttribute('aria-hidden', 'true');
    attrWrap.append(attr, rule);
    textCol.appendChild(attrWrap);
  }

  sticky.append(mediaFrame, textCol);
  section.appendChild(sticky);

  let autoLitCount = reducedMotion ? lineEls.length : 1;
  let scrollLitCount = 1;
  let cadenceTimer = null;

  function applyLitState() {
    const target = reducedMotion ? lineEls.length : Math.max(autoLitCount, scrollLitCount);
    lineEls.forEach((el, idx) => {
      el.classList.toggle('is-lit', idx < target);
    });
    const lastLit = lineEls[Math.max(0, Math.min(lineEls.length - 1, target - 1))];
    sticky.dataset.mood = lastLit?.dataset.mood || '';
  }

  function startCadence() {
    if (reducedMotion || cadenceTimer || autoLitCount >= lineEls.length) return;
    cadenceTimer = setInterval(() => {
      if (autoLitCount < lineEls.length) {
        autoLitCount += 1;
        applyLitState();
      } else {
        clearInterval(cadenceTimer);
        cadenceTimer = null;
      }
    }, 1550);
  }

  function enterMusic() {
    if (cfg.trackKey) {
      sound?.crossfadeMusic(cfg.trackKey, 0.5, 2.2);
    }
  }

  if (!reducedMotion) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 65%',
      end: 'bottom 35%',
      onEnter: () => {
        sticky.classList.add('is-active');
        enterMusic();
        startCadence();
      },
      onEnterBack: () => {
        sticky.classList.add('is-active');
        enterMusic();
      },
      onLeaveBack: () => {
        sound?.crossfadeMusic('chapter1Prelude', 0.44, 2.0);
      },
      onUpdate: (self) => {
        scrollLitCount = Math.max(1, Math.ceil(self.progress * lineEls.length));
        applyLitState();
      },
    });
  } else {
    sticky.classList.add('is-active');
    applyLitState();
  }

  return { section };
}
