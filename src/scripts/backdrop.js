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
 * Authentic Woodcut Rose Blossom (normalized to [-92, 92], stemless freestanding 4-petal-island engraving)
 */
const WOODCUT_ROSE_SVG =
  'M-32.58 75.77C-37.41 72.29 -40.19 65.74 -43.14 57.29C-46.09 48.84 -47.81 42.96 -49.12 39.15C-50.43 35.34 -51.33 35.01 -51.49 34.01C-51.65 33.02 -51.33 32.44 -50.92 32.02C-50.92 32.02 -43.71 33.18 -37.74 35.92C-31.76 38.65 -31.93 39.15 -26.77 42.63C-21.61 46.11 -19.57 53.32 -18.18 55.97C-16.78 58.62 -12.02 60.64 -11.36 60.97C-10.71 61.31 -8.56 62.88 -8.56 62.88C12.23 70.91 26.19 71.54 26.84 71.71C27.50 71.88 27.82 72.46 27.82 72.46C25.86 75.52 7.36 76.10 7.36 76.10C7.36 76.10 0.98 75.93 -9.50 79.00C-19.98 82.06 -27.75 79.25 -32.58 75.77Z ' +
  'M-56.29 25.08C-57.25 25.32 -58.34 24.85 -59.85 26.37C-60.32 26.86 -60.92 27.92 -60.95 28.97C-61.04 32.12 -67.76 28.85 -68.59 28.59C-70.74 27.91 -74.09 25.83 -81.49 17.37C-88.90 8.91 -91.52 -8.50 -91.76 -15.39C-92.00 -22.28 -89.01 -34.85 -80.18 -46.69C-71.34 -58.54 -55.94 -60.59 -53.91 -60.59C-51.88 -60.59 -49.97 -60.35 -49.85 -59.14C-49.73 -57.93 -50.08 -57.93 -50.08 -56.48C-50.08 -56.48 -49.01 -53.82 -49.37 -49.60C-50.18 -39.94 -59.28 -32.43 -63.70 -28.68C-68.12 -24.94 -67.64 -19.98 -67.52 -15.02C-67.40 -10.07 -63.58 6.37 -62.74 9.15C-61.91 11.93 -56.50 21.51 -55.67 22.72C-54.83 23.93 -55.34 24.83 -56.29 25.08Z ' +
  'M69.76 -70.51C75.71 -65.42 84.68 -55.27 86.19 -45.11C88.07 -32.44 74.07 -28.21 72.93 -27.80C71.78 -27.38 71.29 -27.13 71.29 -27.13C67.12 -35.92 70.88 -39.73 72.60 -42.30C74.32 -44.86 71.78 -46.11 69.16 -47.27C66.54 -48.43 65.64 -49.59 65.23 -51.00C64.82 -52.40 64.58 -54.39 63.60 -56.46C62.62 -58.53 60.73 -58.86 59.01 -59.03C57.29 -59.20 55.90 -60.19 54.92 -60.44C53.94 -60.69 52.47 -60.69 52.47 -60.69L52.55 -59.28C52.55 -59.28 47.80 -61.77 43.22 -65.16C39.95 -67.58 39.09 -68.37 37.80 -70.51C48.12 -76.95 60.56 -76.51 69.76 -70.51Z ' +
  'M30.57 -70.51C30.97 -68.56 31.63 -67.45 32.25 -66.57C33.06 -65.41 30.86 -62.26 28.73 -61.60C26.60 -60.94 21.69 -62.51 21.69 -62.51C14.73 -60.61 14.98 -61.77 6.71 -60.52C-1.56 -59.28 -3.03 -53.73 -4.50 -50.33C-5.98 -46.94 -3.36 -48.18 -7.29 -42.54C-11.22 -36.91 -19.65 -35.09 -23.08 -35.17C-26.52 -35.25 -25.46 -35.67 -25.30 -24.73C-25.13 -13.79 -23.58 -15.29 -19.97 -14.37C-16.37 -13.46 -14.98 -18.35 -14.41 -19.10C-13.84 -19.84 -13.75 -20.84 -14.57 -20.92C-18.57 -21.32 -20.96 -22.16 -22.10 -23.24C-23.25 -24.32 -21.61 -26.47 -19.73 -27.80C-17.85 -29.12 -12.20 -32.19 -10.56 -32.93C-8.92 -33.68 -4.17 -35.25 -2.05 -35.67C0.08 -36.08 0.41 -34.18 0.90 -33.18C1.33 -32.32 1.06 -31.36 2.95 -31.61C14.09 -33.08 16.53 -31.28 17.27 -31.36C18.01 -31.44 18.99 -32.27 19.15 -33.68C19.32 -35.09 15.39 -35.92 13.59 -36.41C11.79 -36.91 1.47 -37.08 1.47 -37.08C1.47 -37.08 -1.14 -39.15 -1.64 -44.12C-2.13 -49.09 10.23 -54.14 14.65 -55.39C19.07 -56.63 29.79 -58.20 41.99 -56.55C54.19 -54.89 59.34 -47.18 61.47 -38.73C63.60 -30.28 57.13 -27.63 56.15 -27.55C55.17 -27.46 53.04 -25.39 52.14 -23.82C51.24 -22.24 48.37 -20.09 46.33 -18.85C44.28 -17.61 41.17 -14.87 41.17 -14.87C41.17 -14.87 41.09 -12.80 38.55 -11.81C36.01 -10.81 34.13 -16.03 32.58 -19.51C31.02 -22.99 29.63 -24.48 28.32 -27.22C27.01 -29.95 24.88 -30.53 24.06 -30.53C23.24 -30.53 23.00 -29.12 23.00 -26.88C23.00 -24.65 20.95 -22.41 17.52 -20.17C14.08 -17.94 7.12 -21.75 6.30 -22.08C5.48 -22.41 1.55 -23.99 0.41 -24.48C-0.74 -24.98 -1.15 -25.72 -2.13 -26.88C-3.11 -28.05 -4.91 -26.06 -5.49 -25.64C-6.06 -25.23 -6.88 -24.48 -5.40 -22.58C-3.93 -20.67 0.74 -19.10 2.95 -18.43C5.16 -17.77 7.61 -14.79 8.92 -13.71C10.23 -12.64 11.62 -11.64 12.52 -12.22C18.61 -16.14 26.03 -17.19 27.25 -17.19C28.48 -17.19 33.64 -17.11 31.10 -9.15C27.62 1.77 16.29 4.02 7.53 4.35C-1.23 4.68 -5.73 2.44 -6.22 2.44C-6.71 2.44 -6.79 3.44 -6.55 3.44C-6.30 3.44 -3.44 5.51 -1.31 7.00C0.82 8.49 4.42 10.81 5.89 10.81C7.37 10.81 12.19 9.16 13.83 8.74C15.47 8.33 19.48 7.33 22.67 6.34C25.86 5.34 38.14 -4.68 40.35 -6.92C42.56 -9.15 44.28 -14.37 45.10 -14.62C45.92 -14.87 47.47 -13.55 48.70 -13.38C49.93 -13.21 52.55 -16.94 53.20 -19.59C53.86 -22.25 54.02 -22.58 54.76 -22.74C55.50 -22.91 55.74 -21.08 55.74 -21.08C55.74 -21.08 56.64 -16.45 56.23 -9.98C55.82 -3.52 55.25 -1.86 53.37 3.60C51.49 9.07 45.02 9.65 42.89 10.31C40.76 10.98 35.44 12.72 31.68 13.38C27.91 14.04 25.95 11.97 23.41 10.81C22.51 10.40 17.60 9.57 17.19 10.98C15.43 17.04 26.03 20.34 27.75 20.75C38.98 23.46 54.60 18.02 55.41 11.23C56.65 0.99 57.79 -0.21 59.10 -1.70C60.41 -3.19 63.93 -1.95 63.93 -1.95C65.24 -3.27 71.37 -7.83 71.37 -7.83C71.37 -7.83 73.34 -8.82 72.36 -10.40C71.37 -11.97 70.72 -18.35 78.50 -17.52C86.27 -16.69 88.89 -5.59 88.89 -5.59C88.89 -5.59 92.00 0.95 89.79 17.61C87.58 34.26 65.64 51.33 45.67 57.71C25.70 64.09 16.21 63.34 13.75 63.34C11.29 63.34 6.38 61.35 4.75 61.02C3.11 60.69 -1.06 57.87 -2.46 57.29C-3.85 56.71 -8.68 54.23 -9.74 53.73C-10.81 53.23 -14.57 50.83 -16.78 49.26C-18.99 47.68 -19.56 46.02 -20.30 44.37C-21.04 42.71 -25.05 39.48 -25.54 39.07C-26.03 38.65 -25.54 37.99 -25.54 37.99C-20.96 39.98 9.98 44.37 12.44 44.45C14.90 44.53 26.11 44.86 27.58 44.86C29.05 44.86 31.67 45.78 31.76 43.87C31.84 41.97 23.16 40.64 22.18 40.56C21.20 40.47 16.86 40.39 13.67 39.98C10.47 39.56 2.78 27.47 1.72 25.89C0.65 24.32 0.24 24.73 -1.72 23.74C-3.69 22.74 -10.56 17.36 -11.38 16.45C-12.20 15.53 -10.72 12.06 -11.54 11.14C-12.36 10.23 -14.99 11.71 -17.05 12.66C-21.93 14.89 -23.73 12.33 -23.73 12.33L-30.42 5.24L-32.01 8.79C-32.01 8.79 -15.14 22.65 -10.36 26.52C-5.58 30.38 -9.08 31.67 -9.08 31.67C-9.08 31.67 -12.59 35.54 -13.86 35.86C-15.13 36.18 -25.33 34.25 -33.29 31.99C-41.25 29.74 -43.80 27.16 -51.76 20.07C-59.72 12.98 -62.90 -5.39 -61.95 -8.94C-60.99 -12.49 -60.67 -17.96 -61.31 -19.58C-61.95 -21.19 -63.22 -26.67 -60.35 -26.67C-57.49 -26.67 -55.26 -20.22 -48.57 -12.49C-41.88 -4.75 -34.56 -2.17 -31.69 -3.78C-28.83 -5.40 -32.65 -10.23 -34.24 -13.13C-35.83 -16.03 -35.52 -17.00 -41.88 -25.06C-48.25 -33.12 -43.80 -39.24 -42.52 -42.14C-41.25 -45.04 -37.43 -50.52 -36.47 -59.55C-35.96 -64.37 -34.07 -67.63 -31.32 -70.51C-16.77 -82.06 15.23 -81.18 30.57 -70.51Z';

