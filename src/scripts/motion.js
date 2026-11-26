export function initMotion() {
  // 1. Topbar flat surface on scroll
  const topbar = document.querySelector('.topbar:not(.topbar--doc)');
  if (topbar) {
    const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Left-edge station rail active sync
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

  // 3. Archive category filter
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

  // 4. Interactive flat blossom shower triggers (.js-bloom)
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
