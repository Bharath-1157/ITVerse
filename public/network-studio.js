'use strict';

const root = document.querySelector('[data-network-studio]');
if (root) configure(root);

function configure(workspace) {
  const frames = Array.from(workspace.querySelectorAll('[data-net-step]'));
  const controls = Array.from(workspace.querySelectorAll('[data-net-nav]'));
  const jumps = Array.from(workspace.querySelectorAll('[data-net-jump]'));
  const play = workspace.querySelector('[data-net-play]');
  const speed = workspace.querySelector('[data-net-speed]');
  const range = workspace.querySelector('[data-net-range]');
  const progress = workspace.querySelector('[data-net-progress]');
  const question = workspace.querySelector('[data-net-answer]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const count = frames.length;
  let step = Number(workspace.dataset.activeStep);
  let prediction = workspace.dataset.prediction;
  let playing = false;
  let timer = 0;
  let scale = 1;
  let fit = false;
  let x = 0;
  let y = 0;
  let drag = null;

  function url(index) {
    const current = new URL(location.href);
    current.search = new URLSearchParams({ scenario: workspace.dataset.scenario, step: String(index) });
    if (prediction) current.searchParams.set('prediction', prediction);
    current.hash = 'network-workspace';
    return current;
  }

  function showProgress(append = '') {
    progress.textContent = 'Step ' + step + ' of ' + count + append;
  }

  function liveSvg() {
    return frames[step - 1].querySelector('[data-net-svg]');
  }

  function stop() {
    playing = false;
    clearTimeout(timer);
    play.textContent = step === count ? 'Replay' : 'Play';
    liveSvg()?.pauseAnimations?.();
  }

  function toggleArrow(link) {
    const target = step + Number(link.dataset.netNav);
    if (target < 1 || target > count) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled', 'true');
    } else {
      link.href = url(target);
      link.removeAttribute('aria-disabled');
    }
  }

  function renderViewBox() {
    const width = 800 / scale;
    const height = 228 / scale;
    x = Math.max(0, Math.min(x, 800 - width));
    y = Math.max(0, Math.min(y, 228 - height));
    liveSvg().setAttribute('viewBox', [x, y, width, height].join(' '));
    const viewport = frames[step - 1].querySelector('[data-net-viewport]');
    viewport.classList.toggle('is-zoomed', scale > 1);
    viewport.classList.toggle('is-fit', fit);
  }

  function movePacket() {
    const svg = liveSvg();
    const motion = svg.querySelector('[data-net-motion]');
    if (!reduce.matches && motion && typeof motion.beginElement === 'function') {
      svg.classList.add('is-playing');
      svg.unpauseAnimations?.();
      const duration = Math.min(Number(frames[step - 1].dataset.netDuration) * 0.7, 1300) / Number(speed.value);
      motion.setAttribute('dur', duration + 'ms');
      motion.beginElement();
    }
  }

  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    if (playing && entries.some(entry => !entry.isIntersecting &&
      entry.target === frames[step - 1].querySelector('.ns-topology'))) stop();
  }) : null;

  function prepareViewport() {
    observer?.disconnect();
    observer?.observe(frames[step - 1].querySelector('.ns-topology'));
    renderViewBox();
  }

  function show(next, { focus = false, animate = true } = {}) {
    if (!Number.isInteger(next) || next < 1 || next > count || next === step) return;
    liveSvg()?.pauseAnimations?.();
    frames[step - 1].hidden = true;
    step = next;
    workspace.dataset.activeStep = String(step);
    frames[step - 1].hidden = false;
    range.value = String(step);
    for (const link of controls) toggleArrow(link);
    for (const link of jumps) {
      link.href = url(Number(link.dataset.netJump));
      if (Number(link.dataset.netJump) === step) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    }
    prepareViewport();
    showProgress();
    if (!playing) play.textContent = step === count ? 'Replay' : 'Play';
    history.replaceState(null, '', url(step));
    if (animate) movePacket();
    if (focus) frames[step - 1].querySelector('[data-net-title]').focus();
  }

  function advance() {
    clearTimeout(timer);
    if (step === count) {
      stop();
      return;
    }
    if (frames[step - 1].querySelector('[data-net-prediction]') && !prediction) {
      stop();
      showProgress(' · Playback paused for a prediction');
      return;
    }
    const pause = Number(frames[step - 1].dataset.netDuration) / Number(speed.value);
    timer = window.setTimeout(() => {
      show(step + 1);
      advance();
    }, pause);
  }

  function cleanPrediction() {
    prediction = '';
    if (question) {
      question.reset();
      for (const radio of question.querySelectorAll('[name="prediction"]')) radio.checked = false;
      for (const option of workspace.querySelectorAll('[data-net-feedback]')) option.hidden = true;
    }
  }

  play.addEventListener('click', () => {
    if (playing) {
      stop();
      return;
    }
    if (step === count) show(1, { animate: false });
    playing = true;
    play.textContent = 'Pause';
    movePacket();
    advance();
  });
  speed.addEventListener('change', () => {
    if (playing) advance();
  });
  range.addEventListener('input', () => {
    stop();
    show(Number(range.value));
  });
  workspace.querySelector('[data-net-reset]').addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    stop();
    cleanPrediction();
    scale = 1;
    fit = false;
    x = y = 0;
    show(1, { animate: false });
    showProgress();
    renderViewBox();
    history.replaceState(null, '', url(1));
    for (const link of controls) toggleArrow(link);
    for (const link of jumps) link.href = url(Number(link.dataset.netJump));
  });

  for (const link of [...controls, ...jumps]) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const next = link.hasAttribute('data-net-jump') ? Number(link.dataset.netJump) : step + Number(link.dataset.netNav);
      stop();
      show(next, { focus: link.hasAttribute('data-net-jump') });
    });
  }
  question?.addEventListener('submit', event => {
    event.preventDefault();
    prediction = new FormData(question).get('prediction') ?? '';
    for (const option of workspace.querySelectorAll('[data-net-feedback]')) {
      option.hidden = option.dataset.netFeedback !== prediction;
    }
    showProgress();
    for (const link of controls) toggleArrow(link);
    for (const link of jumps) link.href = url(Number(link.dataset.netJump));
    history.replaceState(null, '', url(step));
  });

  workspace.querySelector('[data-net-fit]').addEventListener('click', () => {
    scale = 1;
    fit = true;
    x = y = 0;
    renderViewBox();
  });
  for (const button of workspace.querySelectorAll('[data-net-zoom]')) {
    button.addEventListener('click', () => {
      const centerX = x + 400 / scale;
      const centerY = y + 114 / scale;
      scale = Math.max(1, Math.min(3, scale + Number(button.dataset.netZoom) * 0.5));
      x = centerX - 400 / scale;
      y = centerY - 114 / scale;
      renderViewBox();
    });
  }
  for (const viewport of workspace.querySelectorAll('[data-net-viewport]')) {
    viewport.addEventListener('keydown', event => {
      const direction = {
        ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
      }[event.key];
      if (scale === 1 || !direction) return;
      event.preventDefault();
      x += direction[0] * 38 / scale;
      y += direction[1] * 38 / scale;
      renderViewBox();
    });
    viewport.addEventListener('pointerdown', event => {
      if (scale === 1 || event.button !== 0) return;
      viewport.setPointerCapture(event.pointerId);
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY };
    });
    viewport.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const ratio = 800 / (viewport.getBoundingClientRect().width * scale);
      x -= (event.clientX - drag.x) * ratio;
      y -= (event.clientY - drag.y) * ratio;
      drag.x = event.clientX;
      drag.y = event.clientY;
      renderViewBox();
    });
    viewport.addEventListener('lostpointercapture', () => { drag = null; });
  }

  for (const picker of workspace.querySelectorAll('[data-net-layer-picker]')) {
    const select = picker.querySelector('[data-net-layer-select]');
    select.addEventListener('change', () => {
      const scope = picker.parentElement;
      for (const layer of scope.querySelectorAll('[data-net-layer]')) {
        layer.hidden = select.value !== 'all' && select.value !== layer.dataset.netLayer;
        if (layer.tagName === 'DETAILS' && !layer.hidden && select.value !== 'all') layer.open = true;
      }
    });
    picker.hidden = false;
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reduce.addEventListener('change', () => { if (reduce.matches) stop(); });
  window.addEventListener('beforeprint', () => {
    stop();
    for (const frame of frames) frame.querySelector('[data-net-svg]').setAttribute('viewBox', '0 0 800 228');
  });
  window.addEventListener('afterprint', renderViewBox);
  for (const link of jumps) link.href = url(Number(link.dataset.netJump));
  workspace.querySelector('[data-net-extras]').hidden = false;
  workspace.querySelector('[data-net-tools]').hidden = false;
  prepareViewport();
}
