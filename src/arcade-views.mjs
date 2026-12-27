import { escapeHtml as html } from './html.mjs';
import { getLesson, getTrack, tracks } from './curriculum.mjs';
import { codeWorkspace } from './study-views.mjs';
import { visualsForLesson } from './learning-evidence.mjs';
import { arcadeAreas, arcadeFixture, arcadeFormats, arcadeGames, arcadeLevels, arcadeRounds, courseEvidenceDate, isUnlocked } from './arcade.mjs';
import { codingChallengeView } from './arcade-challenge-view.mjs';

const gameUrl = game => '/arcade/' + game.id;
const levelName = level => level[0].toUpperCase() + level.slice(1);

function hidden(name, value) {
  return `<input type="hidden" name="${name}" value="${html(value)}">`;
}

function options(labels, selected) {
  return Object.entries(labels).map(([value, label]) =>
    `<option value="${html(value)}"${value === selected ? ' selected' : ''}>${html(label)}</option>`).join('');
}

export function learningModes(selected = 'combined') {
  return `<nav class="arcade-modes" aria-label="Learning mode">
    <a href="/learn?mode=traditional"${selected === 'traditional' ? ' aria-current="page"' : ''}>Traditional</a>
    <a href="/arcade"${selected === 'arcade' ? ' aria-current="page"' : ''}>Game-based</a>
    <a href="/learn?mode=combined"${selected === 'combined' ? ' aria-current="page"' : ''}>Combined</a>
  </nav>`;
}

function rankLabel(game) {
  return game.area === 'computer-science' ? arcadeAreas[game.area] : getTrack(game.trackId).shortTitle;
}

function challengeLabel(game) {
  if (game.challenge?.execution === 'browser') return 'Runs in browser';
  if (game.challenge?.execution === 'local') return 'Download and run';
  return '';
}

function missionTile(game, arcade, user) {
  const locked = user && !isUnlocked(game, arcade.states);
  const state = arcade.states.get(game.id);
  const progress = locked ? 'Locked' : state?.mastered ? 'Mastered' :
    state?.phase && state.phase !== 'complete' ? 'In progress' : '';
  return `<li class="arcade-tile" data-format="${game.format}">
    <div class="arcade-tile-meta"><span>${html(rankLabel(game))}</span><span>${levelName(game.level)}</span></div>
    <h3><a href="${gameUrl(game)}">${html(game.title)}</a></h3>
    <p>${html(game.objective)}</p>
    <div class="arcade-tile-footer"><span>${challengeLabel(game) || html(arcadeFormats[game.format])}</span>
      <span>${progress || game.rounds.length + ' rounds'}</span><span class="arcade-tile-arrow" aria-hidden="true">↗</span>
    </div>
  </li>`;
}

function featuredBoss(arcade, user) {
  const game = arcadeGames.find(candidate => candidate.id === 'js-catalog-release-boss');
  if (!game) return '';
  const locked = user && !isUnlocked(game, arcade.states);
  return `<aside class="arcade-feature" aria-labelledby="featured-boss">
    <div class="arcade-feature-bar"><span>Boss battle</span><span>JavaScript</span></div>
    <div class="arcade-feature-content">
      <h2 id="featured-boss">${html(game.title)}</h2>
      <p>Repair a search tool, then run five cases covering duplicate IDs, filter boundaries, and sorting.</p>
      <pre class="arcade-feature-code"><code><span>function</span> solve(input) {
  <span>//</span> Validate, filter, then sort.
}</code></pre>
      <a href="${gameUrl(game)}#coding-challenge">${locked ? 'View boss workspace' : 'Play the boss battle'} <span aria-hidden="true">↗</span></a>
    </div>
  </aside>`;
}

