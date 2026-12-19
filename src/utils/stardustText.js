/**
 * Stardust-Coalescing Multilingual Typography Engine
 * Renders real shaped text via the browser's font & HarfBuzz shaping engine,
 * samples luminous pearl & blush-pink stardust micro-points from the exact
 * glyph silhouette, weaves them gently into crisp readable typography, holds,
 * and releases them upward like cherry-blossom embers.
 *
 * Zero spinning, zero orbiting, zero random detached single letters.
 */

const FONT_MAP = {
  telugu: '"Noto Serif Telugu", "Newsreader Variable", serif',
  tamil: '"Noto Serif Tamil", "Newsreader Variable", serif',
  kannada: '"Noto Serif Kannada", "Newsreader Variable", serif',
  malayalam: '"Noto Serif Malayalam", "Newsreader Variable", serif',
  devanagari: '"Noto Serif Devanagari Variable", "Noto Serif Devanagari", serif',
  bengali: '"Noto Serif Bengali", "Newsreader Variable", serif',
  urdu: '"Noto Nastaliq Urdu", "Noto Naskh Arabic", serif',
  arabic: '"Noto Naskh Arabic", serif',
  japanese: '"Noto Serif JP", serif',
  korean: '"Noto Serif KR", serif',
  chinese: '"Noto Serif SC", serif',
  cyrillic: '"Noto Serif", "Newsreader Variable", serif',
  serif: '"Newsreader Variable", "Newsreader", Georgia, serif',
};

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutSine(t) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

export class StardustTextStage {
  constructor(canvas, domTextEl, { reducedMotion = false } = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.domTextEl = domTextEl;
    this.reducedMotion = reducedMotion;

    this.offscreen = document.createElement('canvas');
    this.offCtx = this.offscreen.getContext('2d', { willReadFrequently: true });

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = 390;
    this.height = 360;

    this.particles = [];
    this.phase = 'idle'; // 'enter' | 'hold' | 'exit'
    this.phaseStartMs = 0;
    this.activeItem = null;
    this.rafId = null;
    this.running = false;
    this.onCycleDone = null;

    this.ENTER_MS = 950;
    this.HOLD_MS = 1450;
    this.EXIT_MS = 720;

    this.resize();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize, { passive: true });
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = Math.max(240, rect.width || window.innerWidth);
    this.height = Math.max(220, rect.height || 340);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  async showPhrase(item, { onCycleDone } = {}) {
    this.activeItem = item;
    this.onCycleDone = onCycleDone;

    // Apply exact native metadata to crisp DOM text element
    this.domTextEl.lang = item.code;
    this.domTextEl.dir = item.dir || 'ltr';
    this.domTextEl.dataset.font = item.font || 'serif';
    this.domTextEl.textContent = item.text;

    if (this.reducedMotion) {
      this.domTextEl.style.opacity = '1';
      this.domTextEl.style.transform = 'translateY(0)';
      this.ctx.clearRect(0, 0, this.width, this.height);
      return;
    }

    const fontCss = FONT_MAP[item.font] || FONT_MAP.serif;
    const isTallScript = item.font === 'urdu' || item.font === 'arabic' || item.font === 'devanagari';
    const fontSize = Math.round(
      Math.max(24, Math.min(this.width * (isTallScript ? 0.072 : 0.068), 44))
    );
    const weight = item.font === 'serif' ? 400 : 500;
    const style = item.font === 'serif' ? 'italic ' : '';
    const fontSpec = `${style}${weight} ${fontSize}px ${fontCss}`;

    this.domTextEl.style.fontSize = `${fontSize}px`;
    this.domTextEl.style.lineHeight = item.font === 'urdu' ? '1.9' : '1.42';

    try {
      await Promise.race([
        document.fonts.load(fontSpec, item.text),
        new Promise((r) => setTimeout(r, 350)),
      ]);
    } catch {}

    this._sampleGlyphParticles(item, fontSpec, fontSize);
    this.phase = 'enter';
    this.phaseStartMs = performance.now();
    this.domTextEl.style.opacity = '0';
    this.domTextEl.style.transform = 'translateY(3px)';
    this.startLoop();
  }

  triggerExit(onExitComplete) {
    if (this.reducedMotion) {
      onExitComplete?.();
      return;
    }
    this.onExitComplete = onExitComplete;
    if (this.phase !== 'exit') {
      this.phase = 'exit';
      this.phaseStartMs = performance.now();
    }
  }

