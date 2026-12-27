(() => {
  function setUpDraft() {
    const arcade = document.querySelector('[data-arcade][data-arcade-game]');
    if (!arcade) return;

    const csrf = arcade.querySelector('input[name="_csrf"]')?.value;
    const { arcadeGame: game, arcadeRevision: revision, arcadeRun: run, arcadeRound: round,
      arcadeVariant: variant, arcadeGuestExpired: expired } = arcade.dataset;
    if (!csrf || !game || !revision) return;

    const prefix = 'itverse-arcade:' + JSON.stringify([game, revision, csrf]);
    const guestKey = prefix + ':guest';
    const draftKey = prefix + ':draft';
    let storage;
    try { storage = window.sessionStorage; } catch { return; }

    function read(key) {
      try { return storage.getItem(key); } catch { return null; }
    }
    function write(key, value) {
      try { storage.setItem(key, value); } catch { /* Practice remains available without storage. */ }
    }
    function erase(key) {
      try { storage.removeItem(key); } catch { /* Practice remains available without storage. */ }
    }

    if (expired && expired !== 'false' && expired !== '0') {
      erase(guestKey);
      erase(draftKey);
      return;
    }

    const resume = arcade.querySelector('form[data-arcade-resume]');
    if (resume) {
      const token = read(guestKey);
      const input = resume.querySelector('input[name="guest"]');
      if (token && input) {
        input.value = token;
        resume.hidden = false;
      }
      // The fresh page has no round. Keep the draft until the saved run resumes or a new run starts.
      return;
    }

    const token = arcade.querySelector('input[name="guest"]')?.value;
    if (token) write(guestKey, token);
    const answer = arcade.querySelector('form.arcade-answer');
    if (!answer || !run || !round) {
      erase(draftKey);
      return;
    }

    const scope = JSON.stringify([run, round, variant ?? '']);
    const controls = Array.from(answer.querySelectorAll('textarea[name="response"], input[type="radio"][name="response"], select[name^="slot-"]'));
    let draft;
    try { draft = JSON.parse(read(draftKey)); } catch { /* An unreadable draft is replaced below. */ }

    if (draft?.scope === scope && draft.values) {
      for (const control of controls) {
        const value = draft.values[control.name];
        if (control.type === 'radio') control.checked = value === control.value;
        else if (typeof value === 'string' && (control.tagName !== 'SELECT' ||
          Array.from(control.options).some(option => option.value === value))) control.value = value;
      }
      for (const control of controls) {
        if (control.type !== 'radio' || control.checked) {
          control.dispatchEvent(new Event(control.tagName === 'TEXTAREA' ? 'input' : 'change', { bubbles: true }));
        }
      }
    } else {
      erase(draftKey);
    }

    function save() {
      const values = Object.fromEntries(controls.filter(control => control.value &&
        (control.type !== 'radio' || control.checked)).map(control => [control.name, control.value]));
      if (Object.keys(values).length) write(draftKey, JSON.stringify({ scope, values }));
      else erase(draftKey);
    }

    answer.addEventListener('input', save);
    answer.addEventListener('change', save);
    answer.addEventListener('submit', save);
    answer.addEventListener('click', event => {
      if (event.target.closest('[data-arcade-up], [data-arcade-down]')) save();
    });
  }

  if (document.readyState === 'complete') setUpDraft();
  else document.addEventListener('DOMContentLoaded', setUpDraft, { once: true });
})();
