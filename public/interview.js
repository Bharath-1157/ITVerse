(() => {
  const page = document.querySelector('[data-interview-page]');
  if (!page) return;

  for (const group of page.querySelectorAll('[data-interview-choices]')) {
    group.hidden = false;
    const fallback = group.previousElementSibling;
    if (fallback?.matches('[data-interview-static-choices]')) fallback.hidden = true;
    const feedback = group.querySelector('[data-interview-feedback]');
    group.querySelector('[data-interview-check]').addEventListener('click', () => {
      const chosen = group.querySelector('input:checked');
      const correct = chosen?.dataset.correct === 'true';
      feedback.dataset.result = correct ? 'correct' : 'review';
      feedback.textContent = chosen ? (correct ? '' : 'Try again. ') + chosen.dataset.feedback : 'Choose an answer before checking.';
    });
    group.addEventListener('change', () => {
      feedback.textContent = '';
      delete feedback.dataset.result;
    });
  }

  const timer = page.querySelector('[data-interview-timer]');
  if (timer) {
    const duration = Number(timer.dataset.interviewTimer) * 60000;
    const clock = timer.querySelector('[data-interview-clock]');
    const start = timer.querySelector('[data-interview-time-start]');
    const reset = timer.querySelector('[data-interview-time-reset]');
    const status = timer.querySelector('[data-interview-time-status]');
    let remaining = duration;
    let deadline = 0;
    let ticker;
    timer.hidden = false;

    function renderTime() {
      const seconds = Math.max(0, Math.ceil(remaining / 1000));
      clock.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    }

    function stopTimer() {
      window.clearInterval(ticker);
      ticker = undefined;
    }

    function tick() {
      remaining = Math.max(0, deadline - performance.now());
      renderTime();
      if (remaining === 0) {
        stopTimer();
        start.textContent = 'Start timer';
        status.textContent = 'Time is up. You can keep working or start another attempt.';
      }
    }

    start.addEventListener('click', () => {
      if (ticker !== undefined) {
        remaining = Math.max(0, deadline - performance.now());
        stopTimer();
        renderTime();
        start.textContent = remaining ? 'Resume timer' : 'Start timer';
        status.textContent = remaining ? 'Timer paused.' : 'Time is up. You can keep working.';
        return;
      }
      if (remaining === 0) remaining = duration;
      deadline = performance.now() + remaining;
      ticker = window.setInterval(tick, 200);
      renderTime();
      start.textContent = 'Pause timer';
      status.textContent = 'Timer running.';
    });

    reset.addEventListener('click', () => {
      stopTimer();
      remaining = duration;
      renderTime();
      start.textContent = 'Start timer';
      status.textContent = 'Timer reset.';
    });
  }

  const deck = page.querySelector('[data-interview-deck]');
  const list = deck.querySelector('[data-interview-deck-list]');
  const count = deck.querySelector('[data-interview-deck-count]');
  const notice = deck.querySelector('[data-interview-notice]');
  const clear = deck.querySelector('[data-interview-clear]');
  const index = new Map(Array.from(page.querySelector('[data-interview-index]').content.children, entry =>
    [entry.dataset.id, { title: entry.dataset.title, href: entry.dataset.href }]));
  const entryPrefix = 'itverse.interview.review.v1.';
  const intervals = [1, 3, 7, 14, 30];
  const day = 86400000;
  let records = new Map();
  let storageAvailable = true;

  function readDeck() {
    if (!storageAvailable) return;
    const stored = new Map();
    try {
      for (const id of index.keys()) {
        const value = window.localStorage.getItem(entryPrefix + id);
        if (!value) continue;
        let entry;
        try { entry = JSON.parse(value); } catch { continue; }
        if (!Number.isSafeInteger(entry?.due) || entry.due < 0 || entry.due >= 8640000000000000 ||
          !Number.isInteger(entry.stage) || entry.stage < -1 || entry.stage >= intervals.length) continue;
        stored.set(id, { id, due: entry.due, stage: entry.stage });
      }
      records = stored;
    } catch {
      storageAvailable = false;
    }
  }

  function report(message, target = notice) {
    target.textContent = message + (storageAvailable ? '' : ' Browser storage is unavailable. Your review changes stay on this page.');
  }

  function save(id) {
    if (!storageAvailable) return;
    try {
      const record = records.get(id);
      if (record) window.localStorage.setItem(entryPrefix + id, JSON.stringify({ due: record.due, stage: record.stage }));
      else window.localStorage.removeItem(entryPrefix + id);
    } catch {
      storageAvailable = false;
    }
  }

  function action(label, behavior, id) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button button--secondary';
    button.textContent = label;
    button.dataset.reviewAction = behavior;
    button.dataset.questionId = id;
    button.setAttribute('aria-label', label + ' ' + index.get(id).title);
    return button;
  }

  function renderDeck() {
    const now = Date.now();
    const byDate = [...records.values()].sort((left, right) => left.due - right.due);
    const due = byDate.filter(entry => entry.due <= now).length;
    const date = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
    count.textContent = byDate.length ? due + ' due · ' + byDate.length + ' in your deck' :
      'Your review deck is empty. Open an answer and choose a self-check to schedule a retry.';
    list.replaceChildren(...byDate.map(entry => {
      const item = document.createElement('li');
      const label = document.createElement('div');
      const link = document.createElement('a');
      const detail = document.createElement('span');
      const controls = document.createElement('div');
      link.href = index.get(entry.id).href;
      link.textContent = index.get(entry.id).title;
      detail.className = 'small muted';
      detail.textContent = entry.due <= now ? 'Ready to review' : 'Review ' + date.format(entry.due);
      label.append(link, detail);
      controls.className = 'interview-review-actions';
      if (entry.due <= now) controls.append(action('Snooze', 'snooze', entry.id));
      controls.append(action('Remove', 'remove', entry.id));
      item.append(label, controls);
      return item;
    }));
    clear.hidden = byDate.length === 0;
  }

  for (const question of page.querySelectorAll('[data-interview-question]')) {
    const id = question.dataset.interviewQuestion;
    question.querySelector('[data-interview-actions]').hidden = false;
    for (const rating of question.querySelectorAll('[data-interview-rate]')) {
      rating.addEventListener('click', () => {
        const explained = rating.dataset.interviewRate === 'explained';
        const stage = explained ? Math.min((records.get(id)?.stage ?? -1) + 1, intervals.length - 1) : -1;
        const days = stage < 0 ? 1 : intervals[stage];
        records.set(id, { id, due: Date.now() + days * day, stage });
        save(id);
        renderDeck();
        report('Review scheduled in ' + days + (days === 1 ? ' day.' : ' days.'),
          question.querySelector('[data-interview-practice-note]'));
      });
    }
  }

  list.addEventListener('click', event => {
    const control = event.target.closest('[data-review-action]');
    if (!control || !records.has(control.dataset.questionId)) return;
    const id = control.dataset.questionId;
    if (control.dataset.reviewAction === 'snooze') {
      records.set(id, { ...records.get(id), due: Date.now() + day });
      report('Review snoozed for one day.');
    } else {
      records.delete(id);
      report('Question removed from your review deck.');
    }
    save(id);
    renderDeck();
    count.tabIndex = -1;
    count.focus();
  });

  deck.querySelector('[data-interview-reset-deck]').addEventListener('click', () => {
    records.clear();
    for (const id of index.keys()) save(id);
    clear.open = false;
    renderDeck();
    report('Review deck cleared.');
    count.tabIndex = -1;
    count.focus();
  });

  window.addEventListener('storage', event => {
    if (event.key !== null && !event.key.startsWith(entryPrefix)) return;
    readDeck();
    renderDeck();
  });
  readDeck();
  deck.hidden = false;
  renderDeck();
  if (!storageAvailable) report('The review deck is available on this page.');
})();
