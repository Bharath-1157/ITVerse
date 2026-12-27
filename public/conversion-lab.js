(() => {
  const lab = document.querySelector('[data-conversion-lab]');
  if (!lab) return;

  const example = lab.querySelector('[data-conversion-example]');
  const board = lab.querySelector('[data-conversion-board]');
  const play = lab.querySelector('[data-conversion-play]');
  const status = lab.querySelector('[data-conversion-status]');
  const nodes = [...lab.querySelectorAll('[data-conversion-step]')];
  const overview = 'Choose an example, then select an operation or play the trace.';
  const explanations = {
    both: [
      overview,
      'Divide first uses two ints. Cast first converts both inputs to double before division.',
      'Both results are doubles. The order of the operations determines how much of the original quotient reaches the result.',
    ],
    after: [
      overview,
      'Both operands are int, so division truncates the quotient toward zero.',
      'The cast receives the whole-number quotient from integer division and converts it to double.',
    ],
    before: [
      overview,
      'The cast makes the first operand a double. The usual arithmetic conversions make the second operand a double for the division.',
      'Dividing the two doubles preserves the fractional part in these examples.',
    ],
  };
  let step = 0;
  let playback;

  function updateValues() {
    const numerator = Number(example.value);
    const ratio = numerator / 8;
    const whole = Math.trunc(ratio) || 0;
    const decimal = value => Number.isInteger(value) ? value.toFixed(1) : String(value);
    const operand = numerator < 0 ? '(' + numerator + ')' : String(numerator);
    const values = {
      'after-expression': '(double)(' + numerator + ' / 8)',
      'before-expression': '(double)' + operand + ' / 8',
      integer: numerator + ' / 8 = ' + whole,
      cast: whole + ' → ' + decimal(whole),
      promote: decimal(numerator) + ' and 8.0',
      quotient: decimal(numerator) + ' / 8.0 = ' + decimal(ratio),
      'after-result': decimal(whole),
      'before-result': decimal(ratio),
    };
    for (const [field, value] of Object.entries(values)) {
      lab.querySelector('[data-conversion-' + field + ']').textContent = value;
    }
  }

  function showStep(index, branch = 'both') {
    step = index;
    board.dataset.stage = String(index);
    board.dataset.branch = branch;
    for (const node of nodes) {
      const matchesStep = Number(node.dataset.conversionStep) === index;
      const matchesBranch = branch === 'both' || node.dataset.conversionBranch === branch;
      node.toggleAttribute('data-conversion-current', matchesStep && matchesBranch);
      node.setAttribute('aria-pressed', String(matchesStep && node.dataset.conversionBranch === branch));
    }
    status.textContent = explanations[branch][index];
  }

  function pause() {
    clearInterval(playback);
    playback = undefined;
    play.textContent = 'Play trace';
  }

  for (const node of nodes) {
    node.disabled = false;
    node.addEventListener('click', () => {
      pause();
      showStep(Number(node.dataset.conversionStep), node.dataset.conversionBranch);
    });
  }

  play.addEventListener('click', () => {
    if (playback !== undefined) {
      pause();
      return;
    }
    if (step === 2) showStep(0);
    const advance = () => {
      showStep(step + 1);
      if (step === 2) pause();
    };
    play.textContent = 'Pause trace';
    playback = setInterval(advance, 1550);
    if (step === 0) advance();
    else showStep(step);
  });

  example.addEventListener('change', () => {
    pause();
    updateValues();
    showStep(0);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  updateValues();
  showStep(0);
  lab.querySelector('[data-conversion-default]').hidden = true;
  lab.querySelector('[data-conversion-static]').hidden = true;
  lab.querySelector('[data-conversion-controls]').hidden = false;
  play.hidden = false;
  status.hidden = false;
})();
