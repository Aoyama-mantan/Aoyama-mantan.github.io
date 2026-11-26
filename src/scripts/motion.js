export function initMotion() {
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  // 1. Topbar frosted state on scroll
  const topbar = document.querySelector('.topbar:not(.topbar--doc)');
  if (topbar) {
    const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Left-edge botanical stem rail active sync
  const railTicks = document.querySelectorAll('.rail-tick');
  const navLinks = document.querySelectorAll('.topbar-nav .nav-link');
  if ('IntersectionObserver' in window && railTicks.length) {
    const sections = ['top', 'about', 'projects', 'docs']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const hash = `#${entry.target.id}`;
          railTicks.forEach((el) => el.classList.toggle('is-active', el.getAttribute('href') === hash));
          navLinks.forEach((el) => el.classList.toggle('is-active', el.getAttribute('href') === hash));
        }
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 3. 3D rose-metallic glass tilt on exhibit cards
  if (!reducedMotion) {
    document.querySelectorAll('.exhibit-frame').forEach((frame) => {
      frame.addEventListener('mousemove', (e) => {
        const rect = frame.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        frame.style.setProperty('--rx', `${((0.5 - py) * 7).toFixed(2)}deg`);
        frame.style.setProperty('--ry', `${((px - 0.5) * 8).toFixed(2)}deg`);
        frame.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        frame.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      });
      frame.addEventListener('mouseleave', () => {
        frame.style.setProperty('--rx', '0deg');
        frame.style.setProperty('--ry', '0deg');
      });
    });
  }

  // 4. Archive category filter
  const filterBtns = document.querySelectorAll('.filter-btn');
  const rows = document.querySelectorAll('.docs li[data-type]');
  if (filterBtns.length && rows.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        rows.forEach((row) => {
          row.hidden = chosen !== 'all' && row.getAttribute('data-type') !== chosen;
        });
      });
    });
  }

  // 5. Interactive petal breeze triggers (.js-bloom)
  document.querySelectorAll('.js-bloom').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      const rect = trigger.getBoundingClientRect();
      window.dispatchEvent(
        new CustomEvent('garden:bloom', {
          detail: {
            x: e.clientX || rect.left + rect.width / 2,
            y: e.clientY || rect.top + rect.height / 2,
          },
        })
      );
    });
  });
}
