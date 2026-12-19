/**
 * Real-time WebGL 3D Botanical Lily & Rose Bouquet Renderer
 * Faithfully ports the procedural geometry, lighting, dewdrop glints,
 * glowing intro particle assembly, blooming curves, breathing motion,
 * and morpho butterfly orbit from lily_bouquet.py to run at 60fps on GPU.
 */

const TAU = Math.PI * 2;
const GOLDEN = Math.PI * (3.0 - Math.sqrt(5.0));
const DOME_CENTER = [0.0, -0.45, 0.0];

const COLORS = {
  PEONY_IVORY: [252 / 255, 240 / 255, 244 / 255],
  PEONY_BLUSH: [248 / 255, 192 / 255, 210 / 255],
  PEONY_ROSE: [236 / 255, 114 / 255, 156 / 255],
  PEONY_HEART: [198 / 255, 48 / 255, 98 / 255],
  PEONY_GOLD: [248 / 255, 212 / 255, 108 / 255],
  FILAMENT: [240 / 255, 224 / 255, 156 / 255],
  ANTHER: [228 / 255, 168 / 255, 56 / 255],
  STIGMA: [212 / 255, 96 / 255, 134 / 255],
  ROSE_PINK: [244 / 255, 150 / 255, 150 / 255],
  ROSE_PINK_DARK: [128 / 255, 34 / 255, 52 / 255],
  ROSE_CREAM: [250 / 255, 230 / 255, 188 / 255],
  ROSE_CREAM_DARK: [146 / 255, 98 / 255, 56 / 255],
  LEAF_LIGHT: [104 / 255, 158 / 255, 74 / 255],
  LEAF_DARK: [16 / 255, 46 / 255, 26 / 255],
  PAPER_LIGHT: [246 / 255, 164 / 255, 184 / 255],
  PAPER_DARK: [150 / 255, 62 / 255, 92 / 255],
  PAPER_RIM: [1.0, 226 / 255, 232 / 255],
  RIBBON_LIGHT: [1.0, 236 / 255, 226 / 255],
  RIBBON_DARK: [176 / 255, 120 / 255, 124 / 255],
  MORPHO_LIGHT: [120 / 255, 222 / 255, 1.0],
  MORPHO_BLUE: [26 / 255, 120 / 255, 246 / 255],
  MORPHO_EDGE: [22 / 255, 34 / 255, 84 / 255],
  DEW_HIGHLIGHT: [1.0, 250 / 255, 1.0],
};