function preferences(model) {
  const { arcade } = model;
  if (!model.user) return '';
  return `<section class="panel content-panel arcade-settings" id="preferences">
    <h2>Learning preferences</h2>
    <form method="post" action="/arcade/preferences" class="stack-form">
      ${hidden('_csrf', model.csrfToken)}${hidden('preference', 'mode')}
      <label for="arcade-mode">Dashboard start button</label>
      <select id="arcade-mode" name="mode">${options({ traditional: 'Traditional learning',
        arcade: 'Game-based learning', combined: 'Combined learning' }, arcade.mode)}</select>
      <button class="button button--secondary" type="submit">Save learning mode</button>
    </form>
    <form method="post" action="/arcade/preferences" class="stack-form arcade-ranking-settings">
      ${hidden('_csrf', model.csrfToken)}${hidden('preference', 'ranking')}
      <label class="arcade-check"><input type="checkbox" name="public" value="1"${arcade.leaderboard ? ' checked' : ''}>
        Show my generated alias and XP on the leaderboard</label>
      ${arcade.leaderboard ? `<p class="small muted">Your public alias is ${html(arcade.alias)}.</p>` : ''}
      <button class="button button--secondary" type="submit">Save ranking visibility</button>
    </form>
  </section>`;
}

function missionPlan(arcade, user) {
  return `<div class="arcade-plan">
    <article class="arcade-mini panel">
      <span class="arcade-mini-label">Daily challenge · UTC</span>
      ${arcade.daily ? `<h3><a href="${gameUrl(arcade.daily)}">${html(arcade.daily.title)}</a></h3>
        <p>${arcade.dailyComplete ? 'Completed today' : html(rankLabel(arcade.daily)) + ' · ' + arcade.daily.rounds.length + ' rounds'}</p>`
    : '<p>Explore the mission catalog.</p>'}
    </article>
    <article class="arcade-mini panel">
      <span class="arcade-mini-label">Weekly mission</span><h3>Finish 3 different games</h3>
      ${user ? `<progress aria-label="Weekly mission progress" value="${Math.min(arcade.weekCount, 3)}" max="3"></progress>
        <p>${Math.min(arcade.weekCount, 3)} of 3 qualifying finishes</p>`
    : '<p><a href="/login">Sign in</a> to save your weekly progress.</p>'}
    </article>
  </div>`;
}

function missionCatalogUrl(criteria = {}) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(criteria)) {
    if (value) query.set(key, value);
  }
  return '/arcade' + (query.size ? '?' + query.toString() : '') + '#missions';
}

const catalogViews = { all: 'All missions', code: 'Code projects', bosses: 'Boss battles' };
const pageSize = 18;

