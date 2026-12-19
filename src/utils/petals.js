/**
 * Soft-focus photographic bokeh falling petals (pale blush pink #E8C3C8).
 * Pre-renders a single high-res bokeh sprite offscreen so each frame only
 * executes cheap GPU-blitted drawImage calls (60fps-friendly on mobile).
 */

export class PetalField {
  constructor(canvas, reducedMotion = false) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: true });
    this.reducedMotion = reducedMotion;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.petals = [];
    this.targetCount = 0;
    this.active = false;
    this.rafId = null;
    this.lastTime = 0;
    this.windBias = 0.12;

    this.sprite = this.createBokehSprite(64);
    this.handleResize = this.resize.bind(this);
    window.addEventListener('resize', this.handleResize, { passive: true });
    this.resize();
  }

  createBokehSprite(size) {
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const oCtx = off.getContext('2d');
    const c = size / 2;
    const grad = oCtx.createRadialGradient(c, c, size * 0.04, c, c, c);
    grad.addColorStop(0, 'rgba(242, 214, 220, 1)');
    grad.addColorStop(0.52, 'rgba(232, 195, 200, 0.68)');
    grad.addColorStop(1, 'rgba(232, 195, 200, 0)');
    oCtx.fillStyle = grad;
    oCtx.beginPath();
    oCtx.arc(c, c, c, 0, Math.PI * 2);
    oCtx.fill();
    return off;
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width || window.innerWidth;
    this.height = rect.height || window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  start(initialCount = 5) {
    if (this.reducedMotion) return;
    this.active = true;
    this.setDensity(initialCount);
    if (!this.rafId) {
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  setDensity(count, windBias = 0.12) {
    if (this.reducedMotion) return;
    this.targetCount = count;
    this.windBias = windBias;
    while (this.petals.length < count) {
      this.petals.push(this.spawnPetal(true));
    }
  }

  spawnPetal(randomY = false) {
    const depth = 0.45 + Math.random() * 0.55;
    const rx = (6 + Math.random() * 7.5) * depth;
    const ry = rx * (0.55 + Math.random() * 0.25);
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -24 - Math.random() * 40,
      rx,
      ry,
      vy: (12 + Math.random() * 14) * depth,
      vx: (Math.random() - 0.35) * 6,
      phase: Math.random() * Math.PI * 2,
      freq: 0.45 + Math.random() * 0.55,
      rot: Math.random() * Math.PI,
      vRot: (Math.random() - 0.5) * 0.32,
      alpha: (0.16 + Math.random() * 0.22) * depth,
    };
  }

  loop(now) {
    if (!this.active || this.reducedMotion) {
      this.rafId = null;
      return;
    }

    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (let i = this.petals.length - 1; i >= 0; i--) {
      const p = this.petals[i];
      p.phase += p.freq * dt;
      p.y += p.vy * dt;
      p.x += (p.vx + Math.sin(p.phase) * 9 + this.windBias * 18) * dt;
      p.rot += p.vRot * dt;

      if (p.y > this.height + 32) {
        if (this.petals.length > this.targetCount) {
          this.petals.splice(i, 1);
          continue;
        } else {
          Object.assign(p, this.spawnPetal(false));
        }
      }

      if (p.x < -30) p.x = this.width + 20;
      if (p.x > this.width + 30) p.x = -20;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(this.sprite, -p.rx, -p.ry, p.rx * 2, p.ry * 2);
      ctx.restore();
    }

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  destroy() {
    this.active = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
  }
}