function makeRng(seed = 4) {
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

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function direction(polar, azimuth) {
  return [
    Math.sin(polar) * Math.sin(azimuth),
    Math.cos(polar),
    Math.sin(polar) * Math.cos(azimuth),
  ];
}

function flowerFrame(axis, spin) {
  const ref = Math.abs(axis[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0];
  const side = norm3(cross3(ref, axis));
  const other = cross3(side, axis);
  const c = Math.cos(spin);
  const s = Math.sin(spin);
  return [
    [c * side[0] + s * other[0], c * side[1] + s * other[1], c * side[2] + s * other[2]],
    axis,
    [c * other[0] - s * side[0], c * other[1] - s * side[1], c * other[2] - s * side[2]],
  ];
}

function applyFrame(local, frame, origin) {
  return [
    origin[0] + local[0] * frame[0][0] + local[1] * frame[1][0] + local[2] * frame[2][0],
    origin[1] + local[0] * frame[0][1] + local[1] * frame[1][1] + local[2] * frame[2][1],
    origin[2] + local[0] * frame[0][2] + local[1] * frame[1][2] + local[2] * frame[2][2],
  ];
}

function applyFrameDir(local, frame) {
  return norm3([
    local[0] * frame[0][0] + local[1] * frame[1][0] + local[2] * frame[2][0],
    local[0] * frame[0][1] + local[1] * frame[1][1] + local[2] * frame[2][1],
    local[0] * frame[0][2] + local[1] * frame[1][2] + local[2] * frame[2][2],
  ]);
}

function bezier3(pts, t) {
  const u = 1 - t;
  const u2 = u * u;
  const t2 = t * t;
  return [
    u2 * u * pts[0][0] + 3 * t * u2 * pts[1][0] + 3 * t2 * u * pts[2][0] + t2 * t * pts[3][0],
    u2 * u * pts[0][1] + 3 * t * u2 * pts[1][1] + 3 * t2 * u * pts[2][1] + t2 * t * pts[3][1],
    u2 * u * pts[0][2] + 3 * t * u2 * pts[1][2] + 3 * t2 * u * pts[2][2] + t2 * t * pts[3][2],
  ];
}

function interpArr(x, xs, ys) {
  if (x <= xs[0]) return ys[0];
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1];
  for (let i = 0; i < xs.length - 1; i++) {
    if (x >= xs[i] && x <= xs[i + 1]) {
      const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
      return ys[i] + (ys[i + 1] - ys[i]) * t;
    }
  }
  return ys[ys.length - 1];
}

/**
 * Generates full botanical point dataset (closed, mid, open positions + normals + colors + material + intro timing).
 */
function generateBouquetData(denseScale = 1.0) {
  const rng = makeRng(4);

  // Arrange 9 lilies in 2 rings + fill gaps with roses
  const lilyAxes = [];
  const rings = [
    [3, 27.0, 30.0],
    [6, 70.0, 0.0],
  ];
  for (const [count, polar, turn] of rings) {
    for (let k = 0; k < count; k++) {
      const p = ((polar + (rng() * 6 - 3)) * Math.PI) / 180;
      const a = (TAU * k) / count + ((turn + (rng() * 8 - 4)) * Math.PI) / 180;
      lilyAxes.push(direction(p, a));
    }
  }

  const roseAxes = [];
  for (let i = 0; i < 1800; i++) {
    const u = rng() * 2 - 1;
    const phi = rng() * TAU;
    const r = Math.sqrt(Math.max(0, 1 - u * u));
    const spot = [r * Math.cos(phi), u, r * Math.sin(phi)];
    if (spot[1] <= Math.cos((93 * Math.PI) / 180)) continue;
    let clear = true;
    for (const l of lilyAxes) {
      if (dot3(spot, l) >= Math.cos(0.30)) {
        clear = false;
        break;
      }
    }
    if (!clear) continue;
    let spaced = true;
    for (const other of roseAxes) {
      if (dot3(spot, other) >= Math.cos(0.42)) {
        spaced = false;
        break;
      }
    }
    if (spaced) roseAxes.push(spot);
  }

  const pts = [];
  // Material IDs: 1=lily, 2=stamen, 3=rose, 4=leaf, 5=paper, 6=ribbon, 7=dew
  function pushPoint(p0, p1, p2, nrm, col, mat, ownerLily = -1, arriveBias = 0) {
    pts.push({ p0, p1, p2, nrm, col, mat, ownerLily, arriveBias });
  }

  // 1. Pleated Blush Wrapping Paper (2 layers)
  const stops = [0.0, 0.10, 0.16, 0.50, 0.78, 1.0, 1.2];
  const radii = [0.95, 0.42, 0.36, 1.34, 2.16, 2.76, 3.18];
  const heights = [-5.15, -4.42, -4.10, -2.10, -0.80, 0.02, 0.52];
  const nA = Math.round(135 * denseScale);
  const nS = Math.round(78 * denseScale);

  for (let layer = 0; layer < 2; layer++) {
    const corners = layer === 0 ? 5 : 6;
    const turn = layer === 0 ? 0.2 : 0.75;
    const gap = layer === 0 ? 0.0 : 0.09;
    for (let is = 0; is < nS; is++) {
      const s = is / (nS - 1);
      for (let ia = 0; ia < nA; ia++) {
        const a = (TAU * ia) / nA;
        const wedge = Math.abs(((a / TAU) * corners + turn) % 1.0 * 2 - 1);
        const q = s * (0.84 + (0.25 - 0.05 * layer) * Math.pow(wedge, 1.2));
        const fold = Math.sin(a * corners * 3 + 1.4 * layer) + 0.5 * Math.sin(a * corners * 5 + 2.0);
        let r = interpArr(q, stops, radii) + gap * smoothstep(0.2, 0.8, q);
        r *= 1 + 0.04 * fold * smoothstep(0.02, 0.35, q) * (1 - 0.45 * q) + 0.05 * fold * smoothstep(0.12, 0.0, q);
        const y = interpArr(q, stops, heights) - 0.1 * layer * smoothstep(0.3, 0.9, q);
        const pos = [r * Math.sin(a), y, r * Math.cos(a)];
        const nrm = norm3([Math.sin(a) * 0.85, -0.45, Math.cos(a) * 0.85]);
        const tone = clamp(0.62 + 0.1 * fold + 0.22 * smoothstep(0.35, 1.0, s) - 0.45 * Math.exp(-Math.pow((q - 0.14) / 0.06, 2)), 0, 1);
        let col = mix3(COLORS.PAPER_DARK, COLORS.PAPER_LIGHT, tone);
        col = mix3(col, COLORS.PAPER_RIM, 0.75 * smoothstep(0.975, 0.99, s));
        pushPoint(pos, pos, pos, nrm, col, 5, -1, 0.0);
      }
    }
  }

  // 2. Ribbon Waist Band + Bow Loops + Tails
  const ribA = Math.round(72 * denseScale);
  const ribH = 8;
  for (let ih = 0; ih < ribH; ih++) {
    const h = -1 + (2 * ih) / (ribH - 1);
    const r = 0.44 + 0.03 * Math.cos(h * 2.5);
    const tone = clamp(0.8 + 0.2 * Math.sin(h * 9), 0, 1);
    const col = mix3(COLORS.RIBBON_DARK, COLORS.RIBBON_LIGHT, tone);
    for (let ia = 0; ia < ribA; ia++) {
      const a = (TAU * ia) / ribA;
      const pos = [r * Math.sin(a), -4.22 + 0.17 * h, r * Math.cos(a)];
      pushPoint(pos, pos, pos, norm3([Math.sin(a), 0, Math.cos(a)]), col, 6, -1, 0.02);
    }
  }
  const front = [0.0, -4.20, 0.52];
  for (const sign of [-1, 1]) {
    const loopPts = [
      [0, 0, 0],
      [sign * 0.85, 0.80, 0.16],
      [sign * 1.45, -0.25, 0.20],
      [0, 0, 0.10],
    ];
    const tailPts = [
      [0, 0, 0.05],
      [sign * 0.20, -0.35, 0.22],
      [sign * 0.28, -0.75, 0.20],
      [sign * 0.62, -1.22, 0.30],
    ];
    for (const [bPts, width, isLoop] of [
      [loopPts, 0.17, true],
      [tailPts, 0.13, false],
    ]) {
      const nSteps = Math.round((isLoop ? 54 : 34) * denseScale);
      for (let i = 0; i < nSteps; i++) {
        const t = i / (nSteps - 1);
        const c = bezier3(bPts, t);
        const nextC = bezier3(bPts, Math.min(1, t + 0.02));
        const tang = norm3([nextC[0] - c[0], nextC[1] - c[1], nextC[2] - c[2]]);
        const flat = norm3(cross3(tang, [0, 0, 1]));
        const across = norm3([0.75 * flat[0], 0.75 * flat[1], 0.75 * flat[2] + 0.66]);
        const pinch = isLoop ? smoothstep(1.0, 0.7, t) : 1.0;
        const w = width * (0.35 + 0.65 * smoothstep(0, 0.3, t) * pinch);
        for (let iv = -3; iv <= 3; iv++) {
          const v = iv / 3;
          const pos = [
            front[0] + c[0] + across[0] * w * v,
            front[1] + c[1] + across[1] * w * v,
            front[2] + c[2] + across[2] * w * v,
          ];
          const tone = clamp(0.55 + 0.45 * Math.abs(v) + 0.2 * Math.sin(5 * t), 0, 1);
          pushPoint(pos, pos, pos, norm3(cross3(across, tang)), mix3(COLORS.RIBBON_DARK, COLORS.RIBBON_LIGHT, tone), 6, -1, 0.02);
        }
      }
    }
  }

  // 3. Foliage Dome & 26 Curved Leaves
  const domeCount = Math.round(1400 * denseScale);
  for (let i = 0; i < domeCount; i++) {
    const h = 1.0 - (2.0 * (i + 0.5)) / domeCount;
    if (h <= -0.37) continue;
    const turn = GOLDEN * i;
    const ring = Math.sqrt(Math.max(0, 1 - h * h));
    const d = [ring * Math.sin(turn), h, ring * Math.cos(turn)];
    const polar = Math.acos(clamp(d[1], -1, 1));
    const tone = clamp(0.28 + 0.22 * Math.sin(9 * turn + 14 * polar) * Math.sin(17 * polar - 4 * turn), 0, 1);
    const col = mix3(COLORS.LEAF_DARK, COLORS.LEAF_LIGHT, tone).map((c) => c * 0.62);
    const pos = [DOME_CENTER[0] + d[0] * 1.56, DOME_CENTER[1] + d[1] * 1.56, DOME_CENTER[2] + d[2] * 1.56];
    pushPoint(pos, pos, pos, d, col, 4, -1, 0.05);
  }

  for (let k = 0; k < 26; k++) {
    const az = (TAU * (k + (rng() * 0.6 - 0.3))) / 26;
    const pol = ((58 + rng() * 28) * Math.PI) / 180;
    const axis = direction(pol, az);
    let blocked = false;
    for (const l of lilyAxes) {
      if (dot3(l, axis) > Math.cos(0.36)) {
        blocked = true;
        break;
      }
    }
    if (blocked) continue;
    let side = norm3(cross3(axis, [0, 1, 0]));
    const orth = cross3(axis, side);
    const tiltRand = rng() - 0.5;
    side = norm3([side[0] + tiltRand * orth[0], side[1] + tiltRand * orth[1], side[2] + tiltRand * orth[2]]);
    const back = cross3(side, axis);
    const length = 0.95 + rng() * 0.30;
    const width = 0.13 + rng() * 0.06;
    const ns = Math.round(22 * denseScale);
    const nv = Math.round(7 * denseScale);
    for (let is = 0; is < ns; is++) {
      const s = is / (ns - 1);
      const w = width * Math.pow(Math.sin(Math.PI * Math.pow(s, 0.8)), 0.8);
      for (let iv = 0; iv < nv; iv++) {
        const v = -1 + (2 * iv) / (nv - 1);
        const rDist = 1.45 + length * s;
        const bAmt = 0.22 * s * s + 0.05 * Math.abs(v);
        const pos = [
          DOME_CENTER[0] + axis[0] * rDist + side[0] * w * v + back[0] * bAmt,
          DOME_CENTER[1] + axis[1] * rDist + side[1] * w * v + back[1] * bAmt,
          DOME_CENTER[2] + axis[2] * rDist + side[2] * w * v + back[2] * bAmt,
        ];
        const tone = clamp(0.35 + 0.45 * s - 0.35 * Math.exp(-Math.pow(v / 0.22, 2)), 0, 1);
        pushPoint(pos, pos, pos, norm3([back[0] + axis[0] * 0.3, back[1] + axis[1] * 0.3, back[2] + axis[2] * 0.3]), mix3(COLORS.LEAF_DARK, COLORS.LEAF_LIGHT, tone), 4, -1, 0.06);
      }
    }
  }

  // 4. Multi-layered Roses (Pink & Warm Cream)
  const ROSE_SIZE = 0.43;
  for (const axis of roseAxes) {
    const isCream = rng() < 0.40;
    const light = isCream ? COLORS.ROSE_CREAM : COLORS.ROSE_PINK;
    const dark = isCream ? COLORS.ROSE_CREAM_DARK : COLORS.ROSE_PINK_DARK;
    const frame = flowerFrame(axis, rng() * TAU);
    const origin = [DOME_CENTER[0] + axis[0] * 1.60, DOME_CENTER[1] + axis[1] * 1.60, DOME_CENTER[2] + axis[2] * 1.60];
    const petals = 17;
    for (let k = 0; k < petals; k++) {
      const q = k / (petals - 1);
      const reach = ROSE_SIZE * (0.95 + 0.22 * q);
      const span = 1.35 - 0.50 * q;
      const lean = ((3 + 62 * Math.pow(q, 1.15)) * Math.PI) / 180;
      const ns = Math.max(5, Math.round(8 * denseScale));
      const nu = Math.max(5, Math.round((5 + 8 * q) * denseScale));
      for (let is = 0; is < ns; is++) {
        const s = 0.25 + (0.75 * is) / (ns - 1);
        const curl = 0.55 * q * smoothstep(0.62, 1.0, s);
        for (let iu = 0; iu < nu; iu++) {
          const u = -1 + (2 * iu) / (nu - 1);
          const edge = 1.0 - 0.20 * Math.pow(Math.abs(u), 2.6);
          const rad = 0.035 + 0.11 * q + reach * s * edge * Math.sin(lean) * 0.80 + 0.11 * curl + 0.03 * u * (1 - 0.4 * q);
          const ht = reach * s * edge * Math.cos(lean) * (1 - 0.12 * q) - 0.09 * curl + 0.06 * (1 - q);
          const ang = GOLDEN * k + u * span;
          const local = [rad * Math.cos(ang), ht, rad * Math.sin(ang)];
          const pos = applyFrame(local, frame, origin);
          const nrm = applyFrameDir([Math.cos(ang) * 0.65, 0.75, Math.sin(ang) * 0.65], frame);
          const tone = clamp(smoothstep(0.62, 1.0, s) * (0.85 + 0.15 * q) + 0.08 * Math.sin(k * 2.1), 0, 1);
          let col = mix3(dark, light, tone);
          const ao = 1.0 - 0.45 * smoothstep(0.70, 1.22, rad / ROSE_SIZE);
          col = col.map((c) => c * ao);
          pushPoint(pos, pos, pos, nrm, col, 3, -1, 0.08);
        }
      }
    }
  }

  // 5. Nine Lush Multi-Layered Ruffled Peonies + Golden Stamens + Dewdrops
  const rngPeony = makeRng(6);
  const petalsPerPeony = 26;
  const nsPeony = Math.round(13 * denseScale);
  const nuPeony = Math.round(12 * denseScale);

  lilyAxes.forEach((axis, peonyIdx) => {
    const frame = flowerFrame(axis, rngPeony() * TAU);
    const origin = [DOME_CENTER[0] + axis[0] * 1.72, DOME_CENTER[1] + axis[1] * 1.72, DOME_CENTER[2] + axis[2] * 1.72];
    const peonySize = 0.68 + rngPeony() * 0.12;

    function evalPeonyPetal(k, q, s, u, bloomVal, rufflePhase) {
      const reach = peonySize * (0.62 + 0.44 * q) * (0.76 + 0.24 * bloomVal);
      const span = 1.25 - 0.28 * q;
      // Closed bud curls inward; bloomed peony cups generously outward
      const closedLean = (10 + 26 * Math.pow(q, 1.1)) * (Math.PI / 180);
      const openLean = (20 + 68 * Math.pow(q, 1.05)) * (Math.PI / 180);
      const lean = closedLean + (openLean - closedLean) * bloomVal;

      // Broad, rounded peony petal profile with silky ruffled rim
      const roundTip = Math.pow(Math.sin(Math.PI * (0.14 + 0.82 * s)), 0.58);
      const curl = 0.42 * q * bloomVal * smoothstep(0.58, 1.0, s);
      const ruffle =
        (0.055 + 0.04 * q) *
        Math.sin(u * 9.5 + rufflePhase + s * 4.0) *
        smoothstep(0.45, 1.0, s);
      const cup = 0.14 * (1 - u * u) * Math.sin(Math.PI * s);

      const rad =
        0.03 +
        0.08 * q +
        reach * s * roundTip * Math.sin(lean) * 0.92 +
        0.10 * curl +
        cup * 0.35;
      const ht =
        reach * s * roundTip * Math.cos(lean) * (1.0 - 0.10 * q) -
        0.07 * curl +
        0.06 * (1 - q) +
        ruffle;
      const ang = GOLDEN * k + u * span * (0.72 + 0.28 * bloomVal);
      const local = [rad * Math.cos(ang), ht, rad * Math.sin(ang)];
      const pos = applyFrame(local, frame, origin);
      const nrm = applyFrameDir(
        [Math.cos(ang) * Math.sin(lean + 0.3), Math.cos(lean + 0.2), Math.sin(ang) * Math.sin(lean + 0.3)],
        frame
      );
      return { pos, nrm };
    }

    for (let k = 0; k < petalsPerPeony; k++) {
      const q = k / (petalsPerPeony - 1); // 0 = inner heart, 1 = outer guard petals
      const rufflePhase = rngPeony() * TAU;

      for (let is = 0; is < nsPeony; is++) {
        const s = 0.16 + (0.84 * is) / (nsPeony - 1);
        for (let iu = 0; iu < nuPeony; iu++) {
          const u = -1 + (2 * iu) / (nuPeony - 1);

          // Peony color gradient: deep coral-rose heart -> lush blush petals -> creamy ivory ruffled rim
          let col = mix3(COLORS.PEONY_HEART, COLORS.PEONY_ROSE, smoothstep(0.05, 0.52, q));
          col = mix3(col, COLORS.PEONY_BLUSH, smoothstep(0.45, 0.95, q));
          const rimHighlight = smoothstep(0.58, 1.0, s) * (0.45 + 0.55 * q);
          col = mix3(col, COLORS.PEONY_IVORY, 0.68 * rimHighlight);
          // Soft inner base depth shadow
          const baseAO = 0.58 + 0.42 * smoothstep(0.15, 0.58, s);
          col = col.map((c) => c * baseAO);

          const p0 = evalPeonyPetal(k, q, s, u, 0.0, rufflePhase);
          const p1 = evalPeonyPetal(k, q, s, u, 0.5, rufflePhase);
          const p2 = evalPeonyPetal(k, q, s, u, 1.0, rufflePhase);
          pushPoint(p0.pos, p1.pos, p2.pos, p2.nrm, col, 1, peonyIdx, 0.02);
        }
      }

      // Delicate dewdrops on outer peony guard petals
      if (k > 14 && k % 3 === 0) {
        for (let d = 0; d < 2; d++) {
          const ds = 0.55 + rngPeony() * 0.34;
          const du = (rngPeony() - 0.5) * 1.1;
          const p0 = evalPeonyPetal(k, q, ds, du, 0.0, rufflePhase);
          const p1 = evalPeonyPetal(k, q, ds, du, 0.5, rufflePhase);
          const p2 = evalPeonyPetal(k, q, ds, du, 1.0, rufflePhase);
          pushPoint(p0.pos, p1.pos, p2.pos, p2.nrm, COLORS.DEW_HIGHLIGHT, 7, peonyIdx, 0.02);
        }
      }
    }

    // Golden-amber peony stamen crown tucked delicately in the center
    const stamenCount = 22;
    for (let st = 0; st < stamenCount; st++) {
      const ang = GOLDEN * st * 3.1;
      const rRing = 0.04 + 0.14 * Math.sqrt(st / stamenCount);
      for (let ih = 0; ih < 6; ih++) {
        const f = ih / 5;
        const makePos = (b) => {
          const spread = rRing * (0.45 + 0.55 * b);
          const ht = (0.10 + f * 0.24) * peonySize * (0.55 + 0.45 * b);
          return applyFrame([spread * Math.cos(ang), ht, spread * Math.sin(ang)], frame, origin);
        };
        const col = ih >= 4 ? COLORS.ANTHER : COLORS.FILAMENT;
        pushPoint(makePos(0.0), makePos(0.5), makePos(1.0), axis, col, 2, peonyIdx, 0.03);
      }
    }
  });

  return { pts, lilyCount: lilyAxes.length };
}

function butterflyPath(seconds) {
  const LOOP = 11.0;
  const INTRO = 4.0;
  const phase = (TAU * seconds) / LOOP;
  const early = seconds < 0 ? Math.max(0, -seconds / INTRO) : 0;
  const orbit = phase - TAU * 1.3 * Math.pow(early, 1.6);
  const height = 2.15 + 0.28 * Math.sin(2 * phase + 0.6) + 0.10 * Math.sin(5 * phase);
  return [
    2.30 * Math.sin(orbit) - 5.0 * Math.pow(early, 7),
    height - 6.6 * Math.pow(early, 1.4),
    (1.9 + 0.5 * early) * Math.cos(orbit),
  ];
}

const VERT_SRC = `
precision highp float;

attribute vec3 a_pos0;
attribute vec3 a_pos1;
attribute vec3 a_pos2;
attribute vec3 a_nrm;
attribute vec3 a_col;
attribute float a_mat;
attribute float a_lily;
attribute float a_arrive;
attribute vec3 a_start;
attribute vec3 a_drift;

uniform float u_time;
uniform float u_introSec;
uniform float u_loopSec;
uniform float u_yaw;
uniform float u_tilt;
uniform float u_pointScale;
uniform vec2 u_panOffset;

varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_sparkle;
varying float v_alpha;

float smooth01(float lo, float hi, float x) {
  float t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float tNorm = u_time / u_introSec;
  float introFlight = 0.22;
  float p = 1.0 + (tNorm - a_arrive) / introFlight;

  if (tNorm < 1.0 && p <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_alpha = 0.0;
    return;
  }

  // Bloom curve per lily + soft breathing
  float bloom = 0.0;
  if (a_lily >= 0.0) {
    float order = 0.30 * (1.0 - a_lily / 8.0);
    float openP = smooth01(0.52, 1.0, tNorm) * 1.30 - order;
    float baseOpen = smooth01(0.0, 1.0, openP);
    float phase = 6.2831853 * max(0.0, u_time - u_introSec) / u_loopSec;
    float breath = 1.0 - 0.05 * (0.5 + 0.5 * sin(2.0 * phase + a_lily * 0.7));
    bloom = clamp(baseOpen * breath, 0.0, 1.0);
  }

  // Quadratic interpolation closed -> half-open -> fully bloomed
  float invB = 1.0 - bloom;
  vec3 pos = a_pos0 * (invB * invB) + a_pos1 * (2.0 * invB * bloom) + a_pos2 * (bloom * bloom);

  // Rotate around Y (yaw) and tilt X
  float cy = cos(u_yaw);
  float sy = sin(u_yaw);
  float cx = cos(u_tilt);
  float sx = sin(u_tilt);

  vec3 rotY = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
  vec3 worldPos = vec3(rotY.x, rotY.y * cx - rotY.z * sx, rotY.y * sx + rotY.z * cx);

  vec3 nY = vec3(a_nrm.x * cy + a_nrm.z * sy, a_nrm.y, -a_nrm.x * sy + a_nrm.z * cy);
  v_nrm = normalize(vec3(nY.x, nY.y * cx - nY.z * sx, nY.y * sx + nY.z * cx));
  v_worldPos = worldPos;

  // Perspective projection matching lily_bouquet.py CAMERA_DISTANCE = 17.0, CENTER_HEIGHT = 1.05
  float depth = 17.0 - worldPos.z;
  float focalScale = 17.0 / max(depth, 1.0);
  vec2 screenPos = vec2(worldPos.x - u_panOffset.x, worldPos.y + 1.15 - u_panOffset.y) * focalScale;

  float arrivalGlow = 0.0;
  vec3 dustCol = vec3(0.66, 0.88, 1.0);
  vec3 finalCol = a_col;
  float sizeBoost = 1.0;

  if (tNorm < 1.0 && p < 1.0) {
    float ease = smooth01(0.0, 1.0, p);
    vec2 flyXY = mix(a_start.xy, screenPos, ease) + a_drift.xy * sin(3.14159 * p);
    screenPos = flyXY;
    finalCol = mix(dustCol, a_col, pow(p, 1.5));
    sizeBoost = 1.35 - 0.35 * ease;
    v_alpha = 0.92;
  } else {
    float ageSec = max(0.0, (tNorm - a_arrive) * u_introSec);
    arrivalGlow = exp(-ageSec / 0.14);
    finalCol = mix(a_col, vec3(1.0, 0.96, 0.98), 0.70 * arrivalGlow);
    v_alpha = 1.0;
  }

  v_col = finalCol;
  v_mat = a_mat;
  v_sparkle = arrivalGlow;

  // Aspect-correct NDC
  gl_Position = vec4(screenPos * u_panOffset.x * 0.0 + screenPos * vec2(0.28, 0.28), -worldPos.z * 0.02, 1.0);
  gl_PointSize = clamp(u_pointScale * focalScale * sizeBoost, 1.4, 7.5);
}
`;

export function createLilyBouquetScene(canvas, { reducedMotion = false } = {}) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true, powerPreference: 'high-performance' });
  if (!gl) return null;

  const isSmallMobile = window.innerWidth < 480;
  const denseScale = isSmallMobile ? 0.85 : 1.05;
  const { pts } = generateBouquetData(denseScale);

  // Build vertex buffers
  const count = pts.length;
  const stride = 23; // 3+3+3+3+3+1+1+1+3+2 (using 3 for start, 2 for drift = 23)
  const data = new Float32Array(count * stride);

  const rngIntro = makeRng(5);
  const trailPts = [];
  for (let i = 0; i < 240; i++) {
    const t = i / 239;
    const bp = butterflyPath((t - 1.0) * 4.0);
    const tilt = (30 * Math.PI) / 180;
    const cy = 17.0 / (17.0 - bp[1] * Math.sin(tilt) - bp[2] * Math.cos(tilt));
    const lifted = bp[1] * Math.cos(tilt) - bp[2] * Math.sin(tilt) + 1.05;
    trailPts.push([bp[0] * cy, lifted * cy]);
  }

  for (let i = 0; i < count; i++) {
    const pt = pts[i];
    const o = i * stride;
    data[o + 0] = pt.p0[0]; data[o + 1] = pt.p0[1]; data[o + 2] = pt.p0[2];
    data[o + 3] = pt.p1[0]; data[o + 4] = pt.p1[1]; data[o + 5] = pt.p1[2];
    data[o + 6] = pt.p2[0]; data[o + 7] = pt.p2[1]; data[o + 8] = pt.p2[2];
    data[o + 9] = pt.nrm[0]; data[o + 10] = pt.nrm[1]; data[o + 11] = pt.nrm[2];
    data[o + 12] = pt.col[0]; data[o + 13] = pt.col[1]; data[o + 14] = pt.col[2];
    data[o + 15] = pt.mat;
    data[o + 16] = pt.ownerLily;

    // Bottom-to-top arrival staggered cleanly over 4s intro
    const climb = clamp((pt.p0[1] + 5.2) / 7.0, 0, 1);
    const rawArrive = pt.mat >= 5 ? 0.70 * climb : 0.03 + 0.80 * climb + pt.arriveBias;
    const arrive = 0.22 + clamp(rawArrive + (rngIntro() * 0.06 - 0.03), 0, 1) * 0.76;
    data[o + 17] = arrive;

    const launch = clamp((arrive - 0.22) * 239, 0, 239);
    const idx0 = Math.floor(launch);
    const idx1 = Math.min(239, idx0 + 1);
    const f = launch - idx0;
    const tx = trailPts[idx0][0] * (1 - f) + trailPts[idx1][0] * f;
    const ty = trailPts[idx0][1] * (1 - f) + trailPts[idx1][1] * f;
    data[o + 18] = tx + (rngIntro() - 0.5) * 0.28;
    data[o + 19] = ty + (rngIntro() - 0.5) * 0.28;
    data[o + 20] = 0;

    data[o + 21] = (rngIntro() - 0.5) * 0.9;
    data[o + 22] = 0.15 + rngIntro() * 0.6;
  }

  // Vertex shader with true viewport aspect correction
  const vertexShaderSrc = `
precision highp float;

attribute vec3 a_pos0;
attribute vec3 a_pos1;
attribute vec3 a_pos2;
attribute vec3 a_nrm;
attribute vec3 a_col;
attribute float a_mat;
attribute float a_lily;
attribute float a_arrive;
attribute vec3 a_start;
attribute vec2 a_drift;

uniform float u_time;
uniform float u_introSec;
uniform float u_loopSec;
uniform float u_yaw;
uniform float u_tilt;
uniform float u_pointScale;
uniform float u_aspect;
uniform vec2 u_tiltNudge;

varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_sparkle;
varying float v_alpha;

float smooth01(float lo, float hi, float x) {
  float t = clamp((x - lo) / (hi - lo), 0.0, 1.0);
  return t * t * (3.0 - 2.0 * t);
}

void main() {
  float tNorm = u_time / u_introSec;
  float introFlight = 0.22;
  float p = 1.0 + (tNorm - a_arrive) / introFlight;

  if (tNorm < 1.0 && p <= 0.0) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    gl_PointSize = 0.0;
    v_alpha = 0.0;
    return;
  }

  float bloom = 0.0;
  if (a_lily >= 0.0) {
    float order = 0.30 * (1.0 - a_lily / 8.0);
    float openP = smooth01(0.45, 1.0, tNorm) * 1.30 - order;
    float baseOpen = smooth01(0.0, 1.0, openP);
    float phase = 6.2831853 * max(0.0, u_time - u_introSec) / u_loopSec;
    float breath = 1.0 - 0.05 * (0.5 + 0.5 * sin(2.0 * phase + a_lily * 0.7));
    bloom = clamp(baseOpen * breath, 0.0, 1.0);
  }

  float invB = 1.0 - bloom;
  vec3 pos = a_pos0 * (invB * invB) + a_pos1 * (2.0 * invB * bloom) + a_pos2 * (bloom * bloom);

  float yaw = u_yaw + u_tiltNudge.x;
  float tilt = u_tilt + u_tiltNudge.y;
  float cy = cos(yaw);
  float sy = sin(yaw);
  float cx = cos(tilt);
  float sx = sin(tilt);

  vec3 rotY = vec3(pos.x * cy + pos.z * sy, pos.y, -pos.x * sy + pos.z * cy);
  vec3 worldPos = vec3(rotY.x, rotY.y * cx - rotY.z * sx, rotY.y * sx + rotY.z * cx);

  vec3 nY = vec3(a_nrm.x * cy + a_nrm.z * sy, a_nrm.y, -a_nrm.x * sy + a_nrm.z * cy);
  v_nrm = normalize(vec3(nY.x, nY.y * cx - nY.z * sx, nY.y * sx + nY.z * cx));
  v_worldPos = worldPos;

  float depth = 17.0 - worldPos.z;
  float focal = 17.0 / max(depth, 1.0);
  float viewSpan = u_aspect > 1.0 ? 9.6 : 11.8;
  float yLift = u_aspect > 1.0 ? 1.28 : 2.15;
  vec2 screenXY = vec2(worldPos.x, worldPos.y + yLift) * focal * (2.0 / viewSpan);

  float arrivalGlow = 0.0;
  vec3 dustCol = vec3(0.66, 0.88, 1.0);
  vec3 finalCol = a_col;
  float sizeBoost = 1.0;

  if (tNorm < 1.0 && p < 1.0) {
    float ease = smooth01(0.0, 1.0, p);
    vec2 startClip = a_start.xy * (2.0 / viewSpan);
    screenXY = mix(startClip, screenXY, ease) + a_drift * sin(3.14159 * p) * 0.35;
    finalCol = mix(dustCol, a_col, pow(p, 1.5));
    sizeBoost = 1.45 - 0.45 * ease;
    v_alpha = 0.95;
  } else {
    float ageSec = max(0.0, (tNorm - a_arrive) * u_introSec);
    arrivalGlow = exp(-ageSec / 0.14);
    finalCol = mix(a_col, vec3(1.0, 0.96, 0.98), 0.70 * arrivalGlow);
    v_alpha = 1.0;
  }

  v_col = finalCol;
  v_mat = a_mat;
  v_sparkle = arrivalGlow;

  gl_Position = vec4(screenXY.x / max(u_aspect, 0.4), screenXY.y, clamp(-worldPos.z * 0.05, -0.99, 0.99), 1.0);
  gl_PointSize = clamp(u_pointScale * focal * sizeBoost, 2.4, 13.0);
}
`;

  const fragmentShaderSrc = `
precision highp float;

varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_sparkle;
varying float v_alpha;

void main() {
  if (v_alpha <= 0.01) discard;
  vec2 c = gl_PointCoord - 0.5;
  float dist = length(c);
  if (dist > 0.5) discard;
  float shapeAlpha = smoothstep(0.50, 0.14, dist) * v_alpha;

  vec3 viewDir = normalize(vec3(0.0, 0.0, 17.0) - v_worldPos);
  float facing = dot(v_nrm, viewDir);
  vec3 nrm = v_nrm * (facing < 0.0 ? -1.0 : 1.0);

  vec3 keyDir = normalize(vec3(-0.50, 0.68, 0.54));
  vec3 rimDir = normalize(vec3(0.80, 0.35, 0.10));

  float keyDot = dot(nrm, keyDir);
  float diffuse = max((keyDot + 0.35) / 1.35, 0.0);
  float rim = max(dot(nrm, rimDir), 0.0) * pow(1.0 - abs(facing), 2.0);
  float mirror = max(dot(nrm, normalize(keyDir + viewDir)), 0.0);

  // Material ambient & shininess lookup
  float ambient = 0.50;
  float shine = 0.13;
  if (v_mat > 1.5 && v_mat < 2.5) { ambient = 0.54; shine = 0.25; }
  else if (v_mat > 2.5 && v_mat < 3.5) { ambient = 0.46; shine = 0.04; }
  else if (v_mat > 3.5 && v_mat < 4.5) { ambient = 0.38; shine = 0.12; }
  else if (v_mat > 4.5 && v_mat < 5.5) { ambient = 0.60; shine = 0.10; }
  else if (v_mat > 5.5 && v_mat < 6.5) { ambient = 0.58; shine = 0.38; }
  else if (v_mat > 6.5) { ambient = 0.64; shine = 0.32; }

  float light = ambient + (1.10 - ambient) * diffuse + 0.30 * rim;
  vec3 col = v_col * light * 1.18;

  // Subsurface rose-pink shadow tint on lily petals
  if (v_mat < 1.5 || v_mat > 6.5) {
    float shadow = clamp(1.05 - light, 0.0, 0.5) * 2.0;
    vec3 petalShadow = vec3(236.0 / 255.0, 128.0 / 255.0, 184.0 / 255.0);
    col *= 1.0 + shadow * (petalShadow - 1.0);
  }

  col += vec3(1.0) * shine * pow(mirror, 24.0);

  // Dewdrop crystalline glint
  if (v_mat > 6.5) {
    float glint = smoothstep(0.88, 0.985, mirror);
    col = mix(col, vec3(1.0), glint);
  }

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), shapeAlpha);
}
`;

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('Lily shader error:', gl.getShaderInfoLog(sh));
      return null;
    }
    return sh;
  }

  const vs = compile(gl.VERTEX_SHADER, vertexShaderSrc);
  const fs = compile(gl.FRAGMENT_SHADER, fragmentShaderSrc);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn('Lily link error:', gl.getProgramInfoLog(prog));
    return null;
  }

  const vbo = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

  const FLOAT_BYTES = 4;
  const bindAttr = (name, size, offsetFloats) => {
    const loc = gl.getAttribLocation(prog, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * FLOAT_BYTES, offsetFloats * FLOAT_BYTES);
  };

  gl.useProgram(prog);
  bindAttr('a_pos0', 3, 0);
  bindAttr('a_pos1', 3, 3);
  bindAttr('a_pos2', 3, 6);
  bindAttr('a_nrm', 3, 9);
  bindAttr('a_col', 3, 12);
  bindAttr('a_mat', 1, 15);
  bindAttr('a_lily', 1, 16);
  bindAttr('a_arrive', 1, 17);
  bindAttr('a_start', 3, 18);
  bindAttr('a_drift', 2, 21);

  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uIntroSec = gl.getUniformLocation(prog, 'u_introSec');
  const uLoopSec = gl.getUniformLocation(prog, 'u_loopSec');
  const uYaw = gl.getUniformLocation(prog, 'u_yaw');
  const uTilt = gl.getUniformLocation(prog, 'u_tilt');
  const uPointScale = gl.getUniformLocation(prog, 'u_pointScale');
  const uAspect = gl.getUniformLocation(prog, 'u_aspect');
  const uTiltNudge = gl.getUniformLocation(prog, 'u_tiltNudge');

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(5 / 255, 6 / 255, 6 / 255, 1.0);

  let width = 1;
  let height = 1;
  let dpr = 1;
  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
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

  // Interactive subtle pointer tilt
  let targetNudgeX = 0;
  let targetNudgeY = 0;
  let curNudgeX = 0;
  let curNudgeY = 0;
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    targetNudgeX = nx * 0.22;
    targetNudgeY = ny * 0.12;
  }, { passive: true });

  let rafId = null;
  let active = true;
  let startMs = performance.now();
  const INTRO_SEC = 4.2;
  const LOOP_SEC = 14.0;

  function renderFrame(elapsedSec) {
    resize();
    curNudgeX += (targetNudgeX - curNudgeX) * 0.05;
    curNudgeY += (targetNudgeY - curNudgeY) * 0.05;

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);

    const phase = (TAU * Math.max(0, elapsedSec - INTRO_SEC)) / LOOP_SEC;
    const yaw = phase + 0.35 * Math.sin(phase) + (30 * Math.PI) / 180;
    const tilt = (30 * Math.PI) / 180;
    const aspect = width / Math.max(1, height);
    const pointScale = Math.max(4.4, Math.min(width, height) * 0.0082);

    gl.uniform1f(uTime, elapsedSec);
    gl.uniform1f(uIntroSec, INTRO_SEC);
    gl.uniform1f(uLoopSec, LOOP_SEC);
    gl.uniform1f(uYaw, yaw);
    gl.uniform1f(uTilt, tilt);
    gl.uniform1f(uPointScale, pointScale);
    gl.uniform1f(uAspect, aspect);
    gl.uniform2f(uTiltNudge, curNudgeX, curNudgeY);

    gl.drawArrays(gl.POINTS, 0, count);

    // Draw animated Blue Morpho Butterfly orbiting above the bouquet
    drawButterfly(elapsedSec, tilt, aspect, pointScale);
  }

  // Build Morpho butterfly points (left/right wings + body)
  const bSpan = 1.35;
  const bHalf = bSpan / 2;
  const bRaw = [];
  const foreAng = [-12, 2, 22, 42, 58, 72];
  const foreRad = [0.40, 0.74, 0.96, 1.08, 0.80, 0.0];
  const hindAng = [-84, -70, -48, -28, -8, 6];
  const hindRad = [0.0, 0.55, 0.80, 0.80, 0.66, 0.0];
  for (let ix = 1; ix <= 24; ix++) {
    const x = (ix / 24) * 1.1;
    for (let iz = -24; iz <= 24; iz++) {
      const z = (iz / 24) * 1.1;
      const r = Math.hypot(x, z);
      const aDeg = (Math.atan2(z, x) * 180) / Math.PI;
      const lim = Math.max(interpArr(aDeg, foreAng, foreRad), interpArr(aDeg, hindAng, hindRad));
      if (r < lim && lim > 0.01) {
        const q = r / lim;
        let col = mix3(COLORS.MORPHO_LIGHT, COLORS.MORPHO_BLUE, smoothstep(0.10, 0.62, q));
        col = mix3(col, COLORS.MORPHO_EDGE, smoothstep(0.80, 0.88, q));
        if (Math.sin(aDeg * 0.42) > 0.75) {
          col = mix3(col, [0.9, 0.94, 1.0], smoothstep(0.88, 0.93, q));
        }
        bRaw.push({ x: x * bHalf, z: z * bHalf, side: 1, col });
        bRaw.push({ x: x * bHalf, z: z * bHalf, side: -1, col });
      }
    }
  }
  const bStride = 9; // pos(3) + nrm(3) + col(3)
  const bBuf = gl.createBuffer();
  const bArray = new Float32Array(bRaw.length * bStride);
  const bVertSrc = `
precision highp float;
attribute vec3 a_bPos;
attribute vec3 a_bNrm;
attribute vec3 a_bCol;
uniform float u_aspect;
uniform float u_pointScale;
varying vec3 v_col;
varying vec3 v_nrm;
varying vec3 v_worldPos;
varying float v_mat;
varying float v_sparkle;
varying float v_alpha;
void main() {
  float depth = 17.0 - a_bPos.z;
  float focal = 17.0 / max(depth, 1.0);
  float viewSpan = u_aspect > 1.0 ? 9.6 : 11.8;
  float yLift = u_aspect > 1.0 ? 1.28 : 2.15;
  vec2 screenXY = vec2(a_bPos.x, a_bPos.y + yLift) * focal * (2.0 / viewSpan);
  v_col = a_bCol;
  v_nrm = a_bNrm;
  v_worldPos = a_bPos;
  v_mat = 6.0;
  v_sparkle = 0.2;
  v_alpha = 0.98;
  gl_Position = vec4(screenXY.x / max(u_aspect, 0.4), screenXY.y, clamp(-a_bPos.z * 0.05, -0.99, 0.99), 1.0);
  gl_PointSize = clamp(u_pointScale * focal * 0.95, 2.0, 9.0);
}`;
  const bVs = compile(gl.VERTEX_SHADER, bVertSrc);
  const bProg = bVs ? gl.createProgram() : null;
  if (bProg) {
    gl.attachShader(bProg, bVs);
    gl.attachShader(bProg, fs);
    gl.linkProgram(bProg);
  }

  function drawButterfly(elapsedSec, tilt, aspect, pointScale) {
    if (!bProg) return;
    const sec = elapsedSec - INTRO_SEC;
    const phase = (TAU * sec) / LOOP_SEC;
    const beat = Math.sin(30 * phase);
    const flap = ((24 + 40 * beat) * Math.PI) / 180;
    const cf = Math.cos(flap);
    const sf = Math.sin(flap);

    const pNow = butterflyPath(sec);
    const pPrev = butterflyPath(sec - 0.04);
    const pNext = butterflyPath(sec + 0.04);
    const ahead = norm3([(pNext[0] - pPrev[0]), (pNext[1] - pPrev[1]) * 0.6, (pNext[2] - pPrev[2])]);
    const side = norm3(cross3([-0.15, 1.0, 0.75], ahead));
    const up = cross3(ahead, side);
    const where = [pNow[0], pNow[1] - 0.05 * beat, pNow[2]];

    const cx = Math.cos(tilt);
    const sx = Math.sin(tilt);

    for (let i = 0; i < bRaw.length; i++) {
      const w = bRaw[i];
      const lx = w.x * cf * w.side;
      const ly = w.x * sf;
      const lz = w.z;
      const wx = where[0] + lx * side[0] + ly * up[0] + lz * ahead[0];
      const wy = where[1] + lx * side[1] + ly * up[1] + lz * ahead[1];
      const wz = where[2] + lx * side[2] + ly * up[2] + lz * ahead[2];

      const rx = wx;
      const ry = wy * cx - wz * sx;
      const rz = wy * sx + wz * cx;

      const nxL = -sf * w.side;
      const nyL = cf;
      const nwx = nxL * side[0] + nyL * up[0];
      const nwy = nxL * side[1] + nyL * up[1];
      const nwz = nxL * side[2] + nyL * up[2];

      const o = i * bStride;
      bArray[o + 0] = rx; bArray[o + 1] = ry; bArray[o + 2] = rz;
      bArray[o + 3] = nwx; bArray[o + 4] = nwy * cx - nwz * sx; bArray[o + 5] = nwy * sx + nwz * cx;
      bArray[o + 6] = w.col[0]; bArray[o + 7] = w.col[1]; bArray[o + 8] = w.col[2];
    }

    gl.useProgram(bProg);
    gl.bindBuffer(gl.ARRAY_BUFFER, bBuf);
    gl.bufferData(gl.ARRAY_BUFFER, bArray, gl.DYNAMIC_DRAW);

    const locP = gl.getAttribLocation(bProg, 'a_bPos');
    const locN = gl.getAttribLocation(bProg, 'a_bNrm');
    const locC = gl.getAttribLocation(bProg, 'a_bCol');
    if (locP >= 0) { gl.enableVertexAttribArray(locP); gl.vertexAttribPointer(locP, 3, gl.FLOAT, false, bStride * 4, 0); }
    if (locN >= 0) { gl.enableVertexAttribArray(locN); gl.vertexAttribPointer(locN, 3, gl.FLOAT, false, bStride * 4, 12); }
    if (locC >= 0) { gl.enableVertexAttribArray(locC); gl.vertexAttribPointer(locC, 3, gl.FLOAT, false, bStride * 4, 24); }

    gl.uniform1f(gl.getUniformLocation(bProg, 'u_aspect'), aspect);
    gl.uniform1f(gl.getUniformLocation(bProg, 'u_pointScale'), pointScale);
    gl.drawArrays(gl.POINTS, 0, bRaw.length);

    // Restore main bouquet buffer bindings for next frame
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    bindAttr('a_pos0', 3, 0);
    bindAttr('a_pos1', 3, 3);
    bindAttr('a_pos2', 3, 6);
    bindAttr('a_nrm', 3, 9);
    bindAttr('a_col', 3, 12);
    bindAttr('a_mat', 1, 15);
    bindAttr('a_lily', 1, 16);
    bindAttr('a_arrive', 1, 17);
    bindAttr('a_start', 3, 18);
    bindAttr('a_drift', 2, 21);
  }

  if (reducedMotion) {
    renderFrame(INTRO_SEC + 3.0);
  } else {
    const loop = (now) => {
      if (!active) {
        rafId = null;
        return;
      }
      const elapsed = (now - startMs) * 0.001;
      renderFrame(elapsed);
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  return {
    pause() {
      active = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    },
    resume() {
      if (reducedMotion || active) return;
      active = true;
      rafId = requestAnimationFrame((now) => {
        const loop = (t) => {
          if (!active) {
            rafId = null;
            return;
          }
          renderFrame((t - startMs) * 0.001);
          rafId = requestAnimationFrame(loop);
        };
        loop(now);
      });
    },
    replay() {
      startMs = performance.now();
      if (reducedMotion) renderFrame(INTRO_SEC + 3.0);
    },
  };
}
