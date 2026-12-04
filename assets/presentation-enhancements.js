/* Shared progressive enhancements for every course presentation. */
(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const pager = document.getElementById('pager');
  const previous = document.getElementById('prev');
  const next = document.getElementById('next');

  if (!slides.length || !pager || !previous || !next) return;

  document.documentElement.classList.add('presentation-enhanced');
  pager.setAttribute('role', 'status');
  pager.setAttribute('aria-live', 'polite');
  pager.setAttribute('aria-atomic', 'true');
  previous.type = 'button';
  next.type = 'button';
  previous.setAttribute('aria-label', '上一页');
  next.setAttribute('aria-label', '下一页');

  slides.forEach((slide, index) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', '幻灯片');
    slide.setAttribute('aria-label', `第 ${index + 1} 页，共 ${slides.length} 页`);
  });

  const updateAccessibility = () => {
    const activeIndex = slides.findIndex(slide => slide.classList.contains('active'));
    slides.forEach((slide, index) => slide.setAttribute('aria-hidden', String(index !== activeIndex)));
    previous.disabled = activeIndex <= 0;
    next.disabled = activeIndex >= slides.length - 1;
  };
  new MutationObserver(updateAccessibility).observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class']
  });
  updateAccessibility();

  // A click used to advance a slide even while the learner selected code to copy.
  document.addEventListener('click', event => {
    if (event.target.closest('pre, code, a, button, input, textarea, select, label')) {
      event.stopPropagation();
    }
  }, true);

  // Clipboard access is unavailable on some local-file and school-lab browsers.
  // Handle copy buttons in capture phase so the original optimistic handler cannot
  // leave learners without feedback when navigator.clipboard is blocked.
  document.addEventListener('click', async event => {
    const button = event.target.closest('.copybtn');
    if (!button) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const code = button.parentElement?.querySelector('pre')?.textContent || '';
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard API unavailable');
      await navigator.clipboard.writeText(code);
    } catch {
      const area = document.createElement('textarea');
      area.value = code;
      area.setAttribute('readonly', '');
      area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      document.body.append(area);
      area.select();
      const copied = document.execCommand('copy');
      area.remove();
      if (!copied) {
        button.textContent = '请手动复制';
        return;
      }
    }
    button.textContent = '已复制';
    setTimeout(() => { button.textContent = '复制'; }, 1500);
  }, true);

  // Swipe only when the gesture is horizontal and deliberate.
  let touchStart;
  document.addEventListener('touchstart', event => {
    const touch = event.changedTouches[0];
    touchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  document.addEventListener('touchend', event => {
    if (!touchStart || event.target.closest('pre, code, button, input, textarea, select')) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.x;
    const dy = touch.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(dx) < 50 || Math.abs(dx) <= Math.abs(dy)) return;
    (dx < 0 ? next : previous).click();
  }, { passive: true });
})();
