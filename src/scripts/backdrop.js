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
 * Evaluate cubic Bezier point & analytical tangent for razor-sharp tapered negative-space ribbons
 */
function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const x = mt * mt * mt * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t * t * t * p3[0];
  const y = mt * mt * mt * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t * t * t * p3[1];
  return [x, y];
}

function cubicTangent(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const dx = 3 * mt * mt * (p1[0] - p0[0]) + 6 * mt * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
  const dy = 3 * mt * mt * (p1[1] - p0[1]) + 6 * mt * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
  const len = Math.hypot(dx, dy) || 1;
  return [dx / len, dy / len];
}

function fillTaperedBezierRibbon(g, p0, p1, p2, p3, wStart, wEnd, power = 0.85, steps = 30) {
  const left = [];
  const right = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const [x, y] = cubicPoint(p0, p1, p2, p3, t);
    const [tx, ty] = cubicTangent(p0, p1, p2, p3, t);
    const nx = -ty;
    const ny = tx;
    const halfW = 0.5 * (wStart + (wEnd - wStart) * Math.pow(t, power));
    left.push([x + nx * halfW, y + ny * halfW]);
    right.push([x - nx * halfW, y - ny * halfW]);
  }
  g.beginPath();
  g.moveTo(left[0][0], left[0][1]);
  for (let i = 1; i <= steps; i++) g.lineTo(left[i][0], left[i][1]);
  for (let i = steps; i >= 0; i--) g.lineTo(right[i][0], right[i][1]);
  g.closePath();
  g.fill();
}

/**
 * 1. UK Labour Party Style Rose (英式现代负空间玫瑰 — Variant A: Iconic 3/4 Swirling Cupped Rose)
 *    Constructed on a normalized [-100, 100] coordinate system:
 *    Single solid flat color + bold asymmetric swirling petal lobes + tapered negative-space knockout channels!
 */
function renderLabourRoseCup(g, color) {
  g.fillStyle = color;

  // Step 1: Sculpt lush asymmetric cupped rose silhouette from 5 organic overlapping rose petals
  // (a) Upper-center crown petalarching behind the bud
  g.beginPath();
  g.moveTo(-48, -44);
  g.bezierCurveTo(-36, -84, 34, -86, 50, -44);
  g.bezierCurveTo(42, -10, -38, -10, -48, -44);
  g.closePath();
  g.fill();

  // (b) Left sweeping unfurling wing petal (signature flared left rose petal)
  g.beginPath();
  g.moveTo(-18, -64);
  g.bezierCurveTo(-58, -76, -94, -48, -90, -8);
  g.bezierCurveTo(-86, 28, -56, 54, -14, 52);
  g.bezierCurveTo(6, 24, 4, -32, -18, -64);
  g.closePath();
  g.fill();

  // (c) Right sweeping unfurling wing petal
  g.beginPath();
  g.moveTo(16, -60);
  g.bezierCurveTo(58, -70, 94, -38, 90, 4);
  g.bezierCurveTo(86, 40, 52, 62, 10, 58);
  g.bezierCurveTo(-8, 28, -4, -26, 16, -60);
  g.closePath();
  g.fill();

  // (d) Lower-left full rounded rose cup cheek
  g.beginPath();
  g.moveTo(-82, -2);
  g.bezierCurveTo(-92, 40, -56, 82, -4, 84);
  g.bezierCurveTo(28, 84, 48, 66, 50, 42);
  g.bezierCurveTo(18, 24, -44, 16, -82, -2);
  g.closePath();
  g.fill();

  // (e) Lower-right sweeping base cradle petal
  g.beginPath();
  g.moveTo(84, 6);
  g.bezierCurveTo(88, 48, 48, 88, -12, 86);
  g.bezierCurveTo(-44, 84, -64, 66, -64, 46);
  g.bezierCurveTo(-24, 36, 44, 24, 84, 6);
  g.closePath();
  g.fill();

  // Step 2: Carve bold, sweeping UK Labour-style negative-space petal channels (true alpha knockout!)
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';

  // Channel 1: Left upper wing overlap cut — enters wide from top-left notch, sweeps inward beneath bud
  fillTaperedBezierRibbon(g, [-46, -82], [-64, -34], [-40, 14], [12, 22], 14, 0, 0.88);

  // Channel 2: Right upper wing overlap cut — enters wide from top-right notch, interlocks below Channel 1!
  fillTaperedBezierRibbon(g, [50, -76], [68, -24], [42, 26], [-18, 36], 14, 0, 0.88);

  // Channel 3: Lower-left cradling petal cut — enters from left waist notch, sweeps across lower cup
  fillTaperedBezierRibbon(g, [-96, -6], [-66, 42], [-14, 60], [42, 48], 14.5, 0, 0.85);

  // Channel 4: Lower-right outer petal fold — enters from right lower cheek, tucks smoothly under
  fillTaperedBezierRibbon(g, [96, 12], [68, 54], [26, 70], [-16, 68], 13, 0, 0.85);

  // Channel 5: Iconic C1-smooth inner spiral rosebud swirl at the heart of the cup!
  fillTaperedBezierRibbon(g, [36, -32], [18, -58], [-32, -50], [-32, -18], 10.5, 7.6, 1.0);
  fillTaperedBezierRibbon(g, [-32, -18], [-32, 8], [16, 12], [22, -12], 7.6, 5.2, 1.0);
  fillTaperedBezierRibbon(g, [22, -12], [26, -28], [2, -34], [-8, -20], 5.2, 0, 0.85);

  g.restore();
}

