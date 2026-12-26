(() => {
  if (!navigator.clipboard?.writeText) return;
  for (const block of document.querySelectorAll('[data-copy-code]')) {
    const code = block.querySelector('code');
    const button = document.createElement('button');
    const status = document.createElement('span');
    button.type = 'button';
    button.className = 'button button--secondary button--small';
    button.textContent = 'Copy';
    button.setAttribute('aria-label', 'Copy code block');
    status.className = 'small muted';
    status.setAttribute('role', 'status');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = 'Copied';
      } catch {
        status.textContent = 'Select the text to copy it.';
      }
    });
    const toolbar = document.createElement('div');
    toolbar.className = 'copy-toolbar';
    toolbar.append(button, status);
    block.prepend(toolbar);
  }
})();
