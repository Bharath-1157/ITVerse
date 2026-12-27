import { escapeHtml as html } from './html.mjs';
import { getLesson, getTrack, tracks } from './curriculum.mjs';
import { codeWorkspace } from './study-views.mjs';
import { visualsForLesson } from './learning-evidence.mjs';
import { arcadeAreas, arcadeFixture, arcadeFormats, arcadeGames, arcadeLevels, arcadeRounds, courseEvidenceDate, isUnlocked } from './arcade.mjs';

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

function demoCircuit() {
  return `<div class="arcade-circuit" aria-hidden="true">
    <svg viewBox="0 0 440 246" focusable="false">
      <defs><pattern id="arcade-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20"/></pattern></defs>
      <rect width="440" height="246" fill="url(#arcade-grid)"/>
      <path class="arcade-wire" d="M37 67h99l45 57h77l45-57h99M37 179h99l45-55m77 0 45 55h99"/>
      <path class="arcade-wire arcade-wire-accent" d="M37 67h99l45 57h77l45 55h99"/>
      <circle cx="37" cy="67" r="6"/><circle cx="37" cy="179" r="6"/>
      <circle cx="402" cy="67" r="6"/><circle cx="402" cy="179" r="6"/>
      <rect class="arcade-chip" x="180" y="93" width="80" height="62" rx="13"/>
      <path class="arcade-chip-icon" d="m204 115-8 9 8 9m32-18 8 9-8 9m-12-23-8 28"/>
      <circle class="arcade-signal" cx="319" cy="179" r="4"/>
    </svg>
  </div>`;
}

function rankLabel(game) {
  return game.area === 'computer-science' ? arcadeAreas[game.area] : getTrack(game.trackId).shortTitle;
}

