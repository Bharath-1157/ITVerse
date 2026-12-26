(() => {
  const panel = document.querySelector('[data-frame-calculator]');
  if (!panel) return;
  const payload = panel.querySelector('[name="payload"]');
  const tags = panel.querySelector('[name="tags"]');
  const rate = panel.querySelector('[name="rate"]');

  function render() {
    const dataLength = payload.valueAsNumber;
    const valid = payload.validity.valid && Number.isInteger(dataLength);
    const headerAndFcs = 14 + 4 * Number(tags.value) + 4;
    const padding = Math.max(0, 64 - headerAndFcs - dataLength);
    const frame = headerAndFcs + dataLength + padding;
    const nominalBitTimes = 8 * (frame + 8 + 12);
    const values = {
      'frame-length': frame + ' bytes',
      'capture-length': (frame - 4) + ' bytes',
      'padding-length': padding + ' bytes',
      'transmission-time': (nominalBitTimes / Number(rate.value)).toFixed(3) + ' µs',
    };
    for (const [field, value] of Object.entries(values)) {
      panel.querySelector('[data-' + field + ']').textContent = valid ? value : '—';
    }
  }

  panel.addEventListener('input', render);
  render();
  panel.hidden = false;
})();
