(() => {
  const padding = 16;
  const gap = 10;
  const textFont = '600 15px ui-monospace, "SFMono-Regular", Consolas, monospace';
  const labelFont = '600 12px system-ui, sans-serif';
  const titleFont = '700 16px system-ui, sans-serif';

  function linesFor(context, text, maxWidth) {
    const lines = [];
    let line = '';
    for (const word of text.trim().split(/\s+/)) {
      const joined = line ? line + ' ' + word : word;
      if (context.measureText(joined).width <= maxWidth) {
        line = joined;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const character of word) {
        if (line && context.measureText(line + character).width > maxWidth) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    return line ? [...lines, line] : lines;
  }

  function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    if (context.roundRect) context.roundRect(x, y, width, height, radius);
    else context.rect(x, y, width, height);
    context.fill();
  }

  function readFrame(element) {
    return {
      element,
      title: element.querySelector('[data-scene-label]')?.textContent.trim() || '',
      fields: Array.from(element.querySelectorAll('dl dt')).flatMap(term => {
        const value = term.nextElementSibling;
        return value?.tagName === 'DD' ? [{
          name: term.textContent.trim(), value: value.textContent.trim(), element: value,
        }] : [];
      }),
    };
  }

  function paint(canvas, context, scene, frame, changed) {
    const width = Math.floor(canvas.clientWidth);
    if (width <= padding * 3) return;

    const columns = width >= 590 ? 2 : 1;
    const cardWidth = (width - padding * 2 - gap * (columns - 1)) / columns;
    context.font = titleFont;
    const title = linesFor(context, frame.title, width - 2 * padding);
    const cards = frame.fields.map(field => {
      context.font = labelFont;
      const name = linesFor(context, field.name, cardWidth - 2 * padding);
      context.font = textFont;
      const value = linesFor(context, field.value, cardWidth - 2 * padding);
      return { name, value, changed: changed.has(field.name), height: 2 * padding + name.length * 16 + value.length * 21 };
    });
    const rows = [];
    for (let offset = 0; offset < cards.length; offset += columns) {
      const row = cards.slice(offset, offset + columns);
      rows.push({ cards: row, height: Math.max(...row.map(card => card.height)) });
    }
    const titleHeight = title.length * 21;
    const height = 2 * padding + titleHeight + rows.reduce((total, row) => total + row.height + gap, 0);
    const ratio = Math.max(1, Math.min(window.devicePixelRatio || 1, 2));
    const pixelsWide = Math.ceil(width * ratio);
    const pixelsTall = Math.ceil(height * ratio);
    if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
    if (canvas.height !== pixelsTall) canvas.height = pixelsTall;

    const styles = getComputedStyle(scene);
    const color = name => styles.getPropertyValue('--scene-' + name).trim();
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    context.textBaseline = 'top';
    context.fillStyle = color('background');
    roundedRect(context, 0, 0, width, height, 13);
    context.fillStyle = color('text');
    context.font = titleFont;
    title.forEach((line, index) => context.fillText(line, padding, padding + index * 21));
    let y = padding + titleHeight + gap;
    for (const row of rows) {
      row.cards.forEach((card, index) => {
        const x = padding + index * (cardWidth + gap);
        context.fillStyle = color(card.changed ? 'updated' : 'field');
        roundedRect(context, x, y, cardWidth, row.height, 8);
        if (card.changed) {
          context.fillStyle = color('accent');
          roundedRect(context, x + 4, y + 5, 3, row.height - 10, 2);
        }
        context.font = labelFont;
        context.fillStyle = color('label');
        card.name.forEach((line, lineIndex) => context.fillText(line, x + padding, y + padding + lineIndex * 16));
        context.font = textFont;
        context.fillStyle = color('text');
        card.value.forEach((line, lineIndex) => {
          context.fillText(line, x + padding, y + padding + card.name.length * 16 + lineIndex * 21);
        });
      });
      y += row.height + gap;
    }
  }

  for (const scene of document.querySelectorAll('[data-arcade-scene]')) {
    const canvas = scene.querySelector('[data-scene-canvas]');
    const controls = scene.querySelector('[data-scene-controls]');
    const previous = controls?.querySelector('[data-scene-prev]');
    const next = controls?.querySelector('[data-scene-next]');
    const status = controls?.querySelector('[data-scene-status]');
    const frames = Array.from(scene.querySelectorAll('[data-scene-frame]'), readFrame);
    if (!controls || !previous || !next || !status || frames.length < 2) continue;

    let context;
    try { context = canvas?.getContext('2d'); } catch { /* Text frames are also usable without a canvas. */ }
    if (context) canvas.hidden = false;
    controls.hidden = false;
    let active = 0;
    let changed = new Set();
    let request = 0;

    function redraw() {
      if (!context || request) return;
      request = requestAnimationFrame(() => {
        request = 0;
        paint(canvas, context, scene, frames[active], changed);
      });
    }

    function show(index) {
      if (index < 0 || index >= frames.length) return;
      active = index;
      const preceding = new Map(frames[index - 1]?.fields.map(field => [field.name, field.value]));
      changed = new Set(frames[index].fields.filter(field => index > 0 && preceding.get(field.name) !== field.value)
        .map(field => field.name));
      frames.forEach((frame, position) => { frame.element.hidden = position !== index; });
      for (const field of frames[index].fields) {
        const updated = changed.has(field.name);
        field.element.toggleAttribute('data-scene-changed', updated);
        if (updated) field.element.setAttribute('aria-description', 'Changed from the previous step');
        else field.element.removeAttribute('aria-description');
      }
      previous.setAttribute('aria-disabled', String(index === 0));
      next.setAttribute('aria-disabled', String(index === frames.length - 1));
      const announcement = `Step ${index + 1} of ${frames.length}: ${frames[index].title}`;
      if (status.textContent !== announcement) status.textContent = announcement;
      redraw();
    }

    previous.addEventListener('click', () => show(active - 1));
    next.addEventListener('click', () => show(active + 1));
    controls.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = {
        ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: frames.length - 1,
      }[event.key];
      if (!Number.isInteger(target)) return;
      event.preventDefault();
      show(target);
    });
    if (context) {
      if (typeof ResizeObserver !== 'undefined') new ResizeObserver(redraw).observe(canvas);
      else window.addEventListener('resize', redraw);
      new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    show(0);
  }
})();
