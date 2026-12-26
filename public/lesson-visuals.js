for (const visual of document.querySelectorAll('[data-lesson-visual]')) {
  const frames = [...visual.querySelectorAll('[data-visual-frame]')];
  const steps = [...visual.querySelectorAll('[data-visual-step]')];
  const previous = visual.querySelector('[data-visual-previous]');
  const next = visual.querySelector('[data-visual-next]');
  const status = visual.querySelector('[data-visual-status]');
  let selected = 0;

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
    step.addEventListener('click', () => show(index));
    step.addEventListener('keydown', event => {
      const destinations = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: frames.length - 1 };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      show(destinations[event.key], true);
    });
  });
  previous.addEventListener('click', () => show(selected - 1));
  next.addEventListener('click', () => show(selected + 1));
  visual.querySelector('[data-visual-controls]').hidden = false;
  show(0);
}
