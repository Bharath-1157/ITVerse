import { getLesson, getStudyLessons, getSyllabus, getTrack } from './curriculum.mjs';
import { getProtocol, projectLevels, projects, protocols, rfcReadingIndex, stagesInOrder } from './field-guides.mjs';
import { layouts, osiModel, packetSegments } from './packet-tools.mjs';
import { captureLibrary } from './capture-library.mjs';
import { escapeHtml } from './html.mjs';
import { arcadeGamePage, arcadeLeaderboard, arcadePage, learningModes } from './arcade-views.mjs';
import { gamesForLesson } from './arcade.mjs';
import { lessonVisuals, trackEvidence, visualsForLesson } from './learning-evidence.mjs';
import { cTypeModels, codeWorkspace, coverageIndex, coveragePage, visualIndex, visualPreview, walkthrough } from './study-views.mjs';

const difficultyLabels = {
  beginner: 'Beginner',
  advanced: 'Advanced',
  interview: 'Interview',
};
const challengeLabels = { ...difficultyLabels, intermediate: 'Intermediate' };

const pageTitles = {
  home: 'Your complete IT learning universe',
  learn: 'Learning paths',
  protocols: 'Network protocol field guide',
  standards: 'RFC study index',
  'osi-tool': 'Interactive OSI walkthrough',
  mentor: 'ITVerse Mentor',
  captures: 'Packet capture library',
  configurations: 'Network configuration library',
  'visual-index': 'Visual walkthroughs',
  'coverage-index': 'Curriculum coverage',
  practice: 'Programming projects',
  arcade: 'ITVerse Arcade',
  'arcade-leaderboard': 'Arcade leaderboard',
  dashboard: 'Dashboard',
  login: 'Log in',
  register: 'Create an account',
  profile: 'Your account',
  privacy: 'Privacy',
  'not-found': 'Page missing',
  error: 'Something went wrong',
};

function trackUrl(track) {
  return '/tracks/' + encodeURIComponent(track.id);
}

function lessonUrl(lesson) {
  return '/lessons/' + encodeURIComponent(lesson.id);
}

function protocolUrl(guide) {
  return '/protocols/' + encodeURIComponent(guide.id);
}

function projectUrl(project) {
  return '/practice/' + encodeURIComponent(project.id);
}

function projectLevelName(level) {
  return level[0].toUpperCase() + level.slice(1);
}

function externalUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' ? parsed.href : '#';
  } catch {
    return '#';
  }
}

function paragraphs(text) {
  return String(text ?? '').trim().split(/\n\s*\n/u)
    .filter(Boolean).map((paragraph) => '<p>' + escapeHtml(paragraph) + '</p>').join('');
}

function csrf(model) {
  return '<input type="hidden" name="_csrf" value="' + escapeHtml(model.csrfToken) + '">';
}

function postButton(model, action, label, style = 'secondary') {
  return `<form method="post" action="${escapeHtml(action)}">${csrf(model)}
    <button class="button button--${style}" type="submit">${escapeHtml(label)}</button>
  </form>`;
}

function arrow() {
  return '<span aria-hidden="true">↗</span>';
}

function trackIcon(track) {
  const marks = {
    'c-developer': 'C', 'cpp-developer': 'C++', 'java-developer': 'Jv',
    'python-developer': 'Py', 'javascript-developer': 'JS', 'typescript-developer': 'TS',
    'html-developer': 'HT', 'css-developer': 'CSS', 'sql-developer': 'SQL',
    'bash-scripting': '$', 'go-developer': 'Go', 'rust-developer': 'Rs',
  };
  const network = track.icon === 'network';
  return `<span class="track-icon ${network ? 'track-icon--network' : ''}" aria-hidden="true">${network ? '⌬' : escapeHtml(marks[track.id] ?? '</>')}</span>`;
}

function brand() {
  return '<a class="brand" href="/" aria-label="ITVerse home"><span class="brand-mark" aria-hidden="true">›</span><span>IT<span class="brand-accent">Verse</span></span></a>';
}

function siteHeader(page, model) {
  const isLearning = ['learn', 'track', 'lesson', 'quiz', 'result'].includes(page);
  return `<header class="site-header">
    <div class="site-header-inner container">
      ${brand()}
      <nav class="site-links" aria-label="Main navigation">
        <a href="/learn"${isLearning ? ' data-active' : ''}${page === 'learn' ? ' aria-current="page"' : ''}>Learn</a>
        <a href="/visuals"${['visual-index', 'visual'].includes(page) ? ' data-active' : ''}${page === 'visual-index' ? ' aria-current="page"' : ''}>Visuals</a>
        <a href="/protocols"${['protocols', 'protocol'].includes(page) ? ' data-active' : ''}${page === 'protocols' ? ' aria-current="page"' : ''}>Networking</a>
        <a href="/practice"${['practice', 'project'].includes(page) ? ' data-active' : ''}${page === 'practice' ? ' aria-current="page"' : ''}>Projects</a>
        <a href="/arcade"${page.startsWith('arcade') ? ' data-active' : ''}${page === 'arcade' ? ' aria-current="page"' : ''}>Arcade</a>
        ${model.mentorAvailable ? `<a href="/mentor"${page === 'mentor' ? ' data-active aria-current="page"' : ''}>Mentor</a>` : ''}
        ${model.user ? `<a href="/dashboard"${page === 'dashboard' ? ' data-active aria-current="page"' : ''}>Dashboard</a>` : ''}
      </nav>
      <div class="site-actions">
        <button class="theme-button" hidden type="button" aria-label="Switch to light mode"><span aria-hidden="true">☀</span></button>
        ${model.user
          ? `<a class="button button--secondary button--small" href="/profile"${page === 'profile' ? ' aria-current="page"' : ''}>Account</a>`
          : '<a class="login-link" href="/login">Log in</a><a class="button button--primary button--small header-join" href="/register">Join ITVerse</a>'}
      </div>
    </div>
  </header>`;
}

function siteFooter() {
  return `<footer class="site-footer">
    <div class="container site-footer-inner">
      ${brand()}
      <p>An open source project for people learning IT.</p>
      <div class="footer-links"><a href="/coverage">Curriculum coverage</a><a href="/mentor">Mentor</a><a href="/privacy">Privacy</a><a href="https://github.com/Bharath-1157/ITVerse">ITVerse on GitHub ${arrow()}</a></div>
    </div>
  </footer>`;
}

function alerts(model) {
  return `${model.error ? `<div class="notice notice--error" role="alert">${escapeHtml(model.error)}</div>` : ''}
    ${model.message ? `<div class="notice" role="status">${escapeHtml(model.message)}</div>` : ''}`;
}

function trackCards(tracks, learning) {
  return `<div class="track-grid">${tracks.map((track) => {
    const total = track.lessons.length;
    const modules = getSyllabus(track.id).modules.length;
    const completed = learning && track.lessons.filter((lesson) => learning.completed.includes(lesson.id)).length;
    return `<article class="track-card panel">
      <div class="track-card-top">${trackIcon(track)}
        <span class="muted small">${total} published lessons</span>
      </div>
      <h3><a href="${trackUrl(track)}">${escapeHtml(track.title)}</a></h3>
      <p>${escapeHtml(track.description)}</p>
      ${learning ? progressBar(completed, total, track.title) : ''}
      <div class="track-card-footer"><span class="muted small">${modules} syllabus modules</span><a class="text-link" href="${trackUrl(track)}">View syllabus →</a></div>
    </article>`;
  }).join('')}</div>`;
}

function featuredTracks(tracks) {
  return ['c-developer', 'networking-engineer'].map(id => tracks.find(track => track.id === id)).filter(Boolean);
}

function home(model) {
  const featured = featuredTracks(model.tracks);
  const more = model.tracks.filter(track => !featured.includes(track));
  const preview = lessonVisuals.find(visual => visual.lessonId === 'c-pointer-address-walk') ?? lessonVisuals[0];
  return `<section class="hero">
    <div class="container hero-inner">
      <div class="hero-copy">
        ${alerts(model)}
        <p class="eyebrow">Programming and network engineering</p>
        <h1>See how <span>systems work.</span></h1>
        <p class="lede">Trace a program from source to memory. Follow a packet across a network. Then use what you learned in a project, a lab, or a quiz.</p>
        <div class="button-row">
          <a class="button button--primary" href="${model.user ? '/dashboard' : '/learn'}">${model.user ? 'Open dashboard' : 'Explore courses'} →</a>
          <a class="button button--secondary" href="/visuals">Try a walkthrough</a>
        </div>
        <ul class="hero-metrics" aria-label="Curriculum at a glance">
          <li><strong>${model.tracks.length}</strong> learning paths</li>
          <li><strong>${model.tracks.reduce((total, track) => total + track.lessons.length, 0)}</strong> published lessons</li>
        </ul>
      </div>
      ${preview ? visualPreview(preview) : ''}
    </div>
  </section>
  <section class="container section section--last">
    <div class="section-heading"><h2>Choose a place to start</h2><a class="text-link" href="/learn">All paths →</a></div>
    ${trackCards(featured)}
    ${more.length ? `<nav class="path-links" aria-label="Other programming languages">
      ${more.map(track => `<a href="${trackUrl(track)}">${escapeHtml(track.shortTitle)}</a>`).join('')}
    </nav>` : ''}
    <div class="home-study-links"><a class="panel" href="/captures"><strong>Analyze real traffic</strong><span>Wireshark captures and validated network labs →</span></a>
      <a class="panel" href="/practice"><strong>Build something</strong><span>Runnable projects by course and level →</span></a>
      <a class="panel" href="/coverage"><strong>Inspect the curriculum</strong><span>Concepts taught and work still planned →</span></a></div>
  </section>`;
}

function progressBar(value, total, label) {
  return `<div class="progress-block">
    <progress aria-label="${escapeHtml(label)}" value="${escapeHtml(value)}" max="${escapeHtml(total || 1)}"></progress>
    <span class="small muted">${escapeHtml(value)} of ${escapeHtml(total)} complete</span>
  </div>`;
}

function lessonDuration(lesson) {
  return lesson.minutes + ' min' + (lesson.timing ? ' with practice' : '');
}

function lessonRows(lessons, completed) {
  return `<ul class="curriculum-list">${lessons.map(lesson => `<li>
    <a class="curriculum-row" href="${lessonUrl(lesson)}">
      <span><strong>${escapeHtml(lesson.title)}</strong><span class="row-description">${escapeHtml(lesson.summary)}</span></span>
      <span class="curriculum-meta">${completed.includes(lesson.id) ? '<span class="success-text">Complete</span>' : ''}<span>${lessonDuration(lesson)}</span><span aria-hidden="true">→</span></span>
    </a>
  </li>`).join('')}</ul>`;
}

