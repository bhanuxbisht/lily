import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLilyBouquetScene } from '../utils/lilyBouquetWebGL.js';
import { StardustTextStage } from '../utils/stardustText.js';

gsap.registerPlugin(ScrollTrigger);

export function createPreloader(content) {
  const el = document.createElement('div');
  el.className = 'preloader';
  el.setAttribute('aria-hidden', 'false');
  el.innerHTML = `
    <p class="preloader-line"></p>
    <div class="preloader-rule"><div class="preloader-rule-fill"></div></div>
  `;
  el.querySelector('.preloader-line').textContent = content.meta.preloaderText;

  const fill = el.querySelector('.preloader-rule-fill');

  return {
    el,
    setProgress(pct) {
      fill.style.transform = `scaleX(${Math.max(0, Math.min(1, pct))})`;
    },
    dismiss() {
      el.classList.add('is-done');
      el.setAttribute('aria-hidden', 'true');
      setTimeout(() => el.remove(), 950);
    },
  };
}

export function createChapter0(content, { parent, reducedMotion, onBegin }) {
  const section = document.createElement('section');
  section.className = 'chapter-opening';
  section.id = 'chapter-opening';
  parent?.appendChild(section);

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-bouquet-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const scrim = document.createElement('div');
  scrim.className = 'hero-scrim';

  const contentWrap = document.createElement('div');
  contentWrap.className = 'hero-content';

  const line = document.createElement('h1');
  line.className = 'opening-line';
  line.textContent = content.opening.line;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'opening-btn';
  btn.textContent = content.opening.buttonLabel;

  contentWrap.append(line, btn);
  section.append(canvas, scrim, contentWrap);

  const bouquet = createLilyBouquetScene(canvas, { reducedMotion });

  if (reducedMotion) {
    line.classList.add('is-visible');
    btn.classList.add('is-visible');
  } else {
    setTimeout(() => line.classList.add('is-visible'), 1600);
    setTimeout(() => btn.classList.add('is-visible'), 2500);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            bouquet?.resume();
          } else {
            bouquet?.pause();
          }
        }
      },
      { threshold: 0.15 }
    );
    heroObserver.observe(section);
  } else {
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onLeave: () => bouquet?.pause(),
      onEnterBack: () => bouquet?.resume(),
    });
  }

  btn.addEventListener('click', () => {
    onBegin?.();
  });

  return { section, btn, bouquet };
}

export function createChapter1(content, { parent, sound, reducedMotion }) {
  const cfg = content.chapter1;
  const langs = cfg.languages;
  const section = document.createElement('section');
  section.className = 'chapter-languages';
  section.id = 'chapter-languages';
  parent?.appendChild(section);

  const sticky = document.createElement('div');
  sticky.className = 'languages-sticky';

  const img = document.createElement('img');
  img.className = 'photo-backdrop';
  img.src = cfg.backdrop;
  img.alt = cfg.backdropAlt;
  img.decoding = 'async';

  const scrim = document.createElement('div');
  scrim.className = 'languages-scrim';

  const halo = document.createElement('div');
  halo.className = 'languages-halo';

  const stage = document.createElement('div');
  stage.className = 'languages-stage';

  const stardustCanvas = document.createElement('canvas');
  stardustCanvas.className = 'languages-stardust-canvas';
  stardustCanvas.setAttribute('aria-hidden', 'true');

  const activeText = document.createElement('p');
  activeText.className = 'lang-phrase is-stardust-managed';

  stage.append(stardustCanvas, activeText);

  const metaBar = document.createElement('div');
  metaBar.className = 'lang-meta-bar';
  metaBar.innerHTML = `
    <span class="lang-name-hint"></span>
    <div class="lang-progress-track"><div class="lang-progress-fill"></div></div>
    <span class="lang-tap-hint">Tap for next</span>
  `;

  const langHint = metaBar.querySelector('.lang-name-hint');
  const progressFill = metaBar.querySelector('.lang-progress-fill');

  sticky.append(img, scrim, halo, stage, metaBar);
  section.appendChild(sticky);

  if (!reducedMotion) {
    gsap.fromTo(
      img,
      { scale: 1.0 },
      {
        scale: 1.09,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  const textStage = new StardustTextStage(stardustCanvas, activeText, { reducedMotion });

  let currentIdx = 0;
  let inView = false;
  let transitioning = false;

  function updateMeta(idx) {
    const item = langs[idx];
    langHint.textContent = `${item.lang} · ${idx + 1} / ${langs.length}`;
    progressFill.style.transform = `scaleX(${(idx + 1) / langs.length})`;
  }

  function playIndex(idx) {
    currentIdx = ((idx % langs.length) + langs.length) % langs.length;
    transitioning = false;
    updateMeta(currentIdx);
    textStage.showPhrase(langs[currentIdx], {
      onCycleDone: () => {
        if (inView && !reducedMotion) {
          playIndex(currentIdx + 1);
        }
      },
    });
  }

  function advanceNow() {
    if (transitioning) return;
    transitioning = true;
    textStage.triggerExit(() => {
      playIndex(currentIdx + 1);
    });
  }

  sticky.addEventListener('click', () => {
    if (reducedMotion) {
      playIndex(currentIdx + 1);
    } else {
      advanceNow();
    }
  });

  // Prime first Telugu script cleanly
  updateMeta(0);
  textStage.showPhrase(langs[0]);

  ScrollTrigger.create({
    trigger: section,
    start: 'top 60%',
    end: 'bottom 25%',
    onEnter: () => {
      inView = true;
      sound?.crossfadeMusic('chapter1Prelude', 0.46, 2.2);
      playIndex(currentIdx);
    },
    onEnterBack: () => {
      inView = true;
      sound?.crossfadeMusic('chapter1Prelude', 0.46, 2.2);
      playIndex(currentIdx);
    },
    onLeave: () => {
      inView = false;
      textStage.stopLoop();
    },
    onLeaveBack: () => {
      inView = false;
      textStage.stopLoop();
    },
    onUpdate: (self) => {
      if (reducedMotion) {
        const scrollIdx = Math.min(langs.length - 1, Math.floor(self.progress * langs.length));
        if (scrollIdx !== currentIdx) playIndex(scrollIdx);
      }
    },
  });

  return { section, playIndex };
}
