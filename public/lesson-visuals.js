function revealWithin(container, item) {
  if (container.scrollWidth <= container.clientWidth) return;
  const region = container.getBoundingClientRect();
  const target = item.getBoundingClientRect();
  const start = target.left - region.left - 8;
  const end = target.right - region.right + 8;
  const distance = start < 0 ? start : Math.min(start, Math.max(0, end));
  if (distance) container.scrollBy({ left: distance, behavior: 'instant' });
}

function connectInspector(frame, onInspect) {
  const panel = frame.querySelector('[data-visual-inspector]');
  if (!panel) return;
  const nodes = [...frame.querySelectorAll('[data-trace-node]')];
  const states = [...panel.querySelectorAll('[data-visual-inspect-state]')];
  const edges = frame.querySelectorAll('[data-trace-from]');
  const select = panel.querySelector('[data-visual-inspect-select]');
  const viewport = frame.querySelector('.visual-viewport');

  function inspect(index, manual = false) {
    if (manual) onInspect();
    select.value = String(index);
    nodes.forEach((node, position) => node.toggleAttribute('data-trace-selected', position === index));
    states.forEach((state, position) => { state.hidden = position !== index; });
    for (const edge of edges) {
      edge.toggleAttribute('data-trace-connected', Number(edge.dataset.traceFrom) === index || Number(edge.dataset.traceTo) === index);
    }
    if (manual) revealWithin(viewport, nodes[index]);
  }

  nodes.forEach((node, index) => node.addEventListener('click', () => inspect(index, true)));
  select.addEventListener('change', () => inspect(Number(select.value), true));
  inspect(Math.max(0, nodes.findIndex(node => node.classList.contains('visual-node--active'))));
  panel.hidden = false;
  frame.toggleAttribute('data-inspection-ready', true);
}

for (const visual of document.querySelectorAll('[data-lesson-visual]')) {
  const frames = [...visual.querySelectorAll('[data-visual-frame]')];
  const steps = [...visual.querySelectorAll('[data-visual-step]')];
  const previous = visual.querySelector('[data-visual-previous]');
  const next = visual.querySelector('[data-visual-next]');
  const status = visual.querySelector('[data-visual-status]');
  const progress = visual.querySelector('[data-visual-progress]');
  const stepTabs = visual.querySelector('.visual-step-tabs');
  const play = visual.querySelector('[data-visual-play]');
  const reset = visual.querySelector('[data-visual-reset]');
  const fit = visual.querySelector('[data-visual-fit]');
  let selected = 0;
  let playback = null;

  function pause() {
    clearInterval(playback);
    playback = null;
    if (play) play.textContent = 'Play steps';
  }

  function show(index, focus = false) {
    if (index < 0 || index >= frames.length) return;
    const changed = index !== selected;
    selected = index;
    frames.forEach((frame, position) => {
      frame.hidden = position !== selected;
      if (changed) frame.toggleAttribute('data-visual-transition', !frame.hidden);
    });
    steps.forEach((step, position) => {
      step.setAttribute('aria-pressed', String(position === selected));
      step.tabIndex = position === selected ? 0 : -1;
    });
    previous.setAttribute('aria-disabled', String(selected === 0));
    next.setAttribute('aria-disabled', String(selected === frames.length - 1));
    status.textContent = 'Step ' + (selected + 1) + ' of ' + frames.length + ' · ' + steps[selected].textContent.trim();
    progress.value = selected + 1;
    if (focus) steps[selected].focus({ preventScroll: true });
    if (changed) {
      revealWithin(stepTabs, steps[selected]);
      const featuredNode = frames[selected].querySelector('[data-trace-selected]') ?? frames[selected].querySelector('.visual-node--active');
      if (featuredNode) revealWithin(frames[selected].querySelector('.visual-viewport'), featuredNode);
    }
  }

  steps.forEach((step, index) => {
    step.addEventListener('click', () => { pause(); show(index); });
    step.addEventListener('keydown', event => {
      const destinations = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: frames.length - 1 };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      pause();
      show(destinations[event.key], true);
    });
  });
  previous.addEventListener('click', () => { pause(); show(selected - 1); });
  next.addEventListener('click', () => { pause(); show(selected + 1); });
  fit?.addEventListener('click', () => {
    const fitted = visual.toggleAttribute('data-visual-fitted');
    fit.setAttribute('aria-pressed', String(fitted));
    const frame = frames[selected];
    const node = frame.querySelector('[data-trace-selected]');
    if (!fitted && node) revealWithin(frame.querySelector('.visual-viewport'), node);
  });
  reset?.addEventListener('click', () => { pause(); show(0); });
  play?.addEventListener('click', () => {
    if (playback !== null) { pause(); return; }
    if (selected === frames.length - 1) show(0);
    play.textContent = 'Pause steps';
    playback = setInterval(() => {
      show(selected + 1);
      if (selected === frames.length - 1) pause();
    }, 2600);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  frames.forEach(frame => connectInspector(frame, pause));
  visual.querySelector('[data-visual-controls]').hidden = false;
  show(0);
}