function moduleStatus(module) {
  const total = module.lessonIds.length;
  return total ? `<span class="module-state module-state--published">${total} published ${total === 1 ? 'lesson' : 'lessons'}</span>` :
    '<span class="module-state">Planned</span>';
}

function searchResults(model) {
  const { courses, lessons, modules, guides, visuals, query } = model.catalog;
  if (courses.length + lessons.length + modules.length + guides.length + visuals.length === 0) {
    return `<div class="panel content-panel"><h2>No matches</h2><p>Try another topic or <a href="/learn">view every path</a>.</p></div>`;
  }
  return `<div class="catalog-results" aria-label="Results for ${escapeHtml(query)}">
    ${guides.length ? `<section><h2>Protocol field guides</h2>${guideLinks(guides)}</section>` : ''}
    ${visuals.length ? `<section><h2>Visual walkthroughs</h2><ul class="visual-card-grid">
      ${visuals.map(visual => `<li class="panel"><a href="/visuals/${visual.id}"><strong>${escapeHtml(visual.title)}</strong><span>${escapeHtml(visual.summary)}</span></a></li>`).join('')}
    </ul></section>` : ''}
    ${lessons.length ? `<section><h2>Published lessons</h2>
      <ul class="activity-list results-stack">${lessons.map(({ track, lesson }) => `<li class="panel">
        <a href="${lessonUrl(lesson)}"><small>${escapeHtml(track.shortTitle)} · ${lessonDuration(lesson)}</small><strong>${escapeHtml(lesson.title)}</strong></a>
      </li>`).join('')}</ul></section>` : ''}
    ${modules.length ? `<section><h2>Syllabus modules</h2>
      <ul class="activity-list results-stack">${modules.map(({ track, module }) => `<li class="panel">
        <a href="${trackUrl(track)}#module-${escapeHtml(module.id)}"><small>${escapeHtml(module.group ?? track.shortTitle)}</small><strong>${escapeHtml(module.title)}</strong>${moduleStatus(module)}</a>
      </li>`).join('')}</ul></section>` : ''}
    ${courses.length ? `<section><h2>Learning paths</h2>${trackCards(courses, model.learning)}</section>` : ''}
  </div>`;
}

function learn(model) {
  const { courses, query, area, availableCourses, selectedCourse } = model.catalog;
  const programming = courses.filter(track => track.icon !== 'network');
  const networking = courses.filter(track => track.icon === 'network');
  return `<div class="container page-shell">
    ${learningModes(model.learningMode)}
    <div class="page-head catalog-head">
      <h1>Curriculum</h1><p class="lede">Search for a concept or choose a path. Each syllabus shows published lessons and topics planned for later.</p>
      ${alerts(model)}
      <form class="catalog-search" action="/learn" method="get" role="search">
        <input type="hidden" name="mode" value="${escapeHtml(model.learningMode)}">
        ${area === 'all' ? '' : `<input type="hidden" name="area" value="${area}">`}
        <div class="catalog-fields">
          <label for="catalog-query">Search lessons and topics<input id="catalog-query" name="q" type="search" value="${escapeHtml(query)}" placeholder="Try pointers, VLANs, or TCP" maxlength="80"></label>
          <label for="catalog-track">Course<select id="catalog-track" name="track"><option value="">All courses</option>
            ${availableCourses.map(track => `<option value="${escapeHtml(track.id)}"${selectedCourse?.id === track.id ? ' selected' : ''}>${escapeHtml(track.shortTitle)}</option>`).join('')}</select></label>
          <button class="button button--primary" type="submit">Search</button>
        </div>
      </form>
    </div>
    <nav class="catalog-tabs" aria-label="Curriculum areas">
      ${[['all', 'All paths'], ['programming', 'Programming'], ['networking', 'Networking']].map(([id, label]) => {
        const params = new URLSearchParams();
        params.set('mode', model.learningMode);
        if (id !== 'all') params.set('area', id);
        if (query) params.set('q', query);
        if (selectedCourse && (id === 'all' || (id === 'networking') === (selectedCourse.icon === 'network'))) {
          params.set('track', selectedCourse.id);
        }
        return `<a href="/learn${params.size ? '?' + escapeHtml(params.toString()) : ''}"${area === id ? ' aria-current="page"' : ''}>${label}</a>`;
      }).join('')}
    </nav>
    ${model.learningMode === 'combined' ? `<div class="panel arcade-learn-callout">
      <div><strong>Learn and play</strong><p>Read a lesson, then play a mission about the same concept.</p></div>
      <a class="button button--secondary" href="/arcade${selectedCourse ? '?track=' + selectedCourse.id : ''}#missions">Browse Arcade missions →</a>
    </div>` : ''}
    ${query ? searchResults(model) : `
      ${programming.length ? `<section aria-labelledby="programming-paths"><div class="section-heading">
        <h2 id="programming-paths">Programming and development</h2></div>${trackCards(programming, model.learning)}
      </section>` : ''}
      ${networking.length ? `<section class="${programming.length ? 'section' : ''}" aria-labelledby="networking-paths"><div class="section-heading">
        <h2 id="networking-paths">Networking</h2></div>${trackCards(networking, model.learning)}
      </section>` : ''}`}
  </div>`;
}

function groupedModules(track) {
  const sections = new Map();
  for (const module of getSyllabus(track.id).modules) {
    const title = module.group ?? 'Course modules';
    if (!sections.has(title)) sections.set(title, []);
    sections.get(title).push(module);
  }
  return [...sections.entries()];
}

function groupAnchor(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/u, '');
}

function syllabusModule(module, completed) {
  const lessons = module.lessonIds.map(getLesson);
  return `<section class="panel syllabus-module" id="module-${escapeHtml(module.id)}">
    <div class="module-heading"><h3>${escapeHtml(module.title)}</h3>${moduleStatus(module)}</div>
    <p>${escapeHtml(module.summary)}</p>
    ${lessons.length ? lessonRows(lessons, completed) : ''}
    <details class="module-scope">
      <summary>Topics and source references</summary>
      <ul class="scope-list">${module.topics.map(topic => `<li>${escapeHtml(topic)}</li>`).join('')}</ul>
      <ul class="reference-links">${module.references.map(referenceItem).join('')}</ul>
    </details>
  </section>`;
}

function combinedCourseProgress(lessons, completed, arcade) {
  if (!arcade || arcade.mode === 'traditional' || !lessons.some(lesson => gamesForLesson(lesson.id).length)) return '';
  const evidence = new Set([...completed, ...arcade.skills]);
  const covered = lessons.filter(lesson => evidence.has(lesson.id)).length;
  return `<div class="combined-progress">${progressBar(covered, lessons.length, 'Combined course progress')}
    <p class="small muted">Completed lessons and fresh Arcade evidence each count toward the same course total.</p></div>`;
}

function trackPage(model) {
  const { track } = model;
  const completed = model.learning?.completed ?? [];
  const lessons = getStudyLessons(track.id);
  const publishedCompleted = lessons.filter(lesson => completed.includes(lesson.id)).length;
  const firstIncomplete = lessons.find(lesson => !completed.includes(lesson.id));
  const next = firstIncomplete ?? lessons[0];
  const modules = getSyllabus(track.id).modules;
  const trackProjects = projects.filter(item => item.trackId === track.id);
  const groups = groupedModules(track);
  const evidence = trackEvidence(track.id);
  const arcadeCount = lessons.filter(lesson => gamesForLesson(lesson.id).length).length;
  const gameConcepts = lessons.filter(lesson => model.arcade?.skills.has(lesson.id)).length;
  const planned = modules.filter(module => !module.lessonIds.length).length;
  return `<div class="container page-shell">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/learn">Learning paths</a><span> / </span><span aria-current="page">${escapeHtml(track.title)}</span></nav>
    <div class="course-overview panel">
      <div class="page-head">${trackIcon(track)}
        <h1>${escapeHtml(track.title)}</h1>
        <p class="lede">${escapeHtml(track.description)}</p>
        ${alerts(model)}
        <div class="button-row">
          <a class="button button--primary" href="${lessonUrl(next)}">${publishedCompleted === 0 ? 'Start learning' : firstIncomplete ? 'Continue learning' : 'Revisit lessons'} →</a>
          ${trackProjects.length ? `<a class="button button--secondary" href="/practice?track=${track.id}">Browse projects (${trackProjects.length})</a>` : '<a class="button button--secondary" href="/protocols">Protocol field guide</a><a class="text-link" href="/tools/osi">Interactive OSI walkthrough →</a>'}
          ${evidence ? `<a class="text-link" href="/tracks/${track.id}/coverage">Concept checklist →</a>` : ''}
          ${arcadeCount ? `<a class="text-link" href="/arcade?track=${track.id}#missions">Play course missions →</a>` : ''}
        </div>
      </div>
      <div class="course-metrics">
        <div><strong>${track.lessons.length}</strong><span>Published lessons</span></div>
        <div><strong>${modules.length}</strong><span>Modules in syllabus</span></div>
        ${evidence ? `<div><strong>${evidence.written} / ${evidence.identified}</strong><span>Tracked concepts with lessons</span></div>` : ''}
        ${planned ? `<div><strong>${planned}</strong><span>Modules with no published lessons yet</span></div>` : ''}
      </div>
      ${model.learning ? progressBar(publishedCompleted, track.lessons.length, 'Published lesson progress') : ''}
      ${combinedCourseProgress(lessons, completed, model.arcade)}
      ${model.arcade && arcadeCount ? `<p class="small muted">Arcade concepts demonstrated ${gameConcepts} / ${arcadeCount}</p>` : ''}
    </div>
    <div class="syllabus-layout section">
      <nav class="outline-nav panel" aria-label="Syllabus contents">
        <strong>Syllabus contents</strong>
        <ul>${groups.length > 1 ? groups.map(([name]) => `<li><a href="#${groupAnchor(name)}">${escapeHtml(name)}</a></li>`).join('') :
          modules.map(module => `<li><a href="#module-${escapeHtml(module.id)}">${escapeHtml(module.title)}</a></li>`).join('')}</ul>
      </nav>
      <div class="syllabus-sections">
        ${groups.map(([name, entries]) => `<section class="syllabus-group" id="${groupAnchor(name)}">
          <h2>${escapeHtml(name)}</h2>${entries.map(module => syllabusModule(module, completed)).join('')}
        </section>`).join('')}
      </div>
    </div>
  </div>`;
}

