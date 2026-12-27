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
    const rows = Array.from(order.querySelectorAll('[data-arcade-slot]'));
    const selects = rows.map(row => row.querySelector('select'));
    const assembly = order.querySelector('[data-arcade-assembly]');
    function update() {
      const values = selects.map(select => select.value).filter(Boolean);
      const repeated = values.length !== new Set(values).size;
      for (const select of selects) {
        select.setCustomValidity(repeated && values.filter(value => value === select.value).length > 1 ?
          'Use each block once.' : '');
      }
      assembly.textContent = selects.map(select => select.value && select.selectedOptions[0].textContent).filter(Boolean).join('\n');
      assembly.hidden = !assembly.textContent;
    }
    selects.forEach(select => select.addEventListener('change', update));
    rows.forEach((row, index) => {
      row.querySelector('[data-arcade-order-buttons]').hidden = false;
      for (const [selector, destination] of [['[data-arcade-up]', index - 1], ['[data-arcade-down]', index + 1]]) {
        const button = row.querySelector(selector);
        button.addEventListener('click', () => {
          const source = selects[index];
          const target = selects[destination];
          if (!target) return;
          [source.value, target.value] = [target.value, source.value];
          target.focus();
          update();
        });
      }
    });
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