/**
 * 2. UK Labour / Modernist Pinwheel Rose (英式现代旋涡玫瑰 — Variant B: 5-Petal Swirling Emblem)
 */
function renderSwirlRoseEmblem(g, color) {
  g.fillStyle = color;

  // 5 plump asymmetric swirling rose lobes
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * Math.PI * 2);
    g.beginPath();
    g.moveTo(0, -16);
    g.bezierCurveTo(-48, -32, -62, -88, -8, -90);
    g.bezierCurveTo(44, -92, 64, -44, 28, -8);
    g.closePath();
    g.fill();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 58, 0, Math.PI * 2);
  g.fill();

  // Carve 5 bold pinwheel negative-space channels + inner spiral comma
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (let i = 0; i < 5; i++) {
    g.save();
    g.rotate((i / 5) * Math.PI * 2);
    fillTaperedBezierRibbon(g, [36, -94], [52, -52], [32, -16], [-12, -18], 13.5, 0, 0.85);
    g.restore();
  }
  // Central spiral bud knockout
  fillTaperedBezierRibbon(g, [18, -10], [16, -28], [-16, -26], [-16, -4], 7.5, 4.5, 1.0);
  fillTaperedBezierRibbon(g, [-16, -4], [-16, 16], [14, 16], [8, -2], 4.5, 0, 0.9);
  g.restore();
}

/**
 * 3. Modernist Negative-Space Cosmos (现代负空间波斯菊 — Pure single-color emblem matching the Labour Rose aesthetic)
 */