function missionCatalog(filters, arcade, user) {
  const area = Object.hasOwn(arcadeAreas, filters.get('area')) ? filters.get('area') : '';
  const track = tracks.some(course => course.id === filters.get('track')) ? filters.get('track') : '';
  const level = arcadeLevels.includes(filters.get('level')) ? filters.get('level') : '';
  const view = Object.hasOwn(catalogViews, filters.get('view')) ? filters.get('view') : '';
  const format = view !== 'bosses' && Object.hasOwn(arcadeFormats, filters.get('format')) ? filters.get('format') : '';
  const q = (filters.get('q') ?? '').trim().replace(/\s+/g, ' ').slice(0, 70);
  const criteria = { view: view === 'all' ? '' : view, area, track, level, format, q };
  const terms = q.toLowerCase().split(' ').filter(Boolean);
  const missions = arcadeGames.filter(game => {
    if ((view === 'code' && !game.challenge) || (view === 'bosses' && game.format !== 'boss')) return false;
    if ((area && game.area !== area) || (track && game.trackId !== track) ||
        (level && game.level !== level) || (format && game.format !== format)) return false;
    if (!terms.length) return true;
    const lesson = getLesson(game.lessonId);
    const words = [game.title, game.objective, rankLabel(game), lesson.title, lesson.summary,
      ...(lesson.objectives ?? []), arcadeFormats[game.format]].join(' ').toLowerCase();
    return terms.every(term => words.includes(term));
  });
  const pageCount = Math.max(1, Math.ceil(missions.length / pageSize));
  const requestedPage = Number(filters.get('page'));
  const page = Number.isSafeInteger(requestedPage) ? Math.min(pageCount, Math.max(1, requestedPage)) : 1;
  const offset = (page - 1) * pageSize;
  const shown = missions.slice(offset, offset + pageSize);
  const filtered = Object.values(criteria).some(Boolean);
  return `<section id="missions" class="arcade-catalog section" tabindex="-1" aria-labelledby="arcade-catalog-title">
    <div class="section-heading"><h2 id="arcade-catalog-title">Mission catalog</h2>
      <span class="arcade-catalog-count">${missions.length} ${missions.length === 1 ? 'mission' : 'missions'}</span></div>
    <nav class="arcade-catalog-tabs" aria-label="Mission type">
      ${Object.entries(catalogViews).map(([name, label]) =>
    `<a href="${html(missionCatalogUrl({ ...criteria, format: '', view: name === 'all' ? '' : name }))}"${name === (view || 'all') ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <form method="get" action="/arcade#missions" class="arcade-filters panel" aria-label="Filter missions">
      ${criteria.view ? hidden('view', criteria.view) : ''}
      <div class="ui-field arcade-filter-search"><label for="arcade-search">Search missions</label><input name="q" id="arcade-search" type="search" value="${html(q)}" placeholder="Try pointers, Python, or VLAN" maxlength="70"></div>
      <div class="ui-field"><label for="arcade-area">Subject</label><select name="area" id="arcade-area">${options({ '': 'All subjects', ...arcadeAreas }, area)}</select></div>
      <div class="ui-field"><label for="arcade-track">Course</label><select name="track" id="arcade-track">${options({ '': 'All courses',
        ...Object.fromEntries(tracks.map(course => [course.id, course.shortTitle])) }, track)}</select></div>
      <div class="ui-field"><label for="arcade-level">Difficulty</label><select name="level" id="arcade-level">${options({ '': 'All difficulties',
        ...Object.fromEntries(arcadeLevels.map(item => [item, levelName(item)])) }, level)}</select></div>
      ${view === 'bosses' ? '' : `<div class="ui-field"><label for="arcade-format">Format</label><select name="format" id="arcade-format">${options({
        '': 'All formats', ...arcadeFormats }, format)}</select></div>`}
      <button class="button button--secondary" type="submit">Apply filters</button>
    </form>
    ${filtered ? '<p class="arcade-reset"><a href="/arcade#missions">Clear filters</a></p>' : ''}
    ${shown.length ? `<ul class="arcade-tiles">${shown.map(game => missionTile(game, arcade, user)).join('')}</ul>`
    : '<p class="panel content-panel">No missions match these filters. Try another subject or search term.</p>'}
    ${pageCount > 1 ? `<nav class="arcade-pagination" aria-label="Mission pages">
      <span>${offset + 1}–${offset + shown.length} of ${missions.length}</span>
      <div>
        ${page > 1 ? `<a class="button button--secondary" href="${html(missionCatalogUrl({ ...criteria, page: page - 1 }))}">Previous page</a>` : ''}
        ${page < pageCount ? `<a class="button button--secondary" href="${html(missionCatalogUrl({ ...criteria, page: page + 1 }))}">Next page</a>` : ''}
      </div>
    </nav>` : ''}
  </section>`;
}

function arcadeProgress(arcade) {
  const stats = [
    [arcade.level, 'Level'], [arcade.xp, 'XP'], [arcade.skills.size, 'Concepts mastered'], [arcade.streak, 'Day streak'],
  ];
  return `<dl class="arcade-stats" aria-label="Arcade progress">${stats.map(([value, label]) => `
    <div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}

export function arcadePage(model) {
  const { arcade, filters, user } = model;
  return `<div class="container page-shell arcade-page arcade-hub">
    ${learningModes('arcade')}
    <header class="arcade-hero">
      <div class="arcade-hero-main">
        <h1>ITVerse Arcade</h1>
        <p class="arcade-tagline">Learn. Play. Code.</p>
        <p>Build programs, diagnose network failures, and put your skills to work in boss battles.</p>
        <div class="button-row">
          <a class="button button--primary" href="${arcade.resume ? gameUrl(arcade.resume) + '#mission' : '#missions'}">${arcade.resume ? 'Resume mission' : 'Explore missions'} <span aria-hidden="true">↓</span></a>
          ${user ? '<a class="button button--secondary" href="#skill-tree">Skill tree</a>' : '<a class="button button--secondary" href="/register">Create account</a>'}
        </div>
      </div>
      ${featuredBoss(arcade, user)}
    </header>
    ${user ? arcadeProgress(arcade) : ''}
    ${missionCatalog(filters, arcade, user)}
    <section class="section arcade-challenges" aria-labelledby="arcade-challenges-title">
      <h2 id="arcade-challenges-title">Daily and weekly challenges</h2>
      ${missionPlan(arcade, user)}
    </section>
    ${user ? `<section id="skill-tree" class="section">
      <h2>Skill tree</h2>
      <p>Master a mission without hints or retries to unlock the next difficulty in that path.</p>
      <div class="arcade-tree">${[...new Set(arcadeGames.map(game => game.group))].map(group => {
    const games = arcadeGames.filter(game => game.group === group);
    const title = group === 'computer-science' ? 'Computer science' : getTrack(group).shortTitle;
    const masteredCount = games.filter(game => arcade.states.get(game.id)?.mastered).length;
    return `<details class="panel arcade-branch"><summary>${html(title)} <span>${masteredCount} / ${games.length} mastered</span></summary>
        <ul>${games.map(game => `<li><a href="${gameUrl(game)}">${html(game.title)}</a>
          <span>${levelName(game.level)} · ${arcade.states.get(game.id)?.mastered ? 'Mastered' : isUnlocked(game, arcade.states) ? 'Open' : 'Locked'}</span></li>`).join('')}</ul></details>`;
  }).join('')}</div>
      ${arcade.badges.length ? `<div class="arcade-badges" aria-label="Achievements">${arcade.badges.map(badge => `<span>${html(badge)}</span>`).join('')}</div>` : ''}
      ${model.rewards?.length ? `<div class="arcade-badges" aria-label="Course completion rewards">${model.rewards.map(track => `<span>${html(track.shortTitle)} course and Arcade complete</span>`).join('')}</div>` : ''}
    </section>
    <div class="arcade-plan section">${preferences(model)}<section class="panel content-panel arcade-settings"><h2>Community rankings</h2>
      <p>Share your XP under a generated alias if you choose.</p><a href="/arcade/leaderboard">View leaderboard →</a></section></div>`
    : ''}
  </div>`;
}

export function arcadeLeaderboard({ rankings, user, arcade }) {
  return `<div class="container narrow page-shell arcade-page">
    <p><a href="/arcade">← Arcade</a></p><h1>Arcade leaderboard</h1>
    <p>Rankings show XP for learners who have opted in with a generated alias.</p>
    ${rankings.length ? `<ol class="arcade-rankings">${rankings.map(({ alias, xp }) => `<li class="panel">
      <span>${html(alias)}${arcade.alias === alias ? ' (you)' : ''}</span><strong>${xp} XP</strong></li>`).join('')}</ol>`
    : '<p class="panel content-panel">Public rankings are empty.</p>'}
    ${user ? '<a href="/arcade#preferences">Manage ranking visibility →</a>' : ''}
  </div>`;
}

function turnFields(model, step) {
  return hidden('_csrf', model.csrfToken) + hidden('turn', model.state?.turn ?? 0) + hidden('step', step) +
    hidden('revision', model.game.revision) +
    (model.guest ? hidden('guest', model.guest) : '');
}
function turnButton(model, label, step, primary = false) {
  return `<form method="post" action="${gameUrl(model.game)}#mission">${turnFields(model, step)}
    <button class="button button--${primary ? 'primary' : 'secondary'}" type="submit">${label}</button></form>`;
}

function startForm(model, label) {
  return `<form method="post" action="${gameUrl(model.game)}#mission" class="arcade-start ui-toolbar">
    ${turnFields(model, 'start')}
    ${model.game.format === 'speed' ? `<label for="arcade-pace">Practice pace</label>
      <select id="arcade-pace" name="pace"><option value="untimed">Untimed practice</option><option value="timed">90-second scored run</option></select>` : ''}
    <button class="button button--primary" type="submit">${label}</button>
  </form>`;
}

function choiceOrder(round, state) {
  return round.choices.map((_, index) => index)
    .sort((a, b) => ((a * 7 + state.runs * 3) % 13) - ((b * 7 + state.runs * 3) % 13));
}

function orderBuilder(round, source) {
  const code = round.fixture?.browser === true;
  const element = code ? 'code' : 'span';
  return `<div class="arcade-builder" data-order-builder hidden>
    <p class="ui-help">Choose a block to add it. Move or remove steps with the controls below.</p>
    <div class="arcade-builder-grid">
    <section class="arcade-builder-pane" aria-labelledby="arcade-block-library">
      <h3 id="arcade-block-library">Available blocks</h3>
      <ul class="arcade-blocks" role="list">${source.map(index => `<li>
        <button type="button" class="arcade-block" data-order-block="${index}" aria-label="Add block: ${html(round.choices[index])}">
          <${element} data-order-label>${html(round.choices[index])}</${element}>
          <span class="arcade-block-marker" aria-hidden="true">+</span>
        </button></li>`).join('')}</ul>
      <p class="arcade-builder-empty" data-order-bank-empty hidden>Remove a step to return its block here.</p>
    </section>
    <section class="arcade-builder-pane arcade-builder-sequence" aria-labelledby="arcade-sequence-title">
      <div class="arcade-builder-heading"><h3 id="arcade-sequence-title">${code ? 'Your program' : 'Your sequence'}</h3>
        <span class="ui-badge" data-order-count aria-hidden="true"></span></div>
      <progress data-order-progress aria-label="Blocks placed" value="0" max="${source.length}"></progress>
      <p class="arcade-builder-empty" data-order-empty>Choose a block to start.</p>
      <ol class="arcade-sequence" aria-label="Ordered steps" role="list">${source.map((_, index) => `<li data-order-step hidden>
        <span class="arcade-step-number" aria-hidden="true">${index + 1}</span>
        <${element} data-order-value></${element}>
        <div class="arcade-order-actions">
          <button class="button button--secondary button--icon" type="button" data-order-action="up" aria-label="Move step ${index + 1} up">↑</button>
          <button class="button button--secondary button--icon" type="button" data-order-action="down" aria-label="Move step ${index + 1} down">↓</button>
          <button class="button button--quiet button--icon" type="button" data-order-action="remove" aria-label="Remove step ${index + 1}">×</button>
        </div></li>`).join('')}</ol>
      <p class="ui-help arcade-order-status" role="status" data-order-status></p>
    </section>
    </div>
  </div>`;
}

function playForm(model, round) {
  const { state, game } = model;
  let fields;
  if (round.kind === 'text') {
    fields = `<div class="ui-field"><label for="arcade-response">Your answer</label>
      <textarea id="arcade-response" name="response" rows="4" maxlength="1500" required spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div>`;
  } else if (round.kind === 'choice') {
    fields = `<fieldset class="arcade-options"><legend>Choose a response</legend>${choiceOrder(round, state).map(index =>
      `<label><input type="radio" name="response" value="${index}" required><span>${html(round.choices[index])}</span></label>`).join('')}</fieldset>`;
  } else {
    const ordered = round.kind === 'order';
    const source = choiceOrder(round, state);
    const controls = (ordered ? round.choices : round.slots).map((slot, index) => `<div class="arcade-slot ui-field">
        <label for="arcade-slot-${index}">${ordered ? 'Step ' + (index + 1) : html(slot)}</label>
        <select id="arcade-slot-${index}" name="slot-${index}" required>
          <option value="" disabled selected>${ordered ? 'Choose a block' : 'Choose a match'}</option>
          ${source.map(value => `<option value="${value}">${html(round.choices[value])}</option>`).join('')}
        </select></div>`).join('');
    fields = `<fieldset class="arcade-slots${ordered ? '' : ' arcade-slots--match'}" ${ordered ? 'data-arcade-order' : ''}>
      <legend>${ordered ? 'Arrange the steps' : 'Match each item'}</legend>
      ${ordered ? `<div class="arcade-native-order" data-order-native>
        <p class="ui-help">Use each block once.</p>${controls}</div>${orderBuilder(round, source)}` : controls}
    </fieldset>`;
  }
  return `<form method="post" id="arcade-answer" action="${gameUrl(game)}#mission" class="arcade-answer">
      ${turnFields(model, 'answer')}${fields}
    </form>`;
}

function workedScene({ fields, states }) {
  return `<section class="arcade-scene" data-arcade-scene aria-labelledby="arcade-scene-heading">
    <h4 id="arcade-scene-heading">Step through the state changes</h4>
    <div class="arcade-scene-controls" data-scene-controls hidden>
      <button type="button" class="button button--secondary button--small" data-scene-prev>Previous state</button>
      <span data-scene-status role="status"></span>
      <button type="button" class="button button--secondary button--small" data-scene-next>Next state</button>
    </div>
    <canvas data-scene-canvas aria-hidden="true" hidden></canvas>
    <ol class="arcade-scene-steps">${states.map(state => `<li data-scene-frame>
      <p><strong data-scene-label>${html(state.label)}</strong></p><p>${html(state.note)}</p>
      <dl>${fields.map((field, i) => `<div><dt>${html(field)}</dt><dd>${html(state.values[i])}</dd></div>`).join('')}</dl>
    </li>`).join('')}</ol>
  </section>`;
}

function reviewRound(model, round, lesson, track) {
  const fixture = arcadeFixture(round, lesson);
  const solution = round.kind === 'text' ? round.answer :
    round.kind === 'choice' ? round.choices[round.answer] :
      round.kind === 'order' ? round.answer.map(index => round.choices[index]).join('\n') :
        round.slots.map((slot, index) => slot + ' → ' + round.choices[round.answer[index]]).join('\n');
  return `<div class="arcade-feedback" data-arcade-result="${model.state.review}">
    <h3>${model.state.review === 'solved' ? 'Round solved' : 'Worked solution'}</h3>
    <p>${html(round.explanation)}</p>
    <details class="module-scope"><summary>Reference answer</summary><pre tabindex="0"><code>${html(solution)}</code></pre></details>
    ${round.trace ? `<ol class="arcade-trace">${round.trace.map(item => `<li>${html(item)}</li>`).join('')}</ol>` : ''}
    ${round.scene ? workedScene(round.scene) : ''}
    ${round.corrected ? `<details class="module-scope"><summary>Reference repair</summary><pre tabindex="0"><code>${html(round.corrected)}</code></pre></details>` : ''}
    ${fixture ? `<details class="module-scope arcade-proof"><summary>${html(fixture.title)}</summary>
      <p>${fixture.browserChecks ? 'Use the preview for static layout. Open the downloaded document to exercise scripts and browser controls.' :
    round.fixture.runtime ? 'Run the tested program for this case.' :
      'The lesson example uses its own inputs. Compare its behavior with the mission case.'}</p>
      ${codeWorkspace(fixture, track, 'arcade-proof')}
      ${fixture.browserChecks ? `<ul class="scope-list">${fixture.browserChecks.map(name => `<li>${html(name)}</li>`).join('')}</ul>` : ''}</details>` : ''}
    ${turnButton(model, model.state.round + 1 === model.game.rounds.length ? 'Finish mission' : 'Next round', 'next', true)}
  </div>`;
}

export function arcadeGamePage(model) {
  const { game, state, unlocked, user } = model;
  const lesson = getLesson(game.lessonId);
  const track = getTrack(game.trackId);
  const lessonUrl = '/lessons/' + lesson.id;
  const visual = visualsForLesson(lesson.id)[0];
  const round = state && state.phase !== 'complete' ? arcadeRounds(game, state)[state.round] : null;
  const secs = Math.round((state?.elapsed ?? 0) / 1000);
  const hasEvidence = state && courseEvidenceDate(game, state) !== null;
  const timedResult = state?.timedResult ?? (state?.phase === 'complete' && state.deadline ?
    (state.finishedAt <= state.deadline ? 'within-limit' : 'expired') : null);
  const laterMission = state?.phase === 'complete' && state.mastered && arcadeGames.find(candidate =>
    candidate.group === game.group && arcadeLevels.indexOf(candidate.level) > arcadeLevels.indexOf(game.level) &&
      !model.arcade.states.get(candidate.id)?.mastered && (!user || isUnlocked(candidate, model.arcade.states)));
  return `<div class="container page-shell arcade-page arcade-play" data-arcade data-arcade-game="${game.id}"
    data-arcade-revision="${game.revision}" data-arcade-run="${state?.startedAt ?? ''}"
    data-arcade-round="${state?.round ?? ''}" data-arcade-variant="${state?.variant ?? 'main'}"
    data-arcade-guest-expired="${Boolean(model.guestExpired)}">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/arcade">Arcade</a><span> / </span>
      <a href="/arcade?area=${game.area}#missions">${html(arcadeAreas[game.area])}</a><span> / </span>
      <span aria-current="page">${html(game.title)}</span></nav>
    <header class="arcade-mission-head">
      <div><p class="arcade-mission-meta">${html(rankLabel(game))} · ${levelName(game.level)} · ${html(arcadeFormats[game.format])}</p>
      <h1>${html(game.title)}</h1><p>${html(game.objective)}</p></div>
      <button type="button" class="button button--secondary button--small" data-arcade-sound hidden aria-pressed="false">Sound off</button>
    </header>
    <div class="arcade-play-layout">
      <section class="arcade-board panel" id="mission" aria-label="Mission" tabindex="-1">
        ${model.error ? `<p class="notice error-text" role="alert">${html(model.error)}</p>` : ''}
        ${!unlocked ? `<h2>Mission locked</h2><p>Master a mission in the previous difficulty to unlock this one.</p>
          <a class="button button--primary" href="/arcade#skill-tree">Open your skill tree</a>`
    : !state ? `<h2>Ready to play?</h2><p>Complete ${game.rounds.length} rounds. Try each one independently to earn mastery.</p>
          ${startForm(model, 'Start mission')}
          ${!user ? `<form action="${gameUrl(game)}#mission" method="post" class="arcade-resume" data-arcade-resume hidden>
            ${turnFields(model, 'resume')}${hidden('guest', '')}
            <button type="submit" class="button button--secondary">Resume practice</button>
          </form>` : ''}`
      : state.phase === 'complete' ? `<p class="arcade-complete-label" data-arcade-result="${state.runScore ? 'solved' : 'revealed'}">Mission complete</p>
        <h2>${state.runScore === game.rounds.length ?
          (hasEvidence ? 'Mastery demonstrated' : 'Independent replay completed') : 'Run reviewed'}</h2>
        <div class="arcade-run-score"><div><strong>${state.runScore} / ${game.rounds.length}</strong><span>Independent rounds</span></div>
          <div><strong>${state.best} / ${game.rounds.length}</strong><span>Personal best</span></div>
          ${user ? `<div><strong>${state.xp}</strong><span>Mission XP</span></div>` : ''}</div>
        <p>Time ${secs} ${secs === 1 ? 'second' : 'seconds'}${timedResult === 'within-limit' ? ' · Within the time limit' :
    timedResult === 'expired' ? ' · Finished as untimed practice' : ''}</p>
        ${state.runScore === game.rounds.length && !hasEvidence ?
    '<p>Course evidence comes from an independent first run or a fresh transfer challenge.</p>' : ''}
        ${game.transfer && state.variant !== 'transfer' ? '<p>Your next run uses a new case for the same skill.</p>' : ''}
        ${user && state.history?.length > 1 ? `<details class="module-scope"><summary>Recent practice history</summary>
          <ol class="arcade-trace">${state.history.map(run =>
            `<li><time datetime="${new Date(run.at).toISOString()}">${new Date(run.at).toISOString().slice(0, 10)}</time> ·
              ${run.score} independent · ${run.mistakes} missed · ${run.hints} hints · ${Math.round(run.elapsed / 1000)}s</li>`).join('')}</ol></details>` : ''}
        ${!user ? '<p><a href="/register">Create an account</a> to save future runs and unlock skill-tree progress.</p>' : ''}
        <div class="arcade-turn-actions ui-toolbar">${startForm(model, game.transfer && state.variant !== 'transfer' ? 'Try a new case' : 'Replay mission')}
          ${laterMission ? `<a class="button button--secondary" href="${gameUrl(laterMission)}">Next challenge: ${html(laterMission.title)} →</a>` : ''}
          <a class="button button--secondary" href="/arcade#missions">Find another mission</a></div>`
        : `<div class="arcade-round-progress"><p>Round ${state.round + 1} of ${game.rounds.length}</p>
          <progress aria-label="Mission rounds" max="${game.rounds.length}" value="${state.round + (state.phase === 'review' ? 1 : 0)}"></progress>
          ${state.deadline && !timedResult ? `<p class="arcade-clock" data-arcade-deadline="${state.deadline}" data-arcade-now="${model.arcadeNow}">90-second time limit</p>` : ''}</div>
        ${timedResult === 'expired' ? '<p class="small muted">Time limit reached. You can finish as untimed practice.</p>' : ''}
        ${state.variant === 'transfer' ? '<p class="arcade-mission-meta">Transfer challenge</p>' : ''}
        <h2>${html(round.prompt)}</h2>
        ${round.code ? `<pre class="arcade-source" tabindex="0"><code>${html(round.code)}</code></pre>` : ''}
        ${round.diagnostic ? `<details class="module-scope"><summary>Supplied diagnostic</summary><pre tabindex="0"><code>${html(round.diagnostic)}</code></pre></details>` : ''}
        ${state.phase === 'review' ? reviewRound(model, round, lesson, track) : `
        ${state.misses ? `<p class="arcade-try" role="status">${state.misses > 1 ?
    `Review the mechanism in <a href="${lessonUrl}">${html(lesson.title)}</a>, then retry.` : 'That response does not match this case. Inspect the scenario and try again.'}</p>` : ''}
        ${(state.hintOpen || state.misses >= 2) ? `<div class="arcade-hint" role="status"><strong>Hint</strong><p>${html(round.hint)}</p></div>` : ''}
        ${playForm(model, round)}
        <div class="arcade-turn-actions ui-toolbar"><button type="submit" form="arcade-answer" class="button button--primary">Check answer</button>
          ${state.hintOpen || state.misses >= 2 ? '' : turnButton(model, 'Get a hint', 'hint')}
          ${turnButton(model, 'Study solution', 'reveal')}</div>`}`}
      </section>
      <aside class="arcade-side panel">
        ${game.challenge ? `<a class="button button--secondary" href="#coding-challenge">Open coding workspace ↓</a>` : ''}
        <h2>Learn the concept</h2><p><a href="${lessonUrl}">${html(lesson.title)} →</a></p>
        <p class="small muted">${html(lesson.summary)}</p>
        ${visual ? `<p><a href="/visuals/${visual.id}">Step through the lesson diagram →</a></p>` : ''}
        ${state ? `<dl class="arcade-side-stats"><div><dt>Answers checked</dt><dd>${state.attempts}</dd></div>
          <div><dt>Misses</dt><dd>${state.mistakes}</dd></div><div><dt>Hints used</dt><dd>${state.hints}</dd></div>
          <div><dt>Runs finished</dt><dd>${state.runs}</dd></div></dl>` : ''}
      </aside>
    </div>
    ${codingChallengeView(game, model.csrfToken)}
    <script src="/arcade.js" defer></script><script src="/arcade-draft.js" defer></script><script src="/code-workspace.js" defer></script>
    ${state?.phase === 'review' && round?.scene ? '<script src="/arcade-scene.js" defer></script>' : ''}
  </div>`;
}
