(() => {
  const comparison = document.querySelector('[data-c-type-models]');
  if (!comparison) return;
  const picker = comparison.querySelector('select');
  picker.closest('[data-type-model-control]').hidden = false;
  function show() {
    for (const cell of comparison.querySelectorAll('[data-c-model]')) {
      cell.hidden = Boolean(picker.value && picker.value !== cell.dataset.cModel);
    }
  }
  picker.addEventListener('change', show);
})();
