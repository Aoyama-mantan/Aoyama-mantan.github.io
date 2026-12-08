const THEME_KEY = 'theme';
const SEED_KEY = 'seed';

const ORDER = { auto: 'light', light: 'dark', dark: 'auto' };
const LABELS = { auto: '自动（跟随系统）', light: '白天', dark: '夜间' };

const SEEDS = {
  rosa: { label: 'ROSA', telemetry: 'M3 · ROSA CRIMSON', c1: '#e4003b', c2: '#ffd9de', colorIdx: 0 },
  cosmos: { label: 'COSMOS', telemetry: 'M3 · COSMOS APRICOT', c1: '#e87a2e', c2: '#ffdbcf', colorIdx: 1 },
  azure: { label: 'AZURE', telemetry: 'M3 · AZURE COBALT', c1: '#2b78e4', c2: '#d8e2ff', colorIdx: 4 },
  violet: { label: 'VIOLET', telemetry: 'M3 · VIOLET MIST', c1: '#7950f2', c2: '#e8ddff', colorIdx: 2 },
  vangogh: { label: 'VAN GOGH', telemetry: 'M3 · VAN GOGH ROSE & MINT', c1: '#e85d88', c2: '#4ecab0', colorIdx: 3 },
  vermeer: { label: 'VERMEER', telemetry: 'M3 · VERMEER PEARL & BLUE', c1: '#1a4bb8', c2: '#f2c44e', colorIdx: 4 },
  monet: { label: 'MONET', telemetry: 'M3 · MONET SUNRISE MIST', c1: '#cf4b19', c2: '#7d9ab0', colorIdx: 1 },
  hokusai: { label: 'HOKUSAI', telemetry: 'M3 · HOKUSAI GREAT WAVE', c1: '#11436e', c2: '#efe4ce', colorIdx: 4 },
  matisse: { label: 'MATISSE', telemetry: 'M3 · MATISSE RED STUDIO', c1: '#b83227', c2: '#1e57b5', colorIdx: 0 },
  sunflower: { label: 'SUNFLOWER', telemetry: 'M3 · VAN GOGH SUNFLOWERS', c1: '#eab028', c2: '#224d9e', colorIdx: 5 },
  klimt: { label: 'KLIMT', telemetry: 'M3 · KLIMT GILDED KISS', c1: '#d4a72c', c2: '#4c5f33', colorIdx: 5 },
  'morandi-berry': { label: 'M · BERRY', telemetry: 'MORANDI · BLUEBERRY ROSE', c1: '#6B7B93', c2: '#C99DA9', colorIdx: 0 },
  'morandi-sage': { label: 'M · SAGE', telemetry: 'MORANDI · SAGE & OAT', c1: '#8B9A8B', c2: '#DDD4C7', colorIdx: 0 },
  'morandi-taupe': { label: 'M · TAUPE', telemetry: 'MORANDI · TAUPE MILKTEA', c1: '#7E6B63', c2: '#D8C7BC', colorIdx: 0 },
  'morandi-taro': { label: 'M · TARO', telemetry: 'MORANDI · TARO SMOKE', c1: '#9B8EA9', c2: '#D6D7DC', colorIdx: 0 },
  'morandi-mustard': { label: 'M · OCHRE', telemetry: 'MORANDI · INDIGO OCHRE', c1: '#5E6D82', c2: '#C9AE74', colorIdx: 0 },
  'morandi-terracotta': { label: 'M · CLAY', telemetry: 'MORANDI · CLAY & BEAN', c1: '#BD8B82', c2: '#8F9C91', colorIdx: 0 },
};

function runWithViewTransition(originEl, mutate) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced || !originEl) {
    mutate();
    return;
  }

  const rect = originEl.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  const transition = document.startViewTransition(mutate);
  transition.ready.then(() => {
    document.documentElement.animate(
      {
        clipPath: [
          `circle(0px at ${x}px ${y}px)`,
          `circle(${maxRadius}px at ${x}px ${y}px)`,
        ],
      },
      {
        duration: 500,
        easing: 'cubic-bezier(0.2, 0, 0, 1)',
        pseudoElement: '::view-transition-new(root)',
      }
    );
  }).catch(() => {});
}

