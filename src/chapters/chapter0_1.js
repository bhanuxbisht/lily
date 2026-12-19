import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLilyBouquetScene } from '../utils/lilyBouquetWebGL.js';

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

  ScrollTrigger.create({
    trigger: section,
    start: 'top bottom',
    end: 'bottom top',
    onLeave: () => bouquet?.pause(),
    onEnterBack: () => bouquet?.resume(),
  });

  btn.addEventListener('click', () => {
    onBegin?.();
  });

  return { section, btn, bouquet };
}

export function createChapter1(content, { parent, reducedMotion }) {
  const cfg = content.chapter1;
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

  const stage = document.createElement('div');
  stage.className = 'languages-stage';

  const langHint = document.createElement('div');
  langHint.className = 'lang-name-hint';

  const phrases = cfg.languages.map((item, idx) => {
    const p = document.createElement('p');
    p.className = 'lang-phrase';
    if (idx === 0) p.classList.add('is-active');
    p.lang = item.code;
    p.dir = item.dir;
    p.dataset.font = item.font;
    p.textContent = item.text;
    stage.appendChild(p);
    return p;
  });

  langHint.textContent = cfg.languages[0].lang;
  sticky.append(img, scrim, stage, langHint);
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

  let currentIdx = 0;
  let timer = null;
  let inView = false;

  function showIndex(idx) {
    const clamped = ((idx % phrases.length) + phrases.length) % phrases.length;
    if (clamped === currentIdx && phrases[clamped].classList.contains('is-active')) return;
    phrases[currentIdx].classList.remove('is-active');
    currentIdx = clamped;
    phrases[currentIdx].classList.add('is-active');
    langHint.textContent = cfg.languages[currentIdx].lang;
  }

  function startAutoCycle() {
    if (timer || reducedMotion) return;
    timer = setInterval(() => {
      if (inView) {
        showIndex(currentIdx + 1);
      }
    }, cfg.stepDurationMs || 2200);
  }

  function stopAutoCycle() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top 60%',
    end: 'bottom 25%',
    onEnter: () => {
      inView = true;
      startAutoCycle();
    },
    onEnterBack: () => {
      inView = true;
      startAutoCycle();
    },
    onLeave: () => {
      inView = false;
      stopAutoCycle();
    },
    onLeaveBack: () => {
      inView = false;
      stopAutoCycle();
    },
    onUpdate: (self) => {
      const scrollIdx = Math.min(
        phrases.length - 1,
        Math.floor(self.progress * phrases.length * 0.72)
      );
      if (scrollIdx > currentIdx && !reducedMotion) {
        showIndex(scrollIdx);
      } else if (reducedMotion) {
        showIndex(scrollIdx);
      }
    },
  });

  return { section, showIndex };
}
