import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createChocolateCakeScene } from '../utils/chocolateCakeWebGL.js';

gsap.registerPlugin(ScrollTrigger);

/**
 * 3D Coordinate Belgian Chocolate Cake Sequence:
 * 1. Enters view -> stardust assembles the 3D cake & lights 7 candles.
 * 2. Holds 5 seconds for her wish (or early tap) -> automatically blows out candles.
 * 3. Cuts a 3D chocolate slice outward, revealing layered sponge & blush filling.
 * 4. Dissolves into stardust embers while smoothly transitioning into the 22-language wishes.
 */
export function createChapterCake(content, { parent, sound, petals, reducedMotion, onCelebrateDone }) {
  const cfg = content.cake;
  const section = document.createElement('section');
  section.className = 'chapter-cake';
  section.id = 'chapter-cake';
  parent?.appendChild(section);

  const sticky = document.createElement('div');
  sticky.className = 'cake-sticky';

  const canvas = document.createElement('canvas');
  canvas.className = 'cake-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const scrim = document.createElement('div');
  scrim.className = 'hero-scrim';

  const controls = document.createElement('div');
  controls.className = 'cake-controls';

  const prompt = document.createElement('p');
  prompt.className = 'cake-prompt';
  prompt.textContent = cfg.prompt;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'opening-btn cake-blow-btn is-visible';
  btn.textContent = cfg.buttonLabel;

  controls.append(prompt, btn);
  sticky.append(canvas, scrim, controls);
  section.appendChild(sticky);

  const cakeScene = createChocolateCakeScene(canvas, { reducedMotion });

  let autoBlowTimer = null;
  let cutTimer = null;
  let dissolveTimer = null;
  let doneTimer = null;
  let sequenceTriggered = false;

  function clearTimers() {
    clearTimeout(autoBlowTimer);
    clearTimeout(cutTimer);
    clearTimeout(dissolveTimer);
    clearTimeout(doneTimer);
  }

  function runBlowAndCut() {
    if (!cakeScene || cakeScene.isBlownOut()) return;
    clearTimers();
    cakeScene.blowOut();
    sound?.playCandleBreath();
    petals?.setDensity(12, 0.25);

    prompt.textContent = 'Cutting a slice for you...';
    btn.style.opacity = '0';
    btn.style.pointerEvents = 'none';

    // 0.85s after blow-out, cut and slide the 3D slice out
    cutTimer = setTimeout(() => {
      cakeScene.cutSlice();
    }, reducedMotion ? 200 : 850);

    // Once the slice settles open (~2.7s after blow-out), show Relight control
    // while keeping the finished 3D cut cake completely visible (never blank)
    dissolveTimer = setTimeout(() => {
      prompt.textContent = cfg.prompt;
      btn.textContent = cfg.relightLabel;
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
    }, reducedMotion ? 500 : 2750);

    // Automatically scroll down into the 22-language wishes once finished
    doneTimer = setTimeout(() => {
      petals?.setDensity(6, 0.14);
      onCelebrateDone?.();
    }, reducedMotion ? 900 : 3950);
  }

  function startAutoCountdown() {
    if (sequenceTriggered || reducedMotion || cakeScene?.isBlownOut()) return;
    sequenceTriggered = true;
    autoBlowTimer = setTimeout(() => {
      runBlowAndCut();
    }, 5000);
  }

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (cakeScene?.isBlownOut()) {
      clearTimers();
      cakeScene.reset();
      prompt.textContent = cfg.prompt;
      btn.textContent = cfg.buttonLabel;
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      sequenceTriggered = false;
      startAutoCountdown();
    } else {
      runBlowAndCut();
    }
  });

  canvas.addEventListener('click', () => {
    if (!cakeScene?.isBlownOut()) {
      runBlowAndCut();
    }
  });

  // Strictly keep the 3D cake paused until it is genuinely onscreen (>= 45% visible),
  // preventing simultaneous lily + cake rendering on tall Android screens (e.g., Nothing Phone)
  // so the cake ALWAYS assembles freshly when scrolled to it.
  if (typeof IntersectionObserver !== 'undefined') {
    const cakeVisObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio >= 0.35) {
            cakeScene?.start();
            startAutoCountdown();
          } else if (entry.intersectionRatio <= 0.05) {
            cakeScene?.pause();
          }
        }
      },
      { threshold: [0, 0.05, 0.35] }
    );
    cakeVisObserver.observe(section);
  } else {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 20%',
      onEnter: () => {
        cakeScene?.start();
        startAutoCountdown();
      },
      onEnterBack: () => cakeScene?.start(),
      onLeave: () => cakeScene?.pause(),
      onLeaveBack: () => cakeScene?.pause(),
    });
  }

  return { section, cakeScene };
}
