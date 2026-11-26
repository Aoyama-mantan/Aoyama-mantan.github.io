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
 * 1. Flat Cosmos (平面波斯菊) — Bold 8-petal notched silhouette, pure solid matte colors, zero gradients/shadows
 */
function drawFlatCosmos(ctx, radius, pal) {
  const petalCount = 8;
  const len = radius;
  const halfW = radius * 0.32;

  // Flat 8-petaled scalloped silhouette
  ctx.fillStyle = pal.petal;
  for (let i = 0; i < petalCount; i++) {
    ctx.save();
    ctx.rotate((i / petalCount) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.08);
    ctx.bezierCurveTo(-halfW * 0.5, -len * 0.34, -halfW * 1.12, -len * 0.72, -halfW * 0.88, -len * 0.94);
    ctx.quadraticCurveTo(-halfW * 0.52, -len * 1.03, -halfW * 0.28, -len * 0.93);
    ctx.quadraticCurveTo(0, -len * 1.05, halfW * 0.28, -len * 0.93);
    ctx.quadraticCurveTo(halfW * 0.52, -len * 1.03, halfW * 0.88, -len * 0.94);
    ctx.bezierCurveTo(halfW * 1.12, -len * 0.72, halfW * 0.5, -len * 0.34, 0, -radius * 0.08);
    ctx.closePath();
    ctx.fill();

    // Crisp flat graphic crease line down center of petal
    ctx.strokeStyle = pal.detail;
    ctx.lineWidth = Math.max(1, radius * 0.026);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.24);
    ctx.lineTo(0, -len * 0.72);
    ctx.stroke();
    ctx.restore();
  }

  // Flat inner collar disc
  ctx.fillStyle = pal.detail;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.25, 0, Math.PI * 2);
  ctx.fill();

  // Flat marigold pollen center
  ctx.fillStyle = pal.center;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.19, 0, Math.PI * 2);
  ctx.fill();

  // Crisp flat stamen dots around center
  ctx.fillStyle = pal.dots;
  for (let d = 0; d < 8; d++) {
    const a = (d / 8) * Math.PI * 2 + Math.PI / 8;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.29, Math.sin(a) * radius * 0.29, Math.max(1.2, radius * 0.032), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 2. Flat Rose (平面玫瑰) — Modern Marimekko/Matisse geometric layered rosette, pure flat color blocks
 */
function drawFlatRose(ctx, radius, pal) {
  // Outer 5-lobed lush flat rosette
  ctx.fillStyle = pal.outer;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2);
    const yOff = -radius * 0.34;
    const pR = radius * 0.56;
    ctx.beginPath();
    ctx.arc(0, yOff, pR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
  ctx.fill();

  // Middle rotated 5-petal cupped flat layer
  ctx.fillStyle = pal.mid;
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * Math.PI * 2 + 0.62);
    const len = radius * 0.66;
    const wid = radius * 0.48;
    ctx.beginPath();
    ctx.moveTo(0, radius * 0.08);
    ctx.bezierCurveTo(-wid, -len * 0.1, -wid * 0.95, -len * 0.95, 0, -len * 0.92);
    ctx.bezierCurveTo(wid * 0.95, -len * 0.95, wid, -len * 0.1, 0, radius * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Crisp flat graphic petal-arc cutouts separating rose layers
  ctx.strokeStyle = pal.cutout;
  ctx.lineWidth = Math.max(1.4, radius * 0.042);
  ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const start = (i / 5) * Math.PI * 2 + 0.15;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.56, start, start + 0.78);
    ctx.stroke();
  }

  // Inner 4-petal rose core
  ctx.fillStyle = pal.inner;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2 + 0.35);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.16, radius * 0.24, radius * 0.20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Crisp flat spiral curl at rose heart
  ctx.strokeStyle = pal.cutout;
  ctx.lineWidth = Math.max(1.3, radius * 0.038);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.22, 0.2, Math.PI * 1.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(radius * 0.03, 0, radius * 0.10, Math.PI * 0.8, Math.PI * 2.15);
  ctx.stroke();
}

/**
 * 3. Flat Camellia / Anemone (平面山茶 / 银莲花) — Clean rounded flat petals + starry dot ring
 */
