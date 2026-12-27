(() => {
  const header = document.querySelector('[data-site-header]');
  const menu = header.querySelector('[data-site-menu]');
  const navigation = document.getElementById('site-navigation');
  const compact = window.matchMedia('(max-width: 63.99rem)');

  function showNavigation(open) {
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navigation.hidden = compact.matches && !open;
  }

  function updateLayout() {
    const restoreFocus = compact.matches && navigation.contains(document.activeElement);
    menu.hidden = !compact.matches;
    showNavigation(false);
    if (restoreFocus) menu.focus();
  }

  updateLayout();
  compact.addEventListener('change', updateLayout);
  menu.addEventListener('click', () => showNavigation(menu.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
    showNavigation(false);
    menu.focus();
  });

  document.addEventListener('submit', event => {
    const submitter = event.submitter;
    if (!submitter?.classList.contains('button')) return;
    queueMicrotask(() => {
      if (event.defaultPrevented) return;
      submitter.dataset.pending = '';
      event.target.setAttribute('aria-busy', 'true');
    });
  });

  window.addEventListener('pageshow', () => {
    for (const pending of document.querySelectorAll('.button[data-pending]')) {
      delete pending.dataset.pending;
      pending.form?.removeAttribute('aria-busy');
    }
  });
})();
