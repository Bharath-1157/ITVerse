for (const player of document.querySelectorAll('[data-cw-player]')) {
  const steps = [...player.querySelectorAll('[data-cw-step]')];
  const controls = player.querySelector('[data-cw-controls]');
  const back = controls.querySelector('[data-cw-back]');
  const forward = controls.querySelector('[data-cw-forward]');
  const play = controls.querySelector('[data-cw-play]');
  const reset = controls.querySelector('[data-cw-reset]');
  const jump = controls.querySelector('[data-cw-jump]');
  const speed = controls.querySelector('[data-cw-speed]');
  const status = controls.querySelector('[data-cw-status]');
  let active = 0;
  let playing = false;
  let timer;

  const predictions = [...player.querySelectorAll('[data-cw-question]')];
  for (const question of predictions) {
    const choices = [...question.querySelectorAll('[data-cw-choice]')];
    const details = [...question.querySelectorAll('.cw-feedback-text li')];
    const feedback = question.querySelector('[data-cw-feedback]');
    question.hidden = false;
    choices.forEach((choice, index) => {
      choice.addEventListener('click', () => {
        for (const button of choices) {
          button.setAttribute('aria-pressed', String(button === choice));
        }
        const correct = choice.dataset.cwCorrect === 'true';
        feedback.textContent = (correct ? 'Correct. ' : 'Try again. ') + details[index].textContent;
        feedback.dataset.result = correct ? 'correct' : 'retry';
      });
    });
  }

  function show(index) {
    active = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, position) => step.hidden = position !== active);
    back.disabled = active === 0;
    forward.disabled = active === steps.length - 1;
    jump.value = String(active);
    play.textContent = playing ? 'Pause trace' : active === steps.length - 1 ? 'Replay trace' : 'Play trace';
    play.setAttribute('aria-pressed', String(playing));
    status.textContent = 'Step ' + (active + 1) + ' of ' + steps.length + ' · ' +
      steps[active].querySelector('h2').textContent;
  }

  function pause() {
    if (!playing) return;
    playing = false;
    clearTimeout(timer);
    show(active);
  }

  function schedule() {
    timer = setTimeout(() => {
      const next = active + 1;
      if (next === steps.length - 1 || steps[next].querySelector('[data-cw-question]')) {
        playing = false;
      }
      show(next);
      if (playing) schedule();
    }, Number(speed.value));
  }

  back.addEventListener('click', () => {
    pause();
    show(active - 1);
  });
  forward.addEventListener('click', () => {
    pause();
    show(active + 1);
  });
  jump.addEventListener('change', () => {
    pause();
    show(Number(jump.value));
  });
  speed.addEventListener('change', () => {
    if (!playing) return;
    clearTimeout(timer);
    schedule();
  });
  play.addEventListener('click', () => {
    if (playing) {
      pause();
      return;
    }
    playing = true;
    show(active === steps.length - 1 ? 0 : active);
    schedule();
  });
  reset.addEventListener('click', () => {
    pause();
    for (const question of predictions) {
      question.querySelectorAll('[data-cw-choice]').forEach(choice => choice.setAttribute('aria-pressed', 'false'));
      const feedback = question.querySelector('[data-cw-feedback]');
      feedback.textContent = '';
      delete feedback.dataset.result;
    }
    show(0);
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) pause();
    }).observe(player);
  }
  controls.hidden = false;
  show(0);
}
