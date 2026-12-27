(() => {
  const root = document.documentElement;
  const preference = window.matchMedia('(prefers-color-scheme: light)');
  let chosenTheme;

  try {
    chosenTheme = localStorage.getItem('itverse-theme');
  } catch {
    // Keep theme changes usable when browser storage is unavailable.
  }

  root.dataset.theme = chosenTheme === 'light' || chosenTheme === 'dark'
    ? chosenTheme
    : preference.matches ? 'light' : 'dark';

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-button');
    if (!button) return;

    function updateButton() {
      const light = root.dataset.theme === 'light';
      button.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
    }

    updateButton();
    button.hidden = false;
    button.addEventListener('click', () => {
      chosenTheme = root.dataset.theme === 'light' ? 'dark' : 'light';
      root.dataset.theme = chosenTheme;
      try {
        localStorage.setItem('itverse-theme', root.dataset.theme);
      } catch {
        // The current document still reflects the user's choice.
      }
      updateButton();
    });
    preference.addEventListener('change', event => {
      if (chosenTheme === 'light' || chosenTheme === 'dark') return;
      root.dataset.theme = event.matches ? 'light' : 'dark';
      updateButton();
    });
  });
})();
