import { getLesson } from './curriculum.mjs';
import { escapeHtml as html } from './html.mjs';
import { languageWorkshopHref, languageWorkshops, languageWorkshopSelection } from './language-workshops.mjs';

function codeBlock(value, label, copyable = true) {
  return `<div class="copy-code"${copyable ? ' data-copy-code' : ''}><pre tabindex="0" aria-label="${html(label)}"><code>${html(value)}</code></pre></div>`;
}

function practice(workshop, lesson, submitted) {
  const { practice: check } = lesson;
  const correct = submitted?.id === check.answer;
  return `<section class="panel content-panel section lw-panel ui-stack" id="check" aria-labelledby="lw-practice">
    <h2 id="lw-practice">Practice check</h2>
    <form action="/language-workshops#check" method="get" class="ui-stack">
      <input type="hidden" name="language" value="${workshop.id}">
      <input type="hidden" name="lesson" value="${lesson.id}">
      <fieldset class="lw-choices">
        <legend>${html(check.prompt)}</legend>
        ${check.choices.map(choice =>
          `<label><input type="radio" name="choice" value="${choice.id}" required${submitted?.id === choice.id ? ' checked' : ''}>
            <span>${html(choice.label)}</span></label>`).join('')}
      </fieldset>
      <div><button type="submit" class="button button--primary">Check prediction</button></div>
    </form>
    ${submitted ? `<div class="lw-feedback" role="status" data-result="${correct ? 'correct' : 'try-again'}">
      <p><strong>${correct ? 'Correct' : 'Try a different prediction'}</strong></p>
      <p>${html(submitted.feedback)}</p></div>` : ''}
    <details class="lw-details">
      <summary>Try a code change</summary>
      <p>${html(check.extension)}</p>
    </details>
  </section>`;
}

export function languageWorkshopsPage(filters = new URLSearchParams()) {
  const { workshop, lesson, submitted } = languageWorkshopSelection(filters);
  const prerequisite = getLesson(workshop.prerequisite);
  const next = workshop.lessons[workshop.lessons.indexOf(lesson) + 1];
  return `<div class="container page-shell lw-page">
    <header class="resource-header">
      <a class="text-link resource-crumb" href="/curriculum-map">← Curriculum map</a>
      <h1>Language Workshops</h1>
      <p class="lede">Run a short program, predict its behavior, and test a change on your machine.</p>
    </header>
    <nav class="catalog-tabs lw-language-nav" aria-label="Workshop languages">${languageWorkshops.map(item =>
      `<a href="${html(languageWorkshopHref(item.id))}"${item.id === workshop.id ? ' aria-current="page"' : ''}>${html(item.title)}</a>`).join('')}
    </nav>
    <div class="lw-layout">
      <aside class="panel content-panel lw-panel lw-sidebar">
        <h2>${html(workshop.title)}</h2>
        <p>${html(workshop.overview)}</p>
        <p class="small muted">Verified with ${html(workshop.version)}</p>
        <nav aria-label="Workshop lessons">
          <ol>${workshop.lessons.map(item =>
            `<li><a href="${html(languageWorkshopHref(workshop.id, item.id))}"${item.id === lesson.id ? ' aria-current="page"' : ''}>${html(item.title)}</a></li>`).join('')}</ol>
        </nav>
        <details class="lw-details">
          <summary>Prerequisite and reference</summary>
          <ul class="scope-list">
            <li><a href="/lessons/${prerequisite.id}">${html(prerequisite.title)}</a></li>
            <li><a href="${html(workshop.reference)}">Official ${html(workshop.title)} reference</a></li>
          </ul>
        </details>
      </aside>
      <div class="lw-content" aria-labelledby="lw-lesson-title">
        <article class="panel content-panel lw-panel ui-stack">
          <header class="ui-stack">
            <p class="small muted">${html(lesson.level)} · ${lesson.minutes} min</p>
            <h2 id="lw-lesson-title">${html(lesson.title)}</h2>
            <p>${html(lesson.summary)}</p>
          </header>
          <div class="lw-explanation">${lesson.sections.map(section => `<section><h3>${html(section.title)}</h3><p>${html(section.text)}</p></section>`).join('')}</div>
          <section class="ui-stack" aria-label="Runnable example">
            <h3>Source <code>${html(lesson.example.file)}</code></h3>
            ${codeBlock(lesson.example.code, lesson.example.file)}
            <h3>Run locally</h3>
            <p>${html(workshop.setup)}</p>
            ${codeBlock(lesson.example.command, 'Local commands')}
            <details class="lw-details" open><summary>Expected output</summary>${codeBlock(lesson.example.output, 'Expected output', false)}</details>
          </section>
        </article>
        ${practice(workshop, lesson, submitted)}
        ${next ? `<nav aria-label="Next workshop lesson"><a class="text-link" href="${html(languageWorkshopHref(workshop.id, next.id))}">Next lesson · ${html(next.title)} →</a></nav>` : ''}
      </div>
    </div>
  </div><script src="/copy-code.js" defer></script>`;
}