  _sampleGlyphParticles(item, fontSpec, fontSize) {
    const w = Math.floor(this.width);
    const h = Math.floor(this.height);
    this.offscreen.width = w;
    this.offscreen.height = h;
    const oCtx = this.offCtx;

    oCtx.clearRect(0, 0, w, h);
    oCtx.font = fontSpec;
    oCtx.fillStyle = '#ffffff';
    oCtx.textAlign = 'center';
    oCtx.textBaseline = 'middle';
    if ('direction' in oCtx) {
      oCtx.direction = item.dir || 'ltr';
    }

    // Wrap phrase cleanly if wider than 86% of container
    const maxLineW = w * 0.86;
    const words = item.text.split(' ');
    const lines = [];
    let current = '';
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (oCtx.measureText(test).width > maxLineW && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);

    const lineH = fontSize * (item.font === 'urdu' ? 1.9 : 1.42);
    const startY = h / 2 - ((lines.length - 1) * lineH) / 2;
    lines.forEach((ln, idx) => {
      oCtx.fillText(ln, w / 2, startY + idx * lineH);
    });

    const imgData = oCtx.getImageData(0, 0, w, h).data;
    const step = w < 440 ? 2 : 3;
    const rawPts = [];

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const a = imgData[(y * w + x) * 4 + 3];
        if (a > 72) {
          rawPts.push({ x, y, a: a / 255 });
        }
      }
    }

    // Cap particle count smoothly around ~2200 for locked 60fps
    const maxPts = 2200;
    const stride = rawPts.length > maxPts ? rawPts.length / maxPts : 1;
    const isRtl = item.dir === 'rtl';

    this.particles = [];
    for (let i = 0; i < rawPts.length; i += stride) {
      const pt = rawPts[Math.floor(i)];
      const normX = pt.x / Math.max(1, w);
      const waveBias = isRtl ? 1.0 - normX : normX;

      // Breeze-like arrival offset from upper-right / canopy mist (no chaotic spin)
      const jitterX = (Math.random() - 0.5) * 34;
      const jitterY = (Math.random() - 0.5) * 28;
      const startX = pt.x + 36 + jitterX + (Math.random() * 28);
      const startY = pt.y - 42 + jitterY;

      // Upward blossom-ember exit into cherry tree canopy
      const exitX = pt.x + (Math.random() - 0.35) * 52;
      const exitY = pt.y - (38 + Math.random() * 76);

      const isBlush = Math.random() < 0.42;
      this.particles.push({
        tx: pt.x,
        ty: pt.y,
        sx: startX,
        sy: startY,
        ex: exitX,
        ey: exitY,
        delay: waveBias * 0.32 + Math.random() * 0.12,
        exitDelay: (1.0 - waveBias) * 0.22 + Math.random() * 0.14,
        size: 1.05 + Math.random() * 1.15,
        color: isBlush ? [232, 195, 200] : [242, 239, 233],
        baseAlpha: 0.55 + pt.a * 0.42,
        arcAmp: (Math.random() - 0.5) * 18,
      });
    }
  }

  startLoop() {
    if (this.running) return;
    this.running = true;
    const tick = (now) => {
      if (!this.running) {
        this.rafId = null;
        return;
      }
      this._render(now);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stopLoop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = null;
  }

  _render(now) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    const elapsed = now - this.phaseStartMs;

    if (this.phase === 'enter') {
      const tGlobal = Math.min(1, elapsed / this.ENTER_MS);

      // Draw coalescing stardust dots
      for (const p of this.particles) {
        const localT = Math.max(0, Math.min(1, (tGlobal - p.delay) / (1 - p.delay * 0.7)));
        if (localT <= 0) continue;
        const e = easeOutCubic(localT);
        const cx = p.sx + (p.tx - p.sx) * e;
        const cy = p.sy + (p.ty - p.sy) * e + Math.sin(localT * Math.PI) * p.arcAmp;

        // Fade particles smoothly out as real crisp text locks in near e -> 1
        const particleAlpha = p.baseAlpha * Math.sin(Math.min(1, localT * 1.05) * Math.PI * 0.85);
        if (particleAlpha <= 0.02) continue;

        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${particleAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, p.size * (1.25 - 0.35 * e), 0, Math.PI * 2);
        ctx.fill();
      }

      // Crossfade razor-sharp native serif text in cleanly as stardust lands
      const textFade = Math.max(0, Math.min(1, (tGlobal - 0.56) / 0.44));
      this.domTextEl.style.opacity = easeInOutSine(textFade).toFixed(3);
      this.domTextEl.style.transform = `translateY(${((1 - textFade) * 3).toFixed(2)}px)`;

      if (tGlobal >= 1) {
        this.phase = 'hold';
        this.phaseStartMs = now;
        this.domTextEl.style.opacity = '1';
        this.domTextEl.style.transform = 'translateY(0)';
      }
    } else if (this.phase === 'hold') {
      // Subtle ambient shimmer sparkles around the crisp held text
      const tHold = Math.min(1, elapsed / this.HOLD_MS);
      const shimmerAlpha = Math.sin(tHold * Math.PI) * 0.24;
      if (shimmerAlpha > 0.01) {
        for (let i = 0; i < this.particles.length; i += 14) {
          const p = this.particles[i];
          const pulse = 0.5 + 0.5 * Math.sin(elapsed * 0.004 + i);
          ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${(shimmerAlpha * pulse).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.tx, p.ty, p.size * 0.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (elapsed >= this.HOLD_MS) {
        this.phase = 'exit';
        this.phaseStartMs = now;
      }
    } else if (this.phase === 'exit') {
      const tExit = Math.min(1, elapsed / this.EXIT_MS);

      // Fade crisp text gently while embers drift upward into blossom canopy
      const textOut = Math.max(0, 1 - tExit * 2.1);
      this.domTextEl.style.opacity = textOut.toFixed(3);

      for (const p of this.particles) {
        const localT = Math.max(0, Math.min(1, (tExit - p.exitDelay * 0.5) / (1 - p.exitDelay * 0.35)));
        if (localT <= 0) continue;
        const e = easeInOutSine(localT);
        const cx = p.tx + (p.ex - p.tx) * e + Math.sin(localT * Math.PI * 1.4) * 6;
        const cy = p.ty + (p.ey - p.ty) * e;
        const alpha = p.baseAlpha * (1 - localT) * Math.min(1, localT * 4.0);
        if (alpha <= 0.015) continue;

        ctx.fillStyle = `rgba(${p.color[0]}, ${p.color[1]}, ${p.color[2]}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, p.size * (0.9 + 0.3 * (1 - localT)), 0, Math.PI * 2);
        ctx.fill();
      }

      if (tExit >= 1) {
        this.phase = 'idle';
        this.domTextEl.style.opacity = '0';
        const cb = this.onExitComplete || this.onCycleDone;
        this.onExitComplete = null;
        cb?.();
      }
    }
  }

  destroy() {
    this.stopLoop();
    window.removeEventListener('resize', this._onResize);
  }
}