export function initTheme() {
  const root = document.documentElement;
  const themeBtn = document.querySelector('.theme-btn');
  const trigger = document.querySelector('.palette-trigger');
  const triggerLabel = document.querySelector('.palette-trigger-label');
  const triggerDot = document.querySelector('.palette-trigger-dot');
  const popover = document.getElementById('palette-popover');
  const options = document.querySelectorAll('.seed-option[data-seed-btn]');
  const telemetryPalette = document.querySelector('[data-telemetry-palette]');

  /* ---------- 1. Light / Dark / Auto Mode ---------- */
  const currentMode = () => {
    const val = root.getAttribute('data-theme');
    return val === 'light' || val === 'dark' ? val : 'auto';
  };

  const relabelTheme = () => {
    if (!themeBtn) return;
    const now = currentMode();
    const text = `配色：${LABELS[now]}（点击切换为${LABELS[ORDER[now]]}）`;
    themeBtn.setAttribute('aria-label', text);
    themeBtn.setAttribute('title', text);
  };

  const applyTheme = (mode, originEl) => {
    runWithViewTransition(originEl, () => {
      if (mode === 'auto') {
        root.removeAttribute('data-theme');
        try { localStorage.removeItem(THEME_KEY); } catch {}
      } else {
        root.setAttribute('data-theme', mode);
        try { localStorage.setItem(THEME_KEY, mode); } catch {}
      }
      relabelTheme();
    });
  };

  if (themeBtn) {
    themeBtn.addEventListener('click', () => applyTheme(ORDER[currentMode()], themeBtn));
    relabelTheme();
  }

  /* ---------- 2. Material You Gallery Palette Popover ---------- */
  const setPopoverOpen = (open) => {
    if (!popover || !trigger) return;
    popover.hidden = !open;
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  trigger?.addEventListener('click', (e) => {
    e.stopPropagation();
    setPopoverOpen(popover?.hidden ?? false);
  });

  document.addEventListener('click', (e) => {
    if (!popover || popover.hidden) return;
    if (e.target.closest('.m3-toolbar')) return;
    setPopoverOpen(false);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && popover && !popover.hidden) {
      setPopoverOpen(false);
      trigger?.focus();
    }
  });

  const currentSeed = () => {
    const val = root.getAttribute('data-seed');
    return val && SEEDS[val] ? val : 'rosa';
  };

  const syncSeedUI = () => {
    const active = currentSeed();
    const info = SEEDS[active];
    options.forEach((btn) => {
      const isMatch = btn.getAttribute('data-seed-btn') === active;
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    if (triggerLabel && info) {
      triggerLabel.textContent = info.label;
    }
    if (triggerDot && info) {
      triggerDot.style.setProperty('--active-swatch', info.c1);
      triggerDot.style.setProperty('--active-swatch-alt', info.c2);
    }
    if (telemetryPalette && info) {
      telemetryPalette.textContent = info.telemetry;
    }
  };

  const applySeed = (seed, originEl) => {
    if (!SEEDS[seed]) return;
    const anchor = originEl || trigger;
    runWithViewTransition(anchor, () => {
      if (seed === 'rosa') {
        root.removeAttribute('data-seed');
        try { localStorage.removeItem(SEED_KEY); } catch {}
      } else {
        root.setAttribute('data-seed', seed);
        try { localStorage.setItem(SEED_KEY, seed); } catch {}
      }
      syncSeedUI();
    });

    if (trigger) {
      const rect = trigger.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('garden:bloom', {
          detail: {
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2,
            colorIdx: SEEDS[seed].colorIdx,
            count: 10,
          },
        })
      );
    }
  };

  options.forEach((btn) => {
    btn.addEventListener('click', () => {
      const seed = btn.getAttribute('data-seed-btn');
      if (seed === currentSeed()) {
        setPopoverOpen(false);
        return;
      }
      applySeed(seed, btn);
    });
  });

  syncSeedUI();
}
