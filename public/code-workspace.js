for (const workspace of document.querySelectorAll('[data-code-workspace]')) {
  const source = workspace.querySelector('[data-workspace-source]');
  const editor = workspace.querySelector('textarea');
  const gutter = workspace.querySelector('[data-editor-gutter]');
  const status = workspace.querySelector('[data-editor-status]');
  const fallback = workspace.querySelector('[data-copy-fallback]');
  const edit = workspace.querySelector('[data-editor-open]');
  const details = workspace.querySelector('[data-editor-panel]');
  const original = editor.value;

  function syncGutter() {
    const count = editor.value.split('\n').length;
    gutter.textContent = Array.from({ length: count }, (_, index) => String(index + 1)).join('\n');
    gutter.scrollTop = editor.scrollTop;
  }

  function currentCode() {
    return details.hidden ? original : editor.value;
  }

  edit.addEventListener('click', () => {
    details.hidden = !details.hidden;
    source.hidden = !details.hidden;
    edit.setAttribute('aria-expanded', String(!details.hidden));
    edit.textContent = details.hidden ? 'Edit a copy' : 'View reference';
    status.textContent = '';
    fallback.hidden = true;
    if (!details.hidden) {
      syncGutter();
      editor.focus();
    }
  });
  editor.addEventListener('input', syncGutter);
  editor.addEventListener('scroll', () => { gutter.scrollTop = editor.scrollTop; });

  workspace.querySelector('[data-editor-copy]').addEventListener('click', async () => {
    const text = currentCode();
    const label = details.hidden ? 'Reference code' : 'Edited code';
    try {
      await navigator.clipboard.writeText(text);
      fallback.hidden = true;
      status.textContent = label + ' copied.';
    } catch {
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = label + ' selected. Use your browser’s copy command.';
    }
  });

  workspace.querySelector('[data-editor-download]').addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([currentCode()], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = workspace.dataset.filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    status.textContent = 'Download started.';
  });

  workspace.querySelector('[data-editor-reset]').addEventListener('click', () => {
    editor.value = original;
    syncGutter();
    editor.focus();
    status.textContent = 'Reference code restored to the editor.';
  });
  workspace.querySelector('[data-workspace-actions]').hidden = false;
}
