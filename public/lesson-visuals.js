for (const visual of document.querySelectorAll('[data-lesson-visual]')) {
  const frames = [...visual.querySelectorAll('[data-visual-frame]')];
  const steps = [...visual.querySelectorAll('[data-visual-step]')];
  const previous = visual.querySelector('[data-visual-previous]');
  const next = visual.querySelector('[data-visual-next]');
  const status = visual.querySelector('[data-visual-status]');
  const play = visual.querySelector('[data-visual-play]');
  const reset = visual.querySelector('[data-visual-reset]');
  let selected = 0;
  let playback = null;

  function pause() {
    clearInterval(playback);
    playback = null;
    if (play) play.textContent = 'Play steps';
  }

  function show(index, focus = false) {
    if (index < 0 || index >= frames.length) return;
    selected = index;
    frames.forEach((frame, position) => { frame.hidden = position !== selected; });
    steps.forEach((step, position) => {
      step.setAttribute('aria-pressed', String(position === selected));
      step.tabIndex = position === selected ? 0 : -1;
    });
    previous.setAttribute('aria-disabled', String(selected === 0));
    next.setAttribute('aria-disabled', String(selected === frames.length - 1));
    status.textContent = 'Step ' + (selected + 1) + ' of ' + frames.length + ' · ' + steps[selected].textContent.trim();
    if (focus) steps[selected].focus();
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
  visual.querySelector('[data-visual-controls]').hidden = false;
  show(0);
}