const ROSE_PATH_2D = typeof Path2D !== 'undefined' ? new Path2D(WOODCUT_ROSE_SVG) : null;

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return [
    mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0],
    mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1],
  ];
}

function cubicTangent(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const dx = 3 * mt * mt * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * mt * mt * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function fillTaperedBezierRibbon(g, p0, p1, p2, p3, wStart, wEnd, power = 0.85, steps = 20) {
  const left = [];
  const right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = cubicPoint(p0, p1, p2, p3, t);
    const [tx, ty] = cubicTangent(p0, p1, p2, p3, t);
    const halfW = 0.5 * (wStart + (wEnd - wStart) * Math.pow(t, power));
    left.push([x - ty * halfW, y + tx * halfW]);
    right.push([x + ty * halfW, y - tx * halfW]);
  }
  g.beginPath();
  g.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= steps; i++) g.lineTo(left[i][0], left[i][1]);
  for (let i = steps; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
  g.closePath();
  g.fill();
}

/**
 * Render Authentic Woodcut UK Labour Rose Blossom (upright or gently mirrored)
 */
function renderWoodcutRose(g, color, mirror = false) {
  if (!ROSE_PATH_2D) return;
  g.save();
  if (mirror) g.scale(-1, 1);
  g.fillStyle = color;
  g.fill(ROSE_PATH_2D, 'evenodd');
  g.restore();
}

