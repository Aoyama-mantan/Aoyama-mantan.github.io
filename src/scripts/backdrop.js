function mulberry32(seed) {
  return () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isDarkTheme() {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark') return true;
  if (attr === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

/**
 * 1. Cosmos bipinnatus (波斯菊) — Pure 8-petaled scalloped blossom, zero stems/leaves
 */
function drawCosmosBlossom(ctx, radius, pal, tiltY, phase) {
  ctx.save();
  ctx.scale(1, tiltY);

  const petalCount = 8;
  for (let i = 0; i < petalCount; i++) {
    const angle = (i / petalCount) * Math.PI * 2 + Math.sin(phase + i * 1.7) * 0.03;
    ctx.save();
    ctx.rotate(angle);

    const len = radius * (0.94 + (i % 2) * 0.07);
    const halfW = radius * 0.30;

    const grad = ctx.createLinearGradient(0, 0, 0, -len);
    grad.addColorStop(0, pal.base);
    grad.addColorStop(0.38, pal.mid);
    grad.addColorStop(1, pal.tip);

    ctx.fillStyle = grad;
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 0.65;

    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.08);
    ctx.bezierCurveTo(-halfW * 0.46, -len * 0.34, -halfW * 1.1, -len * 0.72, -halfW * 0.86, -len * 0.94);
    ctx.quadraticCurveTo(-halfW * 0.52, -len * 1.03, -halfW * 0.28, -len * 0.93);
    ctx.quadraticCurveTo(0, -len * 1.05, halfW * 0.28, -len * 0.93);
    ctx.quadraticCurveTo(halfW * 0.52, -len * 1.03, halfW * 0.86, -len * 0.94);
    ctx.bezierCurveTo(halfW * 1.1, -len * 0.72, halfW * 0.46, -len * 0.34, 0, -radius * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Delicate petal pleats
    ctx.strokeStyle = pal.vein;
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.16);
    ctx.lineTo(0, -len * 0.80);
    ctx.moveTo(-halfW * 0.16, -radius * 0.22);
    ctx.lineTo(-halfW * 0.35, -len * 0.74);
    ctx.moveTo(halfW * 0.16, -radius * 0.22);
    ctx.lineTo(halfW * 0.35, -len * 0.74);
    ctx.stroke();

    ctx.restore();
  }

  // Nectar halo around center
  ctx.fillStyle = pal.collar;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.24, 0, Math.PI * 2);
  ctx.fill();

  // Warm golden pollen center
  const centerR = radius * 0.19;
  const cGrad = ctx.createRadialGradient(-centerR * 0.2, -centerR * 0.2, 0.5, 0, 0, centerR);
  cGrad.addColorStop(0, '#fff0a6');
  cGrad.addColorStop(0.65, '#e6a02e');
  cGrad.addColorStop(1, '#9e5d10');
  ctx.fillStyle = cGrad;
  ctx.beginPath();
  ctx.arc(0, 0, centerR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff5c0';
  for (let d = 0; d < 8; d++) {
    const da = (d / 8) * Math.PI * 2 + 0.25;
    ctx.beginPath();
    ctx.arc(Math.cos(da) * centerR * 0.8, Math.sin(da) * centerR * 0.8, Math.max(0.7, radius * 0.026), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 2. Rosa (玫瑰) — Pure layered spiral velvet blossom, zero sepals/stems/leaves
 */
function drawRoseBlossom(ctx, radius, pal, tiltY, phase) {
  ctx.save();
  ctx.scale(1, tiltY);

  const goldenAngle = 2.399963;
  const rings = [
    { count: 6, dist: 0.44, len: 0.70, wid: 0.64, fill: pal.outer, rim: pal.rim },
    { count: 6, dist: 0.28, len: 0.54, wid: 0.50, fill: pal.mid, rim: pal.rim },
    { count: 5, dist: 0.14, len: 0.36, wid: 0.35, fill: pal.inner, rim: pal.rimSoft },
  ];

  let idx = 0;
  for (const ring of rings) {
    for (let i = 0; i < ring.count; i++) {
      idx++;
      const angle = idx * goldenAngle + phase * 0.12;
      ctx.save();
      ctx.rotate(angle);
      const yOff = -radius * ring.dist;
      const pLen = radius * ring.len;
      const pWid = radius * ring.wid;

      ctx.fillStyle = ring.fill;
      ctx.strokeStyle = ring.rim;
      ctx.lineWidth = 0.75;

      ctx.beginPath();
      ctx.moveTo(0, yOff + pLen * 0.36);
      ctx.bezierCurveTo(-pWid, yOff + pLen * 0.16, -pWid * 0.96, yOff - pLen * 0.58, 0, yOff - pLen * 0.52);
      ctx.bezierCurveTo(pWid * 0.96, yOff - pLen * 0.58, pWid, yOff + pLen * 0.16, 0, yOff + pLen * 0.36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Tightly furled velvet rose heart
  ctx.fillStyle = pal.heart;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.19, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = pal.rim;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let t = 0; t < 16; t++) {
    const frac = t / 15;
    const th = frac * Math.PI * 3.1 + phase;
    const rr = frac * radius * 0.18;
    const px = Math.cos(th) * rr;
    const py = Math.sin(th) * rr;
    if (t === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.restore();
}

/**
 * 3. Anemone / Camellia (银莲花 / 山茶花) — Rounded silk petals with starry stamen ring
 */
function drawAnemoneBlossom(ctx, radius, pal, tiltY) {
  ctx.save();
  ctx.scale(1, tiltY);

  for (let layer = 0; layer < 2; layer++) {
    const count = 6;
    const rScale = layer === 0 ? 1.0 : 0.78;
    const offset = layer * (Math.PI / 6);
    for (let i = 0; i < count; i++) {
      ctx.save();
      ctx.rotate((i / count) * Math.PI * 2 + offset);
      const len = radius * rScale;
      const wid = radius * 0.48 * rScale;
      const grad = ctx.createRadialGradient(0, -len * 0.2, 1, 0, -len * 0.55, len);
      grad.addColorStop(0, pal.base);
      grad.addColorStop(1, pal.tip);
      ctx.fillStyle = grad;
      ctx.strokeStyle = pal.edge;
      ctx.lineWidth = 0.65;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-wid, -len * 0.25, -wid * 0.92, -len * 0.96, 0, -len);
      ctx.bezierCurveTo(wid * 0.92, -len * 0.96, wid, -len * 0.25, 0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Starry anther ring around deep plum/indigo or golden button eye
  const stamenR = radius * 0.28;
  ctx.strokeStyle = pal.antherRing;
  ctx.fillStyle = pal.antherDot;
  ctx.lineWidth = 0.6;
  for (let s = 0; s < 14; s++) {
    const sa = (s / 14) * Math.PI * 2;
    const sx = Math.cos(sa) * stamenR;
    const sy = Math.sin(sa) * stamenR;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx, sy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.8, radius * 0.035), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 4. Hydrangea Floret (四瓣绣球小花) — Delicate 4-sepal pastel blossom
 */
function drawHydrangeaFloret(ctx, radius, pal, tiltY) {
  ctx.save();
  ctx.scale(1, tiltY);

  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2 + 0.2);
    const len = radius * (i % 2 === 0 ? 1.0 : 0.9);
    const wid = radius * 0.56;
    const grad = ctx.createRadialGradient(0, -len * 0.25, 0.5, 0, -len * 0.55, len);
    grad.addColorStop(0, pal.base);
    grad.addColorStop(1, pal.tip);
    ctx.fillStyle = grad;
    ctx.strokeStyle = pal.edge;
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.06);
    ctx.bezierCurveTo(-wid, -len * 0.3, -wid * 0.85, -len * 0.95, 0, -len);
    ctx.bezierCurveTo(wid * 0.85, -len * 0.95, wid, -len * 0.3, 0, -radius * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = pal.center;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function initBackdrop() {
  const canvas = document.getElementById('backdrop');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const rand = mulberry32(20261128);

  // Rich, diverse multicolor palettes for Light & Dark themes
  const buildPalettes = (dark) => {
    const a = dark ? 0.86 : 0.88;
    return {
      cosmos: [
        // 0: Sakura Blush Pink
        {
          base: `rgba(224, 92, 138, ${a})`,
          mid: `rgba(248, 174, 200, ${a})`,
          tip: dark ? 'rgba(255, 224, 236, 0.86)' : 'rgba(255, 242, 247, 0.94)',
          edge: 'rgba(218, 98, 138, 0.32)',
          vein: 'rgba(198, 68, 112, 0.22)',
          collar: 'rgba(196, 38, 84, 0.56)',
        },
        // 1: Sunset Apricot & Buttercup Yellow Cosmos (黄波斯菊)
        {
          base: `rgba(226, 112, 42, ${a})`,
          mid: `rgba(248, 178, 86, ${a})`,
          tip: dark ? 'rgba(255, 226, 152, 0.86)' : 'rgba(255, 240, 188, 0.93)',
          edge: 'rgba(224, 132, 48, 0.32)',
          vein: 'rgba(204, 96, 28, 0.22)',
          collar: 'rgba(198, 76, 20, 0.58)',
        },
        // 2: Misty Lavender & Violet Cosmos
        {
          base: `rgba(138, 82, 204, ${a})`,
          mid: `rgba(186, 146, 236, ${a})`,
          tip: dark ? 'rgba(228, 206, 255, 0.85)' : 'rgba(242, 230, 255, 0.94)',
          edge: 'rgba(156, 108, 214, 0.32)',
          vein: 'rgba(124, 72, 186, 0.22)',
          collar: 'rgba(116, 56, 178, 0.56)',
        },
        // 3: Ivory Pearl Picotee Cosmos (奶白粉边波斯菊)
        {
          base: dark ? 'rgba(232, 156, 184, 0.82)' : 'rgba(238, 176, 196, 0.82)',
          mid: dark ? 'rgba(248, 238, 242, 0.84)' : 'rgba(255, 250, 246, 0.94)',
          tip: dark ? 'rgba(246, 196, 214, 0.86)' : 'rgba(248, 214, 226, 0.92)',
          edge: 'rgba(216, 136, 164, 0.34)',
          vein: 'rgba(186, 128, 148, 0.18)',
          collar: 'rgba(204, 88, 124, 0.48)',
        },
        // 4: Carmine Ruby Cosmos
        {
          base: `rgba(156, 20, 58, ${a})`,
          mid: `rgba(214, 48, 92, ${a})`,
          tip: `rgba(242, 98, 136, ${a})`,
          edge: 'rgba(255, 168, 192, 0.32)',
          vein: 'rgba(112, 12, 42, 0.30)',
          collar: 'rgba(118, 12, 42, 0.72)',
        },
      ],
      rose: [
        // 0: Classic Velvet Crimson Rose
        {
          outer: `rgba(208, 32, 68, ${a})`,
          mid: 'rgba(172, 20, 52, 0.92)',
          inner: 'rgba(130, 10, 36, 0.95)',
          heart: '#66071c',
          rim: 'rgba(255, 204, 218, 0.48)',
          rimSoft: 'rgba(255, 224, 232, 0.38)',
        },
        // 1: Juliet Peach & Champagne Rose (香槟蜜桃玫瑰)
        {
          outer: `rgba(246, 196, 164, ${a})`,
          mid: 'rgba(238, 152, 118, 0.91)',
          inner: 'rgba(218, 108, 82, 0.94)',
          heart: '#b84c38',
          rim: 'rgba(255, 246, 236, 0.62)',
          rimSoft: 'rgba(255, 236, 222, 0.48)',
        },
        // 2: Ocean Song Mauve / Lilac Rose (紫玫瑰)
        {
          outer: `rgba(196, 156, 228, ${a})`,
          mid: 'rgba(164, 116, 206, 0.91)',
          inner: 'rgba(128, 78, 176, 0.94)',
          heart: '#5e2c91',
          rim: 'rgba(246, 232, 255, 0.55)',
          rimSoft: 'rgba(238, 218, 255, 0.42)',
        },
        // 3: Coral Tea Rose (珊瑚粉玫瑰)
        {
          outer: `rgba(244, 136, 158, ${a})`,
          mid: 'rgba(226, 88, 118, 0.91)',
          inner: 'rgba(188, 48, 82, 0.94)',
          heart: '#9e1b40',
          rim: 'rgba(255, 234, 240, 0.56)',
          rimSoft: 'rgba(255, 222, 232, 0.44)',
        },
        // 4: Cream & Alabaster Rose (奶油白玫瑰)
        {
          outer: dark ? 'rgba(244, 236, 226, 0.84)' : 'rgba(252, 244, 232, 0.92)',
          mid: dark ? 'rgba(234, 214, 196, 0.88)' : 'rgba(244, 226, 204, 0.93)',
          inner: dark ? 'rgba(218, 184, 162, 0.90)' : 'rgba(232, 198, 172, 0.95)',
          heart: '#c48c68',
          rim: 'rgba(255, 255, 252, 0.68)',
          rimSoft: 'rgba(255, 248, 240, 0.52)',
        },
      ],
      anemone: [
        // 0: Periwinkle Sky-Blue Anemone (晴空蓝银莲花)
        {
          base: `rgba(104, 152, 228, ${a})`,
          tip: dark ? 'rgba(186, 214, 255, 0.86)' : 'rgba(214, 232, 255, 0.94)',
          edge: 'rgba(98, 144, 218, 0.34)',
          antherRing: 'rgba(54, 42, 92, 0.55)',
          antherDot: '#34265c',
          eye: '#231842',
        },
        // 1: Blush White Camellia with Golden Stamens (粉白山茶)
        {
          base: `rgba(244, 172, 194, ${a})`,
          tip: dark ? 'rgba(255, 238, 244, 0.86)' : 'rgba(255, 248, 250, 0.95)',
          edge: 'rgba(218, 142, 168, 0.32)',
          antherRing: 'rgba(218, 156, 42, 0.65)',
          antherDot: '#f5c84c',
          eye: '#d48c24',
        },
      ],
      hydrangea: [
        // 0: Hydrangea Mist Blue (雾蓝绣球小花)
        {
          base: `rgba(96, 156, 232, ${a})`,
          tip: dark ? 'rgba(194, 224, 255, 0.85)' : 'rgba(218, 238, 255, 0.93)',
          edge: 'rgba(92, 148, 222, 0.32)',
          center: '#f2cb58',
        },
        // 1: Lilac Pink Hydrangea
        {
          base: `rgba(188, 128, 226, ${a})`,
          tip: dark ? 'rgba(234, 206, 255, 0.85)' : 'rgba(244, 226, 255, 0.93)',
          edge: 'rgba(172, 114, 212, 0.32)',
          center: '#f5d268',
        },
        // 2: Mint-Apricot Blossom
        {
          base: `rgba(242, 158, 108, ${a})`,
          tip: dark ? 'rgba(255, 222, 194, 0.85)' : 'rgba(255, 238, 220, 0.93)',
          edge: 'rgba(226, 138, 88, 0.32)',
          center: '#e85c78',
        },
      ],
      petals: [
        dark ? 'rgba(242, 82, 122, 0.62)' : 'rgba(214, 52, 92, 0.54)',    // Rose Crimson
        dark ? 'rgba(248, 158, 190, 0.58)' : 'rgba(238, 132, 168, 0.54)', // Sakura Pink
        dark ? 'rgba(248, 182, 104, 0.58)' : 'rgba(238, 156, 72, 0.54)',  // Apricot Gold
        dark ? 'rgba(190, 148, 242, 0.58)' : 'rgba(166, 118, 224, 0.52)', // Lavender
        dark ? 'rgba(132, 178, 248, 0.56)' : 'rgba(108, 158, 232, 0.52)', // Periwinkle Blue
        dark ? 'rgba(252, 236, 224, 0.50)' : 'rgba(246, 212, 192, 0.58)', // Champagne Peach
      ],
    };
  };

  // Curated stemless floating blossoms distributed gracefully across viewport
  // Keeping lower-left Landing text zone gentle & airy while filling upper/right/mid canvas richly
  const blossoms = [
    // Soft background blooms (depth 0.16 - 0.28)
    { kind: 'cosmos', variety: 2, x: 0.12, y: 0.18, r: 18, tilt: 0.88, depth: 0.18, rot: 0.3, vrot: 0.0018, phase: 0.5 },
    { kind: 'hydrangea', variety: 0, x: 0.27, y: 0.14, r: 13, tilt: 0.92, depth: 0.16, rot: 1.1, vrot: -0.0022, phase: 1.2 },
    { kind: 'rose', variety: 1, x: 0.42, y: 0.22, r: 19, tilt: 0.86, depth: 0.22, rot: 2.1, vrot: 0.0015, phase: 2.0 },
    { kind: 'anemone', variety: 0, x: 0.56, y: 0.15, r: 18, tilt: 0.90, depth: 0.20, rot: 0.8, vrot: -0.0017, phase: 2.9 },
    { kind: 'cosmos', variety: 3, x: 0.74, y: 0.16, r: 21, tilt: 0.85, depth: 0.24, rot: 1.5, vrot: 0.0019, phase: 3.6 },
    { kind: 'hydrangea', variety: 1, x: 0.88, y: 0.19, r: 15, tilt: 0.90, depth: 0.20, rot: 0.4, vrot: -0.0024, phase: 4.1 },
    { kind: 'rose', variety: 4, x: 0.36, y: 0.78, r: 17, tilt: 0.88, depth: 0.20, rot: 2.6, vrot: 0.0016, phase: 4.8 },
    { kind: 'hydrangea', variety: 2, x: 0.52, y: 0.84, r: 14, tilt: 0.92, depth: 0.18, rot: 1.9, vrot: -0.0020, phase: 5.4 },

    // Midground vibrant blossoms (depth 0.35 - 0.52)
    { kind: 'cosmos', variety: 1, x: 0.48, y: 0.44, r: 25, tilt: 0.88, depth: 0.38, rot: 0.6, vrot: 0.0020, phase: 0.8 },
    { kind: 'rose', variety: 2, x: 0.63, y: 0.32, r: 24, tilt: 0.90, depth: 0.42, rot: 1.7, vrot: -0.0016, phase: 1.6 },
    { kind: 'anemone', variety: 1, x: 0.82, y: 0.30, r: 24, tilt: 0.86, depth: 0.44, rot: 2.4, vrot: 0.0018, phase: 2.3 },
    { kind: 'hydrangea', variety: 0, x: 0.57, y: 0.58, r: 16, tilt: 0.94, depth: 0.36, rot: 0.2, vrot: -0.0025, phase: 3.0 },
    { kind: 'cosmos', variety: 0, x: 0.71, y: 0.68, r: 26, tilt: 0.84, depth: 0.46, rot: 1.2, vrot: 0.0017, phase: 3.8 },
    { kind: 'rose', variety: 3, x: 0.91, y: 0.46, r: 23, tilt: 0.88, depth: 0.40, rot: 2.9, vrot: -0.0019, phase: 4.5 },
    { kind: 'anemone', variety: 0, x: 0.86, y: 0.78, r: 22, tilt: 0.90, depth: 0.42, rot: 0.9, vrot: 0.0021, phase: 5.2 },
    { kind: 'hydrangea', variety: 1, x: 0.66, y: 0.86, r: 15, tilt: 0.92, depth: 0.34, rot: 2.1, vrot: -0.0023, phase: 0.3 },

    // Hero foreground blossoms (depth 0.60 - 0.76)
    { kind: 'rose', variety: 0, x: 0.68, y: 0.48, r: 31, tilt: 0.92, depth: 0.66, rot: 0.5, vrot: 0.0014, phase: 1.1 },
    { kind: 'cosmos', variety: 0, x: 0.79, y: 0.56, r: 33, tilt: 0.88, depth: 0.68, rot: 1.8, vrot: -0.0016, phase: 2.2 },
    { kind: 'rose', variety: 1, x: 0.59, y: 0.73, r: 28, tilt: 0.90, depth: 0.60, rot: 2.7, vrot: 0.0015, phase: 3.4 },
    { kind: 'cosmos', variety: 2, x: 0.92, y: 0.64, r: 30, tilt: 0.86, depth: 0.62, rot: 0.9, vrot: -0.0018, phase: 4.6 },
    { kind: 'cosmos', variety: 4, x: 0.75, y: 0.86, r: 27, tilt: 0.90, depth: 0.58, rot: 1.4, vrot: 0.0017, phase: 5.7 },
  ];

  // Ambient multicolor drifting petals
  const petals = Array.from({ length: 28 }, (_, idx) => ({
    x: rand(),
    y: rand(),
    size: 4.2 + rand() * 5.6,
    vx: 0.00018 + rand() * 0.00032,
    vy: 0.00022 + rand() * 0.00036,
    rot: rand() * Math.PI * 2,
    vrot: (rand() - 0.5) * 0.02,
    spin: rand() * Math.PI * 2,
    vspin: 0.015 + rand() * 0.024,
    colorIdx: idx % 6,
    alpha: 0.30 + rand() * 0.36,
  }));

  // Interactive burst blossoms & petals ("拂花")
  const bursts = [];

  // Luminous pollen & dew motes
  const motes = Array.from({ length: 30 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.7 + rand() * 1.3,
    vx: (rand() - 0.35) * 0.00022,
    vy: -0.00008 - rand() * 0.00014,
    hue: Math.floor(rand() * 4),
    alpha: 0.10 + rand() * 0.18,
  }));

  let width = 0;
  let height = 0;
  let mouseX = 0.55;
  let mouseY = 0.5;
  let targetX = 0.55;
  let targetY = 0.5;
  let time = 0;

  const spawnBloomBurst = (clientX, clientY, count = 12) => {
    if (reducedMotion || bursts.length > 65) return;
    const originX = clientX ?? width * 0.72;
    const originY = clientY ?? height * 0.45;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.9 + Math.random() * 2.5;
      const isMiniFlower = i % 3 === 0;
      bursts.push({
        isMiniFlower,
        kind: i % 6 === 0 ? 'cosmos' : 'hydrangea',
        variety: i % 5,
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd + 0.35,
        vy: Math.sin(ang) * spd - 0.35,
        size: isMiniFlower ? 9 + Math.random() * 6 : 5.5 + Math.random() * 5.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        spin: Math.random() * Math.PI * 2,
        vspin: 0.035 + Math.random() * 0.035,
        colorIdx: i % 6,
        life: 1.0,
      });
    }
  };

  const drawPetalShape = (size, color, spin) => {
    ctx.save();
    ctx.scale(1, Math.max(0.26, Math.abs(Math.cos(spin))));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.55);
    ctx.bezierCurveTo(-size * 0.72, size * 0.15, -size * 0.68, -size * 0.58, 0, -size * 0.48);
    ctx.bezierCurveTo(size * 0.68, -size * 0.58, size * 0.72, size * 0.15, 0, size * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const resize = () => {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = () => {
    const dark = isDarkTheme();
    const bgHex = dark ? '#0f0d13' : '#fcfaf8';
    const palettes = buildPalettes(dark);

    mouseX += (targetX - mouseX) * 0.045;
    mouseY += (targetY - mouseY) * 0.045;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const parallaxX = (mouseX - 0.5) * 34;
    const parallaxY = (mouseY - 0.5) * 24;
    const scaleFactor = Math.min(1.12, Math.max(0.68, width / 1280));

    // 1. Soft multicolor pastel aura washes (rose-blush + lavender + warm apricot)
    const washes = [
      { x: 0.76, y: 0.46, r: 0.52, rgb: dark ? '224, 72, 118' : '242, 148, 178', a: dark ? 0.09 : 0.11 },
      { x: 0.62, y: 0.24, r: 0.42, rgb: dark ? '156, 108, 228' : '192, 162, 242', a: dark ? 0.07 : 0.085 },
      { x: 0.84, y: 0.76, r: 0.40, rgb: dark ? '232, 152, 76' : '248, 192, 132', a: dark ? 0.06 : 0.08 },
    ];
    for (const w of washes) {
      const wx = w.x * width + parallaxX * 0.35;
      const wy = w.y * height + parallaxY * 0.35;
      const wr = Math.max(width, height) * w.r;
      const g = ctx.createRadialGradient(wx, wy, 8, wx, wy, wr);
      g.addColorStop(0, `rgba(${w.rgb}, ${w.a})`);
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }

    // 2. Weightless Floating Multicolor Blossoms (Zero stems, zero branches!)
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      if (width < 680 && b.x < 0.46 && i % 2 === 1) continue;

      if (!reducedMotion) {
        b.rot += b.vrot;
      }

      // Serene floating Lissajous drift + scroll & cursor parallax
      const floatX = Math.sin(time * 0.55 + b.phase) * 14 * b.depth;
      const floatY = Math.cos(time * 0.48 + b.phase * 1.3) * 11 * b.depth;
      const scrollShiftY = -scrollProgress * 68 * b.depth;

      let bx = b.x * width + floatX + parallaxX * b.depth;
      let by = b.y * height + floatY + parallaxY * b.depth + scrollShiftY;

      // Wrap vertically when scrolling so blossoms stay balanced across viewport
      if (by < -60) by += height + 120;
      if (by > height + 60) by -= height + 120;

      // Gentle cursor breeze repulsion
      const dx = bx - mouseX * width;
      const dy = by - mouseY * height;
      const dist = Math.hypot(dx, dy);
      if (dist < 160 && dist > 1) {
        const push = (1 - dist / 160) * 14 * b.depth;
        bx += (dx / dist) * push;
        by += (dy / dist) * push;
      }

      const breathe = 1 + Math.sin(time * 0.9 + b.phase) * 0.035;
      const radius = b.r * scaleFactor * breathe;
      const alpha = Math.min(0.95, 0.38 + b.depth * 0.85);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(bx, by);
      ctx.rotate(b.rot);

      // Soft ambient drop glow behind foreground blossoms
      if (b.depth > 0.45) {
        ctx.shadowColor = dark ? 'rgba(0, 0, 0, 0.38)' : 'rgba(92, 42, 68, 0.12)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 4;
      }

      if (b.kind === 'cosmos') {
        drawCosmosBlossom(ctx, radius, palettes.cosmos[b.variety % palettes.cosmos.length], b.tilt, b.phase + time * 0.3);
      } else if (b.kind === 'rose') {
        drawRoseBlossom(ctx, radius, palettes.rose[b.variety % palettes.rose.length], b.tilt, b.phase);
      } else if (b.kind === 'anemone') {
        drawAnemoneBlossom(ctx, radius, palettes.anemone[b.variety % palettes.anemone.length], b.tilt);
      } else {
        drawHydrangeaFloret(ctx, radius, palettes.hydrangea[b.variety % palettes.hydrangea.length], b.tilt);
      }

      ctx.restore();
    }

    // 3. Ambient Multicolor Drifting Petals
    for (const p of petals) {
      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy + Math.sin(time + p.spin) * 0.00012;
        p.rot += p.vrot;
        p.spin += p.vspin;
        if (p.x > 1.04) p.x = -0.04;
        if (p.y > 1.04) {
          p.y = -0.04;
          p.x = rand();
        }
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x * width, p.y * height);
      ctx.rotate(p.rot);
      drawPetalShape(p.size * scaleFactor, palettes.petals[p.colorIdx], p.spin);
      ctx.restore();
    }

    // 4. Interactive Burst Mini-Blossoms & Petals ("拂花")
    for (let i = bursts.length - 1; i >= 0; i--) {
      const bp = bursts[i];
      bp.x += bp.vx;
      bp.y += bp.vy;
      bp.vy += 0.018;
      bp.vx *= 0.992;
      bp.rot += bp.vrot;
      bp.spin += bp.vspin;
      bp.life -= 0.008;
      if (bp.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(0.9, bp.life);
      ctx.translate(bp.x, bp.y);
      ctx.rotate(bp.rot);
      if (bp.isMiniFlower) {
        if (bp.kind === 'cosmos') {
          drawCosmosBlossom(ctx, bp.size, palettes.cosmos[bp.variety % palettes.cosmos.length], 0.9, bp.spin);
        } else {
          drawHydrangeaFloret(ctx, bp.size * 0.85, palettes.hydrangea[bp.variety % palettes.hydrangea.length], 0.9);
        }
      } else {
        drawPetalShape(bp.size, palettes.petals[bp.colorIdx], bp.spin);
      }
      ctx.restore();
    }

    // 5. Pastel Pollen & Luminous Motes
    const moteColors = [
      '232, 178, 72',   // Gold
      '238, 128, 168',  // Pink
      '178, 138, 236',  // Lavender
      '118, 168, 238',  // Sky Blue
    ];
    for (const pt of motes) {
      if (!reducedMotion) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.x > 1.03) pt.x = -0.03;
        if (pt.x < -0.03) pt.x = 1.03;
        if (pt.y < -0.03) pt.y = 1.03;
        if (pt.y > 1.03) pt.y = -0.03;
      }
      ctx.fillStyle = `rgba(${moteColors[pt.hue]}, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x * width, pt.y * height, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      time += 0.016;
      requestAnimationFrame(draw);
    }
  };

  window.addEventListener('resize', () => {
    resize();
    if (reducedMotion) draw();
  });

  window.addEventListener(
    'mousemove',
    (e) => {
      targetX = e.clientX / Math.max(1, width);
      targetY = e.clientY / Math.max(1, height);
    },
    { passive: true }
  );

  window.addEventListener('garden:bloom', (e) => {
    const detail = e.detail || {};
    spawnBloomBurst(detail.x, detail.y, 14);
  });

  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, select, textarea, .doc-card')) return;
    spawnBloomBurst(e.clientX, e.clientY, 9);
  });

  const themeObserver = new MutationObserver(() => {
    if (reducedMotion) draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  resize();
  draw();
}
