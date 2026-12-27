(() => {
  const key = 'itverse.guided-learning.v1';
  const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
  const localPath = /^\/lessons\/[a-z0-9-]+(?:\?mode=(?:read|practice|visual))?$/u;
  const validId = value => typeof value === 'string' && value.length <= 90 && idPattern.test(value);
  const profile = document.querySelector('[data-guided-profile]');
  const shelf = document.querySelector('[data-local-lesson]');
  const notify = text => {
    const element = (profile ?? shelf)?.querySelector('[data-local-message]');
    if (element) element.textContent = text;
  };
  const knownChecks = new Set((profile?.dataset.checkIds ?? '').split(' ').filter(Boolean));

  function validated(value) {
    if (!value || value.version !== 1 || typeof value !== 'object') throw new Error('Unsupported progress file.');
    const state = { version: 1, checks: Object.create(null), lessons: Object.create(null), paths: Object.create(null) };
    for (const [id, concept] of Object.entries(value.checks ?? {}).slice(0, 200)) {
      if (validId(id) && validId(concept)) state.checks[id] = concept;
    }
    for (const [id, record] of Object.entries(value.lessons ?? {}).slice(0, 300)) {
      if (!validId(id) || !record || typeof record.title !== 'string') continue;
      state.lessons[id] = {
        title: record.title.slice(0, 140),
        note: typeof record.note === 'string' ? record.note.slice(0, 2000) : '',
        bookmark: record.bookmark === true,
        confusing: record.confusing === true,
      };
    }
    for (const [id, target] of Object.entries(value.paths ?? {}).slice(0, 30)) {
      if (validId(id) && typeof target === 'string' && localPath.test(target)) state.paths[id] = target;
    }
    return state;
  }

  function load() {
    try {
      return validated(JSON.parse(localStorage.getItem(key)) ?? { version: 1 });
    } catch {
      return validated({ version: 1 });
    }
  }

  let current = load();
  function save(state, message = '') {
    try {
      localStorage.setItem(key, JSON.stringify(state));
      current = state;
      show();
      notify(message);
    } catch {
      notify('This browser could not save progress.');
    }
  }

  function renderSaved() {
    const container = profile.querySelector('[data-local-saved]');
    const records = Object.entries(current.lessons).filter(([, record]) =>
      record.bookmark || record.confusing || record.note);
    container.hidden = false;
    container.replaceChildren();
    const title = document.createElement('h3');
    title.textContent = 'Saved lessons';
    container.append(title);
    if (records.length === 0) {
      const empty = document.createElement('p');
      empty.textContent = 'Open “I’m stuck” in a lesson to save a bookmark, a note, or a review flag here.';
      container.append(empty);
      return;
    }
    const list = document.createElement('ul');
    list.className = 'scope-list';
    for (const [id, record] of records) {
      const row = document.createElement('li');
      const link = document.createElement('a');
      link.href = '/lessons/' + id;
      link.textContent = record.title;
      row.append(link);
      const labels = [record.bookmark && 'Bookmarked', record.confusing && 'Flagged for review'].filter(Boolean);
      if (labels.length) row.append(document.createTextNode(' · ' + labels.join(' · ')));
      if (record.note) {
        const note = document.createElement('p');
        note.className = 'small muted saved-browser-note';
        note.textContent = record.note;
        row.append(note);
      }
      list.append(row);
    }
    container.append(list);
  }

  function show() {
    const practiced = new Set(Object.values(current.checks));
    for (const root of document.querySelectorAll('[data-guided-concept]')) {
      const output = root.querySelector('[data-concept-progress]');
      if (output) output.textContent = practiced.has(root.dataset.guidedConcept) ? 'Practiced · Check passed' : '';
    }
    for (const resume of document.querySelectorAll('[data-guided-resume]')) {
      const saved = current.paths[resume.dataset.guidedResume];
      if (saved && !resume.getAttribute('href').startsWith('#')) {
        resume.href = saved;
        resume.textContent = 'Resume last mission';
      }
    }
    if (profile) {
      const count = Object.keys(current.checks).filter(id => knownChecks.has(id)).length;
      profile.querySelector('[data-local-stats]').hidden = false;
      profile.querySelector('[data-local-controls]').hidden = false;
      profile.querySelector('[data-local-xp]').textContent = String(count * 10);
      profile.querySelector('[data-local-check-count]').textContent = String(count);
      profile.querySelector('[data-local-badge]').textContent = count ? 'First prediction checked' : 'First successful check is ahead';
      renderSaved();
    }
    if (shelf) {
      const saved = current.lessons[shelf.dataset.localLesson];
      const bookmark = shelf.querySelector('[data-local-bookmark]');
      const flag = shelf.querySelector('[data-local-confusing]');
      bookmark.setAttribute('aria-pressed', String(Boolean(saved?.bookmark)));
      flag.setAttribute('aria-pressed', String(Boolean(saved?.confusing)));
      bookmark.textContent = saved?.bookmark ? 'Remove browser bookmark' : 'Bookmark on this browser';
      flag.textContent = saved?.confusing ? 'Clear review flag' : 'Flag for review';
    }
  }

  if (shelf) {
    const id = shelf.dataset.localLesson;
    const field = shelf.querySelector('[data-local-note]');
    shelf.hidden = false;
    field.value = current.lessons[id]?.note ?? '';
    function update(change, message) {
      const fresh = load();
      const record = fresh.lessons[id] ?? { title: shelf.dataset.localTitle, note: '', bookmark: false, confusing: false };
      const updated = { ...record, ...change(record) };
      if (updated.note || updated.bookmark || updated.confusing) fresh.lessons[id] = updated;
      else delete fresh.lessons[id];
      save(fresh, message);
    }
    shelf.querySelector('[data-local-bookmark]').addEventListener('click', () =>
      update(record => ({ bookmark: !record.bookmark }), 'Bookmark updated on this browser.'));
    shelf.querySelector('[data-local-confusing]').addEventListener('click', () =>
      update(record => ({ confusing: !record.confusing }), 'Review flag updated on this browser.'));
    shelf.querySelector('[data-local-save-note]').addEventListener('click', () =>
      update(() => ({ note: field.value.trim() }), 'Note updated on this browser.'));
  }

  if (profile) {
    const pass = document.querySelector('[data-pass-check]');
    if (pass && knownChecks.has(pass.dataset.passCheck) && validId(pass.dataset.passConcept) && !current.checks[pass.dataset.passCheck]) {
      current.checks[pass.dataset.passCheck] = pass.dataset.passConcept;
      save(current, 'You earned 10 XP for this check.');
    }
    profile.querySelector('[data-local-export]').addEventListener('click', () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([JSON.stringify(load(), null, 2)], { type: 'application/json' }));
      link.download = 'itverse-progress.json';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
    profile.querySelector('[data-local-import]').addEventListener('click', async () => {
      const file = profile.querySelector('[data-local-import-file]').files[0];
      if (!file || file.size > 500_000) return notify('Choose an ITVerse progress file smaller than 500 KB.');
      try {
        const incoming = validated(JSON.parse(await file.text()));
        if (confirm('Replace your ITVerse progress and notes stored in this browser?')) save(incoming, 'Local progress restored.');
      } catch {
        notify('That file could not be imported. Choose an ITVerse progress export.');
      }
    });
    profile.querySelector('[data-local-reset]').addEventListener('click', () => {
      if (confirm('Clear your ITVerse progress and notes stored in this browser?')) save(validated({ version: 1 }), 'Local progress cleared.');
    });
  }

  for (const entry of document.querySelectorAll('[data-guided-lesson], [data-guided-resume]')) {
    entry.addEventListener('click', () => {
      const path = entry.dataset.guidedLesson ?? entry.dataset.guidedResume;
      const target = new URL(entry.href);
      if (target.origin === location.origin && localPath.test(target.pathname + target.search)) {
        const fresh = load();
        fresh.paths[path] = target.pathname + target.search;
        save(fresh);
      }
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === key) {
      current = load();
      show();
    }
  });
  show();
})();
