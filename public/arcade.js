(() => {
  const game = document.querySelector('[data-arcade]');
  if (!game) return;

  const timer = game.querySelector('[data-arcade-deadline]');
  if (timer) {
    const deadline = Number(timer.dataset.arcadeDeadline);
    const serverTime = Number(timer.dataset.arcadeNow);
    const started = performance.now();
    let handle;
    function tick() {
      const remaining = Math.max(0, Math.ceil((deadline - serverTime - (performance.now() - started)) / 1000));
      timer.textContent = remaining ? remaining + 's left' : 'Time limit reached · continue untimed';
      if (!remaining) clearInterval(handle);
    }
    handle = setInterval(tick, 400);
    tick();
  }

  for (const order of game.querySelectorAll('[data-arcade-order]')) {
    const native = order.querySelector('[data-order-native]');
    const builder = order.querySelector('[data-order-builder]');
    const form = order.closest('form');
    const submit = document.querySelector('button[form="' + form.id + '"]');
    const selects = [...native.querySelectorAll('select')];
    const blocks = new Map([...builder.querySelectorAll('[data-order-block]')].map(button => [button.dataset.orderBlock, {
      button, item: button.closest('li'), label: button.querySelector('[data-order-label]').textContent,
    }]));
    const steps = [...builder.querySelectorAll('[data-order-step]')].map(row => ({
      row, label: row.querySelector('[data-order-value]'), up: row.querySelector('[data-order-action="up"]'),
      down: row.querySelector('[data-order-action="down"]'), remove: row.querySelector('[data-order-action="remove"]'),
    }));
    const status = builder.querySelector('[data-order-status]');
    const count = builder.querySelector('[data-order-count]');
    const progress = builder.querySelector('[data-order-progress]');
    const empty = builder.querySelector('[data-order-empty]');
    const bankEmpty = builder.querySelector('[data-order-bank-empty]');
    const values = () => [...new Set(selects.map(select => select.value).filter(value => blocks.has(value)))];

    function render() {
      const sequence = values();
      for (const [value, block] of blocks) block.item.hidden = sequence.includes(value);
      steps.forEach((step, index) => {
        step.row.hidden = index >= sequence.length;
        step.label.textContent = blocks.get(sequence[index])?.label ?? '';
        step.up.disabled = index === 0;
        step.down.disabled = index + 1 >= sequence.length;
      });
      progress.value = sequence.length;
      count.textContent = sequence.length + ' of ' + steps.length + ' placed';
      empty.hidden = sequence.length > 0;
      const complete = sequence.length === steps.length;
      bankEmpty.hidden = !complete;
      submit.disabled = !complete;
    }

    function commit(sequence, message) {
      selects.forEach((select, index) => { select.value = sequence[index] ?? ''; });
      selects[0].dispatchEvent(new Event('change', { bubbles: true }));
      status.textContent = message + ' ' + count.textContent + '.';
    }

    order.addEventListener('change', render);
    for (const [value, block] of blocks) {
      block.button.addEventListener('click', () => {
        const sequence = values();
        sequence.push(value);
        commit(sequence, 'Added step ' + sequence.length + '.');
        const next = [...blocks.values()].find(candidate => !candidate.item.hidden);
        (next?.button ?? submit).focus();
      });
    }
    steps.forEach((step, index) => {
      for (const direction of ['up', 'down']) {
        step[direction].addEventListener('click', () => {
          const sequence = values();
          const destination = index + (direction === 'up' ? -1 : 1);
          [sequence[index], sequence[destination]] = [sequence[destination], sequence[index]];
          commit(sequence, 'Moved step ' + (index + 1) + ' to position ' + (destination + 1) + '.');
          const moved = steps[destination];
          (moved[direction].disabled ? moved[direction === 'up' ? 'down' : 'up'] : moved[direction]).focus();
        });
      }
      step.remove.addEventListener('click', () => {
        const sequence = values();
        const [value] = sequence.splice(index, 1);
        commit(sequence, 'Removed step ' + (index + 1) + '.');
        blocks.get(value).button.focus();
      });
    });
    render();
    builder.hidden = false;
    native.hidden = true;
  }

  const sound = game.querySelector('[data-arcade-sound]');
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!sound || !Audio) return;
  let enabled = false;
  let context;
  try { enabled = localStorage.getItem('itverse-arcade-sound') === 'on'; } catch {}
  function renderSound() {
    sound.textContent = enabled ? 'Sound on' : 'Sound off';
    sound.setAttribute('aria-pressed', String(enabled));
  }
  async function cue(frequency) {
    try {
      context ??= new Audio();
      if (context.state === 'suspended') await context.resume();
      const oscillator = context.createOscillator();
      const volume = context.createGain();
      oscillator.frequency.value = frequency;
      const now = context.currentTime;
      volume.gain.setValueAtTime(.035, now);
      volume.gain.exponentialRampToValueAtTime(.001, now + .065);
      oscillator.connect(volume).connect(context.destination);
      oscillator.start();
      oscillator.stop(now + .07);
    } catch {}
  }
  sound.hidden = false;
  renderSound();
  sound.addEventListener('click', () => {
    enabled = !enabled;
    try { localStorage.setItem('itverse-arcade-sound', enabled ? 'on' : 'off'); } catch {}
    renderSound();
    if (enabled) cue(440);
  });
  game.addEventListener('change', event => {
    if (enabled && event.target.matches('.arcade-answer select, .arcade-answer input[type="radio"]')) cue(350);
  });
})();
