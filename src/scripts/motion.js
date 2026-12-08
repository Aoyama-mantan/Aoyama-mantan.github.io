function attachM3Ripples() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const selectors = '.m3-btn, .filter-btn, .m3-back-chip, .nav-link, .social-icon, .theme-btn, .bloom-btn, .palette-trigger';
  document.querySelectorAll(selectors).forEach((el) => {
    el.classList.add('m3-ripple-host');
    el.addEventListener('pointerdown', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'm3-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left}px`;
      ripple.style.top = `${e.clientY - rect.top}px`;
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });
}

function initScrollReveal() {
  const targets = Array.from(
    document.querySelectorAll('.station-panel, .exhibit-card, .docs li:not(.is-empty)')
  );
  if (!targets.length) return;

  if (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    !('IntersectionObserver' in window)
  ) {
    return;
  }

  targets.forEach((el, idx) => {
    el.classList.add('reveal-item');
    if (el.classList.contains('exhibit-card')) {
      el.style.transitionDelay = `${(idx % 3) * 70}ms`;
    } else if (el.tagName === 'LI') {
      el.style.transitionDelay = `${Math.min(idx % 6, 5) * 45}ms`;
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-revealed');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
  );

  targets.forEach((el) => observer.observe(el));
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCodeText(raw) {
  const tokenRe =
    /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:import|from|def|return|for|in|if|else|elif|class|const|let|var|function|export|async|await|try|catch|new|true|false|null|None|True|False)\b|\b\d+(?:\.\d+)?(?:px|rem|em|%|ms|s)?\b)/g;

  let out = '';
  let last = 0;
  for (const m of raw.matchAll(tokenRe)) {
    const idx = m.index ?? 0;
    if (idx > last) out += escapeHtml(raw.slice(last, idx));
    const tok = m[0];
    let cls = 'tok-kw';
    if (tok.startsWith('#') || tok.startsWith('//') || tok.startsWith('/*')) {
      cls = 'tok-com';
    } else if (tok.startsWith('"') || tok.startsWith("'")) {
      cls = 'tok-str';
    } else if (/^\d/.test(tok)) {
      cls = 'tok-num';
    }
    out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
    last = idx + tok.length;
  }
  if (last < raw.length) out += escapeHtml(raw.slice(last));
  return out;
}

function initReaderEnhancements() {
  // 1. Reading progress bar
  const progressFill = document.getElementById('read-progress-fill');
  if (progressFill) {
    const updateProgress = () => {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / scrollable) * 100));
      progressFill.style.width = `${pct.toFixed(1)}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 2. Code block syntax highlighting + Copy button
  document.querySelectorAll('.prose pre').forEach((pre) => {
    const codeEl = pre.querySelector('code');
    if (codeEl) {
      const rawText = codeEl.textContent || '';
      codeEl.innerHTML = highlightCodeText(rawText);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'code-copy-btn';
      copyBtn.textContent = 'COPY';
      copyBtn.setAttribute('aria-label', '复制代码');
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(rawText);
          copyBtn.textContent = 'COPIED ✓';
          copyBtn.classList.add('is-copied');
          setTimeout(() => {
            copyBtn.textContent = 'COPY';
            copyBtn.classList.remove('is-copied');
          }, 1600);
        } catch {
          copyBtn.textContent = 'FAILED';
        }
      });
      pre.appendChild(copyBtn);
    }
  });

  // 3. Floating TOC for article headings
  const tocAside = document.getElementById('doc-toc');
  const tocList = document.getElementById('doc-toc-list');
  const prose = document.querySelector('.prose');
  if (tocAside && tocList && prose) {
    const headings = Array.from(prose.querySelectorAll('h2, h3'));
    if (headings.length >= 2) {
      const links = headings.map((h, i) => {
        if (!h.id) h.id = `sec-${i + 1}`;
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = `#${h.id}`;
        a.className = `doc-toc-link ${h.tagName === 'H3' ? 'doc-toc-link--h3' : ''}`;
        a.textContent = h.textContent || '';
        li.appendChild(a);
        tocList.appendChild(li);
        return a;
      });
      tocAside.hidden = false;

      if ('IntersectionObserver' in window) {
        const tocObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const targetHash = `#${entry.target.id}`;
              links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === targetHash));
            }
          },
          { rootMargin: '-20% 0px -65% 0px', threshold: 0 }
        );
        headings.forEach((h) => tocObserver.observe(h));
      }
    }
  }
}

export function initMotion() {
  // 1. Topbar frosted tonal surface on scroll
  const topbar = document.querySelector('.topbar:not(.topbar--doc)');
  if (topbar) {
    const onScroll = () => topbar.classList.toggle('is-scrolled', window.scrollY > 28);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 2. Sync active state across Desktop Rail, Topbar Nav, and Mobile Bottom Bar
  const railTicks = document.querySelectorAll('.rail-tick');
  const navLinks = document.querySelectorAll('.topbar-nav .nav-link');
  const mobileItems = document.querySelectorAll('.mobile-nav-item');

  if ('IntersectionObserver' in window && (railTicks.length || navLinks.length || mobileItems.length)) {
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
          mobileItems.forEach((el) => el.classList.toggle('is-active', el.getAttribute('href') === hash));
        }
      },
      { rootMargin: '-36% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }

  // 3. Archive M3 Filter Chips
  const filterBtns = document.querySelectorAll('.filter-btn');
  const rows = document.querySelectorAll('.docs li[data-type]');
  if (filterBtns.length && rows.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const chosen = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        rows.forEach((row) => {
          row.hidden = chosen !== 'all' && row.getAttribute('data-type') !== chosen;
        });
      });
    });
  }

  // 4. Interactive blossom shower triggers (.js-bloom)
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

  // 5. M3 Ripples, Staggered Scroll Reveal & Article Reader Enhancements
  attachM3Ripples();
  initScrollReveal();
  initReaderEnhancements();
}
