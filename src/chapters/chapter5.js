import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createQuadShader, loadImageTexture } from '../utils/webgl.js';
import riverVert from '../../shaders/riverShimmer.vert?raw';
import riverFrag from '../../shaders/riverShimmer.frag?raw';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 5: The tears (for nature's sake)
 * Calm river still with WebGL subtle ripple, brightening slightly on smile lines,
 * and a delicate specular diamond-like glint on the tear line.
 */
export function createChapter5(content, { parent, sound, petals, reducedMotion }) {
  const cfg = content.chapter5;
  const section = document.createElement('section');
  section.className = 'chapter-tears';
  section.id = 'chapter-tears';
  parent?.appendChild(section);

  const sticky = document.createElement('div');
  sticky.className = 'tears-sticky';

  const fallbackImg = document.createElement('img');
  fallbackImg.className = 'photo-backdrop';
  fallbackImg.src = cfg.media;
  fallbackImg.alt = cfg.alt;
  fallbackImg.loading = 'lazy';
  fallbackImg.decoding = 'async';

  const shaderCanvas = document.createElement('canvas');
  shaderCanvas.className = 'tears-shader-canvas';

  const scrim = document.createElement('div');
  scrim.className = 'beat-scrim';

  const beatsWrap = document.createElement('div');
  beatsWrap.className = 'tears-beats';

  const beatEls = cfg.beats.map((b, i) => {
    const p = document.createElement('p');
    p.className = 'prose-text tears-beat-line';
    if (i === 0) p.classList.add('is-active');
    p.dataset.mood = b.mood;
    p.textContent = b.text;
    beatsWrap.appendChild(p);
    return p;
  });

  sticky.append(fallbackImg, shaderCanvas, scrim, beatsWrap);
  section.appendChild(sticky);

  const shader = createQuadShader(shaderCanvas, riverVert, riverFrag);
  let texInfo = null;
  let active = false;
  let rafId = null;
  let currentBrightness = 0.0;
  let targetBrightness = 0.0;
  let currentGlint = 0.0;
  let targetGlint = 0.0;
  let activeBeatIdx = 0;

  if (shader) {
    const { gl } = shader;
    loadImageTexture(gl, cfg.media).then((res) => {
      texInfo = res;
      if (reducedMotion) renderRiver(0);
    });
  } else {
    shaderCanvas.remove();
  }

  function renderRiver(timeSec) {
    if (!shader || !texInfo) return;
    const { gl } = shader;
    const [w, h] = shader.resize();

    currentBrightness += (targetBrightness - currentBrightness) * 0.06;
    currentGlint += (targetGlint - currentGlint) * 0.06;

    gl.useProgram(shader.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texInfo.tex);
    gl.uniform1i(shader.uniform('u_riverTex'), 0);
    gl.uniform1f(shader.uniform('u_time'), timeSec);
    gl.uniform1f(shader.uniform('u_brightness'), currentBrightness);
    gl.uniform1f(shader.uniform('u_glint'), currentGlint);
    gl.uniform2f(shader.uniform('u_resolution'), w, h);
    gl.uniform2f(shader.uniform('u_texSize'), texInfo.width, texInfo.height);
    gl.uniform1f(shader.uniform('u_reducedMotion'), reducedMotion ? 1.0 : 0.0);
    shader.draw();
  }

  function loop(now) {
    if (!active || reducedMotion) {
      rafId = null;
      return;
    }
    renderRiver(now * 0.001);
    rafId = requestAnimationFrame(loop);
  }

  function setActiveBeat(idx) {
    const clamped = Math.max(0, Math.min(beatEls.length - 1, idx));
    if (clamped !== activeBeatIdx) {
      beatEls[activeBeatIdx].classList.remove('is-active');
      activeBeatIdx = clamped;
      beatEls[activeBeatIdx].classList.add('is-active');
    }

    const mood = cfg.beats[activeBeatIdx].mood;
    if (mood === 'brighten') {
      targetBrightness = 0.85;
      targetGlint = 0.0;
    } else if (mood === 'glint') {
      targetBrightness = 0.25;
      targetGlint = 1.0;
    } else if (mood === 'humour') {
      targetBrightness = 0.65;
      targetGlint = 0.2;
    } else {
      targetBrightness = 0.15;
      targetGlint = 0.0;
    }

    if (reducedMotion) {
      currentBrightness = targetBrightness;
      currentGlint = targetGlint;
      renderRiver(0);
    }
  }

  ScrollTrigger.create({
    trigger: section,
    start: 'top 70%',
    end: 'bottom 30%',
    onEnter: () => {
      active = true;
      sound?.crossfadeMusic('aaogeJabTum', 0.44, 2.2);
      sound?.setAmbient('rain', 0, 2.0);
      sound?.setAmbient('wind', 0.45, 2.0);
      sound?.setAmbient('waterfall', 0.25, 2.0);
      petals?.setDensity(5, 0.1);
      if (!reducedMotion && !rafId) rafId = requestAnimationFrame(loop);
    },
    onEnterBack: () => {
      active = true;
      sound?.crossfadeMusic('aaogeJabTum', 0.44, 2.0);
      if (!reducedMotion && !rafId) rafId = requestAnimationFrame(loop);
    },
    onLeave: () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    onLeaveBack: () => {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    onUpdate: (self) => {
      const idx = Math.min(
        beatEls.length - 1,
        Math.floor(self.progress * beatEls.length)
      );
      setActiveBeat(idx);
    },
  });

  return { section };
}
