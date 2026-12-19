import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const DEVANAGARI_RE = /[\u0900-\u097F]/;
const TELUGU_RE = /[\u0C00-\u0C7F]/;
const TAMIL_RE = /[\u0B80-\u0BFF]/;
const KANNADA_RE = /[\u0C80-\u0CFF]/;
const MALAYALAM_RE = /[\u0D00-\u0D7F]/;

function fontFamilyForWord(word) {
  if (DEVANAGARI_RE.test(word)) return '"Noto Serif Devanagari Variable", "Noto Serif Devanagari", serif';
  if (TELUGU_RE.test(word)) return '"Noto Serif Telugu", "Newsreader Variable", serif';
  if (TAMIL_RE.test(word)) return '"Noto Serif Tamil", "Newsreader Variable", serif';
  if (KANNADA_RE.test(word)) return '"Noto Serif Kannada", "Newsreader Variable", serif';
  if (MALAYALAM_RE.test(word)) return '"Noto Serif Malayalam", "Newsreader Variable", serif';
  return '"Newsreader Variable", "Newsreader", Georgia, serif';
}

function tokenizeWholeWords(phrases) {
  const words = [];
  const segmenter =
    typeof Intl !== 'undefined' && Intl.Segmenter
      ? new Intl.Segmenter('en', { granularity: 'word' })
      : null;

  for (const phrase of phrases) {
    if (segmenter) {
      for (const seg of segmenter.segment(phrase)) {
        const w = seg.segment.trim();
        if (w && !/^[.,!?;:()]+$/.test(w)) words.push(w);
      }
    } else {
      for (const part of phrase.split(/\s+/)) {
        const w = part.trim();
        if (w) words.push(w);
      }
    }
  }
  return words.length ? words : ['Sakshi', 'Happy', 'Birthday'];
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${src}`));
    img.src = src;
  });
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutQuad(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * Chapter 6: Typographic Portrait Reveal ("bh.jpg" set in whole typeset words)
 */
export function createChapter6(content, { parent, sound, petals, reducedMotion, onReplay }) {
  const cfg = content.chapter6;
  const section = document.createElement('section');
  section.className = 'chapter-reveal';
  section.id = 'chapter-reveal';
  parent?.appendChild(section);

  const stage = document.createElement('div');
  stage.className = 'reveal-stage';

  const canvas = document.createElement('canvas');
  canvas.className = 'reveal-canvas';

  const photo = document.createElement('img');
  photo.className = 'reveal-photo';
  photo.alt = 'Sakshi holding a small rose bouquet';
  photo.decoding = 'async';

  const bloom = document.createElement('div');
  bloom.className = 'reveal-bloom';

  stage.append(canvas, photo, bloom);

  const finale = document.createElement('div');
  finale.className = 'reveal-finale';
  finale.innerHTML = `
    <h2 class="finale-heading"></h2>
    <p class="finale-closing"></p>
    <button type="button" class="replay-btn"></button>
  `;
  finale.querySelector('.finale-heading').textContent = cfg.finalHeading;
  finale.querySelector('.finale-closing').textContent = cfg.closingLine;
  const replayBtn = finale.querySelector('.replay-btn');
  replayBtn.textContent = cfg.replayLabel;
  replayBtn.addEventListener('click', () => {
    resetAndPlay(true);
    onReplay?.();
  });

  section.append(stage, finale);

  const ctx = canvas.getContext('2d', { alpha: true });
  const LOGICAL_W = 390;
  const LOGICAL_H = 610;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let layoutTokens = [];
  let dustPoints = [];
  let lineBaselines = [];
  let photoReady = false;
  let missingPhotoNotice = null;
  let animRaf = null;
  let started = false;
  let startTimeMs = 0;
  let dissolveTriggered = false;
  let dissolveStartSec = cfg.timings.holdEndSec; // 11s default, synced by Web Audio

  function setupCanvasSize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  setupCanvasSize();

  /**
   * Builds luminance + local contrast grid from reference photo (bh.jpg or test upload),
   * crops to an oval around face/hair/kurta/bouquet, and precomputes
   * whole-word horizontal line coordinates & variable font specs.
   */
  async function preparePortraitLayout(overrideSrc = null) {
    await document.fonts.ready;
    // Explicitly nudge variable font weights so Canvas2D never uses fallback
    await Promise.allSettled([
      document.fonts.load('200 10px "Newsreader Variable"'),
      document.fonts.load('500 10px "Newsreader Variable"'),
      document.fonts.load('800 10px "Newsreader Variable"'),
      document.fonts.load('400 10px "Noto Serif Devanagari Variable"'),
      document.fonts.load('700 10px "Noto Serif Devanagari Variable"'),
      document.fonts.load('400 10px "Noto Serif Telugu"'),
      document.fonts.load('400 10px "Noto Serif Tamil"'),
      document.fonts.load('400 10px "Noto Serif Kannada"'),
      document.fonts.load('400 10px "Noto Serif Malayalam"'),
    ]);

    const params = new URLSearchParams(window.location.search);
    const useDemo = params.get('demo') === '1';

    let img = null;
    const targetSrc = overrideSrc || cfg.referencePhoto;
    try {
      img = await loadImage(targetSrc);
      photo.src = targetSrc;
    } catch {
      if (!overrideSrc && useDemo) {
        try {
          const demoPath = '/assets/media/demo-portrait.jpg';
          img = await loadImage(demoPath);
          photo.src = demoPath;
        } catch {
          img = null;
        }
      }
    }

    if (!img) {
      missingPhotoNotice = 'Place bh.jpg in /assets/photos/bh.jpg for the portrait reveal.';
      drawMissingNotice();
      return;
    }

    photoReady = true;

    // Sample into offscreen grid matching LOGICAL_W x LOGICAL_H with cover-crop biased slightly left for bh.jpg
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = LOGICAL_W;
    sampleCanvas.height = LOGICAL_H;
    const sCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

    const imgAspect = img.naturalWidth / img.naturalHeight;
    const viewAspect = LOGICAL_W / LOGICAL_H;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;

    if (imgAspect > viewAspect) {
      sw = img.naturalHeight * viewAspect;
      // Slightly left-of-center bias to center Sakshi & rose bouquet
      sx = (img.naturalWidth - sw) * 0.36;
    } else {
      sh = img.naturalWidth / viewAspect;
      sy = (img.naturalHeight - sh) * 0.14;
    }

    sCtx.drawImage(img, sx, sy, sw, sh, 0, 0, LOGICAL_W, LOGICAL_H);
    const pixels = sCtx.getImageData(0, 0, LOGICAL_W, LOGICAL_H).data;

    // Pre-render cleanly vignette-masked 1:1 photo canvas (dropping wall switchboard & door edge)
    const alignedPhotoCanvas = document.createElement('canvas');
    alignedPhotoCanvas.width = LOGICAL_W * dpr;
    alignedPhotoCanvas.height = LOGICAL_H * dpr;
    const apCtx = alignedPhotoCanvas.getContext('2d');
    apCtx.scale(dpr, dpr);
    apCtx.save();
    apCtx.beginPath();
    apCtx.ellipse(LOGICAL_W * 0.48, LOGICAL_H * 0.50, LOGICAL_W * 0.41, LOGICAL_H * 0.42, 0, 0, Math.PI * 2);
    apCtx.clip();
    apCtx.drawImage(img, sx, sy, sw, sh, 0, 0, LOGICAL_W, LOGICAL_H);
    apCtx.restore();
    apCtx.save();
    apCtx.globalCompositeOperation = 'destination-in';
    apCtx.translate(LOGICAL_W * 0.48, LOGICAL_H * 0.50);
    apCtx.scale(1, (LOGICAL_H * 0.42) / (LOGICAL_W * 0.41));
    const maskGrad = apCtx.createRadialGradient(0, 0, LOGICAL_W * 0.21, 0, 0, LOGICAL_W * 0.41);
    maskGrad.addColorStop(0, 'rgba(0, 0, 0, 1)');
    maskGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.92)');
    maskGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    apCtx.fillStyle = maskGrad;
    apCtx.fillRect(-LOGICAL_W, -LOGICAL_H, LOGICAL_W * 2, LOGICAL_H * 2);
    apCtx.restore();
    photo._alignedCanvas = alignedPhotoCanvas;

    // Oval bounds around her face, hair, upper body and bouquet
    const ovalCx = LOGICAL_W * 0.48;
    const ovalCy = LOGICAL_H * 0.50;
    const ovalRx = LOGICAL_W * 0.42;
    const ovalRy = LOGICAL_H * 0.42;

    // Inner face bounding box (forms last during settle phase)
    const faceBox = {
      xMin: LOGICAL_W * 0.34,
      xMax: LOGICAL_W * 0.70,
      yMin: LOGICAL_H * 0.17,
      yMax: LOGICAL_H * 0.44,
    };

    // Pass 1: raw luminance inside oval for contrast normalization
    const lumRaw = new Float32Array(LOGICAL_W * LOGICAL_H);
    const hist = new Uint32Array(256);
    let insideCount = 0;

    for (let y = 0; y < LOGICAL_H; y++) {
      for (let x = 0; x < LOGICAL_W; x++) {
        const idx = y * LOGICAL_W + x;
        const p = idx * 4;
        const l = (0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2]) / 255;
        lumRaw[idx] = l;

        const nx = (x - ovalCx) / ovalRx;
        const ny = (y - ovalCy) / ovalRy;
        if (nx * nx + ny * ny <= 1.0) {
          hist[Math.min(255, Math.floor(l * 255))]++;
          insideCount++;
        }
      }
    }

    let acc = 0;
    let pLow = 0.08;
    let pHigh = 0.92;
    for (let i = 0; i < 256; i++) {
      acc += hist[i];
      if (acc >= insideCount * 0.04) {
        pLow = i / 255;
        break;
      }
    }
    acc = 0;
    for (let i = 255; i >= 0; i--) {
      acc += hist[i];
      if (acc >= insideCount * 0.04) {
        pHigh = i / 255;
        break;
      }
    }
    const lumSpan = Math.max(0.22, pHigh - pLow);

    // Helper: sample enhanced foreground luminance, contours, and photo RGB
    function samplePixel(x, y) {
      const ix = Math.max(1, Math.min(LOGICAL_W - 2, Math.round(x)));
      const iy = Math.max(1, Math.min(LOGICAL_H - 2, Math.round(y)));
      const idx = iy * LOGICAL_W + ix;

      const centerL = (lumRaw[idx] - pLow) / lumSpan;
      const gx = (lumRaw[idx + 1] - lumRaw[idx - 1]) / lumSpan;
      const gy = (lumRaw[idx + LOGICAL_W] - lumRaw[idx - LOGICAL_W]) / lumSpan;
      const edgeMag = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.75);
      const avgNeighbor =
        (lumRaw[idx - 1] + lumRaw[idx + 1] + lumRaw[idx - LOGICAL_W] + lumRaw[idx + LOGICAL_W]) * 0.25;
      const normNeighbor = (avgNeighbor - pLow) / lumSpan;

      const p = idx * 4;
      const r = pixels[p];
      const g = pixels[p + 1];
      const b = pixels[p + 2];

      // Drop plain grey background wall (especially top switchboard & side door/wall)
      // while strictly keeping warm skin, eyes/hair/kurta, white tassels & bouquet
      const uX = ix / LOGICAL_W;
      const uY = iy / LOGICAL_H;
      const chroma = Math.max(r, g, b) - Math.min(r, g, b);
      const inBouquetZone = uX >= 0.48 && uX <= 0.78 && uY >= 0.44 && uY <= 0.86;
      const inKurtaTasselZone = uX >= 0.20 && uX <= 0.56 && uY >= 0.34 && uY <= 0.88;
      const isFlatWall =
        (uY < 0.125) ||
        (uX > 0.79) ||
        (chroma < 18 && centerL > 0.43 && edgeMag < 0.16 && !inBouquetZone && !inKurtaTasselZone);

      const enhancedLum = Math.max(0, Math.min(1, centerL + 0.58 * (centerL - normNeighbor)));
      return {
        lum: enhancedLum,
        edgeMag,
        isWall: isFlatWall,
        r,
        g,
        b,
      };
    }

    const wordBank = tokenizeWholeWords(cfg.portraitPhrases);
    let wordCursor = 0;

    layoutTokens = [];
    dustPoints = [];
    lineBaselines = [];

    // Build micro glowing coordinate dots (like lilyBouquetWebGL) so facial contours read photorealistically
    for (let y = Math.round(ovalCy - ovalRy + 10); y <= Math.round(ovalCy + ovalRy - 8); y += 3.2) {
      for (let x = Math.round(ovalCx - ovalRx + 8); x <= Math.round(ovalCx + ovalRx - 8); x += 3.2) {
        const nx = (x - ovalCx) / ovalRx;
        const ny = (y - ovalCy) / ovalRy;
        const radial = Math.sqrt(nx * nx + ny * ny);
        if (radial >= 0.96) continue;
        const edgeFade = radial > 0.78 ? Math.max(0, 1 - (radial - 0.78) / 0.18) : 1.0;

        const jx = x + (Math.random() - 0.5) * 2.1;
        const jy = y + (Math.random() - 0.5) * 2.1;
        const s = samplePixel(jx, jy);
        if (s.isWall) continue;

        // Emphasize glowing skin highlights, rose, tassels, and crisp facial contours
        const toneEnergy = Math.max(s.lum * 0.85, s.edgeMag * 0.92, (1 - s.lum) * 0.34);
        if (toneEnergy < 0.14 && Math.random() > 0.35) continue;

        const pr = Math.min(255, Math.round(s.r * 1.15 + 30));
        const pg = Math.min(255, Math.round(s.g * 1.12 + 24));
        const pb = Math.min(255, Math.round(s.b * 1.10 + 22));
        const alpha = Math.min(0.9, (0.18 + toneEnergy * 0.65) * edgeFade);
        const radius = 0.7 + s.lum * 0.8 + s.edgeMag * 0.45;

        const ang = Math.random() * Math.PI * 2;
        const flyDist = 85 + Math.random() * 145;
        const rowRatio = clamp01((jy - (ovalCy - ovalRy)) / (2 * ovalRy));
        const isFace =
          jx >= faceBox.xMin && jx <= faceBox.xMax && jy >= faceBox.yMin && jy <= faceBox.yMax;

        dustPoints.push({
          x: jx,
          y: jy,
          startX: jx + Math.cos(ang) * flyDist,
          startY: jy + Math.sin(ang) * flyDist * 0.85 - 24,
          r: pr,
          g: pg,
          b: pb,
          alpha,
          radius,
          rowRatio,
          isFace,
          driftPhase: Math.random() * Math.PI * 2,
        });
      }
    }

    const lineSpacing = 5.3;
    const topY = Math.round(ovalCy - ovalRy + 12);
    const bottomY = Math.round(ovalCy + ovalRy - 10);

    let lineIdx = 0;
    for (let y = topY; y <= bottomY; y += lineSpacing) {
      const ny = (y - ovalCy) / ovalRy;
      if (Math.abs(ny) >= 0.96) continue;

      const halfChord = ovalRx * Math.sqrt(Math.max(0, 1 - ny * ny));
      const rowLeft = ovalCx - halfChord;
      const rowRight = ovalCx + halfChord;

      lineBaselines.push(y);

      let x = rowLeft;
      let attempts = 0;

      while (x < rowRight - 10 && attempts < 140) {
        attempts++;

        const s = samplePixel(x + 6, y - 2);
        if (s.isWall) {
          x += 7;
          continue;
        }

        const nx = (x + 6 - ovalCx) / ovalRx;
        const radial = Math.sqrt(nx * nx + ny * ny);
        const ovalEdgeAlpha = radial > 0.78 ? Math.max(0, 1 - (radial - 0.78) / 0.18) : 1.0;
        if (ovalEdgeAlpha <= 0.05) {
          x += 6;
          continue;
        }

        // On dark void #090C0A: bright facial/flower tones shine slightly bolder; shadow hair whispers softly
        const lightCurve = Math.pow(s.lum, 1.05);
        const weight = Math.round((300 + lightCurve * 500) / 50) * 50;
        const fontSize = 4.6 + lightCurve * 3.7 + s.edgeMag * 0.6;

        const remaining = rowRight - x;
        let chosen = null;
        let chosenWidth = 0;
        let chosenFamily = '';

        for (let k = 0; k < Math.min(wordBank.length, 24); k++) {
          const candidate = wordBank[(wordCursor + k) % wordBank.length];
          const isSouth400Only =
            TELUGU_RE.test(candidate) ||
            TAMIL_RE.test(candidate) ||
            KANNADA_RE.test(candidate) ||
            MALAYALAM_RE.test(candidate);
          if (isSouth400Only && lightCurve < 0.35) continue;

          const fam = fontFamilyForWord(candidate);
          ctx.font = `${weight} ${fontSize.toFixed(1)}px ${fam}`;
          const m = ctx.measureText(candidate);
          if (m.width <= remaining - 2) {
            chosen = candidate;
            chosenWidth = m.width;
            chosenFamily = fam;
            wordCursor = (wordCursor + k + 1) % wordBank.length;
            break;
          }
        }

        if (!chosen) {
          x += 8;
          continue;
        }

        const midSample = samplePixel(x + chosenWidth * 0.5, y - 2);
        if (midSample.isWall) {
          x += 7;
          continue;
        }
        const midLight = Math.pow(midSample.lum, 1.05);
        const finalWeight = Math.round((300 + midLight * 500) / 50) * 50;
        const finalSize = 4.6 + midLight * 3.7 + midSample.edgeMag * 0.6;
        const finalFontSpec = `${finalWeight} ${finalSize.toFixed(1)}px ${chosenFamily}`;
        ctx.font = finalFontSpec;
        const finalWidth = ctx.measureText(chosen).width;
        if (x + finalWidth > rowRight) {
          break;
        }

        // True portrait RGB lifted warm onto obsidian void (#090C0A)
        const tr = Math.min(255, Math.round(midSample.r * 1.16 + 38));
        const tg = Math.min(255, Math.round(midSample.g * 1.10 + 30));
        const tb = Math.min(255, Math.round(midSample.b * 1.08 + 28));
        const wordAlpha = (0.28 + midLight * 0.68) * ovalEdgeAlpha;

        const isFaceRegion =
          x + finalWidth * 0.5 >= faceBox.xMin &&
          x + finalWidth * 0.5 <= faceBox.xMax &&
          y >= faceBox.yMin &&
          y <= faceBox.yMax;

        const angle = Math.random() * Math.PI * 2;
        const spread = 80 + Math.random() * 140;

        layoutTokens.push({
          word: chosen,
          x,
          y,
          lineIdx,
          isFaceRegion,
          fontSpec: finalFontSpec,
          r: tr,
          g: tg,
          b: tb,
          alpha: wordAlpha,
          startX: x + Math.cos(angle) * spread,
          startY: y + Math.sin(angle) * spread * 0.8 - 28,
          driftPhase: Math.random() * Math.PI * 2,
        });

        x += finalWidth + 2.2;
      }

      lineIdx++;
    }

    if (reducedMotion) {
      drawSettledStatic();
    }
  }

  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function drawMissingNotice() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    ctx.fillStyle = '#98a89e';
    ctx.font = 'italic 300 15px "Newsreader", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(missingPhotoNotice, LOGICAL_W / 2, LOGICAL_H / 2);
    ctx.textAlign = 'left';
  }

  function drawSettledStatic() {
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
    for (const d of dustPoints) {
      ctx.fillStyle = `rgba(${d.r}, ${d.g}, ${d.b}, ${(d.alpha * 0.78).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const tok of layoutTokens) {
      ctx.font = tok.fontSpec;
      ctx.fillStyle = `rgba(${tok.r}, ${tok.g}, ${tok.b}, ${tok.alpha.toFixed(3)})`;
      ctx.fillText(tok.word, tok.x, tok.y);
    }
    finale.classList.add('is-visible');
    photo.style.opacity = '0';
  }

  function renderTimeline(nowMs) {
    const elapsed = (nowMs - startTimeMs) / 1000;
    const T = cfg.timings;
    const totalLines = Math.max(1, lineBaselines.length);

    // 11.4–14.2s: Dissolve into real 1:1 aligned photo
    const dissolveStart = dissolveTriggered ? dissolveStartSec : 999;
    const dissolveProgress = dissolveTriggered
      ? Math.min(1, Math.max(0, (elapsed - dissolveStart) / 2.8))
      : 0;

    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    // Subtle soft aura glow behind Sakshi's stardust-word portrait on pure #090C0A
    const auraAlpha = Math.min(1, elapsed / 1.4) * (1 - easeInOutQuad(dissolveProgress));
    if (auraAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = auraAlpha;
      const g = ctx.createRadialGradient(
        LOGICAL_W * 0.48, LOGICAL_H * 0.46, 16,
        LOGICAL_W * 0.48, LOGICAL_H * 0.48, LOGICAL_W * 0.48
      );
      g.addColorStop(0, 'rgba(232, 195, 200, 0.08)');
      g.addColorStop(0.6, 'rgba(212, 191, 168, 0.03)');
      g.addColorStop(1, 'rgba(9, 12, 10, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
      ctx.restore();
    }

    if (dissolveTriggered && photo._alignedCanvas && dissolveProgress > 0.01) {
      ctx.save();
      ctx.globalAlpha = easeInOutQuad(dissolveProgress);
      ctx.drawImage(photo._alignedCanvas, 0, 0, LOGICAL_W, LOGICAL_H);
      ctx.restore();
    }

    // Glowing stardust coordinates + coordinated whole words flying in like Lily bouquet
    const typeFadeOut = 1 - easeInOutQuad(dissolveProgress);
    if (typeFadeOut > 0.01) {
      ctx.save();
      ctx.globalAlpha = typeFadeOut;

      // Slim blush baseline sweep line during settle phase (2s -> 7.8s)
      if (elapsed >= T.cloudDriftSec && elapsed <= T.settleEndSec - 1.0) {
        const sweepP = Math.min(1, (elapsed - T.cloudDriftSec) / (T.settleEndSec - T.cloudDriftSec - 1.2));
        const guideIdx = Math.min(totalLines - 1, Math.floor(sweepP * totalLines));
        const guideY = lineBaselines[guideIdx];
        if (guideY !== undefined) {
          ctx.strokeStyle = 'rgba(232, 195, 200, 0.28)';
          ctx.lineWidth = 0.75;
          ctx.beginPath();
          ctx.moveTo(36, guideY + 2);
          ctx.lineTo(LOGICAL_W - 36, guideY + 2);
          ctx.stroke();
        }
      }

      // Layer 1: Micro stardust coordinates tracing exact portrait realism
      for (const d of dustPoints) {
        const dStart = d.isFace ? 4.4 + d.rowRatio * 2.4 : 1.0 + d.rowRatio * 4.2;
        const p = clamp01((elapsed - dStart) / 1.45);
        const e = easeOutCubic(p);
        let curX = d.startX + (d.x - d.startX) * e;
        let curY = d.startY + (d.y - d.startY) * e;
        if (p < 0.05) {
          curX += Math.sin(elapsed * 0.9 + d.driftPhase) * 6;
          curY += Math.cos(elapsed * 0.75 + d.driftPhase) * 4;
        }
        // Golden blush ember tint while flying -> Sakshi photo RGB when settled (like lilyBouquetWebGL!)
        const goldMix = 1 - Math.pow(e, 1.3);
        const cr = Math.round(d.r * (1 - goldMix) + 244 * goldMix);
        const cg = Math.round(d.g * (1 - goldMix) + 206 * goldMix);
        const cb = Math.round(d.b * (1 - goldMix) + 186 * goldMix);
        const ca = d.alpha * (0.28 + 0.56 * e) * typeFadeOut;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${ca.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(curX, curY, d.radius * (1.25 - 0.25 * e), 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 2: Coordinated colored whole words homing top-to-bottom into their coordinates
      for (const tok of layoutTokens) {
        const rowRatio = tok.lineIdx / totalLines;
        const tokenStart = tok.isFaceRegion
          ? 4.8 + rowRatio * 2.4
          : T.cloudDriftSec + rowRatio * 4.0;
        const tokenDur = 1.45;

        let curX = tok.startX;
        let curY = tok.startY;
        let e = 0;
        let aScale = 0.24;

        if (elapsed < tokenStart) {
          const driftT = elapsed * 0.8 + tok.driftPhase;
          curX += Math.sin(driftT) * 7;
          curY += Math.cos(driftT * 0.75) * 5;
          aScale = Math.min(0.28, elapsed * 0.22);
        } else {
          const p = Math.min(1, (elapsed - tokenStart) / tokenDur);
          e = easeOutCubic(p);
          curX = tok.startX + (tok.x - tok.startX) * e;
          curY = tok.startY + (tok.y - tok.startY) * e;
          aScale = 0.28 + 0.72 * e;
        }

        const goldMix = 1 - Math.pow(e, 1.4);
        const cr = Math.round(tok.r * (1 - goldMix) + 245 * goldMix);
        const cg = Math.round(tok.g * (1 - goldMix) + 210 * goldMix);
        const cb = Math.round(tok.b * (1 - goldMix) + 194 * goldMix);

        ctx.font = tok.fontSpec;
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(tok.alpha * aScale * typeFadeOut).toFixed(3)})`;
        ctx.fillText(tok.word, curX, curY);
      }
      ctx.restore();
    }

    // Soft warm light bloom peak around mid-dissolve (0px aligned photo already drawn on canvas)
    if (dissolveTriggered) {
      const bloomBell = Math.sin(dissolveProgress * Math.PI);
      bloom.style.opacity = (bloomBell * 0.78).toFixed(3);
      photo.style.opacity = '0';
    }

    // 14s+: Final wish fades in
    if (dissolveTriggered && dissolveProgress >= 0.82) {
      finale.classList.add('is-visible');
    }

    if (!dissolveTriggered || dissolveProgress < 1 || elapsed < T.totalSec + 0.5) {
      animRaf = requestAnimationFrame(renderTimeline);
    } else {
      animRaf = null;
    }
  }

  function startRevealSequence() {
    if (!photoReady) return;
    if (reducedMotion) {
      drawSettledStatic();
      return;
    }
    if (animRaf) cancelAnimationFrame(animRaf);
    startTimeMs = performance.now();
    dissolveTriggered = false;
    photo.style.opacity = '0';
    bloom.style.opacity = '0';
    finale.classList.remove('is-visible');

    // Start Dream Girl audio and lift petals softly
    sound?.crossfadeMusic('dreamGirl', 0.52, 2.2);
    petals?.setDensity(11, 0.14);

    // Sync dissolve to Web Audio beat/phrase cue around 11s
    const cueTarget = content.audio?.tracks?.dreamGirl?.dissolveCueSec || cfg.timings.holdEndSec;
    sound?.waitForRevealDissolveCue(cueTarget, () => {
      dissolveTriggered = true;
      dissolveStartSec = (performance.now() - startTimeMs) / 1000;
    });
    // Safety fallback if sound is muted/unstarted
    if (!sound || !sound.unlocked) {
      setTimeout(() => {
        if (!dissolveTriggered) {
          dissolveTriggered = true;
          dissolveStartSec = (performance.now() - startTimeMs) / 1000;
        }
      }, cueTarget * 1000);
    }

    animRaf = requestAnimationFrame(renderTimeline);
  }

  function resetAndPlay(scrollToTop = false) {
    started = false;
    dissolveTriggered = false;
    if (animRaf) cancelAnimationFrame(animRaf);
    animRaf = null;
    photo.style.opacity = '0';
    bloom.style.opacity = '0';
    finale.classList.remove('is-visible');
    if (scrollToTop) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }

  const readyPromise = preparePortraitLayout();

  ScrollTrigger.create({
    trigger: section,
    start: 'top 55%',
    onEnter: () => {
      if (started) return;
      started = true;
      readyPromise.then(() => startRevealSequence());
    },
  });

  async function updateReferencePhoto(nextSrc, { autoStart = false } = {}) {
    started = false;
    dissolveTriggered = false;
    if (animRaf) cancelAnimationFrame(animRaf);
    animRaf = null;
    photo.style.opacity = '0';
    bloom.style.opacity = '0';
    finale.classList.remove('is-visible');
    await preparePortraitLayout(nextSrc);
    if (autoStart) {
      started = true;
      startRevealSequence();
    }
  }

  return { section, readyPromise, startRevealSequence, updateReferencePhoto };
}