function missionTile(game, arcade, user) {
  const locked = user && !isUnlocked(game, arcade.states);
  const state = arcade.states.get(game.id);
  return `<li class="arcade-tile">
    <div class="arcade-tile-meta"><span>${html(rankLabel(game))}</span><span>${levelName(game.level)}</span></div>
    <h3><a href="${gameUrl(game)}">${html(game.title)}</a></h3>
    <p>${html(game.objective)}</p>
    <div class="arcade-tile-footer"><span>${html(arcadeFormats[game.format])}</span>
      <span>${locked ? 'Locked' : state?.mastered ? 'Mastered' : state?.phase && state.phase !== 'complete' ? 'In progress' : game.rounds.length + ' rounds'}</span>
    </div>
  </li>`;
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

export function arcadePage(model) {
  const { arcade, filters, user } = model;
  const area = Object.hasOwn(arcadeAreas, filters.get('area')) ? filters.get('area') : '';
  const selectedTrack = tracks.some(track => track.id === filters.get('track')) ? filters.get('track') : '';
  const level = arcadeLevels.includes(filters.get('level')) ? filters.get('level') : '';
  const selectedFormat = Object.hasOwn(arcadeFormats, filters.get('format')) ? filters.get('format') : '';
  const query = (filters.get('q') ?? '').trim().slice(0, 70);
  const view = arcadeGames.filter(game => (!area || game.area === area) && (!selectedTrack || game.trackId === selectedTrack) &&
    (!level || game.level === level) && (!selectedFormat || game.format === selectedFormat) &&
    (!query || (game.title + ' ' + game.objective + ' ' + rankLabel(game)).toLowerCase().includes(query.toLowerCase())));
  const counts = user ? `<div class="arcade-stats" aria-label="Arcade progress">
      <div><strong>${arcade.level}</strong><span>Level</span></div>
      <div><strong>${arcade.xp}</strong><span>XP</span></div>
      <div><strong>${arcade.skills.size}</strong><span>Demonstrated concepts</span></div>
      <div><strong>${arcade.streak}</strong><span>Day streak</span></div>
    </div>` : '';
  return `<div class="container page-shell arcade-page">
    ${learningModes('arcade')}
    <header class="arcade-hero">
      <div class="arcade-hero-main"><h1>ITVerse Arcade</h1><p class="arcade-tagline">Learn. Play. Code.</p>
        <p>Trace a program, fix a bug, or follow a packet. Every mission takes you back to the concept it teaches.</p>
        <div class="button-row">
          <a class="button button--primary" href="${arcade.resume ? gameUrl(arcade.resume) : '#missions'}">${arcade.resume ? 'Resume mission' : 'Explore missions'} <span aria-hidden="true">→</span></a>
          ${user ? '<a class="button button--secondary" href="#skill-tree">Skill tree</a>' : '<a class="button button--secondary" href="/register">Create an account</a>'}
        </div>
      </div>
      ${demoCircuit()}
    </header>
    ${counts}
    ${missionPlan(arcade, user)}
    <section id="missions" class="arcade-catalog section">
      <div class="section-heading"><h2>Find a mission</h2><span class="muted">${view.length} ${view.length === 1 ? 'mission' : 'missions'}</span></div>
      <form method="get" action="/arcade#missions" class="arcade-filters panel">
        <div><label for="arcade-area">Focus</label><select name="area" id="arcade-area">${options({ '': 'All subjects', ...arcadeAreas }, area)}</select></div>
        <div><label for="arcade-track">Course</label><select name="track" id="arcade-track">${options({ '': 'All courses',
          ...Object.fromEntries(tracks.map(track => [track.id, track.shortTitle])) }, selectedTrack)}</select></div>
        <div><label for="arcade-level">Difficulty</label><select name="level" id="arcade-level">${options({ '': 'All difficulties',
          ...Object.fromEntries(arcadeLevels.map(item => [item, levelName(item)])) }, level)}</select></div>
        <div><label for="arcade-format">Format</label><select name="format" id="arcade-format">${options({ '': 'All formats', ...arcadeFormats }, selectedFormat)}</select></div>
        <div><label for="arcade-search">Search missions</label><input name="q" id="arcade-search" type="search" value="${html(query)}" maxlength="70"></div>
        <button class="button button--secondary" type="submit">Filter</button>
      </form>
      ${view.length ? `<ul class="arcade-tiles">${view.map(game => missionTile(game, arcade, user)).join('')}</ul>`
    : '<p class="panel content-panel">No missions match these filters. <a href="/arcade#missions">Clear filters</a>.</p>'}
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
  return `<form method="post" action="${gameUrl(model.game)}#mission" class="arcade-start">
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

function playForm(model, round) {
  const { state, game } = model;
  let fields;
  if (round.kind === 'text') {
    fields = `<label for="arcade-response">Your answer</label>
      <textarea id="arcade-response" name="response" rows="4" maxlength="1500" required spellcheck="false" autocomplete="off" autocapitalize="off"></textarea>`;
  } else if (round.kind === 'choice') {
    fields = `<fieldset class="arcade-options"><legend>Choose a response</legend>${choiceOrder(round, state).map(index =>
      `<label><input type="radio" name="response" value="${index}" required><span>${html(round.choices[index])}</span></label>`).join('')}</fieldset>`;
  } else {
    const ordered = round.kind === 'order';
    const source = choiceOrder(round, state);
    const orderOptions = source.map(index => [String(index), round.choices[index]]);
    fields = `<fieldset class="arcade-slots" ${ordered ? 'data-arcade-order' : ''}><legend>${ordered ? 'Arrange the steps' : 'Match each item'}</legend>
      ${ordered ? '<p class="small muted">Use each block once. You can also move a selected block using the arrow buttons.</p>' : ''}
      ${(ordered ? round.choices : round.slots).map((slot, index) => `<div class="arcade-slot" data-arcade-slot>
        <label for="arcade-slot-${index}">${ordered ? 'Step ' + (index + 1) : html(slot)}</label>
        <div><select id="arcade-slot-${index}" name="slot-${index}" required>
          <option value="" disabled selected>Select ${ordered ? 'a block' : 'the match'}</option>
          ${orderOptions.map(([value, label]) => `<option value="${value}">${html(label)}</option>`).join('')}
        </select>${ordered ? `<span class="arcade-order-buttons" hidden data-arcade-order-buttons>
          <button type="button" data-arcade-up aria-label="Move step ${index + 1} up"${index === 0 ? ' disabled' : ''}>↑</button>
          <button type="button" data-arcade-down aria-label="Move step ${index + 1} down"${index === orderOptions.length - 1 ? ' disabled' : ''}>↓</button></span>` : ''}</div>
      </div>`).join('')}
      ${ordered ? '<pre class="arcade-assembly" aria-label="Assembled steps" data-arcade-assembly hidden></pre>' : ''}
    </fieldset>`;
  }
  return `<form method="post" action="${gameUrl(game)}#mission" class="arcade-answer">
      ${turnFields(model, 'answer')}${fields}
      <button type="submit" class="button button--primary">Check answer</button>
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
        <div class="arcade-turn-actions">${startForm(model, game.transfer && state.variant !== 'transfer' ? 'Try a new case' : 'Replay mission')}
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
        <div class="arcade-turn-actions">${state.hintOpen || state.misses >= 2 ? '' : turnButton(model, 'Get a hint', 'hint')}
          ${turnButton(model, 'Study solution', 'reveal')}</div>`}`}
      </section>
      <aside class="arcade-side panel">
        <h2>Learn the concept</h2><p><a href="${lessonUrl}">${html(lesson.title)} →</a></p>
        <p class="small muted">${html(lesson.summary)}</p>
        ${visual ? `<p><a href="/visuals/${visual.id}">Step through the lesson diagram →</a></p>` : ''}
        ${state ? `<dl class="arcade-side-stats"><div><dt>Answers checked</dt><dd>${state.attempts}</dd></div>
          <div><dt>Misses</dt><dd>${state.mistakes}</dd></div><div><dt>Hints used</dt><dd>${state.hints}</dd></div>
          <div><dt>Runs finished</dt><dd>${state.runs}</dd></div></dl>` : ''}
      </aside>
    </div>
    <script src="/arcade.js" defer></script><script src="/arcade-draft.js" defer></script><script src="/code-workspace.js" defer></script>
    ${state?.phase === 'review' && round?.scene ? '<script src="/arcade-scene.js" defer></script>' : ''}
  </div>`;
}
