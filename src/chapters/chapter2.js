import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 2: Conditional verse slot.
 * Renders only if `showVerse` is true AND at least one line is non-empty.
 * Otherwise returns null so the story flows seamlessly from Chapter 1 to Landour.
 */
export function createChapter2(content, { parent, reducedMotion }) {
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

  const img = document.createElement('img');
  img.className = 'photo-backdrop';
  img.src = cfg.backdrop;
  img.alt = cfg.backdropAlt;
  img.loading = 'lazy';
  img.decoding = 'async';

  const scrim = document.createElement('div');
  scrim.className = 'languages-scrim';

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

  sticky.append(img, scrim, linesWrap);

  if (cfg.songTitle || cfg.artist) {
    const attr = document.createElement('p');
    attr.className = 'verse-attribution';
    attr.textContent = [cfg.songTitle, cfg.artist].filter(Boolean).join(' — ');
    sticky.appendChild(attr);
  }

  section.appendChild(sticky);

  if (!reducedMotion) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 60%',
      end: 'bottom 40%',
      onUpdate: (self) => {
        const activeCount = Math.max(1, Math.ceil(self.progress * lineEls.length));
        lineEls.forEach((el, idx) => {
          el.classList.toggle('is-lit', idx < activeCount);
        });
      },
    });
  }

  return { section };
}
