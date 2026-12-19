import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createQuadShader, loadImageTexture } from '../utils/webgl.js';
import rainToSnowVert from '../../shaders/rainToSnow.vert?raw';
import rainToSnowFrag from '../../shaders/rainToSnow.frag?raw';

gsap.registerPlugin(ScrollTrigger);

function attachMistCanvas(wrap, reducedMotion) {
  if (reducedMotion) return null;
  const canvas = document.createElement('canvas');
  canvas.className = 'mist-canvas';
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const banks = Array.from({ length: 6 }, (_, i) => ({
    x: (i / 6) * 1.2 - 0.1,
    y: 0.25 + (i % 3) * 0.22,
    rx: 180 + Math.random() * 140,
    ry: 70 + Math.random() * 55,
    vx: 0.015 + Math.random() * 0.018,
    alpha: 0.07 + Math.random() * 0.06,
  }));
  let active = false;
  let raf = null;
  let last = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
    canvas.height = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function tick(now) {
    if (!active) { raf = null; return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    for (const b of banks) {
      b.x += b.vx * dt;
      if (b.x > 1.3) b.x = -0.35;
      const cx = b.x * w;
      const cy = b.y * h;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, b.ry / b.rx);
      const g = ctx.createRadialGradient(0, 0, 8, 0, 0, b.rx);
      g.addColorStop(0, `rgba(218, 226, 221, ${b.alpha})`);
      g.addColorStop(1, 'rgba(218, 226, 221, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, b.rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    raf = requestAnimationFrame(tick);
  }

  return {
    start() { if (!active) { active = true; last = performance.now(); raf = requestAnimationFrame(tick); } },
    stop() { active = false; if (raf) cancelAnimationFrame(raf); raf = null; },
  };
}

function attachRainCanvas(wrap, reducedMotion, intensity = 1.0) {
  if (reducedMotion) return null;
  const canvas = document.createElement('canvas');
  canvas.className = 'rain-canvas';
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const count = Math.round(70 * intensity);
  const drops = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random(),
    len: 14 + Math.random() * 24,
    speed: 1.15 + Math.random() * 0.9,
    alpha: (0.09 + Math.random() * 0.16) * Math.min(1.2, intensity),
  }));
  let active = false;
  let raf = null;
  let last = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
    canvas.height = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function tick(now) {
    if (!active) { raf = null; return; }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1;
    for (const d of drops) {
      d.y += d.speed * dt;
      d.x -= d.speed * 0.12 * dt;
      if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.1; }
      if (d.x < -0.05) d.x = 1.05;
      const px = d.x * w;
      const py = d.y * h;
      ctx.strokeStyle = `rgba(220, 230, 226, ${d.alpha})`;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - d.len * 0.14, py + d.len);
      ctx.stroke();
    }
    raf = requestAnimationFrame(tick);
  }

  return {
    start() { if (!active) { active = true; last = performance.now(); raf = requestAnimationFrame(tick); } },
    stop() { active = false; if (raf) cancelAnimationFrame(raf); raf = null; },
  };
}

function attachOptionalVideo(wrap, videoSrc, posterSrc) {
  if (!videoSrc) return null;
  const video = document.createElement('video');
  video.className = 'beat-video';
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = 'metadata';
  if (posterSrc) video.poster = posterSrc;
  video.style.opacity = '0';
  video.style.transition = 'opacity 0.9s ease';

  const source = document.createElement('source');
  source.src = videoSrc;
  source.type = 'video/mp4';
  video.appendChild(source);

  video.addEventListener('canplay', () => {
    video.style.opacity = '1';
    video.play().catch(() => {});
  }, { once: true });

  source.addEventListener('error', () => {
    video.remove();
  });

  wrap.appendChild(video);
  return video;
}

