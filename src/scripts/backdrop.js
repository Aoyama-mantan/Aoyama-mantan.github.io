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

export function initBackdrop() {
  const canvas = document.getElementById('backdrop');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const rand = mulberry32(20261125);

  const towers = [
    { x: 0.46, w: 0.026, h: 0.25, depth: 0.14, beacon: false },
    { x: 0.59, w: 0.044, h: 0.42, depth: 0.24, beacon: true },
    { x: 0.69, w: 0.072, h: 0.58, depth: 0.34, beacon: false },
    { x: 0.79, w: 0.034, h: 0.38, depth: 0.20, beacon: true },
    { x: 0.88, w: 0.056, h: 0.45, depth: 0.28, beacon: false },
  ];

  const masts = [
    { x: 0.32, h: 0.32, depth: 0.20 },
    { x: 0.53, h: 0.44, depth: 0.28 },
  ];

  const motes = Array.from({ length: 40 }, () => ({
    x: rand(),
    y: rand(),
    r: 0.6 + rand() * 1.1,
    vx: 0.00012 + rand() * 0.00024,
    vy: (rand() - 0.5) * 0.00008,
    alpha: 0.05 + rand() * 0.11,
  }));

  const rain = Array.from({ length: 34 }, () => ({
    x: rand(),
    y: rand(),
    len: 14 + rand() * 22,
    speed: 0.0018 + rand() * 0.0022,
    alpha: 0.03 + rand() * 0.05,
  }));

  let width = 0;
  let height = 0;
  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetX = 0.5;
  let targetY = 0.5;
  let time = 0;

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
    const bgHex = dark ? '#0e0f11' : '#f7f7f7';
    const inkRgb = dark ? '235, 235, 235' : '26, 26, 26';
    const fogRgb = dark ? '14, 15, 17' : '247, 247, 247';
    const redHex = dark ? '#ff2b2b' : '#ec0000';

    mouseX += (targetX - mouseX) * 0.04;
    mouseY += (targetY - mouseY) * 0.04;

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, width, height);

    const horizonY = height * (0.64 + scrollProgress * 0.12) + (mouseY - 0.5) * 12;
    const parallaxX = (mouseX - 0.5) * 26;

    // Upper atmospheric wash
    const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
    skyGrad.addColorStop(0, `rgba(${inkRgb}, ${dark ? 0.035 : 0.04})`);
    skyGrad.addColorStop(1, `rgba(${fogRgb}, 0)`);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, horizonY);

    // Distant monoliths
    for (let i = 0; i < towers.length; i++) {
      const tw = towers[i];
      const tx = tw.x * width + parallaxX * tw.depth;
      const twW = tw.w * width;
      const twH = tw.h * height;
      const ty = horizonY - twH + scrollProgress * 42 * tw.depth;

      const tGrad = ctx.createLinearGradient(tx, ty, tx, horizonY + 24);
      tGrad.addColorStop(0, `rgba(${inkRgb}, ${0.075 + tw.depth * 0.14})`);
      tGrad.addColorStop(0.75, `rgba(${inkRgb}, ${0.035 + tw.depth * 0.07})`);
      tGrad.addColorStop(1, `rgba(${fogRgb}, 0)`);
      ctx.fillStyle = tGrad;
      ctx.fillRect(tx, ty, twW, twH + 24);

      ctx.strokeStyle = `rgba(${inkRgb}, 0.07)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tx + twW * 0.34, ty + 8);
      ctx.lineTo(tx + twW * 0.34, horizonY);
      ctx.stroke();

      if (tw.beacon) {
        const blink = 0.4 + 0.6 * Math.sin(time * 2.0 + i * 1.4);
        ctx.fillStyle = redHex;
        ctx.globalAlpha = blink * 0.9;
        ctx.beginPath();
        ctx.arc(tx + twW * 0.5, ty + 5, 1.7, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    // Guy-wired radio masts
    for (const mast of masts) {
      const mx = mast.x * width + parallaxX * mast.depth;
      const mTop = horizonY - mast.h * height + scrollProgress * 30 * mast.depth;

      ctx.strokeStyle = `rgba(${inkRgb}, 0.14)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx, mTop);
      ctx.lineTo(mx, horizonY);
      ctx.stroke();

      ctx.strokeStyle = `rgba(${inkRgb}, 0.055)`;
      ctx.beginPath();
      ctx.moveTo(mx, mTop + 20);
      ctx.lineTo(mx - 52, horizonY);
      ctx.moveTo(mx, mTop + 20);
      ctx.lineTo(mx + 52, horizonY);
      ctx.stroke();
    }

    // Fine diagonal rain streaks
    ctx.lineWidth = 0.8;
    for (const drop of rain) {
      if (!reducedMotion) {
        drop.y += drop.speed;
        drop.x += drop.speed * 0.22;
        if (drop.y > 1.05) { drop.y = -0.05; drop.x = rand(); }
        if (drop.x > 1.05) { drop.x = -0.05; }
      }
      const rx = drop.x * width;
      const ry = drop.y * height;
      ctx.strokeStyle = `rgba(${inkRgb}, ${drop.alpha})`;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + drop.len * 0.22, ry + drop.len);
      ctx.stroke();
    }

    // Crisp horizon + receding architectural perspective plane
    ctx.strokeStyle = `rgba(${inkRgb}, 0.09)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(width, horizonY);
    ctx.stroke();

    const groundH = Math.max(1, height - horizonY);
    const rows = 7;
    for (let r = 1; r <= rows; r++) {
      const frac = Math.pow(r / rows, 1.85);
      const gy = horizonY + frac * groundH;
      ctx.strokeStyle = `rgba(${inkRgb}, ${(0.025 + frac * 0.055).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    const vpX = width * 0.68 + parallaxX * 0.45;
    const rays = 12;
    for (let i = -rays; i <= rays; i++) {
      const spread = i / rays;
      ctx.strokeStyle = `rgba(${inkRgb}, 0.04)`;
      ctx.beginPath();
      ctx.moveTo(vpX + spread * 40, horizonY);
      ctx.lineTo(vpX + spread * width * 1.45, height);
      ctx.stroke();
    }

    // Horizon mist veil
    const mistGrad = ctx.createLinearGradient(0, horizonY - 72, 0, horizonY + 86);
    mistGrad.addColorStop(0, `rgba(${fogRgb}, 0)`);
    mistGrad.addColorStop(0.48, `rgba(${fogRgb}, 0.68)`);
    mistGrad.addColorStop(1, `rgba(${fogRgb}, 0)`);
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, horizonY - 72, width, 158);

    // Atmospheric dust motes
    for (const pt of motes) {
      if (!reducedMotion) {
        pt.x += pt.vx;
        pt.y += pt.vy;
        if (pt.x > 1.03) pt.x = -0.03;
        if (pt.y < -0.03) pt.y = 1.03;
        if (pt.y > 1.03) pt.y = -0.03;
      }
      ctx.fillStyle = `rgba(${inkRgb}, ${pt.alpha})`;
      ctx.beginPath();
      ctx.arc(pt.x * width, pt.y * height, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      time += 0.016;
      requestAnimationFrame(draw);
    }
  };

  window.addEventListener('resize', resize);
  window.addEventListener('mousemove', (e) => {
    targetX = e.clientX / Math.max(1, width);
    targetY = e.clientY / Math.max(1, height);
  }, { passive: true });

  resize();
  draw();
}
