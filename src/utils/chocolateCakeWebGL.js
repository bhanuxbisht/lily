/**
 * 3D Coordinate Belgian Chocolate Birthday Cake (Pure WebGL Point Sculpture)
 * Built completely from 3D mathematical coordinates matching lilyBouquetWebGL.js:
 * - Dense velvety Belgian dark chocolate tiers with glossy wavy ganache drips,
 *   chocolate shavings/curls, blush-pink buttercream swirls, and porcelain pedestal
 * - 7 slender candles with flickering 3D particle flames & dynamic candlelight
 * - Automatic 5s wish countdown -> blowOut() breeze + curling silver smoke
 * - Realistic 3D wedge slice cut animation revealing layered chocolate sponge,
 *   ganache, and pale-blush cream filling inside both cake & separated slice
 * - Soft stardust dissolve transition straight into the 22-language wishes
 */

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3.0 - Math.sqrt(5.0));

const SLICE_A0 = 0.28;
const SLICE_A1 = 0.96;
const SLICE_MID = (SLICE_A0 + SLICE_A1) * 0.5;

const C = {
  STAND_LIGHT: [196 / 255, 188 / 255, 180 / 255],
  STAND_DARK: [96 / 255, 88 / 255, 82 / 255],
  GANACHE_DARK: [26 / 255, 12 / 255, 8 / 255],
  GANACHE_RICH: [72 / 255, 36 / 255, 22 / 255],
  GANACHE_HIGH: [132 / 255, 76 / 255, 50 / 255],
  SPONGE_COCOA: [96 / 255, 48 / 255, 30 / 255],
  SPONGE_CRUMB: [58 / 255, 27 / 255, 17 / 255],
  CREAM_BLUSH: [248 / 255, 210 / 255, 218 / 255],
  CREAM_DARK: [188 / 255, 114 / 255, 126 / 255],
  CURL_CHOC: [104 / 255, 54 / 255, 35 / 255],
  GOLD_LEAF: [224 / 255, 186 / 255, 118 / 255],
  CANDLE_WAX: [248 / 255, 240 / 255, 228 / 255],
  CANDLE_STRIPE: [232 / 255, 178 / 255, 188 / 255],
  FLAME_CORE: [1.0, 250 / 255, 220 / 255],
  FLAME_MID: [1.0, 176 / 255, 58 / 255],
  FLAME_OUT: [234 / 255, 82 / 255, 28 / 255],
};

function makeRng(seed = 23) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(lo, hi, x) {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
}

