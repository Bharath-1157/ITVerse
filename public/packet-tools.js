(() => {
  for (const root of document.querySelectorAll('[data-packet-layout]')) {
    const controls = [...root.querySelectorAll('button[data-field]')];
    const details = [...root.querySelectorAll('[data-field-detail]')];
    const bytes = [...root.querySelectorAll('[data-packet-byte]')];
    const boxes = [...root.querySelectorAll('svg [data-field]')];
    function select(index) {
      const button = controls[index];
      if (!button) return;
      const start = Number(button.dataset.start);
      const end = start + Number(button.dataset.width);
      for (const [position, control] of controls.entries()) control.setAttribute('aria-pressed', String(position === index));
      for (const box of boxes) box.classList.toggle('packet-field-current', Number(box.dataset.field) === index);
      for (const [position, detail] of details.entries()) detail.hidden = position !== index;
      for (const [position, byte] of bytes.entries()) {
        byte.classList.toggle('packet-byte-current', position * 8 < end && (position + 1) * 8 > start);
      }
      root.querySelector('[data-field-status]').textContent = button.textContent.trim() + ', bits ' + start + ' to ' + (end - 1);
    }
    root.addEventListener('click', event => {
      const field = event.target.closest('[data-field]');
      if (field) select(Number(field.dataset.field));
    });
    root.querySelector('[data-field-controls]').hidden = false;
    select(0);
  }

  for (const root of document.querySelectorAll('[data-osi-model]')) {
    const buttons = [...root.querySelectorAll('[data-osi-layer]')];
    const details = [...root.querySelectorAll('[data-osi-detail]')];
    const status = root.querySelector('[data-osi-status]');
    function select(index) {
      if (!buttons[index]) return;
      for (const [i, button] of buttons.entries()) button.setAttribute('aria-pressed', String(i === index));
      for (const [i, detail] of details.entries()) detail.hidden = i !== index;
      status.textContent = buttons[index].textContent.trim();
    }
    for (const [index, button] of buttons.entries()) button.addEventListener('click', () => select(index));
    root.querySelector('[data-osi-controls]').hidden = false;
    select(0);
  }
})();