function drawFlatCamellia(ctx, radius, pal) {
  // Outer 6 rounded flat petals
  ctx.fillStyle = pal.outer;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i / 6) * Math.PI * 2);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.52, radius * 0.36, radius * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Inner 6 rotated flat petals
  ctx.fillStyle = pal.inner;
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate((i / 6) * Math.PI * 2 + Math.PI / 6);
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.38, radius * 0.27, radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Flat contrasting button eye
  ctx.fillStyle = pal.eye;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.20, 0, Math.PI * 2);
  ctx.fill();

  // Ring of crisp flat stamen dots
  ctx.fillStyle = pal.dots;
  for (let s = 0; s < 10; s++) {
    const a = (s / 10) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * radius * 0.28, Math.sin(a) * radius * 0.28, Math.max(1.3, radius * 0.036), 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * 4. Flat Hydrangea / Plum Floret (平面四瓣绣球小花) — Crisp 4-petal flat silhouette
 */
function drawFlatHydrangea(ctx, radius, pal) {
  ctx.fillStyle = pal.petal;
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.rotate((i / 4) * Math.PI * 2 + 0.2);
    const len = radius * (i % 2 === 0 ? 1.0 : 0.92);
    const wid = radius * 0.58;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 0.04);
    ctx.bezierCurveTo(-wid, -len * 0.28, -wid * 0.88, -len * 0.96, 0, -len);
    ctx.bezierCurveTo(wid * 0.88, -len * 0.96, wid, -len * 0.28, 0, -radius * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = pal.center;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.17, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Flat 2D petal silhouette (no 3D perspective squash)
 */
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
  const rand = mulberry32(20261129);

  // Pure solid flat graphic color palettes (Light & Dark modes)
  const buildPalettes = (dark) => ({
    cosmos: [
      // 0: Sakura Pink Cosmos
      { petal: dark ? '#e86f9c' : '#f48fb1', detail: dark ? '#b83b6a' : '#d95382', center: '#f5bc38', dots: '#fff3b8' },
      // 1: Sunset Apricot / Yellow Cosmos
      { petal: dark ? '#eb9446' : '#f7a859', detail: dark ? '#ba5c18' : '#d97228', center: '#ffd25a', dots: '#fff7d6' },
      // 2: Misty Lavender Cosmos
      { petal: dark ? '#9c7ae0' : '#b294f0', detail: dark ? '#6946b5' : '#805bd1', center: '#f5c042', dots: '#fff3c4' },
      // 3: Warm Cream / Shell White Cosmos
      { petal: dark ? '#e8dfd5' : '#f2e4d8', detail: dark ? '#c48698' : '#d98a9e', center: '#eb6b56', dots: '#ffd166' },
      // 4: Poppy Crimson Cosmos
      { petal: dark ? '#d9385e' : '#e3496d', detail: dark ? '#911534' : '#ab1d40', center: '#f7c548', dots: '#fff2bd' },
    ],
    rose: [
      // 0: Velvet Crimson Rose
      { outer: '#d9385a', mid: '#b82243', inner: '#8c142f', cutout: dark ? '#ffb8c9' : '#ffdbe3' },
      // 1: Juliet Peach & Champagne Rose
      { outer: dark ? '#ebaa83' : '#f7be99', mid: '#e3885d', inner: '#c46039', cutout: '#fff3e8' },
      // 2: Ocean Song Lilac Rose
      { outer: dark ? '#ab87de' : '#c2a3f2', mid: '#8f67cc', inner: '#6c43ab', cutout: '#f5edff' },
      // 3: Buttercup / Golden Tea Rose
      { outer: dark ? '#e8c254' : '#f7d56e', mid: '#dea52f', inner: '#b87d14', cutout: '#fff9de' },
      // 4: Coral Blush Rose
      { outer: dark ? '#e8798d' : '#f595a6', mid: '#d4536b', inner: '#a82f47', cutout: '#ffe8ec' },
    ],
    camellia: [
      // 0: Cornflower Sky-Blue Anemone
      { outer: dark ? '#5b93de' : '#74abf2', inner: dark ? '#79acef' : '#96c2fa', eye: '#292654', dots: '#ffd166' },
      // 1: Celadon Mint Blossom
      { outer: dark ? '#54b39e' : '#6cc9b4', inner: dark ? '#73ccb8' : '#8edbce', eye: '#244d44', dots: '#f7c95c' },
      // 2: Shell Blush Camellia
      { outer: dark ? '#e69cb2' : '#f7b7ca', inner: dark ? '#f2b8c9' : '#fcd2df', eye: '#c9385b', dots: '#ffe07d' },
    ],
    hydrangea: [
      { petal: dark ? '#659ee8' : '#7eb3f7', center: '#ffd15c' }, // Sky Blue
      { petal: dark ? '#a982e3' : '#be9cf2', center: '#ffd666' }, // Lilac
      { petal: dark ? '#eb9559' : '#f7ab74', center: '#d93b5e' }, // Peach
      { petal: dark ? '#e6759a' : '#f490b1', center: '#ffd15c' }, // Pink
    ],
    petals: [
      '#e3496d', // Crimson
      '#f48fb1', // Sakura Pink
      '#f7a859', // Apricot
      '#b294f0', // Lavender
      '#74abf2', // Sky Blue
      '#6cc9b4', // Celadon Mint
    ],
  });

  // Appropriately enlarged (~1.8x - 2.1x) well-spaced flat blossoms!
  // Radii range from 26px (small florets) to 44-56px (medium blooms) to 64-74px (hero statement flowers)
  const blossoms = [
    // Upper & left-upper airy accents
    { kind: 'cosmos', variety: 2, x: 0.11, y: 0.17, r: 38, parallax: 0.25, rot: 0.25, vrot: 0.0012, phase: 0.4, alpha: 0.86 },
    { kind: 'hydrangea', variety: 0, x: 0.26, y: 0.12, r: 25, parallax: 0.20, rot: 0.90, vrot: -0.0016, phase: 1.3, alpha: 0.84 },
    { kind: 'rose', variety: 1, x: 0.41, y: 0.19, r: 44, parallax: 0.30, rot: 1.80, vrot: 0.0010, phase: 2.1, alpha: 0.90 },
    { kind: 'camellia', variety: 0, x: 0.58, y: 0.13, r: 42, parallax: 0.28, rot: 0.70, vrot: -0.0013, phase: 2.9, alpha: 0.90 },
    { kind: 'cosmos', variety: 3, x: 0.76, y: 0.15, r: 48, parallax: 0.34, rot: 1.40, vrot: 0.0011, phase: 3.7, alpha: 0.92 },
    { kind: 'hydrangea', variety: 1, x: 0.91, y: 0.16, r: 28, parallax: 0.24, rot: 0.40, vrot: -0.0017, phase: 4.4, alpha: 0.88 },

    // Center & Right statement blossoms (Large, flat, graphic!)
    { kind: 'cosmos', variety: 1, x: 0.49, y: 0.45, r: 54, parallax: 0.42, rot: 0.55, vrot: 0.0011, phase: 0.8, alpha: 0.93 },
    { kind: 'rose', variety: 0, x: 0.67, y: 0.42, r: 66, parallax: 0.52, rot: 0.45, vrot: -0.0009, phase: 1.6, alpha: 0.95 },
    { kind: 'camellia', variety: 2, x: 0.84, y: 0.34, r: 52, parallax: 0.44, rot: 2.20, vrot: 0.0012, phase: 2.4, alpha: 0.93 },
    { kind: 'hydrangea', variety: 2, x: 0.58, y: 0.63, r: 29, parallax: 0.32, rot: 0.20, vrot: -0.0018, phase: 3.1, alpha: 0.88 },
    { kind: 'cosmos', variety: 0, x: 0.78, y: 0.62, r: 70, parallax: 0.56, rot: 1.65, vrot: 0.0010, phase: 3.9, alpha: 0.95 },
    { kind: 'rose', variety: 2, x: 0.93, y: 0.54, r: 50, parallax: 0.40, rot: 2.75, vrot: -0.0011, phase: 4.7, alpha: 0.92 },

    // Lower canvas blooms
    { kind: 'camellia', variety: 1, x: 0.44, y: 0.80, r: 42, parallax: 0.34, rot: 1.15, vrot: 0.0013, phase: 5.2, alpha: 0.88 },
    { kind: 'rose', variety: 3, x: 0.63, y: 0.84, r: 54, parallax: 0.46, rot: 2.50, vrot: -0.0010, phase: 0.6, alpha: 0.93 },
    { kind: 'cosmos', variety: 4, x: 0.88, y: 0.83, r: 58, parallax: 0.48, rot: 1.30, vrot: 0.0011, phase: 1.9, alpha: 0.94 },
    { kind: 'hydrangea', variety: 0, x: 0.74, y: 0.89, r: 27, parallax: 0.28, rot: 2.05, vrot: -0.0015, phase: 2.8, alpha: 0.88 },
  ];

  // Clean flat 2D floating petals
  const petals = Array.from({ length: 20 }, (_, idx) => ({
    x: rand(),
    y: rand(),
    size: 7.5 + rand() * 5.5,
    vx: 0.00016 + rand() * 0.00026,
    vy: 0.00020 + rand() * 0.00030,
    rot: rand() * Math.PI * 2,
    vrot: (rand() - 0.5) * 0.016,
    colorIdx: idx % 6,
    alpha: 0.62 + rand() * 0.24,
  }));

  // Interactive flat burst blossoms ("拂花")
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
      const spd = 1.0 + Math.random() * 2.6;
      const isFlower = i % 2 === 0;
      bursts.push({
        isFlower,
        kind: i % 4 === 0 ? 'cosmos' : 'hydrangea',
        variety: i % 5,
        x: originX,
        y: originY,
        vx: Math.cos(ang) * spd + 0.3,
        vy: Math.sin(ang) * spd - 0.3,
        size: isFlower ? 15 + Math.random() * 10 : 8 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.045,
        colorIdx: i % 6,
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
    const bgHex = dark ? '#121017' : '#faf8f5';
    const palettes = buildPalettes(dark);

    mouseX += (targetX - mouseX) * 0.05;
    mouseY += (targetY - mouseY) * 0.05;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    // Pure flat matte paper / midnight canvas (no foggy gradients)
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const parallaxX = (mouseX - 0.5) * 28;
    const parallaxY = (mouseY - 0.5) * 20;
    const scaleFactor = Math.min(1.15, Math.max(0.65, width / 1280));

    // 1. Enlarged Flat Multicolor Blossoms
    for (let i = 0; i < blossoms.length; i++) {
      const b = blossoms[i];
      if (width < 680 && b.x < 0.46 && i % 2 === 1) continue;

      if (!reducedMotion) {
        b.rot += b.vrot;
      }

      const floatX = Math.sin(time * 0.48 + b.phase) * 12 * b.parallax;
      const floatY = Math.cos(time * 0.42 + b.phase * 1.3) * 10 * b.parallax;
      const scrollShiftY = -scrollProgress * 80 * b.parallax;

      let bx = b.x * width + floatX + parallaxX * b.parallax;
      let by = b.y * height + floatY + parallaxY * b.parallax + scrollShiftY;

      const wrapMargin = 90;
      const spanH = height + wrapMargin * 2;
      if (by < -wrapMargin) by += spanH;
      if (by > height + wrapMargin) by -= spanH;

      // Gentle planar cursor breeze
      const dx = bx - mouseX * width;
      const dy = by - mouseY * height;
      const dist = Math.hypot(dx, dy);
      if (dist < 180 && dist > 1) {
        const push = (1 - dist / 180) * 14 * b.parallax;
        bx += (dx / dist) * push;
        by += (dy / dist) * push;
      }

      const radius = b.r * scaleFactor;

      ctx.save();
      ctx.globalAlpha = dark ? b.alpha * 0.92 : b.alpha;
      ctx.translate(bx, by);
      ctx.rotate(b.rot);

      if (b.kind === 'cosmos') {
        drawFlatCosmos(ctx, radius, palettes.cosmos[b.variety % palettes.cosmos.length]);
      } else if (b.kind === 'rose') {
        drawFlatRose(ctx, radius, palettes.rose[b.variety % palettes.rose.length]);
      } else if (b.kind === 'camellia') {
        drawFlatCamellia(ctx, radius, palettes.camellia[b.variety % palettes.camellia.length]);
      } else {
        drawFlatHydrangea(ctx, radius, palettes.hydrangea[b.variety % palettes.hydrangea.length]);
      }

      ctx.restore();
    }

    // 2. Flat 2D Drifting Petals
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
      drawFlatPetal(ctx, p.size * scaleFactor, palettes.petals[p.colorIdx]);
      ctx.restore();
    }

    // 3. Interactive Flat Blossom & Petal Shower ("拂花")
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
      if (bp.isFlower) {
        if (bp.kind === 'cosmos') {
          drawFlatCosmos(ctx, bp.size, palettes.cosmos[bp.variety % palettes.cosmos.length]);
        } else {
          drawFlatHydrangea(ctx, bp.size * 0.85, palettes.hydrangea[bp.variety % palettes.hydrangea.length]);
        }
      } else {
        drawFlatPetal(ctx, bp.size, palettes.petals[bp.colorIdx]);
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
