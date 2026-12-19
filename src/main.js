import '@fontsource-variable/newsreader/wght.css';
import '@fontsource-variable/newsreader/wght-italic.css';
import '@fontsource-variable/noto-serif-devanagari/wght.css';
import '@fontsource/noto-serif-telugu/400.css';
import '@fontsource/noto-serif-tamil/400.css';
import '@fontsource/noto-serif-kannada/400.css';
import '@fontsource/noto-serif-malayalam/400.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import './styles/main.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SITE_CONTENT } from '../content.js';
import { PetalField } from './utils/petals.js';
import { SoundDirector } from './utils/audio.js';
import { createPreloader, createChapter0, createChapter1 } from './chapters/chapter0_1.js';
import { createChapterCake } from './chapters/chapterCake.js';
import { createChapter2 } from './chapters/chapter2.js';
import { createChapter4 } from './chapters/chapter4.js';
import { createChapter5 } from './chapters/chapter5.js';
import { createChapter6 } from './chapters/chapter6.js';
import { createTestUploader } from './utils/testUploader.js';

gsap.registerPlugin(ScrollTrigger);

async function bootstrap() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const app = document.getElementById('app');

  document.title = SITE_CONTENT.meta.title;

  // Preloader
  const preloader = createPreloader(SITE_CONTENT);
  document.body.appendChild(preloader.el);
  preloader.setProgress(0.2);

  // Audio director (preload ONLY the first track)
  const sound = new SoundDirector(SITE_CONTENT.audio);
  sound.preloadFirstTrack();

  // Persistent overlays: petals, film vignette, grain, minimal audio bar
  const petalCanvas = document.createElement('canvas');
  petalCanvas.id = 'petal-canvas';
  petalCanvas.setAttribute('aria-hidden', 'true');

  const vignette = document.createElement('div');
  vignette.className = 'film-vignette';
  vignette.setAttribute('aria-hidden', 'true');

  const grain = document.createElement('div');
  grain.className = 'film-grain';
  grain.setAttribute('aria-hidden', 'true');
  // Pre-rendered static 128x128 grain tile (avoids heavy SVG feTurbulence repaint on scroll)
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 128;
  gCanvas.height = 128;
  const gCtx = gCanvas.getContext('2d');
  const gImg = gCtx.createImageData(128, 128);
  for (let i = 0; i < gImg.data.length; i += 4) {
    const v = (Math.random() * 255) | 0;
    gImg.data[i] = v;
    gImg.data[i + 1] = v;
    gImg.data[i + 2] = v;
    gImg.data[i + 3] = 255;
  }
  gCtx.putImageData(gImg, 0, 0);
  grain.style.backgroundImage = `url(${gCanvas.toDataURL('image/png')})`;

  const audioBar = document.createElement('aside');
  audioBar.className = 'audio-bar';
  audioBar.innerHTML = `
    <span class="audio-now-playing" aria-live="polite"></span>
    <button type="button" class="audio-mute-btn" aria-pressed="false">Mute</button>
  `;

  sound.bindUI({
    barEl: audioBar,
    nowPlayingEl: audioBar.querySelector('.audio-now-playing'),
    muteBtnEl: audioBar.querySelector('.audio-mute-btn'),
  });

  const stage = document.createElement('main');
  stage.className = 'stage';

  app.append(stage, petalCanvas, vignette, grain, audioBar);

  const petals = new PetalField(petalCanvas, reducedMotion);

  // Smooth weighted scroll with Lenis synced to GSAP ScrollTrigger
  let lenis = null;
  if (!reducedMotion) {
    lenis = new Lenis({
      lerp: 0.068,
      smoothWheel: true,
      syncTouch: false,
    });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  }

  // Build chapters in narrative order (each mounts directly to stage before ScrollTrigger binds)
  const ch0 = createChapter0(SITE_CONTENT, {
    parent: stage,
    reducedMotion,
    onBegin: () => {
      sound.unlock();
      sound.crossfadeMusic('chapter1Prelude', 0.46, 2.0);
      petals.start(5);
      const cakeEl = document.getElementById('chapter-cake');
      if (lenis && cakeEl) {
        lenis.scrollTo(cakeEl, { duration: 1.8 });
      } else {
        cakeEl?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
  });

  createChapterCake(SITE_CONTENT, {
    parent: stage,
    sound,
    petals,
    reducedMotion,
    onCelebrateDone: () => {
      const ch1El = document.getElementById('chapter-languages');
      if (!ch1El || window.scrollY >= ch1El.offsetTop - 40) return;
      if (lenis) {
        lenis.scrollTo(ch1El, { duration: 1.9 });
      } else {
        ch1El.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
  });

  createChapter1(SITE_CONTENT, { parent: stage, sound, reducedMotion });
  createChapter2(SITE_CONTENT, { parent: stage, sound, reducedMotion });
  const ch4 = createChapter4(SITE_CONTENT, { parent: stage, sound, reducedMotion });
  createChapter5(SITE_CONTENT, { parent: stage, sound, petals, reducedMotion });
  const ch6 = createChapter6(SITE_CONTENT, {
    parent: stage,
    sound,
    petals,
    reducedMotion,
    onReplay: () => {
      petals.setDensity(5, 0.12);
      ch0.bouquet?.replay();
      if (lenis) {
        lenis.scrollTo(0, { duration: 2.0 });
      } else {
        window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
  });

  if (SITE_CONTENT.meta.showTestUploader) {
    const uploader = createTestUploader({
      onUploadRevealAndFirst: (url) => {
        ch4.updatePhoto(0, url);
        ch6.updateReferencePhoto(url, { autoStart: false });
      },
      onUploadSecond: (url) => {
        ch4.updatePhoto(1, url);
      },
      onAddExtras: (urls) => {
        ch4.addExtraPhotos(urls);
      },
      onUploadAudio: (trackKey, url) => {
        sound.unlock();
        sound.setTrackSource(trackKey, url);
        if (trackKey === 'chapter1Prelude' || trackKey === 'dilSeDil' || trackKey === 'aaogeJabTum') {
          sound.crossfadeMusic(trackKey, 0.5, 0.8);
        }
      },
      onJumpGallery: () => {
        const gEl = document.getElementById('chapter-gallery');
        if (lenis && gEl) lenis.scrollTo(gEl, { duration: 1.2 });
        else gEl?.scrollIntoView({ behavior: 'smooth' });
      },
      onPreviewReveal: () => {
        sound.unlock();
        const rEl = document.getElementById('chapter-reveal');
        if (lenis && rEl) lenis.scrollTo(rEl, { duration: 1.2 });
        else rEl?.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => ch6.startRevealSequence(), 700);
      },
    });
    document.body.appendChild(uploader.el);
  }

  preloader.setProgress(0.55);

  // Wait for fonts + Chapter 1 opening blossom image before lifting curtain
  const loadBlossom = new Promise((resolve) => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve;
    img.src = SITE_CONTENT.chapter1.backdrop;
  });

  await Promise.race([
    Promise.all([
      document.fonts.load('400 18px "Newsreader Variable"'),
      document.fonts.load('400 18px "Noto Serif Devanagari Variable"'),
      loadBlossom,
    ]),
    new Promise((r) => setTimeout(r, 1400)),
  ]);

  preloader.setProgress(1.0);
  ScrollTrigger.refresh();
  setTimeout(() => preloader.dismiss(), 260);
  // Best-effort silent autoplay on browsers that allow unmuted playback on page load
  if (window.scrollY < 100) {
    sound.crossfadeMusic('chapter1Prelude', 0.46, 1.8);
  }
}

bootstrap();