/**
 * Companion Negative-Space Woodcut Cosmos (波斯菊 — matching single-color woodcut aesthetic)
 */
function renderWoodcutCosmos(g, color) {
  g.fillStyle = color;
  const petalCount = 8;
  for (let i = 0; i < petalCount; i++) {
    g.save();
    g.rotate((i / petalCount) * Math.PI * 2);
    g.beginPath();
    g.moveTo(-5, -28);
    g.bezierCurveTo(-18, -46, -28, -72, -22, -90);
    g.quadraticCurveTo(-14, -97, -8, -89);
    g.quadraticCurveTo(0, -99, 8, -89);
    g.quadraticCurveTo(14, -97, 22, -90);
    g.bezierCurveTo(28, -72, 18, -46, 5, -28);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 19, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (let i = 0; i < petalCount; i++) {
    g.save();
    g.rotate((i / petalCount) * Math.PI * 2);
    fillTaperedBezierRibbon(g, [0, -32], [1.5, -46], [-1, -60], [0, -74], 4.5, 0, 0.9, 12);
    g.restore();
  }
  g.lineWidth = 4.4;
  g.beginPath();
  g.arc(0, 0, 10.5, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/**
 * Companion 4-Petal Woodcut Floret (四瓣负空间小花)
 */
function renderWoodcutFloret(g, color) {
  g.fillStyle = color;
  for (let i = 0; i < 4; i++) {
    g.save();
    g.rotate((i / 4) * Math.PI * 2 + 0.2);
    g.beginPath();
    g.moveTo(-6, -18);
    g.bezierCurveTo(-44, -38, -42, -88, 0, -92);
    g.bezierCurveTo(42, -88, 44, -38, 6, -18);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 13, 0, Math.PI * 2);
  g.fill();

  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = 5.5;
  g.beginPath();
  g.arc(0, 0, 15, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function createEmblemSprite(kind, color) {
  const size = 280;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const g = off.getContext('2d');
  g.translate(size / 2, size / 2);
  const scale = (size * 0.46) / 96;
  g.scale(scale, scale);

  if (kind === 'rose') {
    renderWoodcutRose(g, color, false);
  } else if (kind === 'rose_mirror') {
    renderWoodcutRose(g, color, true);
  } else if (kind === 'cosmos') {
    renderWoodcutCosmos(g, color);
  } else {
    renderWoodcutFloret(g, color);
  }
  return off;
}

function drawFlatPetal(ctx, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.58);
  ctx.bezierCurveTo(-size * 0.72, size * 0.14, -size * 0.66, -size * 0.58, 0, -size * 0.50);
  ctx.bezierCurveTo(size * 0.66, -size * 0.58, size * 0.72, size * 0.14, 0, size * 0.58);
  ctx.closePath();
  ctx.fill();
}

export function initBackdrop() {
  const canvas = document.getElementById('backdrop');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const rand = mulberry32(20261201);

  const PALETTE_LIGHT = [
    '#e4003b', // 0: Official UK Labour Rose Crimson
    '#f08536', // 1: Warm Marigold / Apricot
    '#845ef7', // 2: Royal Violet
    '#f06292', // 3: Damask Blossom Pink
    '#3382eb', // 4: Cobalt Cornflower Blue
    '#ebb028', // 5: Tudor Golden Yellow
    '#1ca892', // 6: Viridian Celadon Teal
    '#d6336c', // 7: Deep Berry Rose
  ];

  const PALETTE_DARK = [
    '#ff3366', // 0: Luminous Labour Rose Crimson
    '#ff9848', // 1: Warm Apricot
    '#a382ff', // 2: Luminous Violet
    '#ff7aa8', // 3: Blossom Pink
    '#5ca2ff', // 4: Cobalt Sky Blue
    '#f7c344', // 5: Golden Yellow
    '#34c7af', // 6: Celadon Teal
    '#f05288', // 7: Berry Rose
  ];

  const SEED_CANVAS_PALETTE = {
    'morandi-berry': {
      light: ['#6B7B93', '#C99DA9', '#A8B2C1', '#9C727F', '#8E89A6', '#B8988E', '#7B948F', '#C2AE86'],
      dark:  ['#8FA0B8', '#D9AFB9', '#B8C2D1', '#B88D9A', '#ACA6C4', '#CBB0A6', '#98B0AB', '#D0BE9A'],
    },
    'morandi-sage': {
      light: ['#8B9A8B', '#B4BFB2', '#9C7A74', '#B59F84', '#7C8E92', '#8C8D96', '#6D8272', '#BEB086'],
      dark:  ['#A4B5A4', '#C2CEC0', '#BE9B95', '#C9B59B', '#99ABB0', '#A8A9B2', '#8BA391', '#CEC19B'],
    },
    'morandi-taupe': {
      light: ['#7E6B63', '#B8A295', '#BA9A91', '#9E776F', '#B89882', '#918894', '#7D8994', '#7E8E85'],
      dark:  ['#A38E85', '#CEB9AC', '#CEB0A7', '#BC958D', '#CCB09B', '#ACA3B0', '#9AA6B0', '#9BABA2'],
    },
    'morandi-taro': {
      light: ['#9B8EA9', '#C5B9CE', '#9D798A', '#7D879C', '#B39A94', '#857799', '#7D918E', '#BCAF94'],
      dark:  ['#B4A7C2', '#D4C9DC', '#B894A5', '#9CA6BA', '#C9B1AB', '#A395B8', '#99ADA9', '#CCC0A8'],
    },
    'morandi-mustard': {
      light: ['#5E6D82', '#C9AE74', '#96A0AE', '#9E756B', '#BA9A6E', '#84879B', '#758C86', '#BA978E'],
      dark:  ['#8696AD', '#D9C18A', '#B0BAC7', '#BA948A', '#CCB088', '#A2A5B8', '#93ABA4', '#CCAFA7'],
    },
    'morandi-terracotta': {
      light: ['#BD8B82', '#8F9C91', '#A6736A', '#B8947A', '#7C8A91', '#8E8690', '#75877A', '#BFA97E'],
      dark:  ['#D1A39A', '#A8B5AA', '#C29188', '#CCB099', '#9AA8AF', '#ACA4AE', '#93A698', '#CFC09B'],
    },
  };

  let cachedKey = null;
  let spriteBank = null;

  const getSprites = (dark, seed) => {
    const paletteKey = SEED_CANVAS_PALETTE[seed] ? seed : 'default';
    const nextKey = `${dark ? 'd' : 'l'}:${paletteKey}`;
    if (spriteBank && cachedKey === nextKey) return spriteBank;
    cachedKey = nextKey;
    const custom = SEED_CANVAS_PALETTE[seed];
    const colors = custom
      ? custom[dark ? 'dark' : 'light']
      : (dark ? PALETTE_DARK : PALETTE_LIGHT);
    const kinds = ['rose', 'rose_mirror', 'cosmos', 'floret'];
    const bank = {};
    for (const k of kinds) {
      bank[k] = colors.map((c) => createEmblemSprite(k, c));
    }
    bank.colors = colors;
    spriteBank = bank;
    return bank;
  };

  // Every rose on the canvas is now the exact woodcut UK Labour rose blossom (in rich diverse colors!)
  const blossoms = [
    // Upper band
    { kind: 'cosmos', colorIdx: 2, x: 0.11, y: 0.16, r: 40, parallax: 0.25, rot: 0.20, vrot: 0.0010, rock: false, phase: 0.4, alpha: 0.88 },
    { kind: 'floret', colorIdx: 4, x: 0.26, y: 0.12, r: 23, parallax: 0.20, rot: 0.65, vrot: -0.0014, rock: false, phase: 1.2, alpha: 0.86 },
    { kind: 'rose', colorIdx: 1, x: 0.42, y: 0.18, r: 50, parallax: 0.32, rot: -0.10, vrot: 0, rock: true, phase: 2.0, alpha: 0.93 },
    { kind: 'cosmos', colorIdx: 4, x: 0.59, y: 0.13, r: 43, parallax: 0.28, rot: 0.50, vrot: -0.0010, rock: false, phase: 2.8, alpha: 0.90 },
    { kind: 'rose_mirror', colorIdx: 3, x: 0.77, y: 0.15, r: 48, parallax: 0.34, rot: 0.12, vrot: 0, rock: true, phase: 3.6, alpha: 0.92 },
    { kind: 'floret', colorIdx: 6, x: 0.91, y: 0.16, r: 25, parallax: 0.24, rot: 0.30, vrot: -0.0015, rock: false, phase: 4.3, alpha: 0.88 },

    // Mid & Right Hero Statement Blossoms (Prominent #E4003B UK Labour Woodcut Rose centerpiece!)
    { kind: 'cosmos', colorIdx: 5, x: 0.49, y: 0.45, r: 50, parallax: 0.40, rot: 0.35, vrot: 0.0009, rock: false, phase: 0.9, alpha: 0.92 },
    { kind: 'rose', colorIdx: 0, x: 0.68, y: 0.40, r: 76, parallax: 0.54, rot: -0.04, vrot: 0, rock: true, phase: 1.7, alpha: 0.97 },
    { kind: 'rose_mirror', colorIdx: 2, x: 0.87, y: 0.33, r: 56, parallax: 0.44, rot: 0.14, vrot: 0, rock: true, phase: 2.5, alpha: 0.94 },
    { kind: 'floret', colorIdx: 1, x: 0.58, y: 0.63, r: 26, parallax: 0.32, rot: 0.20, vrot: -0.0016, rock: false, phase: 3.2, alpha: 0.88 },
    { kind: 'cosmos', colorIdx: 3, x: 0.78, y: 0.63, r: 64, parallax: 0.52, rot: 1.10, vrot: 0.0009, rock: false, phase: 4.0, alpha: 0.95 },
    { kind: 'rose', colorIdx: 4, x: 0.93, y: 0.55, r: 50, parallax: 0.40, rot: -0.15, vrot: 0, rock: true, phase: 4.8, alpha: 0.93 },

    // Lower band
    { kind: 'rose_mirror', colorIdx: 6, x: 0.44, y: 0.82, r: 44, parallax: 0.34, rot: 0.08, vrot: 0, rock: true, phase: 5.3, alpha: 0.89 },
    { kind: 'rose', colorIdx: 5, x: 0.63, y: 0.84, r: 58, parallax: 0.46, rot: 0.10, vrot: 0, rock: true, phase: 0.6, alpha: 0.94 },
    { kind: 'rose', colorIdx: 7, x: 0.88, y: 0.83, r: 62, parallax: 0.48, rot: -0.14, vrot: 0, rock: true, phase: 1.9, alpha: 0.95 },
    { kind: 'floret', colorIdx: 0, x: 0.75, y: 0.90, r: 24, parallax: 0.28, rot: 1.40, vrot: -0.0014, rock: false, phase: 2.7, alpha: 0.88 },
  ];

  const petals = Array.from({ length: 18 }, (_, idx) => ({
    x: rand(),
    y: rand(),
    size: 7.5 + rand() * 5,
    vx: 0.00016 + rand() * 0.00024,
    vy: 0.00020 + rand() * 0.00028,
    rot: rand() * Math.PI * 2,
    vrot: (rand() - 0.5) * 0.015,
    colorIdx: idx % 8,
    alpha: 0.65 + rand() * 0.22,
  }));

  const bursts = [];

  let width = 0;
  let height = 0;
  let mouseX = 0.55;
  let mouseY = 0.5;
  let targetX = 0.55;
  let targetY = 0.5;
  let time = 0;

  const SEED_HERO_COLOR = {
    rosa: 0,
    cosmos: 1,
    azure: 4,
    violet: 2,
    vangogh: 3,
    vermeer: 4,
    monet: 1,
    hokusai: 4,
    matisse: 0,
    sunflower: 5,
    klimt: 5,
    'morandi-berry': 0,
    'morandi-sage': 0,
    'morandi-taupe': 0,
    'morandi-taro': 0,
    'morandi-mustard': 0,
    'morandi-terracotta': 0,
  };

  const SEED_DUO_PAIR = {
    vangogh: [3, 6],
    vermeer: [4, 5],
    monet: [1, 4],
    hokusai: [4, 1],
    matisse: [0, 4],
    sunflower: [5, 4],
    klimt: [5, 6],
    'morandi-berry': [0, 1],
    'morandi-sage': [0, 1],
    'morandi-taupe': [0, 1],
    'morandi-taro': [0, 1],
    'morandi-mustard': [0, 1],
    'morandi-terracotta': [0, 1],
  };

  let cachedSurfaceBg = '';
  let cachedHeroColorIdx = 0;

  const refreshThemeTokens = () => {
    const rootStyle = getComputedStyle(document.documentElement);
    const surfaceVal = rootStyle.getPropertyValue('--md-sys-color-surface').trim();
    cachedSurfaceBg = surfaceVal || (isDarkTheme() ? '#151113' : '#fcf8f7');
    const seed = document.documentElement.getAttribute('data-seed') || 'rosa';
    cachedHeroColorIdx = SEED_HERO_COLOR[seed] ?? 0;
  };

  const spawnBloomBurst = (clientX, clientY, count = 12, preferredColorIdx = null) => {
    if (reducedMotion || bursts.length > 60) return;
    const originX = clientX ?? width * 0.72;
    const originY = clientY ?? height * 0.45;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.5;
      const isEmblem = i % 2 === 0;
      const kinds = ['rose', 'cosmos', 'rose_mirror', 'floret'];
      const activeSeed = document.documentElement.getAttribute('data-seed') || 'rosa';
      const duoPair = SEED_DUO_PAIR[activeSeed];
      const colorIdx =
        duoPair && preferredColorIdx !== null
          ? duoPair[i % 2]
          : preferredColorIdx !== null && i % 2 === 0
            ? preferredColorIdx
            : i % 8;
      bursts.push({
        isEmblem,
        kind: kinds[i % kinds.length],
        colorIdx,
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd + 0.28,
        vy: Math.sin(ang) * spd - 0.28,
        r: isEmblem ? 20 + Math.random() * 13 : 8 + Math.random() * 5,
        rot: isEmblem ? (Math.random() - 0.5) * 0.45 : Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * (isEmblem ? 0.018 : 0.045),
        life: 1.0,
      });
    }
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
    const activeSeed = document.documentElement.getAttribute('data-seed') || 'rosa';
    if (!cachedSurfaceBg) refreshThemeTokens();
    const bgHex = cachedSurfaceBg;
    const bank = getSprites(dark, activeSeed);

    mouseX += (targetX - mouseX) * 0.05;
    mouseY += (targetY - mouseY) * 0.05;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const parallaxX = (mouseX - 0.5) * 28;
    const parallaxY = (mouseY - 0.5) * 20;
    const scaleFactor = Math.min(1.15, Math.max(0.66, width / 1280));

    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      if (width < 680 && b.x < 0.46 && i % 2 === 1) continue;

      let angle = b.rot;
      if (b.rock) {
        angle = b.rot + Math.sin(time * 0.62 + b.phase) * 0.08;
      } else if (!reducedMotion) {
        b.rot += b.vrot;
        angle = b.rot;
      }

      const floatX = Math.sin(time * 0.46 + b.phase) * 12 * b.parallax;
      const floatY = Math.cos(time * 0.40 + b.phase * 1.3) * 10 * b.parallax;
      const scrollShiftY = -scrollProgress * 82 * b.parallax;

      let bx = b.x * width + floatX + parallaxX * b.parallax;
      let by = b.y * height + floatY + parallaxY * b.parallax + scrollShiftY;

      const wrapMargin = 100;
      const spanH = height + wrapMargin * 2;
      if (by < -wrapMargin) by += spanH;
      if (by > height + wrapMargin) by -= spanH;

      const dx = bx - mouseX * width;
      const dy = by - mouseY * height;
      const dist = Math.hypot(dx, dy);
      if (dist < 180 && dist > 1) {
        const push = (1 - dist / 180) * 14 * b.parallax;
        bx += (dx / dist) * push;
        by += (dy / dist) * push;
      }

      const drawSize = (b.r * scaleFactor) / 0.46;
      const duoPair = SEED_DUO_PAIR[activeSeed];
      let activeIdx = b.colorIdx;
      let alphaScale = 1;
      if (i === 7) {
        activeIdx = cachedHeroColorIdx;
      } else if (duoPair) {
        if (i % 2 === 0) {
          activeIdx = duoPair[i % 4 === 0 ? 0 : 1];
        } else {
          alphaScale = 0.58;
        }
      }
      const sprite = bank[b.kind][activeIdx % bank.colors.length];

      ctx.save();
      ctx.globalAlpha = (dark ? b.alpha * 0.94 : b.alpha) * alphaScale;
      ctx.translate(bx, by);
      ctx.rotate(angle);
      ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    for (const p of petals) {
      if (!reducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        if (p.x > 1.05) p.x = -0.05;
        if (p.y > 1.05) {
          p.y = -0.05;
          p.x = rand();
        }
      }
      ctx.save();
      ctx.globalAlpha = dark ? p.alpha * 0.85 : p.alpha;
      ctx.translate(p.x * width, p.y * height);
      ctx.rotate(p.rot);
      drawFlatPetal(ctx, p.size * scaleFactor, bank.colors[p.colorIdx]);
      ctx.restore();
    }

    for (let i = bursts.length - 1; i >= 0; i--) {
      const bp = bursts[i];
      bp.x += bp.vx;
      bp.y += bp.vy;
      bp.vy += 0.016;
      bp.vx *= 0.992;
      bp.rot += bp.vrot;
      bp.life -= 0.008;
      if (bp.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = Math.min(0.95, bp.life);
      ctx.translate(bp.x, bp.y);
      ctx.rotate(bp.rot);
      if (bp.isEmblem) {
        const dSize = bp.r / 0.46;
        const sp = bank[bp.kind][bp.colorIdx % bank.colors.length];
        ctx.drawImage(sp, -dSize / 2, -dSize / 2, dSize, dSize);
      } else {
        drawFlatPetal(ctx, bp.r, bank.colors[bp.colorIdx]);
      }
      ctx.restore();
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
    spawnBloomBurst(
      detail.x,
      detail.y,
      detail.count ?? 14,
      typeof detail.colorIdx === 'number' ? detail.colorIdx : null
    );
  });

  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, select, textarea, .doc-card')) return;
    spawnBloomBurst(e.clientX, e.clientY, 10, cachedHeroColorIdx);
  });

  const themeObserver = new MutationObserver(() => {
    refreshThemeTokens();
    if (reducedMotion) draw();
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme', 'data-seed'],
  });

  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    refreshThemeTokens();
    if (reducedMotion) draw();
  });

  refreshThemeTokens();
  resize();
  draw();
}
