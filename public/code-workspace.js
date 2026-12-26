function setupPlayground(workspace, currentCode) {
  const mode = workspace.dataset.playgroundMode;
  if (!mode) return;
  const run = workspace.querySelector('[data-playground-run]');
  const region = workspace.querySelector('[data-playground-result]');
  const status = workspace.querySelector('[data-playground-status]');
  const output = workspace.querySelector('[data-playground-output]');
  const frameHolder = workspace.querySelector('[data-playground-frame]');
  const expected = workspace.querySelector('[data-example-expected]')?.textContent;
  const buttonLabel = run.textContent;
  let active;

  function end(message, keepFrame = false) {
    if (!active) return;
    clearTimeout(active.timeout);
    active.channel.port1.close();
    if (!keepFrame) active.frame.remove();
    active = undefined;
    status.textContent = message;
    run.textContent = buttonLabel;
  }

  run.addEventListener('click', () => {
    if (active) {
      end('Stopped.');
      return;
    }
    region.hidden = false;
    output.hidden = mode !== 'javascript';
    output.textContent = '';
    const source = currentCode();
    if (source.length > 32000) {
      status.textContent = 'Use at most 32,000 characters for this browser exercise.';
      return;
    }

    const frame = document.createElement('iframe');
    frame.title = mode === 'html' ? 'Rendered markup preview' : 'Isolated JavaScript worker';
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.hidden = mode === 'javascript';
    frame.src = '/study/playground-frame';
    const channel = new MessageChannel();
    const stdout = [];
    const timeout = setTimeout(() => end('The browser exercise timed out.'), 4000);
    const session = { frame, channel, timeout };
    active = session;

    channel.port1.onmessage = ({ data }) => {
      if (active !== session || !data) return;
      if (['stdout', 'stderr'].includes(data.type) && typeof data.text === 'string') {
        if (data.type === 'stdout') stdout.push(data.text);
        output.textContent += (data.type === 'stderr' ? 'Error output: ' : '') + data.text + '\n';
      } else if (data.type === 'error') {
        end(typeof data.text === 'string' && data.text ? data.text : 'The browser could not run this example.');
      } else if (data.type === 'done') {
        if (mode === 'html') {
          end('Static preview ready. Open the downloaded file to run scripts and test viewport sizes.', true);
        } else {
          const actual = stdout.join('\n');
          const message = expected === undefined ? 'Run complete.' :
            actual.trimEnd() === expected.trimEnd() ? 'Output matches the reference.' : 'Run complete. Output differs from the reference.';
          end(message);
        }
      }
    };
    frame.addEventListener('load', () => {
      if (active === session) {
        frame.contentWindow.postMessage({ mode, source }, '*', [channel.port2]);
      }
    }, { once: true });
    run.textContent = 'Stop';
    status.textContent = mode === 'html' ? 'Preparing preview…' : 'Running JavaScript…';
    frameHolder.replaceChildren(frame);
  });
}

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
  setupPlayground(workspace, currentCode);
  workspace.querySelector('[data-workspace-actions]').hidden = false;
}