function renderEmblemCosmos(g, color) {
  g.fillStyle = color;

  const petalCount = 8;
  for (let i = 0; i < petalCount; i++) {
    g.save();
    g.rotate((i / petalCount) * Math.PI * 2);
    // Separated plump obovate 3-notched cosmos petal (leaves crisp negative-space gaps between petals)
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

  // Solid center button separated from petals by crisp negative-space ring
  g.beginPath();
  g.arc(0, 0, 19, 0, Math.PI * 2);
  g.fill();

  // Negative-space petal pleat cutouts + inner stamen ring cutout
  g.save();
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = '#000';
  for (let i = 0; i < petalCount; i++) {
    g.save();
    g.rotate((i / petalCount) * Math.PI * 2);
    fillTaperedBezierRibbon(g, [0, -32], [0, -46], [0, -60], [0, -74], 4.2, 0, 0.9, 12);
    g.restore();
  }
  g.lineWidth = 4.2;
  g.beginPath();
  g.arc(0, 0, 10.5, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

/**
 * 4. Modernist Negative-Space Floret (四瓣负空间小花徽章)
 */
function renderEmblemFloret(g, color) {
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

/**
 * Build crisp high-DPI offscreen emblem sprite so negative-space channels are true alpha=0
 */
function createEmblemSprite(kind, color) {
  const size = 240;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const g = off.getContext('2d');
  g.translate(size / 2, size / 2);
  const scale = (size * 0.45) / 100;
  g.scale(scale, scale);

  if (kind === 'labour_rose') {
    renderLabourRoseCup(g, color);
  } else if (kind === 'swirl_rose') {
    renderSwirlRoseEmblem(g, color);
  } else if (kind === 'cosmos') {
    renderEmblemCosmos(g, color);
  } else {
    renderEmblemFloret(g, color);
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
  const rand = mulberry32(20261130);

  // Vivid, iconic single-color emblem palette inspired by UK Labour Crimson + botanical poster colors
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

  let cachedDark = null;
  let spriteBank = null;

  const getSprites = (dark) => {
    if (spriteBank && cachedDark === dark) return spriteBank;
    cachedDark = dark;
    const colors = dark ? PALETTE_DARK : PALETTE_LIGHT;
    const kinds = ['labour_rose', 'swirl_rose', 'cosmos', 'floret'];
    const bank = {};
    for (const k of kinds) {
      bank[k] = colors.map((c) => createEmblemSprite(k, c));
    }
    bank.colors = colors;
    spriteBank = bank;
    return bank;
  };

  // Curated composition of enlarged flat UK Labour-style Roses, Negative-Space Cosmos & Florets
  // Note: Labour roses keep gentle tilt angles (-0.38..+0.38 rad) so their iconic cupped poise stays recognizable!
  const blossoms = [
    // Upper airy band
    { kind: 'cosmos', colorIdx: 2, x: 0.11, y: 0.16, r: 40, parallax: 0.25, rot: 0.20, vrot: 0.0010, rock: false, phase: 0.4, alpha: 0.88 },
    { kind: 'floret', colorIdx: 4, x: 0.26, y: 0.12, r: 24, parallax: 0.20, rot: 0.65, vrot: -0.0014, rock: false, phase: 1.2, alpha: 0.86 },
    { kind: 'labour_rose', colorIdx: 1, x: 0.42, y: 0.18, r: 48, parallax: 0.32, rot: -0.18, vrot: 0, rock: true, phase: 2.0, alpha: 0.92 },
    { kind: 'cosmos', colorIdx: 4, x: 0.59, y: 0.13, r: 44, parallax: 0.28, rot: 0.50, vrot: -0.0010, rock: false, phase: 2.8, alpha: 0.90 },
    { kind: 'swirl_rose', colorIdx: 3, x: 0.77, y: 0.15, r: 46, parallax: 0.34, rot: 0.40, vrot: 0.0009, rock: false, phase: 3.6, alpha: 0.92 },
    { kind: 'floret', colorIdx: 6, x: 0.91, y: 0.16, r: 26, parallax: 0.24, rot: 0.30, vrot: -0.0015, rock: false, phase: 4.3, alpha: 0.88 },

    // Mid & Right Hero Statement Blossoms (Prominent UK Labour Crimson Rose centerpiece!)
    { kind: 'cosmos', colorIdx: 5, x: 0.49, y: 0.45, r: 52, parallax: 0.40, rot: 0.35, vrot: 0.0009, rock: false, phase: 0.9, alpha: 0.92 },
    { kind: 'labour_rose', colorIdx: 0, x: 0.68, y: 0.40, r: 72, parallax: 0.54, rot: -0.12, vrot: 0, rock: true, phase: 1.7, alpha: 0.96 },
    { kind: 'labour_rose', colorIdx: 2, x: 0.86, y: 0.33, r: 54, parallax: 0.44, rot: 0.20, vrot: 0, rock: true, phase: 2.5, alpha: 0.93 },
    { kind: 'floret', colorIdx: 1, x: 0.58, y: 0.63, r: 27, parallax: 0.32, rot: 0.20, vrot: -0.0016, rock: false, phase: 3.2, alpha: 0.88 },
    { kind: 'cosmos', colorIdx: 3, x: 0.78, y: 0.63, r: 66, parallax: 0.52, rot: 1.10, vrot: 0.0009, rock: false, phase: 4.0, alpha: 0.95 },
    { kind: 'swirl_rose', colorIdx: 4, x: 0.93, y: 0.54, r: 48, parallax: 0.40, rot: 0.85, vrot: -0.0009, rock: false, phase: 4.8, alpha: 0.92 },

    // Lower band
    { kind: 'swirl_rose', colorIdx: 6, x: 0.44, y: 0.82, r: 42, parallax: 0.34, rot: 0.60, vrot: 0.0010, rock: false, phase: 5.3, alpha: 0.88 },
    { kind: 'labour_rose', colorIdx: 5, x: 0.63, y: 0.84, r: 56, parallax: 0.46, rot: 0.16, vrot: 0, rock: true, phase: 0.6, alpha: 0.94 },
    { kind: 'labour_rose', colorIdx: 7, x: 0.88, y: 0.83, r: 60, parallax: 0.48, rot: -0.22, vrot: 0, rock: true, phase: 1.9, alpha: 0.95 },
    { kind: 'floret', colorIdx: 0, x: 0.75, y: 0.90, r: 25, parallax: 0.28, rot: 1.40, vrot: -0.0014, rock: false, phase: 2.7, alpha: 0.88 },
  ];

  // Clean flat single-color drifting petals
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

  // Interactive burst blossoms ("拂花")
  const bursts = [];

  let width = 0;
  let height = 0;
  let mouseX = 0.55;
  let mouseY = 0.5;
  let targetX = 0.55;
  let targetY = 0.5;
  let time = 0;

  const spawnBloomBurst = (clientX, clientY, count = 12) => {
    if (reducedMotion || bursts.length > 60) return;
    const originX = clientX ?? width * 0.72;
    const originY = clientY ?? height * 0.45;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.0 + Math.random() * 2.5;
      const isEmblem = i % 2 === 0;
      const kinds = ['labour_rose', 'cosmos', 'swirl_rose', 'floret'];
      bursts.push({
        isEmblem,
        kind: kinds[i % kinds.length],
        colorIdx: i % 8,
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd + 0.28,
        vy: Math.sin(ang) * spd - 0.28,
        r: isEmblem ? 18 + Math.random() * 12 : 8 + Math.random() * 5,
        rot: isEmblem ? (Math.random() - 0.5) * 0.6 : Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * (isEmblem ? 0.02 : 0.045),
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
    const bgHex = dark ? '#111016' : '#faf8f5';
    const bank = getSprites(dark);

    mouseX += (targetX - mouseX) * 0.05;
    mouseY += (targetY - mouseY) * 0.05;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const parallaxX = (mouseX - 0.5) * 28;
    const parallaxY = (mouseY - 0.5) * 20;
    const scaleFactor = Math.min(1.15, Math.max(0.66, width / 1280));

    // 1. Draw UK Labour-Style Negative-Space Roses, Cosmos & Florets
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      if (width < 680 && b.x < 0.46 && i % 2 === 1) continue;

      let angle = b.rot;
      if (b.rock) {
        // Gentle pendulum sway preserving the iconic upright/3/4 cupped poise of the Labour Rose!
        angle = b.rot + Math.sin(time * 0.65 + b.phase) * 0.09;
      } else if (!reducedMotion) {
        b.rot += b.vrot;
        angle = b.rot;
      }

      const floatX = Math.sin(time * 0.46 + b.phase) * 12 * b.parallax;
      const floatY = Math.cos(time * 0.40 + b.phase * 1.3) * 10 * b.parallax;
      const scrollShiftY = -scrollProgress * 82 * b.parallax;

      let bx = b.x * width + floatX + parallaxX * b.parallax;
      let by = b.y * height + floatY + parallaxY * b.parallax + scrollShiftY;

      const wrapMargin = 95;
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

      const drawSize = (b.r * scaleFactor) / 0.45;
      const sprite = bank[b.kind][b.colorIdx % bank.colors.length];

      ctx.save();
      ctx.globalAlpha = dark ? b.alpha * 0.94 : b.alpha;
      ctx.translate(bx, by);
      ctx.rotate(angle);
      ctx.drawImage(sprite, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    // 2. Flat Single-Color Drifting Petals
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

    // 3. Interactive Blossom Shower ("拂花")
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
        const dSize = bp.r / 0.45;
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
    spawnBloomBurst(detail.x, detail.y, 14);
  });

  window.addEventListener('click', (e) => {
    if (e.target.closest('a, button, input, select, textarea, .doc-card')) return;
    spawnBloomBurst(e.clientX, e.clientY, 10);
  });

  const themeObserver = new MutationObserver(() => {
    if (reducedMotion) draw();
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  resize();
  draw();
}
