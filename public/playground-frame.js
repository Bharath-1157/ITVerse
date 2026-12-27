function renderMarkup(source) {
  const template = document.createElement('template');
  template.innerHTML = source;
  for (const node of template.content.querySelectorAll('script, iframe, object, embed, link, base, meta')) {
    node.remove();
  }
  for (const link of template.content.querySelectorAll('a, area')) {
    if (!link.getAttribute('href')?.startsWith('#')) link.removeAttribute('href');
    for (const name of ['target', 'download', 'ping', 'xlink:href']) link.removeAttribute(name);
  }
  document.querySelector('main').replaceChildren(template.content);
}

function runJavaScript(source, port) {
  const program = `
const send = self.postMessage.bind(self);
const stringify = value => typeof value === 'string' ? value : String(value);
const report = (type, values) => send({ type, text: values.map(stringify).join(' ').slice(0, 1000) });
self.console = {
  log: (...values) => report('stdout', values),
  info: (...values) => report('stdout', values),
  warn: (...values) => report('stderr', values),
  error: (...values) => report('stderr', values),
};
async function runStudyExample() {
${source}
}

runStudyExample().then(() => send({ type: 'done' }),
  error => send({ type: 'error', text: String(error).slice(0, 1000) }));
`;
  const url = URL.createObjectURL(new Blob([program], { type: 'text/javascript' }));
  let worker;
  let timeout;
  let lines = 0;
  function finish(type, text) {
    clearTimeout(timeout);
    worker?.terminate();
    URL.revokeObjectURL(url);
    port.postMessage({ type, text });
    port.close();
  }
  try {
    worker = new Worker(url);
    worker.addEventListener('message', ({ data }) => {
      if (data?.type === 'done' || data?.type === 'error') {
        finish(data.type, typeof data.text === 'string' ? data.text.slice(0, 1000) : '');
      } else if (['stdout', 'stderr'].includes(data?.type) && typeof data.text === 'string') {
        if (++lines > 100) finish('error', 'Stopped at the 100-line output limit.');
        else port.postMessage({ type: data.type, text: data.text.slice(0, 1000) });
      }
    });
    worker.addEventListener('error', event => {
      event.preventDefault();
      finish('error', event.message || 'The browser could not start the example.');
    });
    timeout = setTimeout(() => finish('error', 'Stopped after 2 seconds.'), 2000);
  } catch {
    finish('error', 'This browser could not start an isolated JavaScript worker.');
  }
}

function inspectDocument({ source, markup, mode, checks }) {
  if (mode === 'css-project') {
    renderMarkup(markup);
    let style = document.getElementById('itverse-project-style');
    if (!style) {
      style = document.createElement('style');
      style.id = 'itverse-project-style';
      document.head.append(style);
    }
    style.textContent = source;
  } else {
    renderMarkup(source);
  }

  return checks.map(check => {
    const nodes = document.querySelector('main').querySelectorAll(check.selector);
    if (check.count !== undefined) return nodes.length === check.count;
    const element = nodes[0];
    if (!element) return false;
    if (check.text !== undefined) return element.textContent.trim().replace(/\s+/g, ' ') === check.text;
    if (check.attribute) return element.getAttribute(check.attribute[0]) === check.attribute[1];
    if (check.style) return getComputedStyle(element).getPropertyValue(check.style[0]).trim() === check.style[1];
    const [first, second] = [...nodes].map(node => node.getBoundingClientRect());
    if (!second || first.width === 0 || second.width === 0) return false;
    return check.layout === 'same-row' ? Math.abs(first.top - second.top) < 2 && second.left >= first.right - 1 :
      Math.abs(first.left - second.left) < 2 && second.top >= first.bottom - 1;
  });
}

window.addEventListener('message', event => {
  if (event.source !== window.parent || !event.ports[0]) return;
  const { mode, source } = event.data ?? {};
  const port = event.ports[0];
  if (typeof source !== 'string' || source.length > 32000) {
    port.postMessage({ type: 'error', text: 'The editor supports up to 32,000 characters per run.' });
    port.close();
    return;
  }
  if (mode === 'html') {
    renderMarkup(source);
    port.postMessage({ type: 'done' });
    port.close();
  } else if (mode === 'javascript') {
    runJavaScript(source, port);
  } else if (mode === 'javascript-project') {
    const { input } = event.data;
    if (typeof input !== 'string' || input.length > 12_000) {
      port.postMessage({ type: 'error', text: 'This input exceeds the project case limit.' });
      port.close();
      return;
    }
    runJavaScript(source + '\nconsole.log(await solve(' + JSON.stringify(input) + '));', port);
  } else if (mode === 'html-project' || mode === 'css-project') {
    try {
      const { markup, checks } = event.data;
      const results = inspectDocument({ source, markup, checks, mode });
      port.postMessage({ type: 'results', results, width: window.innerWidth });
    } catch (error) {
      port.postMessage({ type: 'error', text: 'Document check failed: ' + String(error.message).slice(0, 180) });
    }
    port.close();
  } else {
    port.close();
  }
});