function attachSteamCanvas(wrap, reducedMotion) {
  if (reducedMotion) return;
  const canvas = document.createElement('canvas');
  canvas.className = 'steam-canvas';
  wrap.appendChild(canvas);
  const ctx = canvas.getContext('2d');
  const wisps = Array.from({ length: 7 }, (_, i) => ({
    x: 0.42 + (i - 3) * 0.045,
    y: 0.56 + Math.random() * 0.14,
    r: 26 + Math.random() * 28,
    vy: 0.035 + Math.random() * 0.025,
    phase: Math.random() * Math.PI * 2,
    alpha: 0.08 + Math.random() * 0.07,
  }));

  let active = false;
  let raf = null;
  let last = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function tick(now) {
    if (!active) {
      raf = null;
      return;
    }
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);

    for (const wisp of wisps) {
      wisp.y -= wisp.vy * dt;
      wisp.phase += dt * 0.9;
      if (wisp.y < 0.15) {
        wisp.y = 0.62;
        wisp.x = 0.44 + (Math.random() - 0.5) * 0.16;
      }
      const cx = (wisp.x + Math.sin(wisp.phase) * 0.03) * w;
      const cy = wisp.y * h;
      const fade = Math.sin(((0.64 - wisp.y) / 0.49) * Math.PI);
      const a = Math.max(0, wisp.alpha * fade);
      const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, wisp.r);
      g.addColorStop(0, `rgba(242, 239, 233, ${a})`);
      g.addColorStop(1, 'rgba(242, 239, 233, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, wisp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  return {
    start() {
      if (active) return;
      active = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    },
    stop() {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      raf = null;
    },
  };
}

