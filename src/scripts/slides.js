export function initSlides() {
  const stage = document.querySelector('.slide-stage');
  if (!stage) return;

  const slides = Array.from(stage.querySelectorAll('.slide-item'));
  const total = slides.length;
  if (!total) return;

  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const counterEl = document.getElementById('slide-current');
  const totalEl = document.getElementById('slide-total');
  const progressEl = document.getElementById('slide-progress');
  const dotsWrap = document.getElementById('slide-dots');
  const notesBody = document.getElementById('speaker-notes-body');
  const notesCard = document.getElementById('speaker-notes-card');
  const notesToggle = document.getElementById('toggle-notes');
  const fullscreenBtn = document.getElementById('toggle-fullscreen');
  const deckShell = document.querySelector('.slides-shell');

  let current = 0;

  // Build pagination dots
  const dots = slides.map((_, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'slide-dot-btn';
    btn.setAttribute('aria-label', `跳转到第 ${idx + 1} 页`);
    btn.addEventListener('click', () => goTo(idx));
    dotsWrap?.appendChild(btn);
    return btn;
  });

  if (totalEl) {
    totalEl.textContent = String(total).padStart(2, '0');
  }

  const goTo = (index, emitBloom = false) => {
    current = Math.max(0, Math.min(total - 1, index));

    slides.forEach((el, i) => {
      const active = i === current;
      el.classList.toggle('is-active', active);
      el.setAttribute('aria-hidden', active ? 'false' : 'true');
    });

    dots.forEach((dot, i) => {
      dot.classList.toggle('is-active', i === current);
    });

    if (counterEl) {
      counterEl.textContent = String(current + 1).padStart(2, '0');
    }

    if (progressEl) {
      progressEl.style.width = `${((current + 1) / total) * 100}%`;
    }

    if (prevBtn) prevBtn.disabled = current === 0;
    if (nextBtn) {
      nextBtn.disabled = current === total - 1;
      nextBtn.textContent = current === total - 1 ? 'END ✿' : 'NEXT →';
    }

    // Sync speaker notes
    const activeNote = slides[current].querySelector('.slide-note-source');
    if (notesBody && activeNote) {
      notesBody.innerHTML = activeNote.innerHTML;
    }

    if (emitBloom) {
      window.dispatchEvent(
        new CustomEvent('garden:bloom', {
          detail: {
            x: window.innerWidth * 0.72,
            y: window.innerHeight * 0.35,
            count: 8,
          },
        })
      );
    }
  };

  prevBtn?.addEventListener('click', () => goTo(current - 1));
  nextBtn?.addEventListener('click', () => goTo(current + 1, current + 1 === total - 1));

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
      if (e.key === ' ' && e.target.closest('button, a')) return;
      e.preventDefault();
      if (current < total - 1) goTo(current + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      if (current > 0) goTo(current - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goTo(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goTo(total - 1);
    }
  });

  // Touch swipe support
  let touchStartX = 0;
  let touchStartY = 0;
  stage.addEventListener(
    'touchstart',
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
      touchStartY = e.changedTouches[0].clientY;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0 && current < total - 1) goTo(current + 1);
        if (dx > 0 && current > 0) goTo(current - 1);
      }
    },
    { passive: true }
  );

  // Toggle speaker notes
  notesToggle?.addEventListener('click', () => {
    if (!notesCard) return;
    const willHide = !notesCard.hidden;
    notesCard.hidden = willHide;
    notesToggle.classList.toggle('is-active', !willHide);
    notesToggle.textContent = willHide ? '显示旁白' : '旁白台词';
  });

  // Fullscreen toggle
  fullscreenBtn?.addEventListener('click', async () => {
    if (!deckShell) return;
    try {
      if (!document.fullscreenElement) {
        await deckShell.requestFullscreen();
        fullscreenBtn.textContent = '退出全屏';
      } else {
        await document.exitFullscreen();
        fullscreenBtn.textContent = '全屏演示';
      }
    } catch {
      // Ignore if fullscreen blocked
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (fullscreenBtn) {
      fullscreenBtn.textContent = document.fullscreenElement ? '退出全屏' : '全屏演示';
    }
  });

  goTo(0);
}