function lessonBreadcrumbs(track, lesson, extra) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">
    <a href="/learn">Learning paths</a><span> / </span><a href="${trackUrl(track)}">${escapeHtml(track.title)}</a><span> / </span>
    ${extra ? `<a href="${lessonUrl(lesson)}">${escapeHtml(lesson.title)}</a><span> / </span><span aria-current="page">${escapeHtml(extra)}</span>` : `<span aria-current="page">${escapeHtml(lesson.title)}</span>`}
  </nav>`;
}

function difficultyLinks(lesson, current, questionList) {
  const available = new Set((questionList ?? []).map((question) => question.difficulty));
  return `<div class="button-row difficulty-links">${Object.entries(difficultyLabels).map(([level, label]) => {
    if (!available.has(level) && available.size) return '';
    return `<a class="button button--${current === level ? 'primary' : 'secondary'} button--small"
      href="${lessonUrl(lesson)}/quiz?difficulty=${level}"${current === level ? ' aria-current="page"' : ''}>${label}</a>`;
  }).join('')}</div>`;
}

function referenceItem(reference) {
  const metadata = [reference.organization, reference.status, reference.published,
    reference.accessed && 'Accessed ' + reference.accessed].filter(Boolean).join(' · ');
  return `<li><a href="${escapeHtml(externalUrl(reference.url))}">${escapeHtml(reference.title)} ${arrow()}</a>
    ${metadata ? `<span class="small muted reference-meta">${escapeHtml(metadata)}</span>` : ''}
    ${reference.authority ? `<span class="small muted reference-meta">${escapeHtml(reference.authority)}</span>` : ''}
  </li>`;
}

function switchLab() {
  return `<section class="lesson-practice panel content-panel switch-lab" id="switch-lab" data-switch-lab>
    <h2>Trace a frame through the switch</h2>
    <p>Ports 1–3 are in VLAN 10. Port 4 is in VLAN 20. Step through four frames and watch the forwarding database change.</p>
    <ol class="switch-ports" aria-label="Switch ports and VLANs">
      <li data-port="1"><strong>Port 1</strong><span>A · VLAN 10</span><small data-port-state></small></li>
      <li data-port="2"><strong>Port 2</strong><span>B · VLAN 10</span><small data-port-state></small></li>
      <li data-port="3"><strong>Port 3</strong><span>C · VLAN 10</span><small data-port-state></small></li>
      <li data-port="4"><strong>Port 4</strong><span>D · VLAN 20</span><small data-port-state></small></li>
    </ol>
    <div data-switch-controls hidden>
      <p data-switch-message role="status">The forwarding database is empty.</p>
      <div class="button-row">
        <button type="button" class="button button--secondary button--small" data-switch-back>Previous frame</button>
        <button type="button" class="button button--primary button--small" data-switch-next>Send next frame</button>
        <button type="button" class="button button--secondary button--small" data-switch-reset>Reset</button>
      </div>
      <table class="switch-table"><caption>Learned forwarding entries</caption>
        <thead><tr><th scope="col">VLAN</th><th scope="col">Device MAC</th><th scope="col">Port</th></tr></thead>
        <tbody data-switch-fdb></tbody>
      </table>
    </div>
    <details class="module-scope"><summary>Read the complete trace</summary>
      <ol class="scope-list">
        <li>A sends to B in VLAN 10. The switch learns A on port 1 and floods the unknown destination to ports 2 and 3 only.</li>
        <li>B replies to A. The switch learns B on port 2, finds A in the VLAN 10 forwarding database, and forwards to port 1 only.</li>
        <li>A sends to B again. B is now a known destination in VLAN 10, so the switch sends to port 2 only.</li>
        <li>D broadcasts on VLAN 20. The switch learns D on port 4, but no other port shares VLAN 20, so there is no egress.</li>
      </ol>
    </details>
    <script src="/switch-lab.js" defer></script>
  </section>`;
}

function lessonPage(model) {
  const { lesson, track, learning } = model;
  const baseUrl = lessonUrl(lesson);
  const lessons = getStudyLessons(track.id);
  const index = lessons.indexOf(lesson);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const completed = learning?.completed.includes(lesson.id);
  const bookmarked = learning?.bookmarks.includes(lesson.id);
  const module = getSyllabus(track.id).modules.find(entry => entry.lessonIds.includes(lesson.id));
  const isSwitchLesson = lesson.id === 'network-switch-forwarding';
  const relatedGuides = protocols.filter(guide => guide.lessonIds.includes(lesson.id));
  const relatedCaptures = captureLibrary.filter(entry => entry.lesson === lesson.id);
  const relatedProjects = projects.filter(item => lesson.projectIds?.includes(item.id));
  const arcade = gamesForLesson(lesson.id);
  const visuals = visualsForLesson(lesson.id);
  return `<div class="container page-shell lesson-page">
    ${lessonBreadcrumbs(track, lesson)}
    <div class="lesson-layout">
      <article class="lesson-article">
        <header class="page-head lesson-head">
          <p class="eyebrow">Lesson ${index + 1} of ${track.lessons.length} <span aria-hidden="true">·</span> ${lessonDuration(lesson)}${lesson.level ? ' · ' + escapeHtml(lesson.level) : ''}</p>
          <h1>${escapeHtml(lesson.title)}</h1>
          <p class="lede">${escapeHtml(lesson.summary)}</p>
          ${lesson.timing ? `<p class="small muted lesson-timing">About ${lesson.timing.study} min to read and trace, plus ${lesson.timing.practice} min for hands-on practice. Initial setup, optional extensions, and the quiz are separate.</p>` : ''}
          ${alerts(model)}
          ${model.user ? `<div class="button-row">
            ${completed ? '<span class="status success-text">✓ Lesson complete</span>' : postButton(model, baseUrl + '/complete', 'Mark complete')}
            ${postButton(model, baseUrl + '/bookmark', bookmarked ? 'Remove bookmark' : 'Bookmark lesson')}
          </div>` : ''}
          <nav class="lesson-jumps" aria-label="Lesson actions">
            ${visuals.length ? `<a href="#${visuals[0].id}">Walkthrough</a>` : ''}
            <a href="#practice">Practice</a><a href="#assessment">Quiz</a>
            ${arcade.length ? '<a href="#arcade-practice">Arcade</a>' : ''}
            <a href="/mentor?lesson=${lesson.id}">Study with Mentor</a>
          </nav>
        </header>
        ${lesson.objectives ? `<section class="panel content-panel lesson-objectives">
          <h2>What you’ll be able to do</h2>
          <ul class="scope-list">${lesson.objectives.map(objective => `<li>${escapeHtml(objective)}</li>`).join('')}</ul>
          ${lesson.prerequisites.length ? `<p><strong>Before starting</strong></p><ul class="scope-list">
            ${lesson.prerequisites.map(getLesson).map(prerequisite => `<li><a href="${lessonUrl(prerequisite)}">${escapeHtml(prerequisite.title)}</a></li>`).join('')}
          </ul>` : ''}
          ${lesson.relatedLessonIds ? `<p><strong>Related lessons</strong></p><ul class="scope-list">
            ${lesson.relatedLessonIds.map(getLesson).map(related => `<li><a href="${lessonUrl(related)}">${escapeHtml(related.title)}</a></li>`).join('')}
          </ul>` : ''}
        </section>` : ''}
        <details class="lesson-index panel" open><summary>In this lesson</summary>
          <ul>${visuals.map(visual => `<li><a href="#${visual.id}">${escapeHtml(visual.title)}</a></li>`).join('')}
            ${lesson.body.map((section, sectionIndex) => `<li><a href="#section-${sectionIndex + 1}">${escapeHtml(section.title)}</a></li>`).join('')}
            ${lesson.id === 'c-types-conversions' ? '<li><a href="#type-models">Compare C data models</a></li>' : ''}
            ${isSwitchLesson ? '<li><a href="#switch-lab">Trace a frame through the switch</a></li>' : ''}
            <li><a href="#practice">Practice exercise</a></li>
          </ul>
        </details>
        ${visuals.map(walkthrough).join('')}
        ${lesson.body.map((section, sectionIndex) => `${lesson.id === 'c-types-conversions' && section.example?.filename === 'type_model.c' ? cTypeModels() : ''}
        <section class="lesson-section" id="section-${sectionIndex + 1}">
          <h2>${escapeHtml(section.title)}</h2>
          ${paragraphs(section.text)}
          ${section.code ? codeWorkspace(section, track, 'code-' + (sectionIndex + 1)) : ''}
        </section>`).join('')}
        ${lesson.flow ? `<section class="lesson-section panel content-panel"><h2>${escapeHtml(lesson.flow.title)}</h2>
          <ol class="learning-flow">${lesson.flow.steps.map(step => `<li><strong>${escapeHtml(step.label)}</strong><span>${escapeHtml(step.detail)}</span></li>`).join('')}</ol>
        </section>` : ''}
        ${isSwitchLesson ? switchLab() : ''}
        <section class="panel content-panel lesson-practice" id="practice"><h2>Try it yourself</h2>${paragraphs(lesson.exercise)}
          ${lesson.challenges ? `<div class="chapter-challenges">${lesson.challenges.map(challenge => `<section class="chapter-challenge">
            <p class="small muted">${challengeLabels[challenge.level]}</p><h3>${escapeHtml(challenge.title)}</h3>
            ${paragraphs(challenge.prompt)}
            <details class="chapter-solution"><summary>Worked solution</summary>${paragraphs(challenge.solution)}</details>
          </section>`).join('')}</div>` : ''}</section>
        ${arcade.length ? `<section class="panel content-panel lesson-practice arcade-lesson-link" id="arcade-practice">
          <h2>Play this concept in Arcade</h2><ul class="lesson-mission-list">${arcade.map(game =>
            `<li><a href="/arcade/${game.id}"><strong>${escapeHtml(game.title)}</strong>
              <span>${game.level[0].toUpperCase() + game.level.slice(1)} · ${game.challenge?.execution === 'browser' ?
    'Runs in browser' : game.challenge?.execution === 'local' ? 'Download and run' : game.rounds.length + ' rounds'}</span>
              <b aria-hidden="true">↗</b></a></li>`).join('')}</ul></section>` : ''}
        ${relatedProjects.length ? `<section class="panel content-panel lesson-practice"><h2>Apply it in a project</h2>
          <ul class="reference-links">${relatedProjects.map(project => `<li><a href="/practice/${project.id}">${escapeHtml(project.title)} →</a></li>`).join('')}</ul></section>` : ''}
        ${lesson.id === 'network-ospf' ? `<section class="panel content-panel lesson-practice">
          <h2>Inspect an OSPF Hello capture</h2>
          <p>Open the two sample packets in Wireshark with the <code>ospf</code> display filter. Compare the router IDs, area, Hello interval, and neighbor list on both packets.</p>
          <div class="button-row">
            <a class="button button--secondary" href="/labs/ospf/hello-sample.pcap" download>Download sample capture</a>
            <a href="https://github.com/Bharath-1157/ITVerse/tree/main/networking-labs/ospf-basics">Open the FRRouting lab ${arrow()}</a>
          </div>
        </section>` : ''}
        ${lesson.references.length ? `<section class="lesson-section references">
          <h2>References</h2><ul>${lesson.references.map(referenceItem).join('')}</ul>
        </section>` : ''}
        ${relatedGuides.length ? `<section class="section"><h2>Read the packet and CLI guides</h2>${guideLinks(relatedGuides)}</section>` : ''}
        ${relatedCaptures.map(entry => `<p><a class="button button--secondary" href="/captures#${entry.id}">Open the verified capture and Wireshark walkthrough →</a></p>`).join('')}
        ${lesson.revisionNotes ? `<details class="module-scope"><summary>Revision notes</summary><p>${escapeHtml(lesson.revisionNotes)}</p></details>` : ''}
        <section class="panel content-panel lesson-practice" id="assessment">
          <h2>Check your understanding</h2>
          ${model.user ? difficultyLinks(lesson, null, lesson.questions) : '<p><a href="/login">Log in</a> or <a href="/register">create an account</a> to take a quiz and save your results.</p>'}
        </section>
        ${model.user ? `<section class="panel content-panel lesson-practice">
          <h2>Personal notes</h2>
          <form method="post" action="${baseUrl}/note" class="stack-form">${csrf(model)}
            <label for="note">Your notes for this lesson</label>
            <textarea id="note" name="body" rows="5" maxlength="4000">${escapeHtml(learning?.notes[lesson.id] ?? '')}</textarea>
            <button class="button button--secondary" type="submit">Save note</button>
          </form>
        </section>` : ''}
        <nav class="lesson-pagination" aria-label="Lesson navigation">
          ${previous ? `<a href="${lessonUrl(previous)}"><span>← Previous</span> ${escapeHtml(previous.title)}</a>` : ''}
          ${next ? `<a class="pagination-next" href="${lessonUrl(next)}"><span>Next →</span> ${escapeHtml(next.title)}</a>` : ''}
        </nav>
      </article>
      <aside class="lesson-sidebar panel">
        <nav aria-label="Curriculum">
          <a class="lesson-sidebar-title" href="${trackUrl(track)}">${escapeHtml(track.title)}</a>
          <p class="current-module">${escapeHtml(module.title)}</p>
          <ol>${module.lessonIds.map(getLesson).map((item) => `<li><a href="${lessonUrl(item)}"${item.id === lesson.id ? ' aria-current="page"' : ''}>${escapeHtml(item.title)}
            ${learning?.completed.includes(item.id) ? '<span class="success-text" aria-label="Complete">✓</span>' : ''}</a></li>`).join('')}</ol>
          <a class="syllabus-link" href="${trackUrl(track)}#module-${escapeHtml(module.id)}">See the full syllabus →</a>
        </nav>
      </aside>
    </div>
  </div>`;
}

function quizPage(model) {
  const { lesson, track, questions, difficulty } = model;
  return `<div class="container narrow page-shell">
    ${lessonBreadcrumbs(track, lesson, 'Quiz')}
    <div class="page-head">
      <h1>${escapeHtml(lesson.title)} quiz</h1>
      ${alerts(model)}
      ${difficultyLinks(lesson, difficulty)}
    </div>
    <form class="quiz-form" data-study-quiz method="post" action="${lessonUrl(lesson)}/quiz">
      ${csrf(model)}<input type="hidden" name="difficulty" value="${escapeHtml(difficulty)}">
      ${questions.length ? `<section class="quiz-progress panel" data-quiz-progress hidden>
        <span data-quiz-count role="status"></span><progress value="0" max="${questions.length}" aria-label="Questions answered"></progress>
      </section>` : ''}
      ${questions.map((question, index) => `<fieldset class="panel quiz-question" data-study-question>
        <legend><span class="quiz-step-number">${index + 1}.</span> ${escapeHtml(question.prompt)}</legend>
        ${question.type === 'multi-select' ? '<p class="small muted">Select all that apply.</p>' : ''}
        ${question.options.map((option, index) => `<label class="quiz-option">
          ${question.type === 'multi-select'
            ? `<input type="checkbox" name="${escapeHtml(question.id)}--${index}" value="1">`
            : `<input type="radio" name="${escapeHtml(question.id)}" value="${index}" required>`}
          <span>${escapeHtml(option)}</span>
        </label>`).join('')}
      </fieldset>`).join('')}
      ${questions.length ? '<button class="button button--primary" type="submit">Submit answers →</button>' : '<p class="muted">There are no questions at this level.</p>'}
    </form>
  </div>`;
}

function resultPage(model) {
  const { lesson, track, result, difficulty } = model;
  return `<div class="container narrow page-shell">
    ${lessonBreadcrumbs(track, lesson, 'Quiz results')}
    <div class="page-head">
      <p class="eyebrow">${escapeHtml(difficultyLabels[difficulty])} quiz</p>
      <h1>${escapeHtml(lesson.title)} results</h1>
      ${alerts(model)}
    </div>
    <section class="panel content-panel">
      <h2>Score</h2>
      <p class="score-display">${escapeHtml(result.score)} <span>/ ${escapeHtml(result.maxScore)}</span></p>
      <div class="button-row">
        <a class="button button--primary" href="${lessonUrl(lesson)}/quiz?difficulty=${escapeHtml(difficulty)}">Retake quiz</a>
        <a class="button button--secondary" href="/dashboard">View dashboard ${arrow()}</a>
      </div>
    </section>
    <section class="section">
      <h2>Answer review</h2>
      <ol class="results-list">${result.feedback.map((item) => `<li class="panel content-panel">
        <p class="${item.passed ? 'success-text' : 'error-text'} small">${item.passed ? 'Correct' : 'Needs review'}</p>
        <h3>${escapeHtml(item.prompt)}</h3>
        <p><strong>Your answer:</strong> ${escapeHtml(item.selected)}</p>
        ${item.passed ? '' : `<p><strong>Correct answer:</strong> ${escapeHtml(item.correct)}</p>`}
        <p>${escapeHtml(item.explanation)}</p>
      </li>`).join('')}</ol>
    </section>
  </div>`;
}

function displayDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const label = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(date);
  return `<time datetime="${date.toISOString()}">${escapeHtml(label)}</time>`;
}

function displaySkill(skill) {
  return String(skill).replace(/[-_]/g, ' ').replace(/^./u, (first) => first.toUpperCase());
}

function dashboard(model) {
  const { user, learning, recommendation, readiness = [], streak, tracks, arcade } = model;
  const currentTrack = tracks.find((track) => track.id === learning.goal);
  const lessons = new Map(tracks.flatMap((track) => track.lessons.map((lesson) => [lesson.id, lesson])));
  const resumeLesson = lessons.get(learning.resumeLessonId);
  const attemptRows = learning.attempts.slice(0, 8).map((attempt) => {
    const lesson = lessons.get(attempt.lessonId);
    return `<li class="activity-row">
      <span>${lesson ? `<a href="${lessonUrl(lesson)}">${escapeHtml(lesson.title)}</a>` : 'Archived lesson'}<span class="row-description">${escapeHtml(difficultyLabels[attempt.difficulty])} · ${displayDate(attempt.createdAt)}</span></span>
      <strong>${escapeHtml(attempt.score)} / ${escapeHtml(attempt.maxScore)}</strong>
    </li>`;
  }).join('');
  const savedLessons = learning.bookmarks.map((id) => lessons.get(id)).filter(Boolean);
  const notedLessons = Object.entries(learning.notes).filter(([id, value]) => value && lessons.has(id));
  return `<div class="container page-shell">
    <header class="page-head dashboard-banner panel">
      <p class="eyebrow">Your learning</p><h1>Welcome, ${escapeHtml(user.name)}</h1>${alerts(model)}
      ${currentTrack ? `<p class="lede">${escapeHtml(currentTrack.title)}</p>
        ${progressBar(currentTrack.lessons.filter(lesson => learning.completed.includes(lesson.id)).length,
          currentTrack.lessons.length, currentTrack.title + ' lesson progress')}
        ${combinedCourseProgress(currentTrack.lessons, learning.completed, arcade)}` : ''}
      <div class="button-row">
        ${arcade?.mode === 'arcade' ? `<a class="button button--primary" href="${arcade.resume ? '/arcade/' + arcade.resume.id : '/arcade'}">${arcade.resume ? 'Resume Arcade mission' : 'Play an Arcade mission'} →</a>` : ''}
        <a class="button button--${arcade?.mode === 'arcade' ? 'secondary' : 'primary'}" href="${resumeLesson ? lessonUrl(resumeLesson) : '/learn'}">${resumeLesson ? 'Resume last lesson' : 'Explore a learning path'} →</a>
        ${arcade?.mode !== 'arcade' ? '<a class="button button--secondary" href="/arcade">Open Arcade</a>' : ''}
        <a class="button button--secondary" href="/visuals">Browse walkthroughs</a>
      </div>
    </header>
    <div class="dashboard-stats">
      <div class="panel stat"><strong>${learning.completed.length}</strong><span>Lessons completed</span></div>
      <div class="panel stat"><strong>${learning.attemptCount ?? learning.attempts.length}</strong>
        <span>${Number.isInteger(learning.attemptCount) ? 'Quizzes taken' : 'Recent quiz attempts'}</span></div>
      ${Number.isInteger(streak) ? `<div class="panel stat"><strong>${streak}</strong><span>Current streak in days</span></div>` : ''}
      ${arcade && arcade.mode !== 'traditional' ? `<div class="panel stat"><strong>${arcade.skills.size}</strong><span>Concepts demonstrated in Arcade</span></div>` : ''}
    </div>
    <div class="dashboard-grid section">
      <section class="panel content-panel recommendation">
        <h2>Continue learning</h2>
        ${resumeLesson ? `<p><a class="button button--secondary" href="${lessonUrl(resumeLesson)}">Resume ${escapeHtml(resumeLesson.title)} →</a></p>` : ''}
        ${recommendation ? `<p class="muted">${escapeHtml(recommendation.track.title)}</p><h3>${escapeHtml(recommendation.lesson.title)}</h3>
          <p>${escapeHtml(recommendation.reason)}</p><a class="button button--primary" href="${lessonUrl(recommendation.lesson)}">Open lesson ${arrow()}</a>`
        : currentTrack
          ? `<p>You’ve finished the published lessons in ${escapeHtml(currentTrack.title)}. The syllabus shows topics still planned.</p>
            <a class="text-link" href="${trackUrl(currentTrack)}">Review your path →</a>`
          : '<p>Pick a career goal to get your next lesson.</p><a class="text-link" href="/learn">Browse learning paths →</a>'}
      </section>
      <section class="panel content-panel">
        <h2>Career goal</h2>
        <form class="stack-form" method="post" action="/dashboard/goal">${csrf(model)}
          <label for="goal">What are you working toward?</label>
          <select id="goal" name="goal" required>
            <option value="" disabled${learning.goal ? '' : ' selected'}>Choose a path</option>
            ${tracks.map((track) => `<option value="${escapeHtml(track.id)}"${track.id === learning.goal ? ' selected' : ''}>${escapeHtml(track.title)}</option>`).join('')}
          </select>
          <button class="button button--secondary" type="submit">Save career goal</button>
        </form>
      </section>
    </div>
    <section class="section"><div class="section-heading"><h2>Learning paths</h2>
      <a class="text-link" href="/learn">All paths ${arrow()}</a></div>
      ${trackCards(currentTrack ? [currentTrack] : featuredTracks(tracks), learning)}
    </section>
    <div class="dashboard-grid section">
      <section class="panel content-panel">
        <h2>Interview readiness</h2><p class="muted">Scores reflect the quizzes you’ve taken for each skill.</p>
        ${readiness.length ? `<ul class="activity-list">${readiness.map((item) =>
          `<li class="readiness-row"><div><strong>${escapeHtml(displaySkill(item.skill))}</strong><span>${escapeHtml(item.score)}%</span></div>
            <progress aria-label="${escapeHtml(displaySkill(item.skill))}" value="${escapeHtml(item.score)}" max="100"></progress>
            <span class="muted small">${escapeHtml(item.attempts)} ${item.attempts === 1 ? 'attempt' : 'attempts'}${item.updatedAt ? ' · ' + displayDate(item.updatedAt) : ''}</span>
          </li>`).join('')}</ul>` : '<p>Take a quiz to see your first skill score.</p>'}
      </section>
      <section class="panel content-panel">
        <h2>Recent quizzes</h2>
        ${attemptRows ? `<ul class="activity-list">${attemptRows}</ul>` : '<p>Your results will appear after your first quiz.</p>'}
      </section>
    </div>
    <div class="dashboard-grid section">
      <section class="panel content-panel"><h2>Bookmarks</h2>
        ${savedLessons.length ? `<ul class="activity-list">${savedLessons.map((lesson) => `<li class="activity-row"><a href="${lessonUrl(lesson)}">${escapeHtml(lesson.title)}</a></li>`).join('')}</ul>` : '<p>Bookmark a lesson to find it here.</p>'}
      </section>
      <section class="panel content-panel"><h2>Personal notes</h2>
        ${notedLessons.length ? `<ul class="activity-list">${notedLessons.map(([id, value]) => `<li class="activity-row activity-row--note">
          <a href="${lessonUrl(lessons.get(id))}#note">${escapeHtml(lessons.get(id).title)}</a>
          <span class="row-description">${escapeHtml(Array.from(value).slice(0, 180).join(''))}${Array.from(value).length > 180 ? '…' : ''}</span>
        </li>`).join('')}</ul>` : '<p>Notes you save in lessons appear here.</p>'}
      </section>
    </div>
  </div>`;
}

function authPage(page, model) {
  const isNew = page === 'register';
  const title = isNew ? 'Create an account' : 'Welcome back';
  return `<div class="container auth-shell">
    <section class="panel auth-panel">
      <h1>${title}</h1>
      <p>${isNew ? 'Save your progress, quiz results, bookmarks, and notes.' : 'Sign in to pick up where you left off.'}</p>
      ${alerts(model)}
      <form class="stack-form" method="post" action="/${page}">
        ${csrf(model)}
        ${isNew ? '<label for="name">Display name</label><input id="name" name="name" type="text" autocomplete="nickname" maxlength="80" required>' : ''}
        <label for="email">Email address</label>
        <input id="email" name="email" type="email" autocomplete="email" autocapitalize="none" maxlength="254" required>
        <label for="password">Password</label>
        <input id="password" name="password" type="password" autocomplete="${isNew ? 'new' : 'current'}-password"${isNew ? ' minlength="12" maxlength="128" aria-describedby="password-help"' : ''} required>
        ${isNew ? '<p class="small muted" id="password-help">Use at least 12 characters. Password recovery is not available yet.</p>' : ''}
        <button class="button button--primary" type="submit">${isNew ? 'Create account' : 'Log in'}</button>
      </form>
      ${isNew ? '<p class="small muted">See how ITVerse stores and uses your data in <a href="/privacy">Privacy</a>.</p>' : ''}
      <p class="auth-switch">${isNew ? 'Already have an account? <a href="/login">Log in</a>' : 'New to ITVerse? <a href="/register">Create an account</a>'}</p>
    </section>
  </div>`;
}

function privacyPage() {
  return `<article class="container narrow page-shell">
    <div class="page-head"><h1>Privacy</h1></div>
    <section class="lesson-section">
      <h2>What ITVerse stores</h2>
      <p>ITVerse stores your display name, sign-in email address, a password hash, and your course activity. Your progress, quiz scores, bookmarks, and notes are available from your account.</p>
      <p>Arcade saves your game scores, progress, activity dates, hints and attempts. Public rankings show XP and a generated alias when you opt in. Manage visibility in <a href="/arcade#preferences">Arcade preferences</a>.</p>
      <p>ITVerse uses cookies to keep you signed in and protect forms. Theme and Arcade sound preferences are saved in your browser.</p>
    </section>
    <section class="lesson-section">
      <h2>Manage your data</h2>
      <p>You can change or remove your notes from the lesson page. To delete your account and its learning records, sign in and open <a href="/profile">Account</a>. Hosting backups may retain older records until those backups expire.</p>
    </section>
  </article>`;
}

function profile(model) {
  return `<div class="container narrow page-shell">
    <div class="page-head"><h1>Your account</h1>${alerts(model)}</div>
    <section class="panel content-panel">
      <h2>Profile</h2>
      <dl class="profile-info"><div><dt>Display name</dt><dd>${escapeHtml(model.user.name)}</dd></div>
        <div><dt>Email address</dt><dd>${escapeHtml(model.user.email)}</dd></div></dl>
      <p><a href="/arcade#preferences">Learning mode and Arcade privacy preferences</a></p>
      ${postButton(model, '/logout', 'Log out')}
    </section>
    <section class="panel content-panel section">
      <h2>Delete account</h2>
      <p>This permanently deletes your account, progress, results, notes, and bookmarks.</p>
      <form method="post" action="/profile/delete" class="stack-form">${csrf(model)}
        <label for="confirm-password">Confirm with your password</label>
        <input id="confirm-password" name="password" type="password" autocomplete="current-password" required>
        <button class="button button--danger" type="submit">Delete my account</button>
      </form>
    </section>
  </div>`;
}

function missingPage(page, model) {
  const missing = page === 'not-found';
  return `<div class="container narrow page-shell">
    <div class="page-head"><h1>${missing ? 'Page missing' : 'Something went wrong'}</h1>
      ${alerts(model)}
      ${missing ? '<p class="lede">Try finding your lesson in the learning paths.</p>' : ''}
      <a class="button button--primary" href="/learn">Browse learning paths ${arrow()}</a>
    </div>
  </div>`;
}

function guideLinks(guides) {
  return `<ul class="guide-links">${guides.map(guide => `<li class="panel guide-tile">
    <a href="${protocolUrl(guide)}">
      <small>${escapeHtml(guide.layer)} · ${escapeHtml(guide.stage)}</small>
      <strong>${escapeHtml(guide.title)} <span aria-hidden="true">→</span></strong>
      <span>${escapeHtml(guide.summary)}</span>
    </a>
  </li>`).join('')}</ul>`;
}

function protocolIndex(model) {
  const stage = stagesInOrder.includes(model.stage) ? model.stage : '';
  const search = model.search.toLowerCase();
  const matches = protocols.filter(guide => (!stage || guide.stage === stage) &&
    (!search || [guide.id, guide.title, guide.summary, guide.layer].some(value => value.toLowerCase().includes(search))));
  return `<div class="container page-shell">
    <div class="page-head">
      <div class="button-row"><a class="text-link" href="/tracks/networking-engineer">← Networking syllabus</a>
        <a class="text-link" href="/standards">RFC study index →</a>
        <a class="text-link" href="/captures">Packet capture library →</a>
        <a class="text-link" href="/configurations">CLI configuration library →</a></div>
      <h1>Network protocol field guide</h1>
      <p class="lede">Follow the exchange, read the frame or packet field by field, and verify what the device does using the CLI or a capture.</p>
    </div>
    <nav class="protocol-sequence panel" aria-label="Suggested networking study sequence">
      <a href="/tools/osi"><strong>Start with the OSI walkthrough</strong><span>Follow one request across the stack in both directions.</span></a>
      <a href="/lessons/network-l1-links"><strong>Check the physical link</strong><span>Read media, link state, speed, and duplex.</span></a>
      <a href="#protocol-query"><strong>Open a protocol guide</strong><span>Study its fields, commands, and lab.</span></a>
    </nav>
    <form class="guide-filter panel" action="/protocols" method="get" role="search">
      <div><label for="protocol-query">Search protocols</label><input id="protocol-query" name="q" type="search" value="${escapeHtml(model.search)}" maxlength="80" placeholder="Ethernet, OSPF, TCP…"></div>
      <div><label for="protocol-stage">Study stage</label><select id="protocol-stage" name="stage">
        <option value="">Every stage</option>${stagesInOrder.map(item => `<option${item === stage ? ' selected' : ''}>${item}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Filter protocols</button>
    </form>
    ${matches.length ? stagesInOrder.map(item => {
      const current = matches.filter(guide => guide.stage === item);
      return current.length ? `<section class="section"><div class="section-heading">
        <h2>${item}</h2><span class="small muted">${current.length} guides</span>
        </div>${guideLinks(current)}</section>` : '';
    }).join('') : '<section class="section panel content-panel"><h2>No matches</h2><p>Try another name or <a href="/protocols">view all protocols</a>.</p></section>'}
  </div>`;
}

function rfcLinks(numbers) {
  return numbers.map(number => `<a href="https://www.rfc-editor.org/info/rfc${number}/">RFC ${number}</a>`).join(', ');
}

function standardsPage({ search }) {
  const query = search.toLowerCase().replace(/^rfc\s*/u, '');
  const groups = new Map();
  for (const entry of rfcReadingIndex) {
    if (query && ![entry.number, entry.title, entry.group, entry.focus].some(value => String(value).toLowerCase().includes(query))) continue;
    if (!groups.has(entry.group)) groups.set(entry.group, []);
    groups.get(entry.group).push(entry);
  }
  return `<div class="container page-shell">
    <div class="page-head"><a class="text-link" href="/protocols">← Protocol field guide</a>
      <h1>RFC study index</h1>
      <p class="lede">${rfcReadingIndex.length} selected specifications with study prompts, publication dates, and links to their updates or replacements. Check the <a href="https://www.rfc-editor.org/search/rfc_search.php">RFC Editor</a> record before implementing a specification.</p>
    </div>
    <form class="catalog-search" action="/standards" method="get" role="search">
      <label for="rfc-query">Search by RFC number or topic</label>
      <div><input id="rfc-query" name="q" type="search" value="${escapeHtml(search)}" placeholder="9293 or VXLAN" maxlength="80">
        <button class="button button--primary" type="submit">Search</button></div>
    </form>
    ${groups.size ? [...groups.entries()].map(([name, entries]) => `<section class="section">
      <h2>${escapeHtml(name)}</h2><ul class="guide-links">${entries.map(entry => `<li class="panel rfc-record">
        <p class="eyebrow">RFC ${entry.number} · ${escapeHtml(entry.published)}</p>
        <h3><a href="https://www.rfc-editor.org/info/rfc${entry.number}/">${escapeHtml(entry.title)} ${arrow()}</a></h3>
        <p class="small muted">${escapeHtml(entry.status)}</p>
        <p>${escapeHtml(entry.focus)}</p>
        ${entry.obsoletedBy.length ? `<p class="small muted">Obsoleted by ${rfcLinks(entry.obsoletedBy)}</p>` : ''}
        ${entry.updates.length ? `<p class="small muted">Updates ${rfcLinks(entry.updates)}</p>` : ''}
        ${entry.updatedBy.length ? `<p class="small muted">Updated by ${rfcLinks(entry.updatedBy)}</p>` : ''}
        ${entry.guide ? `<a class="text-link" href="${protocolUrl(getProtocol(entry.guide))}">Read the ITVerse guide →</a>` : ''}
      </li>`).join('')}</ul>
    </section>`).join('') : '<section class="section panel content-panel"><h2>No matches</h2><p>Try a different number or a protocol name.</p></section>'}
  </div>`;
}

function codeBlock(code) {
  return `<div class="copy-code" data-copy-code><pre tabindex="0"><code>${escapeHtml(code)}</code></pre></div>`;
}

function wireFormat(table) {
  return `<section class="wire-format">
    <h3>${escapeHtml(table.title)}</h3><p>${escapeHtml(table.note)}</p>
    <div class="wire-overflow" role="region" aria-label="${escapeHtml(table.title)} field table" tabindex="0">
      <table><thead><tr><th scope="col">Field</th><th scope="col">Size</th><th scope="col">Meaning</th></tr></thead>
      <tbody>${table.fields.map(field => `<tr><th scope="row">${escapeHtml(field.name)}</th><td>${escapeHtml(field.size)}</td><td>${escapeHtml(field.meaning)}</td></tr>`).join('')}</tbody></table>
    </div>
  </section>`;
}

function frameCalculator() {
  return `<section class="panel content-panel frame-size" data-frame-calculator hidden>
    <h3>Calculate Ethernet frame size</h3>
    <p>Model a newly constructed Ethernet frame. For a bridge that adds a VLAN tag to an already padded frame, preserve the original padding when comparing your capture.</p>
    <div class="frame-inputs">
      <label>Client payload in bytes <input name="payload" type="number" min="0" max="9000" step="1" value="1500"></label>
      <label>VLAN tags <select name="tags"><option value="0">None</option><option value="1">One (802.1Q)</option><option value="2">Two (Q-in-Q)</option></select></label>
      <label>Link rate <select name="rate"><option value="100">100 Mb/s</option><option value="1000" selected>1 Gb/s</option><option value="10000">10 Gb/s</option></select></label>
    </div>
    <dl class="frame-results" aria-live="polite">
      <div><dt>MAC frame including FCS</dt><dd data-frame-length></dd></div>
      <div><dt>Capture if only the FCS is omitted</dt><dd data-capture-length></dd></div>
      <div><dt>MAC padding</dt><dd data-padding-length></dd></div>
      <div><dt>Nominal wire time including gap</dt><dd data-transmission-time></dd></div>
    </dl>
    <p class="small muted">Wire time accounts for preamble, SFD and nominal interframe gap. The model allows larger payloads for comparison. Jumbo frames require support along your path.</p>
    <script src="/frame-size.js" defer></script>
  </section>`;
}

function protocolPage({ guide }) {
  const relatedCaptures = captureLibrary.filter(entry => entry.protocols.includes(guide.id));
  const relatedLayouts = layouts.filter(layout => (layout.protocol ?? layout.id) === guide.id);
  const headings = guide.sections.map((section, index) => ['concept-' + (index + 1), section.title]);
  const outline = [...headings, ['wire-format', 'Wire format'], ['configuration', 'Commands and configuration'], ['guided-lab', 'Guided lab'], ['sources', 'References']];
  return `<div class="container page-shell">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/protocols">Protocol field guide</a><span> / </span><span aria-current="page">${escapeHtml(guide.title)}</span></nav>
    <div class="syllabus-layout">
      <nav class="outline-nav panel" aria-label="Guide contents"><strong>Guide contents</strong>
        <ul>${outline.map(([id, title]) => `<li><a href="#${id}">${escapeHtml(title)}</a></li>`).join('')}</ul>
      </nav>
      <article class="lesson-article technical-guide">
        <header class="page-head"><p class="eyebrow">${escapeHtml(guide.layer)} · ${escapeHtml(guide.stage)}</p>
          <h1>${escapeHtml(guide.title)}</h1><p class="lede">${escapeHtml(guide.summary)}</p></header>
        ${guide.sections.map((section, index) => `<section class="lesson-section" id="${headings[index][0]}">
          <h2>${escapeHtml(section.title)}</h2>${paragraphs(section.text)}
          ${section.code ? codeBlock(section.code) : ''}
        </section>`).join('')}
        <section class="lesson-section" id="wire-format"><h2>Wire format</h2>
          ${relatedLayouts.length ? `<nav class="path-links" aria-label="Interactive wire decoders">${relatedLayouts.map(layout =>
            `<a href="/tools/packet/${layout.id}">${escapeHtml(layout.title)} →</a>`).join('')}</nav>` : ''}
          ${guide.wire.map(wireFormat).join('')}
          ${['ethernet', 'dot1q', 'qinq'].includes(guide.id) ? frameCalculator() : ''}
        </section>
        <section class="lesson-section" id="configuration"><h2>Commands and configuration</h2>
          ${guide.cli.map(block => `<div class="cli-block panel content-panel">
            <h3>${escapeHtml(block.platform)}</h3>${paragraphs(block.context)}
            <ol class="technical-steps">${block.steps.map(step => `<li>
              <p>${escapeHtml(step.purpose)}</p>${codeBlock(step.command)}
              <p><strong>Expected result</strong> ${escapeHtml(step.expected)}</p>
            </li>`).join('')}</ol>
          </div>`).join('')}
        </section>
        <section class="lesson-section panel content-panel" id="guided-lab"><h2>${escapeHtml(guide.lab.title)}</h2>
          ${paragraphs(guide.lab.setup)}
          <ol class="scope-list">${guide.lab.tasks.map(task => `<li>${escapeHtml(task)}</li>`).join('')}</ol>
          <h3>Check your result</h3><ul class="scope-list">${guide.lab.expected.map(result => `<li>${escapeHtml(result)}</li>`).join('')}</ul>
          ${guide.id === 'dot1q' ? '<a class="text-link" href="https://github.com/Bharath-1157/ITVerse/tree/main/networking-labs/vlan-forwarding">Run the Linux access VLAN lab →</a>' : ''}
          ${relatedCaptures.map(entry => `<p><a class="text-link" href="/captures#${entry.id}">${escapeHtml(entry.kind)} — open the capture walkthrough →</a></p>`).join('')}
        </section>
        <section class="lesson-section references" id="sources"><h2>Primary references</h2>
          <ul>${guide.references.map(referenceItem).join('')}</ul>
        </section>
        ${guide.lessonIds.length ? `<section class="lesson-section"><h2>Related lessons and quizzes</h2>
          ${lessonRows(guide.lessonIds.map(getLesson), [])}</section>` : ''}
        <script src="/copy-code.js" defer></script>
      </article>
    </div>
  </div>`;
}

function capturesPage() {
  return `<div class="container page-shell"><div class="page-head">
    <a class="text-link" href="/protocols">← Network protocol field guide</a>
    <h1>Packet capture library</h1>
    <p class="lede">Open a capture in Wireshark and follow the frames with the listed filters. Each file identifies its lab or synthetic origin.</p>
  </div><div class="syllabus-sections">
    ${captureLibrary.map(entry => `<article class="panel content-panel syllabus-module" id="${entry.id}">
      <p class="eyebrow">${escapeHtml(entry.kind)} · ${entry.frames} frames</p>
      <h2>${escapeHtml(entry.title)}</h2><p>${escapeHtml(entry.summary)}</p><p class="small muted">${escapeHtml(entry.environment)}</p>
      <div class="button-row"><a class="button button--primary" href="/captures/${entry.id}/download">Download ${entry.filename.endsWith('.pcapng') ? 'PCAPNG' : 'PCAP'} ↓</a>
        ${entry.lesson ? `<a class="button button--secondary" href="${lessonUrl(getLesson(entry.lesson))}">Open the related lesson</a>` : ''}
        ${entry.runUrl ? `<a class="text-link" href="${escapeHtml(externalUrl(entry.runUrl))}">Linux CI evidence ${arrow()}</a>` : ''}
      </div>
      <p class="small muted">SHA-256 <code class="packet-binary">${entry.sha256}</code></p>
      <ul class="capture-cases">${entry.cases.map(capture => `<li>
        <h3>${escapeHtml(capture.title)}</h3><span class="small muted">Frames ${escapeHtml(capture.frames)}</span>
        ${codeBlock(capture.filter)}<p>${escapeHtml(capture.observation)}</p>
      </li>`).join('')}</ul>
    </article>`).join('')}
  </div><script src="/copy-code.js" defer></script></div>`;
}

function configurationIndex({ search, platformFilter }) {
  const entries = protocols.flatMap(guide => guide.cli.map(block => ({ guide, block })));
  const platforms = [...new Set(entries.map(({ block }) => block.platform))].sort((left, right) => left.localeCompare(right));
  const platform = platforms.includes(platformFilter) ? platformFilter : '';
  const terms = search.toLowerCase().split(/\s+/u).filter(Boolean);
  const matching = entries.filter(({ guide, block }) => {
    if (platform && block.platform !== platform) return false;
    const haystack = [guide.title, guide.id, block.platform, block.context,
      ...block.steps.flatMap(step => [step.command, step.purpose, step.expected])].join(' ').toLowerCase();
    return terms.every(term => haystack.includes(term));
  });
  return `<div class="container page-shell">
    <header class="page-head"><a class="text-link" href="/protocols">← Protocol field guide</a>
      <h1>Network configuration library</h1>
      <p class="lede">Find configuration and verification commands by platform, protocol, or command text. Check the guide for the topology and expected output.</p>
    </header>
    <form class="guide-filter panel" action="/configurations" method="get" role="search">
      <div><label for="cli-query">Search commands</label><input id="cli-query" name="q" type="search" value="${escapeHtml(search)}" maxlength="80" placeholder="Try OSPF or show vlan"></div>
      <div><label for="cli-platform">Platform</label><select id="cli-platform" name="platform">
        <option value="">All platforms</option>${platforms.map(item => `<option value="${escapeHtml(item)}"${item === platform ? ' selected' : ''}>${escapeHtml(item)}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Find commands</button>
    </form>
    <section class="section"><h2>Executed Linux and FRRouting labs</h2>
      <div class="path-links">
        <a href="/captures#inter-vlan-routing">Static routes, VLAN trunk and path MTU</a>
        <a href="/captures#tcp-retransmission">TCP loss and recovery</a>
        <a href="/captures#vxlan-overlay">VXLAN forwarding and VNI mismatch</a>
        <a href="/captures#bgp-prefix-policy">eBGP prefix policy and withdrawal</a>
        <a href="/captures#ospf-live-link">OSPFv2 adjacency and recovery</a>
        <a href="/protocols/ospfv3">OSPFv3 IPv6 routes and recovery</a>
        <a href="/captures#packet-foundations">Ethernet, TCP and DNS troubleshooting</a>
      </div>
      <p class="small muted">Other entries are source-checked command references. Open the live lab evidence where available.</p>
    </section>
    <section class="section"><h2>Command references</h2>
      ${matching.length ? `<p class="small muted">${matching.length} matching command sets</p>
      <div class="syllabus-sections">${matching.map(({ guide, block }) => `<details class="panel content-panel">
        <summary><strong>${escapeHtml(guide.title)}</strong> · ${escapeHtml(block.platform)}</summary>
        <p>${escapeHtml(block.context)}</p>
        <ol class="technical-steps">${block.steps.map(step => `<li><p>${escapeHtml(step.purpose)}</p>${codeBlock(step.command)}
          <p><strong>Expected result</strong> ${escapeHtml(step.expected)}</p></li>`).join('')}</ol>
        <a class="text-link" href="/protocols/${guide.id}#configuration">Read the full guide →</a>
      </details>`).join('')}</div>` : '<p>No command sets match. <a href="/configurations">Clear the filters</a>.</p>'}
    </section>
    <script src="/copy-code.js" defer></script>
  </div>`;
}

function osiPage() {
  return `<div class="container page-shell" data-osi-model>
    <div class="page-head"><a class="text-link" href="/tracks/networking-engineer">← Networking syllabus</a>
      <h1>Follow one request through the OSI layers</h1>
      <p class="lede">Read each layer from the sender and receiver sides. This example uses cleartext HTTP/1.1 over established TCP, IPv4 and one untagged Ethernet hop.</p>
    </div>
    <div class="syllabus-layout">
      <div class="outline-nav panel"><strong>Choose a layer</strong>
        <div class="diagram-controls" data-osi-controls hidden>
          ${osiModel.layers.map(layer => `<button type="button" data-osi-layer aria-pressed="false"><span>${layer.number}</span> ${escapeHtml(layer.name)}</button>`).join('')}
        </div><p class="small muted" role="status" data-osi-status></p>
      </div>
      <article class="lesson-article technical-guide">
        ${osiModel.layers.map(layer => `<section class="panel content-panel layer-detail" data-osi-detail>
          <p class="eyebrow">Layer ${layer.number} · ${escapeHtml(layer.unit)}</p>
          <h2>${escapeHtml(layer.name)}</h2>
          <dl class="scenario-details">
            <div><dt>Sender</dt><dd>${escapeHtml(layer.outbound)}</dd></div>
            <div><dt>Receiver</dt><dd>${escapeHtml(layer.inbound)}</dd></div>
            <div><dt>Addressing</dt><dd>${escapeHtml(layer.address)}</dd></div>
            <div><dt>Where it happens</dt><dd>${escapeHtml(layer.devices)}</dd></div>
            <div><dt>How to troubleshoot</dt><dd>${escapeHtml(layer.verify)}</dd></div>
          </dl>
          ${layer.number === 7 ? codeBlock(osiModel.example) : ''}
        </section>`).join('')}
        <section class="section"><h2>Read the wire layouts</h2>
          <nav class="path-links" aria-label="Packet decoders">${layouts.map(layout => `<a href="/tools/packet/${layout.id}">${escapeHtml(layout.title)}</a>`).join('')}</nav>
          <p class="small muted"><a href="${escapeHtml(externalUrl(osiModel.source.url))}">${escapeHtml(osiModel.source.title)} ${arrow()}</a></p>
        </section>
      </article>
    </div>
    <script src="/packet-tools.js" defer></script>
  </div>`;
}

function packetFigure(layout) {
  const rows = Math.ceil(layout.bytes.length / 4);
  return `<svg class="packet-figure" viewBox="0 0 640 ${rows * 45 + 25}" aria-hidden="true">
    ${[0, 8, 16, 24].map(bit => `<text x="${bit * 20 + 5}" y="16" class="packet-ruler">${bit}</text>`).join('')}
    ${packetSegments(layout).map(segment => `<g data-field="${segment.index}">
      <title>${escapeHtml(segment.label)}</title>
      <rect x="${segment.start * 20 + 1}" y="${segment.row * 45 + 23}" width="${segment.length * 20 - 2}" height="39" rx="3"></rect>
      ${segment.length >= 4 ? `<text x="${segment.start * 20 + 7}" y="${segment.row * 45 + 47}">${escapeHtml(segment.label.slice(0, Math.floor(segment.length * 2.3)))}</text>` : ''}
    </g>`).join('')}
  </svg>`;
}

function packetToolPage({ layout }) {
  return `<div class="container page-shell" data-packet-layout>
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/protocols/${layout.protocol ?? layout.id}">Protocol guide</a><span> / </span><a href="/tools/osi">OSI walkthrough</a></nav>
    <header class="page-head"><p class="eyebrow">Interactive wire decoder</p><h1>${escapeHtml(layout.title)}</h1>
      <p class="lede">${escapeHtml(layout.context)}</p>
      ${layout.capture ? `<a class="text-link" href="/captures#${layout.capture.id}">Inspect frame ${layout.capture.frame} in Wireshark →</a>` : ''}</header>
    <section class="panel content-panel packet-panel" aria-labelledby="packet-layout-title">
      <h2 id="packet-layout-title">Header layout</h2>
      <p>Each row is at most 32 bits. Choose a field to see its bit range, meaning and Wireshark display filter. Highlighted bytes can contain parts of more than one field.</p>
      ${packetFigure(layout)}
      <div class="packet-bytes" aria-label="Selected header in hexadecimal">
        ${layout.bytes.map((byte, index) => `<code data-packet-byte title="Byte ${index}">${escapeHtml(byte)}</code>`).join('')}
      </div>
      <div class="packet-controls" aria-label="Header fields" data-field-controls hidden>
        ${layout.fields.map((field, index) => `<button type="button" class="button button--secondary button--small" data-field="${index}" data-start="${field.start}" data-width="${field.bits}" aria-pressed="false">${escapeHtml(field.name)}</button>`).join('')}
      </div>
      <p class="small muted" data-field-status role="status"></p>
      ${layout.fields.map(field => `<section class="field-detail" data-field-detail>
        <h3>${escapeHtml(field.name)}</h3>
        <p>Offset ${field.start} bits · ${field.bits} bits (${field.bits / 8} bytes)</p>
        <p><code class="packet-binary">${escapeHtml(field.binary)}</code></p>
        <p>${escapeHtml(field.meaning)}</p>
        <p>Wireshark <code>${escapeHtml(field.wireshark)}</code></p>
      </section>`).join('')}
      <p><a href="${escapeHtml(externalUrl(layout.source.url))}">${escapeHtml(layout.source.title)} ${arrow()}</a></p>
    </section>
    <script src="/packet-tools.js" defer></script>
  </div>`;
}

function mentorPage(model) {
  const body = !model.mentorAvailable
    ? '<p class="notice">This deployment has no inference model connected. Use the study links to investigate the topic.</p>'
    : !model.user ? '<p><a href="/login">Sign in</a> to ask about a published lesson, wire field or lab.</p>'
    : `<form class="stack-form" method="post" action="/mentor">${csrf(model)}
        ${model.mentorLesson ? `<input type="hidden" name="lesson" value="${escapeHtml(model.mentorLesson.id)}">` : ''}
        <label for="mentor-question">Study question</label>
        <textarea id="mentor-question" name="question" maxlength="800" rows="4" required>${escapeHtml(model.question ?? '')}</textarea>
        <div class="button-row mentor-prompts" data-mentor-prompts hidden>
          ${['Guide me through an example', 'Help me diagnose a mistake', 'Give me a hint to get started'].map(prompt => `<button type="button" class="button button--secondary button--small" data-mentor-prompt>${prompt}</button>`).join('')}
        </div>
        <p class="small muted">Your question and relevant published excerpts go to the configured model. Leave passwords, private captures, and learner records out of the text.</p>
        <button class="button button--primary" type="submit">Ask the mentor</button>
      </form>`;
  return `<div class="container page-shell"><header class="page-head"><h1>ITVerse Mentor</h1>
    <p class="lede">Get an explanation grounded in the lesson material.</p>${alerts(model)}</header>
    <div class="mentor-layout"><div>
    <section class="panel content-panel" aria-label="Mentor question">${body}</section>
    ${model.response ? `<section class="mentor-answer panel content-panel"><h2>Explanation</h2>${paragraphs(model.response.answer)}
      ${model.response.sources.length ? `<h3>ITVerse sources</h3><ul class="reference-links">
        ${model.response.sources.map(source => `<li><a href="${escapeHtml(source.url)}">${escapeHtml(source.title)}</a></li>`).join('')}</ul>` : ''}
    </section>` : ''}</div>
    <aside class="panel content-panel mentor-context">
      <h2>Study material</h2>
      ${model.mentorLesson ? `<p><a href="${lessonUrl(model.mentorLesson)}">${escapeHtml(model.mentorLesson.title)}</a></p>
        ${visualsForLesson(model.mentorLesson.id).map(visual => `<p><a href="/visuals/${visual.id}">${escapeHtml(visual.title)} →</a></p>`).join('')}` : ''}
      <ul><li><a href="/learn">Search lessons</a></li><li><a href="/visuals">Browse diagrams</a></li><li><a href="/protocols">Read protocol guides</a></li></ul>
    </aside></div>
  </div>`;
}

function practiceIndex({ trackFilter, levelFilter, tracks }) {
  const programming = tracks.filter(track => track.icon !== 'network');
  const trackId = programming.find(track => track.id === trackFilter)?.id ?? '';
  const level = projectLevels.includes(levelFilter) ? levelFilter : '';
  const matching = projects.filter(project => (!trackId || project.trackId === trackId) &&
    (!level || project.level === level));
  return `<div class="container page-shell"><div class="page-head">
    <a class="text-link" href="/learn?area=programming">← Programming syllabus</a>
    <h1>Guided programming projects</h1><p class="lede">Build a small program, run it on your machine, then check its normal output and failure cases. Every project includes a reference implementation and suggested reading.</p>
    </div>
    <form class="guide-filter panel" action="/practice" method="get" aria-label="Filter projects">
      <div><label for="project-track">Course</label><select id="project-track" name="track">
        <option value="">All courses</option>${programming.map(track => `<option value="${track.id}"${track.id === trackId ? ' selected' : ''}>${escapeHtml(track.shortTitle)}</option>`).join('')}
      </select></div>
      <div><label for="project-level">Level</label><select id="project-level" name="level">
        <option value="">All levels</option>${projectLevels.map(item => `<option value="${item}"${item === level ? ' selected' : ''}>${projectLevelName(item)}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Filter projects</button>
    </form>
    ${matching.length ? `<p class="small muted">${matching.length} ${matching.length === 1 ? 'project' : 'projects'}</p>
    <ul class="guide-links">${matching.map(project => `<li class="panel guide-tile">
      <a href="${projectUrl(project)}"><small>${escapeHtml(getTrack(project.trackId).shortTitle)} · ${projectLevelName(project.level)}</small>
        <strong>${escapeHtml(project.title)} <span aria-hidden="true">→</span></strong><span>${escapeHtml(project.summary)}</span>
      </a>
    </li>`).join('')}</ul>` : '<p>No published projects match those filters. <a href="/practice">View all projects</a>.</p>'}
  </div>`;
}

function projectTestCases(verification) {
  if (!verification) return '';
  if (verification.runtime === 'browser') {
    return `<details class="module-scope project-test-cases"><summary>Browser checks (${verification.checks.length})</summary>
      <ol class="scope-list">${verification.checks.map(check => `<li>${escapeHtml(check.name)}</li>`).join('')}</ol></details>`;
  }
  return `<details class="module-scope project-test-cases"><summary>Test cases (${verification.cases.length})</summary>
    <ol class="project-case-list">${verification.cases.map(fixture => `<li><h4>${escapeHtml(fixture.name)}</h4>
      <dl><div><dt>Exit status</dt><dd><code>${fixture.status}</code></dd></div>
        ${fixture.args?.length ? `<div><dt>Arguments</dt><dd>${codeBlock(JSON.stringify(fixture.args))}</dd></div>` : ''}
        ${fixture.stdin !== undefined ? `<div><dt>Standard input</dt><dd>${fixture.stdin ? codeBlock(fixture.stdin) : 'Empty'}</dd></div>` : ''}
        <div><dt>Standard output</dt><dd>${fixture.stdout ? codeBlock(fixture.stdout) : 'Empty'}</dd></div>
        <div><dt>Standard error</dt><dd>${fixture.stderr ? codeBlock(fixture.stderr) : 'Empty'}</dd></div>
      </dl></li>`).join('')}</ol></details>`;
}

function projectPage({ project, track }) {
  return `<div class="container page-shell">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/practice">Projects</a><span> / </span><a href="${trackUrl(track)}">${escapeHtml(track.title)}</a></nav>
    <div class="syllabus-layout">
      <nav class="outline-nav panel" aria-label="Project contents"><strong>Project contents</strong>
        <ul>${[['setup', 'Setup'], ['work', 'Build it step by step'], ['run', 'Run and check'], ['extend', 'Extend the project'], ['reading', 'Suggested reading']].map(([id, label]) => `<li><a href="#${id}">${label}</a></li>`).join('')}</ul>
      </nav>
      <article class="lesson-article technical-guide">
        <header class="page-head"><p class="eyebrow">${escapeHtml(track.shortTitle)} · ${projectLevelName(project.level)}</p>
          <h1>${escapeHtml(project.title)}</h1><p class="lede">${escapeHtml(project.summary)}</p></header>
        <section class="lesson-section" id="setup"><h2>Setup</h2>${paragraphs(project.setup)}
          <a class="text-link project-download" href="${projectUrl(project)}/download" download>Download ${escapeHtml(project.filename)} ↓</a>
        </section>
        <section class="lesson-section" id="work"><h2>Build it step by step</h2>
          <ol class="technical-steps">${project.steps.map(step => `<li><h3>${escapeHtml(step.title)}</h3>${paragraphs(step.text)}</li>`).join('')}</ol>
          <details class="panel content-panel"><summary>Reference implementation</summary>${codeBlock(project.code)}</details>
        </section>
        <section class="lesson-section" id="run"><h2>Run and check</h2>${codeBlock(project.run)}<h3>Expected result</h3>${codeBlock(project.expected)}
          <ul class="scope-list">${project.checks.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ul>
          ${projectTestCases(project.verification)}
        </section>
        <section class="lesson-section" id="extend"><h2>Extend the project</h2><ul class="scope-list">
          ${project.extensions.map(extension => `<li>${escapeHtml(extension)}</li>`).join('')}
        </ul></section>
        <section class="lesson-section references" id="reading"><h2>Suggested reading</h2><ul>${project.references.map(referenceItem).join('')}</ul></section>
        <script src="/copy-code.js" defer></script>
      </article>
    </div>
  </div>`;
}

function renderBody(page, model) {
  switch (page) {
    case 'home': return home(model);
    case 'learn': return learn(model);
    case 'protocols': return protocolIndex(model);
    case 'protocol': return protocolPage(model);
    case 'standards': return standardsPage(model);
    case 'osi-tool': return osiPage();
    case 'packet-tool': return packetToolPage(model);
    case 'mentor': return mentorPage(model);
    case 'visual-index': return visualIndex();
    case 'visual': return `<div class="container page-shell"><header class="page-head">
      <a class="text-link" href="/visuals">← Visual walkthroughs</a>
      <h1>${escapeHtml(model.visual.title)}</h1>
      <a class="text-link" href="${lessonUrl(model.lesson)}">Read ${escapeHtml(model.lesson.title)} →</a></header>
      ${walkthrough(model.visual)}<script src="/lesson-visuals.js" defer></script></div>`;
    case 'coverage-index': return coverageIndex(model.tracks);
    case 'track-coverage': return coveragePage(model.evidence);
    case 'captures': return capturesPage();
    case 'configurations': return configurationIndex(model);
    case 'arcade': return arcadePage(model);
    case 'arcade-game': return arcadeGamePage(model);
    case 'arcade-leaderboard': return arcadeLeaderboard(model);
    case 'practice': return practiceIndex(model);
    case 'project': return projectPage(model);
    case 'track': return trackPage(model);
    case 'lesson': return lessonPage(model);
    case 'quiz': return quizPage(model);
    case 'result': return resultPage(model);
    case 'dashboard': return dashboard(model);
    case 'login':
    case 'register': return authPage(page, model);
    case 'profile': return profile(model);
    case 'privacy': return privacyPage();
    default: return missingPage(page, model);
  }
}

export function renderPage(page, model) {
  const title = page === 'quiz' || page === 'result'
    ? model.lesson.title + (page === 'quiz' ? ' quiz' : ' quiz results')
    : pageTitles[page] ?? model.visual?.title ?? (model.evidence ? model.evidence.track.title + ' curriculum coverage' : null)
      ?? model.layout?.title ?? model.guide?.title ?? model.project?.title ?? model.game?.title ?? model.lesson?.title ?? model.track?.title ?? 'IT learning';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Learn programming and networking with guided lessons, exercises, and quizzes.">
  <title>${escapeHtml(title)} · ITVerse</title>
  <script src="/theme.js"></script>
  <link rel="stylesheet" href="/app.css">
  <link rel="stylesheet" href="/study.css">
  ${page.startsWith('arcade') || page === 'learn' ? '<link rel="stylesheet" href="/arcade.css">' : ''}
  ${page === 'arcade-game' ? '<link rel="stylesheet" href="/arcade-scene.css"><link rel="stylesheet" href="/arcade-challenge.css">' : ''}
  ${page === 'lesson' ? '<script src="/lesson-visuals.js" defer></script><script src="/code-workspace.js" defer></script>' : ''}
  ${['quiz', 'mentor'].includes(page) ? '<script src="/study-controls.js" defer></script>' : ''}
</head>
<body data-page="${escapeHtml(page)}">
  <a class="skip-link" href="#content">Skip to content</a>
  ${siteHeader(page, model)}
  <main id="content" tabindex="-1">${renderBody(page, model)}</main>
  ${siteFooter()}
</body>
</html>`;
}