export function createChapter3(content, { parent, sound, petals, reducedMotion }) {
  const section = document.createElement('section');
  section.className = 'chapter-landour';
  section.id = 'chapter-landour';
  parent?.appendChild(section);

  const beats = content.chapter3.beats;

  beats.forEach((beat) => {
    const article = document.createElement('article');
    article.className = 'landour-beat';
    if (beat.id === 'e-rain-dance' || beat.id === 'g-snowfall') {
      article.classList.add('landour-beat--tall');
    }
    article.dataset.beat = beat.id;

    const mediaWrap = document.createElement('div');
    mediaWrap.className = 'beat-media-wrap';

    // Handle snow transition WebGL shader for beat g
    if (beat.id === 'g-snowfall') {
      const fallbackImg = document.createElement('img');
      fallbackImg.className = 'beat-photo';
      fallbackImg.src = beat.snowMedia;
      fallbackImg.alt = beat.alt;
      fallbackImg.loading = 'lazy';
      fallbackImg.decoding = 'async';
      mediaWrap.appendChild(fallbackImg);

      const glCanvas = document.createElement('canvas');
      glCanvas.className = 'beat-shader-canvas';
      mediaWrap.appendChild(glCanvas);

      const shader = createQuadShader(glCanvas, rainToSnowVert, rainToSnowFrag);
      if (shader) {
        const { gl } = shader;
        let rainTexInfo = null;
        let snowTexInfo = null;
        let progress = reducedMotion ? 1.0 : 0.0;
        let active = false;
        let rafId = null;

        Promise.all([
          loadImageTexture(gl, beat.rainMedia),
          loadImageTexture(gl, beat.snowMedia),
        ]).then(([rainRes, snowRes]) => {
          rainTexInfo = rainRes;
          snowTexInfo = snowRes;
          if (reducedMotion) renderFrame(0);
        });

        function renderFrame(timeSec) {
          if (!rainTexInfo || !snowTexInfo) return;
          const [w, h] = shader.resize();
          gl.useProgram(shader.program);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, rainTexInfo.tex);
          gl.uniform1i(shader.uniform('u_rainTex'), 0);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, snowTexInfo.tex);
          gl.uniform1i(shader.uniform('u_snowTex'), 1);

          gl.uniform1f(shader.uniform('u_progress'), progress);
          gl.uniform1f(shader.uniform('u_time'), timeSec);
          gl.uniform2f(shader.uniform('u_resolution'), w, h);
          gl.uniform2f(shader.uniform('u_rainSize'), rainTexInfo.width, rainTexInfo.height);
          gl.uniform2f(shader.uniform('u_snowSize'), snowTexInfo.width, snowTexInfo.height);
          gl.uniform1f(shader.uniform('u_reducedMotion'), reducedMotion ? 1.0 : 0.0);

          shader.draw();
        }

        function loop(now) {
          if (!active || reducedMotion) {
            rafId = null;
            return;
          }
          renderFrame(now * 0.001);
          rafId = requestAnimationFrame(loop);
        }

        ScrollTrigger.create({
          trigger: article,
          start: 'top 80%',
          end: 'bottom 20%',
          onEnter: () => {
            active = true;
            if (!reducedMotion && !rafId) rafId = requestAnimationFrame(loop);
            sound?.setAmbient('rain', 0.25, 2.5);
            sound?.setAmbient('wind', 1.15, 2.5);
          },
          onEnterBack: () => {
            active = true;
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
            progress = Math.min(1, Math.max(0, self.progress * 1.25));
            if (reducedMotion) renderFrame(0);
          },
        });
      }
    } else {
      const img = document.createElement('img');
      img.className = 'beat-photo';
      img.src = beat.media;
      img.alt = beat.alt;
      img.loading = 'lazy';
      img.decoding = 'async';
      mediaWrap.appendChild(img);

      if (beat.video && !reducedMotion) {
        attachOptionalVideo(mediaWrap, beat.video, beat.media);
      }

      if (!reducedMotion) {
        gsap.fromTo(
          img,
          { scale: 1.0 },
          {
            scale: 1.07,
            ease: 'none',
            scrollTrigger: {
              trigger: article,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Beat a: drifting Landour mist veil
      if (beat.id === 'a-arrival') {
        const mist = attachMistCanvas(mediaWrap, reducedMotion);
        ScrollTrigger.create({
          trigger: article,
          start: 'top 80%',
          end: 'bottom 20%',
          onEnter: () => mist?.start(),
          onEnterBack: () => mist?.start(),
          onLeave: () => mist?.stop(),
          onLeaveBack: () => mist?.stop(),
        });
      }

      // Beat b: slow real-photo montage of rabbits, birds, blossom tree, cows
      if (beat.id === 'b-valley' && Array.isArray(beat.secondaryMedia) && beat.secondaryMedia.length > 0) {
        const layers = beat.secondaryMedia.map((item) => {
          const lImg = document.createElement('img');
          lImg.className = 'beat-photo valley-montage-layer';
          lImg.src = item.src;
          lImg.alt = item.alt;
          lImg.loading = 'lazy';
          lImg.decoding = 'async';
          mediaWrap.appendChild(lImg);
          return lImg;
        });

        let mIdx = -1;
        let mTimer = null;

        ScrollTrigger.create({
          trigger: article,
          start: 'top 65%',
          end: 'bottom 30%',
          onEnter: () => {
            if (reducedMotion) return;
            mTimer = setInterval(() => {
              if (mIdx >= 0) layers[mIdx].classList.remove('is-active');
              mIdx = (mIdx + 1) % (layers.length + 1) - 0;
              if (mIdx >= layers.length) mIdx = -1;
              if (mIdx >= 0) layers[mIdx].classList.add('is-active');
            }, 2400);
          },
          onLeave: () => {
            if (mTimer) clearInterval(mTimer);
            mTimer = null;
          },
          onLeaveBack: () => {
            if (mTimer) clearInterval(mTimer);
            mTimer = null;
          },
        });
      }

      // Beat c: chai steam & pale pink saree detail in breeze
      if (beat.id === 'c-chai') {
        const steam = attachSteamCanvas(mediaWrap, reducedMotion);
        if (beat.sareeDetailMedia) {
          const inset = document.createElement('div');
          inset.className = 'saree-breeze-inset';
          const sImg = document.createElement('img');
          sImg.src = beat.sareeDetailMedia;
          sImg.alt = 'Pale pink silk saree edge catching the morning breeze';
          sImg.loading = 'lazy';
          inset.appendChild(sImg);
          article.appendChild(inset);
        }
        ScrollTrigger.create({
          trigger: article,
          start: 'top 75%',
          end: 'bottom 25%',
          onEnter: () => steam?.start(),
          onEnterBack: () => steam?.start(),
          onLeave: () => steam?.stop(),
          onLeaveBack: () => steam?.stop(),
        });
      }

      // Beat d: subtle initial drizzle streaks; Beat e: full monsoon rain + kinetic fabric & rain motion
      if (beat.id === 'd-waiting-rain' || beat.id === 'e-rain-dance' || beat.id === 'f-peacock') {
        const rainAmt = beat.id === 'd-waiting-rain' ? 0.32 : beat.id === 'e-rain-dance' ? 1.15 : 0.65;
        const rainLayer = attachRainCanvas(mediaWrap, reducedMotion, rainAmt);
        ScrollTrigger.create({
          trigger: article,
          start: 'top 80%',
          end: 'bottom 20%',
          onEnter: () => rainLayer?.start(),
          onEnterBack: () => rainLayer?.start(),
          onLeave: () => rainLayer?.stop(),
          onLeaveBack: () => rainLayer?.stop(),
        });
      }

      // Beat e: subtle kinetic fabric & rain motion veil
      if (beat.id === 'e-rain-dance' && !reducedMotion) {
        const veil = document.createElement('div');
        veil.className = 'dance-fabric-veil';
        mediaWrap.appendChild(veil);
      }
    }

    const scrim = document.createElement('div');
    scrim.className = 'beat-scrim';
    mediaWrap.appendChild(scrim);

    const copy = document.createElement('div');
    copy.className = 'beat-copy';

    if (beat.cueTitle) {
      const cue = document.createElement('p');
      cue.className = 'song-cue-note';
      cue.textContent = beat.cueTitle;
      copy.appendChild(cue);
    }

    beat.captions.forEach((line) => {
      const p = document.createElement('p');
      p.className = 'prose-text';
      p.textContent = line;
      copy.appendChild(p);
    });

    // Optional pasted song lines at beat e (zero lyrics rendered unless user supplies them)
    if (beat.id === 'e-rain-dance') {
      const lineA = (beat.songLineA || []).filter((s) => s && s.trim().length > 0);
      if (lineA.length > 0) {
        const blockA = document.createElement('div');
        blockA.className = 'song-dedication';
        lineA.forEach((txt) => {
          const p = document.createElement('p');
          p.textContent = txt;
          blockA.appendChild(p);
        });
        copy.appendChild(blockA);
      }
      if (beat.songLineB && beat.songLineB.trim().length > 0) {
        const blockB = document.createElement('p');
        blockB.className = 'song-dedication';
        blockB.textContent = beat.songLineB;
        copy.appendChild(blockB);
      }
    }

    article.append(mediaWrap, copy);
    section.appendChild(article);

    // Beat audio & petal orchestration
    ScrollTrigger.create({
      trigger: article,
      start: 'top 55%',
      end: 'bottom 45%',
      onEnter: () => handleBeatAudio(beat.id, sound, petals),
      onEnterBack: () => handleBeatAudio(beat.id, sound, petals),
    });
  });

  return { section };
}

function handleBeatAudio(beatId, sound, petals) {
  if (!sound) return;
  switch (beatId) {
    case 'a-arrival':
      sound.crossfadeMusic('aaogeJabTum', 0.44, 2.2);
      sound.setAmbient('birdsong', 1.0, 2.0);
      sound.setAmbient('wind', 0.75, 2.0);
      sound.setAmbient('rain', 0, 1.5);
      petals?.setDensity(5, 0.12);
      break;
    case 'b-valley':
      sound.setAmbient('birdsong', 1.2, 1.8);
      petals?.setDensity(6, 0.14);
      break;
    case 'c-chai':
      sound.setAmbient('birdsong', 0.7, 1.8);
      petals?.setDensity(6, 0.16);
      break;
    case 'd-waiting-rain':
      sound.setAmbient('waterfall', 1.0, 2.2);
      sound.playCue('barsoReMegha', 0.34, 10000);
      petals?.setDensity(7, 0.22);
      break;
    case 'e-rain-dance':
      sound.setAmbient('waterfall', 0.65, 1.8);
      sound.setAmbient('rain', 1.35, 2.2);
      petals?.setDensity(14, 0.42);
      break;
    case 'f-peacock':
      sound.setAmbient('rain', 1.0, 1.8);
      petals?.setDensity(8, 0.18);
      break;
    case 'g-snowfall':
      sound.setAmbient('rain', 0.2, 2.4);
      sound.setAmbient('wind', 1.1, 2.4);
      petals?.setDensity(4, 0.08);
      break;
    default:
      break;
  }
}
