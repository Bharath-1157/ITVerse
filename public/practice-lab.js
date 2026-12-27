import { gradeMerge, supportedRules } from './practice-lab.engine.js';

function activateMergeLab(lab) {
  const fixtures = JSON.parse(lab.dataset.mergeCases);
  const form = lab.querySelector('[data-merge-form]');
  const resultsPanel = lab.querySelector('[data-merge-results]');
  const heading = lab.querySelector('#merge-result-title');
  const summary = lab.querySelector('[data-merge-summary]');
  const list = lab.querySelector('[data-merge-results-list]');
  const picker = lab.querySelector('[data-merge-picker]');
  const trace = lab.querySelector('[data-merge-trace]');
  const prev = lab.querySelector('[data-merge-prev]');
  const next = lab.querySelector('[data-merge-next]');
  const proofStatus = lab.querySelector('[data-merge-proof-status]');
  const clear = lab.querySelector('[data-merge-clear]');
  const print = lab.querySelector('[data-merge-print]');
  const storageKey = 'itverse.practice-lab.' + lab.dataset.mergeId;
  const version = Number(lab.dataset.mergeVersion);
  let result;
  let step = 0;
  let currentEvidence = false;

  function savedEvidence() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      return saved?.version === version && supportedRules(saved.rules) &&
        gradeMerge(fixtures, saved.rules).demonstrated;
    } catch {
      return false;
    }
  }

  function showEvidence() {
    const saved = savedEvidence();
    proofStatus.textContent = saved ? 'Demonstrated · all six cases passed. Evidence saved on this device.' :
      currentEvidence ? 'Demonstrated · all six cases passed on this run.' :
        'Practicing · pass all six cases to save evidence for stable merging.';
    clear.hidden = !saved;
  }

  function makeRow(value) {
    const item = document.createElement('li');
    const details = document.createElement('details');
    const caption = document.createElement('summary');
    caption.className = value.passed ? 'success-text' : 'error-text';
    caption.textContent = (value.passed ? 'Passed' : 'Review') + ' · ' + value.title;
    details.append(caption);
    const data = document.createElement('dl');
    data.className = 'merge-values';
    for (const [label, values] of [['Your output', value.tokens], ['Expected output', value.expected]]) {
      const pair = document.createElement('div');
      const term = document.createElement('dt');
      term.textContent = label;
      const definition = document.createElement('dd');
      const code = document.createElement('code');
      code.textContent = values.join(' ') || 'Empty';
      definition.append(code);
      pair.append(term, definition);
      data.append(pair);
    }
    details.append(data);
    for (const reason of value.issues) {
      const paragraph = document.createElement('p');
      paragraph.className = 'small muted';
      paragraph.textContent = reason;
      details.append(paragraph);
    }
    details.open = !value.passed;
    item.append(details);
    return item;
  }

  function cursor(values, index) {
    const stream = values.length ? '[' + values.join(', ') + ']' : '[]';
    return index === values.length ? stream + ' · exhausted' :
      stream + ' · index ' + index + ' (' + values[index] + ')';
  }

  function showFrame() {
    if (!result) return;
    const index = result.cases.findIndex(item => item.id === picker.value);
    const selected = result.cases[index];
    const fixture = fixtures[index];
    const frame = selected.frames[step];
    trace.textContent = 'Step ' + (step + 1) + ' of ' + selected.frames.length + ' · ' + frame.note;
    lab.querySelector('[data-merge-cursor-a]').textContent = cursor(fixture.left, frame.i);
    lab.querySelector('[data-merge-cursor-b]').textContent = cursor(fixture.right, frame.j);
    lab.querySelector('[data-merge-output]').textContent = frame.output.join(' ') || 'Empty';
    prev.disabled = step === 0;
    next.disabled = step === selected.frames.length - 1;
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const rules = Object.fromEntries(new FormData(form));
    if (!supportedRules(rules)) return;
    result = gradeMerge(fixtures, rules);
    currentEvidence = result.demonstrated;
    if (currentEvidence) {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ version, rules }));
      } catch {
        // This run still has evidence when persistent browser storage is unavailable.
      }
    }
    const intro = result.passed + ' of ' + result.cases.length + ' cases passed.';
    summary.textContent = intro + (result.demonstrated ?
      ' The cases demonstrate bounds checks, chronological order, the tie rule, and no lost readings.' :
      ' Open a case to see where your rule and the expected output differ.');
    list.replaceChildren(...result.cases.map(makeRow));
    picker.value = result.cases.find(item => !item.passed)?.id ?? lab.dataset.mergeInitialCase;
    step = 0;
    showFrame();
    showEvidence();
    resultsPanel.hidden = false;
    heading.focus();
  });

  function clearRun() {
    result = undefined;
    currentEvidence = false;
    resultsPanel.hidden = true;
    showEvidence();
  }

  form.addEventListener('reset', clearRun);
  form.addEventListener('change', clearRun);
  picker.addEventListener('change', () => {
    step = 0;
    showFrame();
  });
  prev.addEventListener('click', () => {
    if (!prev.disabled) step--;
    showFrame();
  });
  next.addEventListener('click', () => {
    if (!next.disabled) step++;
    showFrame();
  });
  clear.addEventListener('click', () => {
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // The result on this page remains available even if storage is blocked.
    }
    currentEvidence = false;
    showEvidence();
    proofStatus.focus();
  });
  print.addEventListener('click', () => window.print());
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) showEvidence();
  });

  form.hidden = false;
  print.hidden = false;
  proofStatus.hidden = false;
  showEvidence();
}

const lab = document.querySelector('[data-merge-lab]');
if (lab) activateMergeLab(lab);
