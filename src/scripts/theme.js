const KEY = 'theme';
const ORDER = { auto: 'light', light: 'dark', dark: 'auto' };
const LABELS = { auto: '自动（跟随系统）', light: '白天', dark: '夜间' };

export function initTheme() {
  const root = document.documentElement;
  const btn = document.querySelector('.theme-btn');
  if (!btn) return;

  const currentMode = () => {
    const val = root.getAttribute('data-theme');
    return val === 'light' || val === 'dark' ? val : 'auto';
  };

  const relabel = () => {
    const now = currentMode();
    const text = `配色：${LABELS[now]}（点击切换为${LABELS[ORDER[now]]}）`;
    btn.setAttribute('aria-label', text);
    btn.setAttribute('title', text);
  };

  const apply = (mode) => {
    if (mode === 'auto') {
      root.removeAttribute('data-theme');
      try { localStorage.removeItem(KEY); } catch {}
    } else {
      root.setAttribute('data-theme', mode);
      try { localStorage.setItem(KEY, mode); } catch {}
    }
    relabel();
  };

  btn.addEventListener('click', () => apply(ORDER[currentMode()]));
  relabel();
}