function mix3(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function norm3(v) {
  const len = Math.hypot(v[0], v[1], v[2]) || 1e-8;
  return [v[0] / len, v[1] / len, v[2] / len];
}

function inSliceAngle(ang) {
  const a = ((ang % TAU) + TAU) % TAU;
  return a >= SLICE_A0 && a <= SLICE_A1;
}

function generateCakeGeometry(denseScale = 1.0) {
  const rng = makeRng(31);
  const pts = [];

  // mat: 1=stand, 2=ganache/drips, 3=curls/berries, 4=blush-rosette, 5=candle, 6=flame, 7=smoke, 8=interior-sponge
  function push(pos, nrm, col, mat, { isSlice = 0, isInterior = 0, extra = 0, candleIdx = -1 } = {}) {
    pts.push({ pos, nrm, col, mat, isSlice, isInterior, extra, candleIdx });
  }

  // 1. Porcelain Cake Stand (outer rim outside cake base + pedestal starting cleanly below plate)
  const standA = Math.round(200 * denseScale);
  const standRimR = Math.round(14 * denseScale);
  for (let ir = 0; ir < standRimR; ir++) {
    const u = ir / (standRimR - 1);
    const rad = 1.60 + u * 0.38;
    for (let ia = 0; ia < standA; ia++) {
      const a = (TAU * ia) / standA + (rng() - 0.5) * (TAU / standA) * 0.7;
      const lip = smoothstep(0.42, 1.0, u) * 0.075 + Math.sin(a * 24) * 0.01 * smoothstep(0.7, 1.0, u);
      const y = -1.62 + lip;
      const col = mix3(C.STAND_DARK, C.STAND_LIGHT, 0.38 + 0.55 * u);
      push([rad * Math.cos(a), y, rad * Math.sin(a)], norm3([Math.cos(a) * 0.3, 0.95, Math.sin(a) * 0.3]), col, 1);
    }
  }
  const stemH = Math.round(32 * denseScale);
  const stemA = Math.round(84 * denseScale);
  for (let ih = 0; ih < stemH; ih++) {
    const t = ih / (stemH - 1);
    const y = -1.78 - t * 1.08;
    const rad = 0.34 + 0.12 * Math.pow(Math.cos(t * Math.PI * 1.35), 2) + 0.88 * Math.pow(smoothstep(0.62, 1.0, t), 1.4);
    for (let ia = 0; ia < stemA; ia++) {
      const a = (TAU * ia) / stemA + (rng() - 0.5) * (TAU / stemA) * 0.7;
      const col = mix3(C.STAND_DARK, C.STAND_LIGHT, 0.28 + 0.52 * (1 - t));
      push([rad * Math.cos(a), y, rad * Math.sin(a)], norm3([Math.cos(a), 0.22, Math.sin(a)]), col, 1);
    }
  }

  // 2. Three Rich Belgian Chocolate Tiers + Thick Glossy Ganache Drips
  const tiers = [
    { r: 1.56, y0: -1.58, y1: -0.58, drips: 16, phase: 0.35 },
    { r: 1.12, y0: -0.58, y1: 0.28, drips: 13, phase: 1.2 },
    { r: 0.74, y0: 0.28, y1: 1.02, drips: 10, phase: 2.1 },
  ];

  tiers.forEach((tier, tIdx) => {
    const h = tier.y1 - tier.y0;
    const nCirc = Math.round(tier.r * 195 * denseScale);
    const nVert = Math.round(h * 66 * denseScale);

    // Outer ganache wall + thick cascading drips (organic jitter eliminates grid moire)
    for (let iv = 0; iv < nVert; iv++) {
      const vBase = iv / (nVert - 1);
      for (let ia = 0; ia < nCirc; ia++) {
        const a = (TAU * ia) / nCirc + (rng() - 0.5) * (TAU / nCirc) * 0.85;
        const v = clamp(vBase + (rng() - 0.5) * (0.8 / nVert), 0, 1);
        const y = tier.y0 + v * h;
        const bevel = 1.0 - 0.025 * Math.pow(smoothstep(0.92, 1.0, v), 2);
        const dripWave =
          0.5 +
          0.5 * Math.sin(a * tier.drips + tier.phase) * 0.75 +
          0.25 * Math.cos(a * (tier.drips * 2 - 1) - 0.6);
        const dripReach = 0.20 + 0.46 * Math.pow(clamp(dripWave, 0, 1), 1.5);
        const isDrip = 1.0 - v <= dripReach;
        const dripThick = isDrip ? 0.028 * smoothstep(dripReach, dripReach - 0.07, 1.0 - v) : 0;
        const rad = tier.r * bevel + dripThick;
        const x = rad * Math.cos(a);
        const z = rad * Math.sin(a);
        const nrm = norm3([Math.cos(a), isDrip ? 0.14 : 0.0, Math.sin(a)]);

        let col;
        if (isDrip) {
          col = mix3(C.GANACHE_DARK, C.GANACHE_HIGH, 0.22 + 0.42 * (1 - v));
        } else {
          const grain = 0.5 + 0.5 * Math.sin(a * 38 + v * 26);
          col = mix3(C.GANACHE_DARK, C.GANACHE_RICH, 0.35 + 0.45 * v + 0.15 * grain);
        }

        push([x, y, z], nrm, col, 2, {
          isSlice: inSliceAngle(a) ? 1 : 0,
        });
      }
    }

    // Top ganache deck of each tier (full disc with organic concentric jitter)
    const innerR = tIdx < 2 ? tiers[tIdx + 1].r * 0.88 : 0.02;
    const nTopR = Math.round((tier.r - innerR) * 58 * denseScale);
    for (let ir = 0; ir < nTopR; ir++) {
      const u = (ir + (rng() - 0.5) * 0.6) / Math.max(1, nTopR - 1);
      const rad = clamp(innerR + u * (tier.r * 0.99 - innerR), 0.02, tier.r * 0.995);
      const ringA = Math.max(30, Math.round(rad * 165 * denseScale));
      for (let ia = 0; ia < ringA; ia++) {
        const a = (TAU * ia) / ringA + (rng() - 0.5) * (TAU / ringA) * 0.85;
        const swirl = 0.5 + 0.5 * Math.sin(rad * 18 + a * 3);
        const col = mix3(C.GANACHE_DARK, C.GANACHE_HIGH, 0.35 + 0.42 * swirl);
        push([rad * Math.cos(a), tier.y1 + 0.008 * swirl, rad * Math.sin(a)], [0, 1, 0], col, 2, {
          isSlice: inSliceAngle(a) ? 1 : 0,
        });
      }
    }

    // Piped Blush-Pink & Mocha Rosettes around tier seams
    const rosCount = tIdx === 0 ? 18 : tIdx === 1 ? 14 : 11;
    const seamR = tIdx < 2 ? tiers[tIdx + 1].r + 0.09 : tier.r - 0.11;
    const seamY = tier.y1 + 0.045;
    for (let k = 0; k < rosCount; k++) {
      const baseA = (TAU * k) / rosCount;
      const cx = seamR * Math.cos(baseA);
      const cz = seamR * Math.sin(baseA);
      const isBlush = k % 2 === 0;
      const light = isBlush ? C.CREAM_BLUSH : C.GANACHE_HIGH;
      const dark = isBlush ? C.CREAM_DARK : C.GANACHE_DARK;
      const rPts = Math.round(38 * denseScale);
      for (let ip = 0; ip < rPts; ip++) {
        const t = ip / rPts;
        const sa = GOLDEN * ip * 2.5 + baseA;
        const sr = 0.015 + 0.075 * Math.sqrt(t);
        const sy = seamY + 0.055 * (1 - t);
        push([cx + sr * Math.cos(sa), sy, cz + sr * Math.sin(sa)], norm3([Math.cos(sa) * 0.6, 0.8, Math.sin(sa) * 0.6]), mix3(dark, light, 0.25 + 0.75 * (1 - t)), 4, {
          isSlice: inSliceAngle(baseA) ? 1 : 0,
        });
      }
    }
  });

  // 3. Interior Cross-Section Faces along the cut wedge (a = SLICE_A0 & SLICE_A1)
  // Both sides of the cut: one stays on cake (isSlice = 0), one moves with wedge (isSlice = 1)!
  const totalCakeH = 1.02 - (-1.58);
  const nCutR = Math.round(54 * denseScale);
  const nCutY = Math.round(78 * denseScale);

  for (const cutAng of [SLICE_A0, SLICE_A1]) {
    const dirX = Math.cos(cutAng);
    const dirZ = Math.sin(cutAng);
    const nrmSign = cutAng === SLICE_A0 ? -1 : 1;
    const faceNrmCake = norm3([-dirZ * nrmSign, 0, dirX * nrmSign]);
    const faceNrmSlice = norm3([dirZ * nrmSign, 0, -dirX * nrmSign]);

    for (let iy = 0; iy < nCutY; iy++) {
      const fy = iy / (nCutY - 1);
      const y = -1.58 + fy * totalCakeH;
      let maxR = 1.56;
      if (y > 0.28) maxR = 0.74;
      else if (y > -0.58) maxR = 1.12;

      // Multi-layered cake interior bands: sponge + dark ganache + bright pale-blush cream
      const layerPhase = ((y + 1.58) / 0.30) % 1.0;
      let col;
      if (layerPhase < 0.14) {
        col = C.GANACHE_DARK;
      } else if (layerPhase < 0.34) {
        col = mix3(C.CREAM_DARK, C.CREAM_BLUSH, 0.92);
      } else {
        const crumb = rng() * 0.55;
        col = mix3(C.SPONGE_CRUMB, C.SPONGE_COCOA, 0.35 + crumb);
      }

      for (let ir = 0; ir < nCutR; ir++) {
        const r = (ir / (nCutR - 1)) * maxR * 0.99;
        const px = r * dirX + (rng() - 0.5) * 0.012;
        const pz = r * dirZ + (rng() - 0.5) * 0.012;
        push([px, y, pz], faceNrmCake, col, 8, { isSlice: 0, isInterior: 1 });
        push([px, y, pz], faceNrmSlice, col, 8, { isSlice: 1, isInterior: 1 });
      }
    }
  }

  // 4. Rolled Belgian Chocolate Curls & Subtle Gold Leaf Flakes on Top Tier
  const topY = 1.04;
  for (let c = 0; c < 14; c++) {
    const rad = 0.14 + rng() * 0.24;
    const ang = (TAU * c) / 14 + rng() * 0.25;
    const cx = rad * Math.cos(ang);
    const cz = rad * Math.sin(ang);
    const spin = rng() * TAU;
    for (let is = 0; is < 10; is++) {
      const s = is / 9;
      const ca = spin + s * Math.PI * 1.8;
      const cr = 0.042 * (1 - 0.35 * s);
      for (let iv = -2; iv <= 2; iv++) {
        const v = iv / 2;
        const px = cx + cr * Math.cos(ca) + v * 0.036 * Math.sin(ang);
        const py = topY + 0.04 + cr * Math.sin(ca) + 0.035 * s;
        const pz = cz + cr * Math.sin(ca) * 0.6 + v * 0.036 * Math.cos(ang);
        push([px, py, pz], norm3([Math.cos(ca), 0.7, Math.sin(ca)]), mix3(C.GANACHE_DARK, C.CURL_CHOC, 0.45 + 0.55 * Math.abs(v)), 3, {
          isSlice: inSliceAngle(ang) ? 1 : 0,
        });
      }
    }
  }
  for (let g = 0; g < 18; g++) {
    const ga = rng() * TAU;
    const gr = 0.12 + rng() * 0.52;
    push([gr * Math.cos(ga), topY + 0.03, gr * Math.sin(ga)], [0, 1, 0], C.GOLD_LEAF, 3, {
      isSlice: inSliceAngle(ga) ? 1 : 0,
    });
  }

  // 5. Seven Slender Birthday Candles + Flickering Flames + Smoke Wisps
  // Start at SLICE_MID so candle #0 sits right in the middle of the celebratory slice!
  const candleCount = 7;
  const candleR = 0.46;
  const candleH = 0.72;
  for (let c = 0; c < candleCount; c++) {
    const ang = (TAU * c) / candleCount + SLICE_MID;
    const cx = candleR * Math.cos(ang);
    const cz = candleR * Math.sin(ang);
    const hVar = candleH + (c % 2 === 0 ? 0.05 : -0.03);
    const isSliceCandle = inSliceAngle(ang) ? 1 : 0;

    const nCH = Math.round(28 * denseScale);
    const nCA = Math.round(18 * denseScale);
    for (let ih = 0; ih < nCH; ih++) {
      const v = ih / (nCH - 1);
      const y = topY + v * hVar;
      for (let ia = 0; ia < nCA; ia++) {
        const a = (TAU * ia) / nCA;
        const px = cx + 0.038 * Math.cos(a);
        const pz = cz + 0.038 * Math.sin(a);
        const stripe = Math.sin(a * 2 + v * 16.0) > 0.45;
        push([px, y, pz], norm3([Math.cos(a), 0.15, Math.sin(a)]), stripe ? C.CANDLE_STRIPE : C.CANDLE_WAX, 5, {
          isSlice: isSliceCandle,
          extra: v,
          candleIdx: c,
        });
      }
    }

    const tipY = topY + hVar + 0.04;
    const flamePts = Math.round(140 * denseScale);
    for (let f = 0; f < flamePts; f++) {
      const u = f / flamePts;
      const rEnv = Math.sin(Math.pow(u, 0.58) * Math.PI) * 0.055 * (1 - 0.3 * u);
      const fa = GOLDEN * f;
      const ro = rEnv * Math.sqrt(rng());
      const px = cx + ro * Math.cos(fa);
      const py = tipY + u * 0.26;
      const pz = cz + ro * Math.sin(fa);
      let col;
      if (u < 0.35 && ro < 0.022) col = C.FLAME_CORE;
      else if (u < 0.72) col = C.FLAME_MID;
      else col = C.FLAME_OUT;

      push([px, py, pz], [0, 1, 0], col, 6, { isSlice: isSliceCandle, extra: u, candleIdx: c });
    }

    const smokePts = Math.round(90 * denseScale);
    for (let s = 0; s < smokePts; s++) {
      const u = s / smokePts;
      push(
        [cx + (rng() - 0.5) * 0.03, tipY + 0.02 + u * 1.4, cz + (rng() - 0.5) * 0.03],
        [0, 1, 0],
        mix3([0.92, 0.90, 0.88], C.CREAM_BLUSH, 0.25),
        7,
        { isSlice: isSliceCandle, extra: u, candleIdx: c }
      );
    }
  }

  return pts;
}

export function createChocolateCakeScene(canvas, { reducedMotion = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return null;

  const isSmall = window.innerWidth < 480;
  const pts = generateCakeGeometry(isSmall ? 1.0 : 1.12);
  const count = pts.length;
  const stride = 17; // pos(3)+nrm(3)+col(3)+mat(1)+isSlice(1)+isInterior(1)+extra(1)+candleIdx(1)+arrive(1)+startXY(2)
  const data = new Float32Array(count * stride);

  const rng = makeRng(88);
  for (let i = 0; i < count; i++) {
    const p = pts[i];
    const o = i * stride;
    data[o + 0] = p.pos[0]; data[o + 1] = p.pos[1]; data[o + 2] = p.pos[2];
    data[o + 3] = p.nrm[0]; data[o + 4] = p.nrm[1]; data[o + 5] = p.nrm[2];
    data[o + 6] = p.col[0]; data[o + 7] = p.col[1]; data[o + 8] = p.col[2];
    data[o + 9] = p.mat;
    data[o + 10] = p.isSlice;
    data[o + 11] = p.isInterior;
    data[o + 12] = p.extra;
    data[o + 13] = p.candleIdx;

    const climb = clamp((p.pos[1] + 2.9) / 4.8, 0, 1);
    const matDelay = p.mat === 6 ? 0.72 : climb * 0.68;
    data[o + 14] = 0.16 + clamp(matDelay + (rng() * 0.08 - 0.04), 0, 0.8);

    const ang = rng() * TAU;
    const rad = 2.6 + rng() * 2.4;
    data[o + 15] = Math.cos(ang) * rad;
    data[o + 16] = Math.sin(ang) * rad * 0.75 + 1.0;
  }

  const vsSrc = `
precision highp float;

attribute vec3 a_pos;
attribute vec3 a_nrm;
attribute vec3 a_col;
attribute float a_mat;
attribute float a_slice;
attribute float a_interior;
attribute float a_extra;
attribute float a_candle;
attribute float a_arrive;
attribute vec2 a_startXY;

uniform float u_time;
uniform float u_introSec;
uniform float u_yaw;
uniform float u_tilt;
uniform float u_aspect;
uniform float u_pointScale;
uniform float u_blowElapsed;
uniform float u_cutProgress;
uniform float u_dissolve;
uniform vec2 u_tiltNudge;

varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_alpha;
varying float v_candleGlow;

float smooth01(float lo, float hi, float x) {
  float t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  // Hide interior slice walls until wedge begins cutting out
  if (a_interior > 0.5 && u_cutProgress <= 0.01) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_alpha = 0.0;
    return;
  }

  // Hide smoke until candles blow out
  if (a_mat > 6.5 && a_mat < 7.5 && u_blowElapsed < 0.1) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_alpha = 0.0;
    return;
  }

  float tNorm = u_time / u_introSec;
  float flight = 0.24;
  float p = 1.0 + (tNorm - a_arrive) / flight;
  if (tNorm < 1.0 && p <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_alpha = 0.0;
    return;
  }

  vec3 pos = a_pos;
  float flameAlpha = 1.0;
  float smokeAlpha = 0.0;
  float sizeScale = 1.0;

  // Wedge slice separation (slides smoothly outward along bisector SLICE_MID = 0.55 rad)
  if (a_slice > 0.5 && u_cutProgress > 0.0) {
    float ce = smooth01(0.0, 1.0, u_cutProgress);
    vec2 dir = vec2(cos(${SLICE_MID.toFixed(4)}), sin(${SLICE_MID.toFixed(4)}));
    pos.x += dir.x * ce * 0.92;
    pos.z += dir.y * ce * 0.92;
    pos.y += ce * 0.14;
  }

  // Flickering flames & blow-out breeze
  if (a_mat > 5.5 && a_mat < 6.5) {
    pos.x += sin(u_time * 9.5 + a_candle * 2.1 + a_extra * 4.0) * 0.025 * a_extra;
    pos.z += cos(u_time * 6.8 + a_candle * 1.7) * 0.018 * a_extra;
    pos.y += sin(u_time * 12.0 + a_candle) * 0.02 * a_extra;
    sizeScale = 1.35 - 0.35 * a_extra;

    if (u_blowElapsed >= 0.0) {
      float delay = max(0.0, a_candle) * 0.05;
      float bp = smooth01(delay, delay + 0.45, u_blowElapsed);
      pos.x += bp * (0.48 * a_extra + 0.15);
      pos.y -= bp * 0.16 * a_extra;
      flameAlpha = 1.0 - bp;
      sizeScale *= (1.0 - 0.65 * bp);
      if (flameAlpha <= 0.02) {
        gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        gl_PointSize = 0.0;
        v_alpha = 0.0;
        return;
      }
    }
  }

  // Smoke curls
  if (a_mat > 6.5 && a_mat < 7.5) {
    float u = a_extra;
    float sTime = max(0.0, u_blowElapsed - 0.2 - a_candle * 0.05);
    pos.x += sin(u * 8.0 - sTime * 3.2 + a_candle) * (0.04 + 0.16 * u) + sTime * 0.08;
    pos.y += sTime * 0.45;
    pos.z += cos(u * 6.5 - sTime * 2.5) * (0.04 + 0.12 * u);
    smokeAlpha = smooth01(0.0, 0.35, sTime) * (1.0 - smooth01(1.4, 3.3, sTime)) * (1.0 - u * 0.65) * 0.65;
    sizeScale = 1.1 + u * 0.85;
    if (smokeAlpha <= 0.01) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      gl_PointSize = 0.0;
      v_alpha = 0.0;
      return;
    }
  }

  // Stardust dissolve transition upward into Multilingual Wishes
  if (u_dissolve > 0.0) {
    float dp = smooth01(0.0, 1.0, u_dissolve);
    pos.y += dp * (1.2 + a_arrive * 2.4);
    pos.x += sin(dp * 3.14 + a_arrive * 12.0) * dp * 0.65;
  }

  float yaw = u_yaw + u_tiltNudge.x;
  float tilt = u_tilt + u_tiltNudge.y;
  float cy = cos(yaw); float sy = sin(yaw);
  float cx = cos(tilt); float sx = sin(tilt);

  vec3 rotY = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
  vec3 worldPos = vec3(rotY.x, rotY.y * cx - rotY.z * sx, rotY.y * sx + rotY.z * cx);

  vec3 nY = vec3(a_nrm.x * cy + a_nrm.z * sy, a_nrm.y, -a_nrm.x * sy + a_nrm.z * cy);
  v_nrm = normalize(vec3(nY.x, nY.y * cx - nY.z * sx, nY.y * sx + nY.z * cx));
  v_worldPos = worldPos;

  float depth = 16.0 - worldPos.z;
  float focal = 16.0 / max(depth, 1.0);
  float viewSpan = u_aspect > 1.0 ? 8.2 : 9.2;
  float yLift = u_aspect > 1.0 ? 0.42 : 0.72;
  vec2 screenXY = vec2(worldPos.x, worldPos.y + yLift) * focal * (2.0 / viewSpan);

  vec3 finalCol = a_col;
  float alpha = (a_mat > 6.5 && a_mat < 7.5) ? smokeAlpha : (a_mat > 5.5 && a_mat < 6.5 ? flameAlpha : 1.0);

  if (a_mat < 6.5 && tNorm < 1.0 && p < 1.0) {
    float ease = smooth01(0.0, 1.0, p);
    vec2 startClip = a_startXY * (2.0 / viewSpan);
    screenXY = mix(startClip, screenXY, ease);
    finalCol = mix(vec3(0.95, 0.78, 0.56), a_col, pow(p, 1.4));
    sizeScale *= 1.35 - 0.35 * ease;
    alpha *= 0.92;
  }

  alpha *= (1.0 - smooth01(0.15, 1.0, u_dissolve));

  float litAmt = u_blowElapsed < 0.0 ? 1.0 : (1.0 - smooth01(0.0, 0.65, u_blowElapsed));
  float distToCrown = length(pos - vec3(0.0, 1.6, 0.0));
  v_candleGlow = litAmt * exp(-distToCrown * 0.9) * smoothstep(-0.3, 1.4, pos.y);

  v_col = finalCol;
  v_mat = a_mat;
  v_alpha = alpha;

  gl_Position = vec4(screenXY.x / max(u_aspect, 0.4), screenXY.y, clamp(-worldPos.z * 0.05, -0.99, 0.99), 1.0);
  gl_PointSize = clamp(u_pointScale * focal * sizeScale, 2.4, 13.0);
}
`;

  const fsSrc = `
precision highp float;

varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_alpha;
varying float v_candleGlow;

void main() {
  if (v_alpha <= 0.01) discard;
  vec2 c = gl_PointCoord - 0.5;
  float dist = length(c);
  if (dist > 0.5) discard;

  if (v_mat > 5.5 && v_mat < 7.5) {
    float glow = smoothstep(0.5, 0.05, dist);
    gl_FragColor = vec4(v_col, glow * v_alpha);
    return;
  }

  if (dist > 0.47) discard;
  float shapeAlpha = smoothstep(0.47, 0.24, dist) * v_alpha;
  vec3 viewDir = normalize(vec3(0.0, 0.0, 16.0) - v_worldPos);
  float facing = dot(v_nrm, viewDir);
  vec3 nrm = v_nrm * (facing < 0.0 ? -1.0 : 1.0);

  vec3 keyDir = normalize(vec3(-0.48, 0.72, 0.50));
  vec3 rimDir = normalize(vec3(0.78, 0.40, 0.15));

  float diffuse = max((dot(nrm, keyDir) + 0.35) / 1.35, 0.0);
  float rim = max(dot(nrm, rimDir), 0.0) * pow(1.0 - abs(facing), 2.0);
  float mirror = max(dot(nrm, normalize(keyDir + viewDir)), 0.0);

  float ambient = 0.48;
  float shine = 0.25;
  if (v_mat < 1.5) { ambient = 0.54; shine = 0.32; }
  else if (v_mat < 2.5) { ambient = 0.42; shine = 0.55; }
  else if (v_mat < 3.5) { ambient = 0.48; shine = 0.28; }
  else if (v_mat < 4.5) { ambient = 0.54; shine = 0.10; }
  else if (v_mat > 7.5) { ambient = 0.58; shine = 0.05; }
  else { ambient = 0.62; shine = 0.16; }

  float light = ambient + (1.08 - ambient) * diffuse + 0.28 * rim;
  vec3 col = v_col * light * 1.18;
  col += vec3(0.95, 0.56, 0.22) * v_candleGlow * 0.42;
  col += vec3(1.0, 0.94, 0.88) * shine * pow(mirror, 26.0);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), shapeAlpha);
}
`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('Cake shader warn:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, vsSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const bindAttr = (name, size, offsetFloats) => {
    const loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offsetFloats * 4);
  };

  gl.useProgram(prog);
  bindAttr('a_pos', 3, 0);
  bindAttr('a_nrm', 3, 3);
  bindAttr('a_col', 3, 6);
  bindAttr('a_mat', 1, 9);
  bindAttr('a_slice', 1, 10);
  bindAttr('a_interior', 1, 11);
  bindAttr('a_extra', 1, 12);
  bindAttr('a_candle', 1, 13);
  bindAttr('a_arrive', 1, 14);
  bindAttr('a_startXY', 2, 15);

  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uIntroSec = gl.getUniformLocation(prog, 'u_introSec');
  const uYaw = gl.getUniformLocation(prog, 'u_yaw');
  const uTilt = gl.getUniformLocation(prog, 'u_tilt');
  const uAspect = gl.getUniformLocation(prog, 'u_aspect');
  const uPointScale = gl.getUniformLocation(prog, 'u_pointScale');
  const uBlowElapsed = gl.getUniformLocation(prog, 'u_blowElapsed');
  const uCutProgress = gl.getUniformLocation(prog, 'u_cutProgress');
  const uDissolve = gl.getUniformLocation(prog, 'u_dissolve');
  const uTiltNudge = gl.getUniformLocation(prog, 'u_tiltNudge');

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(8 / 255, 7 / 255, 7 / 255, 1.0);

  let width = 1;
  let height = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = Math.max(1, Math.floor((rect.width || window.innerWidth) * dpr));
    height = Math.max(1, Math.floor((rect.height || window.innerHeight) * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  let targetX = 0;
  let targetY = 0;
  let curX = 0;
  let curY = 0;
  let curYaw = -0.15;
  window.addEventListener('pointermove', (e) => {
    targetX = ((e.clientX / Math.max(1, window.innerWidth)) - 0.5) * 0.32;
    targetY = ((e.clientY / Math.max(1, window.innerHeight)) - 0.5) * 0.14;
  }, { passive: true });

  let active = false;
  let rafId = null;
  let startMs = 0;
  let blowStartMs = null;
  let cutStartMs = null;
  let dissolveStartMs = null;
  const INTRO_SEC = 2.2;

  function renderFrame(nowMs) {
    resize();
    curX += (targetX - curX) * 0.05;
    curY += (targetY - curY) * 0.05;

    const elapsed = startMs ? (nowMs - startMs) * 0.001 : INTRO_SEC + 1.0;
    const blowElapsed = blowStartMs !== null ? (nowMs - blowStartMs) * 0.001 : -1.0;
    const cutProgress = cutStartMs !== null ? Math.min(1, (nowMs - cutStartMs) / 1600) : 0.0;
    const dissolve = dissolveStartMs !== null ? Math.min(1, (nowMs - dissolveStartMs) / 1200) : 0.0;

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);

    // Smoothly orient cut wedge front-right toward the viewer without any snap
    const goalYaw = cutStartMs !== null
      ? (SLICE_MID - Math.PI * 0.34) + Math.sin(elapsed * 0.25) * 0.12
      : elapsed * 0.24 - 0.15;
    curYaw += (goalYaw - curYaw) * 0.08;
    const yaw = curYaw;
    const tilt = (24 * Math.PI) / 180;
    const aspect = width / Math.max(1, height);
    const pointScale = Math.max(5.6, Math.min(width, height) * 0.0110);

    gl.uniform1f(uTime, elapsed);
    gl.uniform1f(uIntroSec, INTRO_SEC);
    gl.uniform1f(uYaw, yaw);
    gl.uniform1f(uTilt, tilt);
    gl.uniform1f(uAspect, aspect);
    gl.uniform1f(uPointScale, pointScale);
    gl.uniform1f(uBlowElapsed, blowElapsed);
    gl.uniform1f(uCutProgress, cutProgress);
    gl.uniform1f(uDissolve, dissolve);
    gl.uniform2f(uTiltNudge, curX, curY);

    gl.drawArrays(gl.POINTS, 0, count);
  }

  function loop(now) {
    if (!active) {
      rafId = null;
      return;
    }
    renderFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  return {
    start() {
      const now = performance.now();
      if (!startMs) startMs = now;
      if (reducedMotion) {
        renderFrame(startMs + INTRO_SEC * 1000);
        return;
      }
      renderFrame(now);
      if (active) return;
      active = true;
      rafId = requestAnimationFrame(loop);
    },
    pause() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    blowOut() {
      if (blowStartMs !== null) return false;
      blowStartMs = performance.now();
      if (reducedMotion) renderFrame(blowStartMs + 1200);
      return true;
    },
    cutSlice() {
      if (cutStartMs !== null) return;
      cutStartMs = performance.now();
      if (reducedMotion) renderFrame(cutStartMs + 1800);
    },
    dissolveOut() {
      if (dissolveStartMs !== null) return;
      dissolveStartMs = performance.now();
    },
    reset() {
      blowStartMs = null;
      cutStartMs = null;
      dissolveStartMs = null;
      if (reducedMotion) renderFrame(performance.now());
    },
    isBlownOut() {
      return blowStartMs !== null;
    },
  };
}
