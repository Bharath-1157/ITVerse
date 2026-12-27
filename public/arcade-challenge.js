(() => {
  const workspace = document.querySelector('[data-code-project]');
  if (!workspace) return;
  const editor = workspace.querySelector('textarea');
  const resetButton = workspace.querySelector('[data-project-reset]');
  const downloadButton = workspace.querySelector('[data-project-download]');
  const status = workspace.querySelector('[data-project-status]');
  const starter = editor.defaultValue;
  const context = workspace.dataset.projectScope;
  const key = context && 'itverse-code:' + context + ':' + workspace.dataset.projectId;

  if (key) {
    try {
      const draft = sessionStorage.getItem(key);
      if (draft !== null && draft.length <= editor.maxLength) editor.value = draft;
    } catch { /* Editing still works when storage is unavailable. */ }
    editor.addEventListener('input', () => {
      try { sessionStorage.setItem(key, editor.value); } catch { /* The current edit remains available. */ }
    });
  }
  resetButton.hidden = false;
  resetButton.addEventListener('click', () => {
    editor.value = starter;
    editor.dispatchEvent(new Event('input'));
    status.textContent = 'Starter restored.';
    editor.focus();
  });
  downloadButton.hidden = false;
  downloadButton.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([editor.value], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = workspace.dataset.projectFile;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  const config = workspace.dataset.projectConfig && JSON.parse(workspace.dataset.projectConfig);
  if (!config) return;
  const runButton = workspace.querySelector('[data-project-run]');
  const results = workspace.querySelector('[data-project-results]');
  const preview = workspace.querySelector('[data-project-preview]');
  runButton.hidden = false;

  function checkFrame(message, width, show) {
    return new Promise(resolve => {
      const frame = document.createElement('iframe');
      frame.title = 'Isolated coding preview';
      frame.setAttribute('sandbox', 'allow-scripts');
      frame.referrerPolicy = 'no-referrer';
      frame.width = width;
      frame.height = width > 1 ? 230 : 1;
      if (!show) {
        frame.className = 'code-project-measure';
        frame.setAttribute('aria-hidden', 'true');
        frame.tabIndex = -1;
      }
      const channel = new MessageChannel();
      const output = [];
      const errors = [];
      const timer = setTimeout(() => finish({ error: 'The browser check timed out.' }), 6000);
      function finish(result) {
        clearTimeout(timer);
        channel.port1.close();
        if (!show || result.error) frame.remove();
        resolve(result);
      }
      channel.port1.onmessage = ({ data }) => {
        if (data.type === 'stdout') output.push(data.text);
        if (data.type === 'stderr') errors.push(data.text);
        if (data.type === 'done') finish({ output: output.join('\n'), errors: errors.join('\n') });
        if (data.type === 'error') finish({ error: data.text });
        if (data.type === 'results') finish({ checks: data.results, width: data.width });
      };
      frame.addEventListener('load', () => {
        frame.getBoundingClientRect();
        frame.contentWindow.postMessage(message, '*', [channel.port2]);
      }, { once: true });
      frame.src = '/study/playground-frame';
      preview.append(frame);
    });
  }

  function addResult(name, passed, detail) {
    const item = document.createElement('li');
    item.dataset.passed = String(passed);
    const label = document.createElement('strong');
    label.textContent = (passed ? 'Pass · ' : 'Review · ') + name;
    item.append(label);
    if (detail) {
      const output = document.createElement('pre');
      output.textContent = detail;
      item.append(output);
    }
    results.append(item);
  }

  runButton.addEventListener('click', async () => {
    runButton.disabled = true;
    results.replaceChildren();
    preview.replaceChildren();
    results.hidden = false;
    const js = config.runtime === 'javascript';
    preview.hidden = false;
    status.textContent = 'Running ' + config.cases.length + ' checks…';
    const source = editor.value;
    let passed = 0;
    try {
      for (const [index, test] of config.cases.entries()) {
        if (js) {
          const run = await checkFrame({ mode: 'javascript-project', source, input: test.input }, 1, false);
          const expected = test.stdout.replaceAll('\r\n', '\n').replace(/\n$/, '');
          const ok = !run.error && !run.errors && run.output === expected;
          passed += Number(ok);
          addResult(test.name, ok, run.error || run.errors || (!ok ? 'Expected: ' + expected + '\nReceived: ' + run.output : ''));
        } else {
          const run = await checkFrame({ mode: config.runtime + '-project', source, markup: config.markup, checks: test.checks },
            test.width, index === 0);
          const ok = !run.error && test.checks.every((_, index) => run.checks[index]);
          passed += Number(ok);
          addResult(test.name, ok, run.error || (!ok ? 'Viewport: ' + run.width + ' px\n' +
            test.checks.flatMap((check, index) => run.checks[index] ? [] : [check.name]).join('\n') : ''));
        }
      }
      status.textContent = passed + ' of ' + config.cases.length + ' cases passed.';
    } catch {
      status.textContent = 'The browser could not complete the checks.';
    } finally {
      preview.hidden = !preview.querySelector('iframe:not(.code-project-measure)');
      runButton.disabled = false;
    }
  });
})();
