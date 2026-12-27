const modes = { read: 'Read', visual: 'Visual', practice: 'Practice' };

export function studyMode(value) {
  return Object.hasOwn(modes, value) ? value : null;
}

export function studyHref(path, mode, anchor = '') {
  return path + (mode ? '?mode=' + mode : '') + (anchor ? '#' + anchor : '');
}

export function studyNavigation(path, selected) {
  return `<nav class="study-modes" id="study-mode" aria-label="Learning mode">
    ${Object.entries(modes).map(([mode, label]) =>
    `<a href="${studyHref(path, mode, 'study-mode')}"${mode === (selected ?? 'read') ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    ${selected ? `<a class="study-mode-all" href="${path}#study-mode">All sections</a>` : ''}
  </nav>`;
}
