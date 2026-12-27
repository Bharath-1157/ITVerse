import { getLesson, getStudyLessons, getSyllabus, getTrack } from './curriculum.mjs';
import { getProtocol, projectLevels, projects, protocols, rfcReadingIndex, stagesInOrder } from './field-guides.mjs';
import { layouts, osiModel, packetSegments } from './packet-tools.mjs';
import { captureLibrary } from './capture-library.mjs';
import { escapeHtml } from './html.mjs';
import { arcadeGamePage, arcadeLeaderboard, arcadePage, learningModes } from './arcade-views.mjs';
import { gamesForLesson } from './arcade.mjs';
import { trackEvidence, visualsForLesson, visualsForProject } from './learning-evidence.mjs';
import { getChecklist } from './curriculum-coverage.mjs';
import { computerSciencePage, masterChecklistPage, subjectChecklist } from './coverage-views.mjs';
import { curriculumMapPage } from './curriculum-scope-view.mjs';
import { glossaryPage } from './glossary-views.mjs';
import { conceptMapPage, guidedStartPage, lessonHelp } from './guided-learning-view.mjs';
import { networkStudioPage } from './network-studio-view.mjs';
import { cWorkshopPage } from './c-workshop-view.mjs';
import { cWorkshopLabs } from './c-workshop.mjs';
import { interviewPage } from './interview-views.mjs';
import { interviewHref, interviewsForLesson } from './interview.mjs';
import { protocolStudioLinks, visualInventoryPage } from './visual-inventory.mjs';
import { languageReferencePage } from './language-reference.mjs';
import { practiceLabPage } from './practice-lab-view.mjs';
import { languageWorkshopsPage } from './language-workshops-view.mjs';
import { studyHref, studyNavigation } from './study-modes.mjs';
import { cTypeModels, codeWorkspace, coveragePage, visualIndex, walkthrough } from './study-views.mjs';
import { conversionLab } from './conversion-lab-view.mjs';
import { lessonIllustration } from './lesson-illustrations.mjs';

const difficultyLabels = {
  beginner: 'Beginner',
  advanced: 'Advanced',
  interview: 'Interview',
};
const challengeLabels = { ...difficultyLabels, intermediate: 'Intermediate' };
const catalogPages = new Set(['home', 'learn', 'visual-index', 'visual', 'coverage-index', 'track-coverage', 'cs-coverage', 'protocols',
  'protocol', 'standards', 'osi-tool', 'packet-tool', 'captures', 'configurations', 'practice', 'project', 'scope-map', 'glossary',
  'guided-start', 'concept-map', 'network-studio', 'c-workshop', 'interview', 'visual-inventory', 'language-reference', 'practice-lab', 'language-workshops']);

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
  'cs-coverage': 'Computer science coverage',
  'scope-map': 'Curriculum map and scope',
  glossary: 'Glossary',
  'guided-start': 'Guided Start',
  'concept-map': 'Concept map',
  'network-studio': 'Network Visualization Studio',
  'c-workshop': 'C Workshop',
  interview: 'Interview Prep',
  'visual-inventory': 'Protocol visualization inventory',
  'language-reference': 'Language reference',
  'practice-lab': 'Practice Lab',
  'language-workshops': 'Language Workshops',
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
  return `<a class="brand" href="/" aria-label="ITVerse home">
    <span class="brand-mark" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 6 5 6-5 6m8 0h6"/></svg></span>
    <span>IT<span class="brand-accent">Verse</span></span></a>`;
}

function siteHeader(page, model) {
  const links = [
    ['learn', 'Learn', ['track', 'lesson', 'quiz', 'result', 'coverage-index', 'track-coverage', 'cs-coverage', 'scope-map', 'glossary',
      'guided-start', 'concept-map', 'interview', 'language-reference', 'language-workshops']],
    ['visuals', 'Visuals', ['visual', 'network-studio', 'c-workshop', 'visual-inventory']],
    ['protocols', 'Networking', ['protocol', 'standards', 'osi-tool', 'packet-tool', 'captures', 'configurations']],
    ['practice', 'Projects', ['project', 'practice-lab']],
    ['arcade', 'Arcade', ['arcade-game', 'arcade-leaderboard']],
    ...(model.mentorAvailable ? [['mentor', 'Mentor', []]] : []),
    ...(model.user ? [['dashboard', 'Dashboard', []]] : []),
  ];
  const navLinks = links.map(([route, label, children]) => {
    const current = page === (route === 'visuals' ? 'visual-index' : route);
    return `<a href="/${route}"${current ? ' aria-current="page"' : ''}${current || children.includes(page) ? ' data-active' : ''}>${label}</a>`;
  }).join('');
  return `<header class="site-header" data-site-header>
    <div class="site-header-inner container">
      ${brand()}
      <button class="button button--secondary button--icon site-menu" type="button" aria-controls="site-navigation" aria-expanded="false" aria-label="Open navigation" hidden data-site-menu>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      <nav class="site-links" id="site-navigation" aria-label="Main navigation">
        ${navLinks}
        ${model.user ? '' : '<a class="compact-account" href="/login">Log in</a><a class="compact-account" href="/register">Join ITVerse</a>'}
      </nav>
      <div class="site-actions">
        <button class="button button--secondary button--icon theme-button" hidden type="button" aria-label="Switch to light mode">
          <svg class="theme-icon-sun" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
          <svg class="theme-icon-moon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><path d="M20.8 14.9A9 9 0 0 1 9.1 3.2 9 9 0 1 0 20.8 14.9Z"/></svg>
        </button>
        ${model.user
          ? `<a class="button button--secondary button--small" href="/profile"${page === 'profile' ? ' aria-current="page"' : ''}>Account</a>`
          : '<a class="button button--quiet button--small header-account" href="/login">Log in</a><a class="button button--primary button--small header-account" href="/register">Join ITVerse</a>'}
      </div>
    </div>
  </header>`;
}

function siteFooter() {
  return `<footer class="site-footer">
    <div class="container site-footer-inner">
      <div class="site-footer-brand">${brand()}<p>Open-source IT education.</p></div>
      <nav class="footer-links" aria-label="Site resources"><a href="/curriculum-map">Curriculum map</a><a href="/glossary">Glossary</a><a href="/coverage">Curriculum coverage</a><a href="/mentor">Mentor</a><a href="/privacy">Privacy</a><a href="https://github.com/Bharath-1157/ITVerse">ITVerse on GitHub ${arrow()}</a></nav>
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

function resultStatus(count, item, reset, partial = false) {
  return `<div class="catalog-status"><p>${count} ${item}${count === 1 ? '' : 's'}${partial ? ' shown' : ''}</p>
    ${count && reset ? `<a href="${escapeHtml(reset)}">Clear filters</a>` : ''}</div>`;
}

function emptyCatalog(title, message, href, action) {
  return `<section class="panel content-panel ui-stack"><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p>
    <div><a class="button button--secondary" href="${escapeHtml(href)}">${escapeHtml(action)}</a></div></section>`;
}

function home(model) {
  const featured = featuredTracks(model.tracks);
  const more = model.tracks.filter(track => !featured.includes(track));
  const studios = [
    ['code', 'C Workshop', 'Step through compilation, memory, and search.', '/c-workshop'],
    ['network', 'Network Studio', 'Follow packets through real protocol decisions.', '/studio/network'],
    ['practice', 'Practice Lab', 'Test an algorithm against edge cases.', '/practice-lab'],
    ['language', 'Language Workshops', 'Run examples and try a new language.', '/language-workshops'],
    ['interview', 'Interview Prep', 'Explain a concept and check your reasoning.', '/interview'],
  ];
  return `<div class="site-home"><section class="hero">
    <div class="container hero-inner">
      <div class="hero-copy">
        ${alerts(model)}
        <h1>Learn programming <em>and networking.</em></h1>
        <p class="lede">Trace a program through memory, follow a packet across a network, and test what you understand in a hands-on lab.</p>
        <div class="button-row">
          <a class="button button--primary" href="${model.user ? '/dashboard' : '/start'}">${model.user ? 'Open dashboard' : 'Start learning'} →</a>
          <a class="button button--secondary" href="/learn">Browse courses</a>
        </div>
        <form class="ui-toolbar home-quick-search" action="/learn" role="search" aria-label="Find a lesson">
          <div class="ui-field"><label for="home-search">Search lessons and examples</label>
            <input id="home-search" name="q" type="search" maxlength="80" placeholder="Try pointers, C functions, or DNS"></div>
          <button type="submit" class="button button--secondary">Search</button>
        </form>
        <ul class="hero-metrics" aria-label="Curriculum at a glance">
          <li><strong>${model.tracks.length}</strong> learning paths</li>
          <li><strong>${model.tracks.reduce((total, track) => total + track.lessons.length, 0)}</strong> lessons</li>
        </ul>
      </div>
      <figure class="home-instrument">
        <img src="/signal-lab-hero.jpg" width="1100" height="825" alt="" fetchpriority="high">
        <figcaption><div><strong>Network Studio</strong><span>Trace a DNS packet from host to resolver.</span></div>
          <a class="button button--secondary" href="/studio/network">Open studio <span aria-hidden="true">↗</span></a></figcaption>
      </figure>
    </div>
  </section>
  <section class="container section home-labs" aria-labelledby="home-lab-heading">
    <div class="section-heading"><h2 id="home-lab-heading">Hands-on learning</h2><a href="/concept-map">Find a concept →</a></div>
    <ul class="home-lab-grid">${studios.map(([kind, label, description, href]) => `<li class="home-lab home-lab--${kind}">
      <a href="${href}"><h3>${label}</h3><p>${description}</p><span class="home-lab-arrow" aria-hidden="true">↗</span></a></li>`).join('')}</ul>
  </section>
  <section class="container section section--last home-paths">
    <div class="section-heading"><h2>Choose a place to start</h2><a class="text-link" href="/learn">All paths →</a></div>
    ${trackCards(featured)}
    ${more.length ? `<nav class="path-links" aria-label="Other programming languages">
      ${more.map(track => `<a href="${trackUrl(track)}">${escapeHtml(track.shortTitle)}</a>`).join('')}
    </nav>` : ''}
    <div class="home-study-links"><a class="panel" href="/arcade"><strong>Play an Arcade mission</strong><span>Practice a skill or try a course boss →</span></a>
      <a class="panel" href="/captures"><strong>Analyze real traffic</strong><span>Wireshark captures and validated network labs →</span></a>
      <a class="panel" href="/practice"><strong>Build something</strong><span>Runnable projects by course and level →</span></a>
      <a class="panel" href="/visuals"><strong>Browse visual walkthroughs</strong><span>Step through memory, code, and packet diagrams →</span></a></div>
  </section></div>`;
}

function progressBar(value, total, label, visibleLabel = '') {
  return `<div class="progress-block">
    ${visibleLabel ? `<strong class="progress-label">${escapeHtml(visibleLabel)}</strong>` : ''}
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

function searchResults(model, shown, reset) {
  const { courses, lessons, modules, guides, visuals, glossary, concepts, query } = model.catalog;
  if (!shown) return emptyCatalog('No matches', 'Try a different topic or broaden your course filter.', reset, 'Browse all paths');
  return `<div class="catalog-results" aria-label="Results for ${escapeHtml(query)}">
    ${concepts.length ? `<section><h2>Related concepts</h2><ul class="guide-links">
      ${concepts.map(concept => `<li class="panel guide-tile"><a href="/concept-map?concept=${escapeHtml(concept.id)}">
        <strong>${escapeHtml(concept.title)}</strong><span>${escapeHtml(concept.outcome)}</span></a></li>`).join('')}
    </ul></section>` : ''}
    ${guides.length ? `<section><h2>Protocol field guides</h2>${guideLinks(guides)}</section>` : ''}
    ${visuals.length ? `<section><h2>Visual walkthroughs</h2><ul class="visual-card-grid">
      ${visuals.map(visual => `<li class="panel"><a href="/visuals/${visual.id}"><strong>${escapeHtml(visual.title)}</strong><span>${escapeHtml(visual.summary)}</span></a></li>`).join('')}
    </ul></section>` : ''}
    ${lessons.length ? `<section><h2>Published lessons</h2>
      <ul class="activity-list results-stack">${lessons.map(({ track, lesson }) => `<li class="panel">
        <a href="${lessonUrl(lesson)}"><small>${escapeHtml(track.shortTitle)} · ${lessonDuration(lesson)}</small><strong>${escapeHtml(lesson.title)}</strong></a>
      </li>`).join('')}</ul></section>` : ''}
    ${glossary.length ? `<section><h2>Glossary terms</h2>
      <ul class="guide-links">${glossary.map(entry => `<li class="panel guide-tile">
        <a href="${escapeHtml(entry.url)}"><strong>${escapeHtml(entry.title)}</strong><span>${escapeHtml(entry.summary)}</span></a>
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
  const reset = '/learn?mode=' + encodeURIComponent(model.learningMode);
  const count = query ? model.catalog.lessons.length + model.catalog.modules.length + model.catalog.guides.length +
    model.catalog.visuals.length + model.catalog.glossary.length + model.catalog.concepts.length + courses.length : courses.length;
  return `<div class="container page-shell catalog-learn">
    <header class="resource-header catalog-head">
      <h1>Curriculum</h1><p class="lede">Find a lesson, or choose a learning path and open its syllabus.</p>
      <div class="resource-actions"><a class="text-link" href="/curriculum-map">View the curriculum map</a>
        <a class="text-link" href="/glossary">Browse the glossary</a>
        <a class="text-link" href="/start">Guided Start</a><a class="text-link" href="/concept-map">Concept map</a>
        <a class="text-link" href="/language-workshops">Language Workshops</a>
        <a class="text-link" href="/interview">Interview Prep</a></div>
      ${alerts(model)}
    </header>
    ${learningModes(model.learningMode)}
    <form class="ui-toolbar panel catalog-toolbar" action="/learn" method="get" role="search">
      <input type="hidden" name="mode" value="${escapeHtml(model.learningMode)}">
      ${area === 'all' ? '' : `<input type="hidden" name="area" value="${area}">`}
      <div class="ui-field"><label for="catalog-query">Search lessons and topics</label><input id="catalog-query" name="q" type="search" value="${escapeHtml(query)}" placeholder="Try pointers, VLANs, or TCP" maxlength="80"></div>
      <div class="ui-field"><label for="catalog-track">Course</label><select id="catalog-track" name="track"><option value="">All courses</option>
        ${availableCourses.map(track => `<option value="${escapeHtml(track.id)}"${selectedCourse?.id === track.id ? ' selected' : ''}>${escapeHtml(track.shortTitle)}</option>`).join('')}</select></div>
      <button class="button button--primary" type="submit">Search</button>
    </form>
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
    ${resultStatus(count, query ? 'matching item' : 'learning path', area !== 'all' || query || selectedCourse ? reset : '', Boolean(query))}
    ${query ? searchResults(model, count, reset) : `
      ${programming.length ? `<section aria-labelledby="programming-paths"><div class="section-heading">
        <h2 id="programming-paths">Programming and development</h2></div>${trackCards(programming, model.learning)}
      </section>` : ''}
      ${networking.length ? `<section class="${programming.length ? 'section' : ''}" aria-labelledby="networking-paths"><div class="section-heading">
        <h2 id="networking-paths">Networking</h2></div>${trackCards(networking, model.learning)}
      </section>` : ''}`}
    ${model.learningMode === 'combined' ? `<div class="panel arcade-learn-callout catalog-section">
      <div><strong>Practise the same concepts in Arcade</strong></div>
      <a class="button button--secondary" href="/arcade${selectedCourse ? '?track=' + selectedCourse.id : ''}#missions">Browse Arcade missions →</a>
    </div>` : ''}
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
  return `<div class="combined-progress">${progressBar(covered, lessons.length, 'Combined course progress', 'Lessons and Arcade')}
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
  const outline = groups.length > 1
    ? groups.map(([name]) => `<li><a href="#${groupAnchor(name)}">${escapeHtml(name)}</a></li>`)
    : modules.map(module => `<li><a href="#module-${escapeHtml(module.id)}">${escapeHtml(module.title)}</a></li>`);
  return `<div class="container page-shell course-page">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/learn">Learning paths</a><span> / </span><span aria-current="page">${escapeHtml(track.title)}</span></nav>
    <header class="course-overview panel">
      <div class="page-head"><div class="course-identity">${trackIcon(track)}<span class="ui-badge">${track.icon === 'network' ? 'Networking' : 'Programming'}</span></div>
        <h1>${escapeHtml(track.title)}</h1>
        <p class="lede">${escapeHtml(track.description)}</p>
        ${alerts(model)}
        <div class="ui-toolbar course-primary-actions">
          <a class="button button--primary" href="${lessonUrl(next)}">${publishedCompleted === 0 ? 'Start learning' : firstIncomplete ? 'Continue learning' : 'Revisit lessons'} →</a>
          <a class="button button--secondary" href="#syllabus">View syllabus</a>
        </div>
        <nav class="ui-toolbar course-resource-links" aria-label="Course resources">
          ${trackProjects.length ? `<a class="text-link" href="/practice?track=${track.id}">Browse projects (${trackProjects.length}) →</a>` : '<a class="text-link" href="/protocols">Protocol field guide →</a><a class="text-link" href="/tools/osi">Interactive OSI walkthrough →</a>'}
          ${evidence ? `<a class="text-link" href="/tracks/${track.id}/coverage">Concept checklist →</a>` : ''}
          ${arcadeCount ? `<a class="text-link" href="/arcade?track=${track.id}#missions">Play course missions →</a>` : ''}
        </nav>
      </div>
      <div class="course-overview-detail">
        <dl class="course-metrics">
          <div><dt>Published lessons</dt><dd>${track.lessons.length}</dd></div>
          <div><dt>Modules in syllabus</dt><dd>${modules.length}</dd></div>
          ${evidence ? `<div><dt>Tracked concepts with lessons</dt><dd>${evidence.written} / ${evidence.identified}</dd></div>` : ''}
          ${planned ? `<div><dt>Modules with no published lessons yet</dt><dd>${planned}</dd></div>` : ''}
        </dl>
        ${model.learning ? progressBar(publishedCompleted, track.lessons.length, 'Published lesson progress', 'Published lessons') : ''}
        ${combinedCourseProgress(lessons, completed, model.arcade)}
        ${model.arcade && arcadeCount ? `<p class="small muted">Arcade concepts demonstrated ${gameConcepts} / ${arcadeCount}</p>` : ''}
      </div>
    </header>
    <div class="syllabus-layout section" id="syllabus">
      <details class="outline-nav panel course-outline">
        <summary>Syllabus contents</summary>
        <nav aria-label="Syllabus contents"><ul>${outline.join('')}</ul></nav>
      </details>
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
  const mode = model.studyMode;
  const showRead = !mode || mode === 'read';
  const showVisual = !mode || mode === 'visual';
  const showPractice = !mode || mode === 'practice';
  const lessons = getStudyLessons(track.id);
  const index = lessons.indexOf(lesson);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];
  const completed = learning?.completed.includes(lesson.id);
  const bookmarked = learning?.bookmarks.includes(lesson.id);
  const module = getSyllabus(track.id).modules.find(entry => entry.lessonIds.includes(lesson.id));
  const isSwitchLesson = lesson.id === 'network-switch-forwarding';
  const isConversionLesson = lesson.id === 'c-types-conversions';
  const relatedGuides = protocols.filter(guide => guide.lessonIds.includes(lesson.id));
  const relatedCaptures = captureLibrary.filter(entry => entry.lesson === lesson.id);
  const relatedProjects = projects.filter(item => lesson.projectIds?.includes(item.id));
  const arcade = gamesForLesson(lesson.id);
  const visuals = visualsForLesson(lesson.id);
  const illustrationNext = isConversionLesson
    ? { href: showVisual ? '#conversion-lab' : studyHref(baseUrl, 'visual', 'conversion-lab'), label: 'Trace the two expressions' }
    : visuals.length && { href: showVisual ? '#' + visuals[0].id : studyHref(baseUrl, 'visual', visuals[0].id), label: 'Step through the diagram' };
  const [interview] = interviewsForLesson(lesson.id);
  const workshop = cWorkshopLabs.find(lab => lab.lessonIds.includes(lesson.id));
  return `<div class="container page-shell lesson-page" data-study-mode="${mode ?? 'all'}">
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
            ${completed ? '<span class="status success-text">✓ Lesson complete</span>' : postButton(model, studyHref(baseUrl + '/complete', mode), 'Mark complete')}
            ${postButton(model, studyHref(baseUrl + '/bookmark', mode), bookmarked ? 'Remove bookmark' : 'Bookmark lesson')}
          </div>` : ''}
          ${studyNavigation(baseUrl, mode)}
          <nav class="lesson-jumps" aria-label="Lesson actions">
            ${visuals.length ? `<a href="${showVisual ? '#' + visuals[0].id : studyHref(baseUrl, 'visual', visuals[0].id)}">${track.icon === 'network' ? 'Packet and device flow' : 'Code execution'}</a>` : ''}
            <a href="${showPractice ? '#practice' : studyHref(baseUrl, 'practice', 'practice')}">Practice</a>
            <a href="${showPractice ? '#assessment' : studyHref(baseUrl, 'practice', 'assessment')}">Quiz</a>
            ${workshop ? `<a href="/c-workshop?lab=${workshop.id}">C Workshop lab</a>` : ''}
            ${interview ? `<a href="${escapeHtml(interviewHref(interview.id))}">Interview Prep</a>` : ''}
            ${arcade.length ? `<a href="${showPractice ? '#arcade-practice' : studyHref(baseUrl, 'practice', 'arcade-practice')}">Arcade</a>` : ''}
            <a href="/mentor?lesson=${lesson.id}">Study with Mentor</a>
          </nav>
        </header>
        ${showRead || showVisual ? lessonIllustration(lesson.id, illustrationNext) : ''}
        <div class="lesson-navigation">
        ${lesson.objectives ? `<details class="panel lesson-objectives" open>
          <summary>Objectives and prerequisites</summary>
          <h2 class="learner-section-label">What you’ll be able to do</h2>
          <ul class="scope-list">${lesson.objectives.map(objective => `<li>${escapeHtml(objective)}</li>`).join('')}</ul>
          ${lesson.prerequisites.length ? `<p><strong>Before starting</strong></p><ul class="scope-list">
            ${lesson.prerequisites.map(getLesson).map(prerequisite => `<li><a href="${lessonUrl(prerequisite)}">${escapeHtml(prerequisite.title)}</a></li>`).join('')}
          </ul>` : ''}
          ${lesson.relatedLessonIds ? `<p><strong>Related lessons</strong></p><ul class="scope-list">
            ${lesson.relatedLessonIds.map(getLesson).map(related => `<li><a href="${lessonUrl(related)}">${escapeHtml(related.title)}</a></li>`).join('')}
          </ul>` : ''}
        </details>` : ''}
        <details class="lesson-index panel"><summary>In this view</summary>
          <ul>${showVisual ? visuals.map(visual => `<li><a href="#${visual.id}">${escapeHtml(visual.title)}</a></li>`).join('') : ''}
            ${showRead || mode === 'practice' ? lesson.body.map((section, sectionIndex) => showRead || section.code ?
    `<li><a href="#section-${sectionIndex + 1}">${escapeHtml(section.title)}</a></li>` : '').join('') : ''}
            ${isConversionLesson && (showVisual || showPractice) ? '<li><a href="#conversion-lab">Trace cast timing</a></li>' : ''}
            ${isConversionLesson && (showRead || showVisual) ? '<li><a href="#type-models">Compare C data models</a></li>' : ''}
            ${isSwitchLesson && (showPractice || showVisual) ? '<li><a href="#switch-lab">Trace a frame through the switch</a></li>' : ''}
            <li><a href="${showPractice ? '#practice' : studyHref(baseUrl, 'practice', 'practice')}">Practice exercise</a></li>
          </ul>
        </details>
        </div>
        ${lessonHelp(lesson, !model.user, visuals, mode)}
        <div class="study-sections" id="study-content">
        ${isConversionLesson && (showVisual || showPractice) ? conversionLab() : ''}
        ${showRead ? lesson.body.map((section, sectionIndex) => `${isConversionLesson && section.example?.filename === 'type_model.c' ? cTypeModels() : ''}
          <section class="lesson-section" id="section-${sectionIndex + 1}"><h2>${escapeHtml(section.title)}</h2>
          ${paragraphs(section.text)}${section.code ? codeWorkspace(section, track, 'code-' + (sectionIndex + 1)) : ''}</section>`).join('') : ''}
        ${showRead && lesson.flow ? `<section class="lesson-section panel content-panel"><h2>Quick recap</h2>
          <p>${escapeHtml(lesson.flow.title)}</p>
          <ol class="learning-flow">${lesson.flow.steps.map(step => `<li><strong>${escapeHtml(step.label)}</strong><span>${escapeHtml(step.detail)}</span></li>`).join('')}</ol>
        </section>` : ''}
        ${showVisual ? visuals.map(visual => walkthrough(visual)).join('') : ''}
        ${mode === 'visual' && !visuals.length ? '<p class="panel content-panel">A walkthrough has yet to be published for this lesson.</p>' : ''}
        ${mode === 'visual' && isConversionLesson ? cTypeModels() : ''}
        ${isSwitchLesson && (showVisual || showPractice) ? switchLab() : ''}
        ${mode === 'practice' ? lesson.body.map((section, index) => section.code ? `<section class="lesson-section" id="section-${index + 1}">
          <h2>${escapeHtml(section.title)}</h2>${codeWorkspace(section, track, 'code-' + (index + 1))}</section>` : '').join('') : ''}
        ${showPractice ? `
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
        ${['network-transport', 'network-services'].includes(lesson.id) ? `<section class="panel content-panel lesson-practice">
          <h2>Practice with the recorded traffic</h2>
          <p>Locate the TCP close or DNS request and response in Wireshark, then compare your frame numbers and field values with the recorded lab.</p>
          <div class="button-row"><a class="button button--secondary" href="/captures/packet-foundations/download" download>Download the capture</a>
            <a class="text-link" href="https://github.com/Bharath-1157/ITVerse/blob/main/networking-labs/packet-foundations/TRANSPORT_DNS_WALKTHROUGH.md">Read the offline lab ${arrow()}</a></div>
        </section>` : ''}
        <section class="panel content-panel lesson-practice" id="assessment">
          <h2>Check your understanding</h2>
          ${model.user ? difficultyLinks(lesson, null, lesson.questions) : '<p><a href="/login">Log in</a> or <a href="/register">create an account</a> to take a quiz and save your results.</p>'}
        </section>` : ''}
        ${lesson.references.length ? `<section class="lesson-section references">
          <h2>References</h2><ul>${lesson.references.map(referenceItem).join('')}</ul>
        </section>` : ''}
        ${relatedGuides.length && (showRead || showVisual) ? `<section class="section"><h2>Read the packet and CLI guides</h2>${guideLinks(relatedGuides)}</section>` : ''}
        ${showVisual || showPractice ? relatedCaptures.map(entry => `<p><a class="button button--secondary" href="/captures#${entry.id}">Open the verified capture and Wireshark walkthrough →</a></p>`).join('') : ''}
        ${lesson.revisionNotes && showRead ? `<details class="module-scope"><summary>Revision notes</summary><p>${escapeHtml(lesson.revisionNotes)}</p></details>` : ''}
        ${model.user ? `<section class="panel content-panel lesson-practice" id="notes">
          <h2>Personal notes</h2>
          <form method="post" action="${studyHref(baseUrl + '/note', mode)}" class="stack-form">${csrf(model)}
            <label for="note">Your notes for this lesson</label>
            <textarea id="note" name="body" rows="5" maxlength="4000">${escapeHtml(learning?.notes[lesson.id] ?? '')}</textarea>
            <button class="button button--secondary" type="submit">Save note</button>
          </form>
        </section>` : ''}
        </div>
        <nav class="lesson-pagination" aria-label="Lesson navigation">
          ${previous ? `<a href="${studyHref(lessonUrl(previous), mode)}"><span>← Previous</span> ${escapeHtml(previous.title)}</a>` : ''}
          ${next ? `<a class="pagination-next" href="${studyHref(lessonUrl(next), mode)}"><span>Next →</span> ${escapeHtml(next.title)}</a>` : ''}
        </nav>
      </article>
      <aside class="lesson-sidebar panel">
        <nav aria-label="Curriculum">
          <a class="lesson-sidebar-title" href="${trackUrl(track)}">${escapeHtml(track.title)}</a>
          <p class="current-module">${escapeHtml(module.title)}</p>
          <ol>${module.lessonIds.map(getLesson).map((item) => `<li><a href="${studyHref(lessonUrl(item), mode)}"${item.id === lesson.id ? ' aria-current="page"' : ''}>${escapeHtml(item.title)}
            ${learning?.completed.includes(item.id) ? '<span class="success-text" aria-label="Complete">✓</span>' : ''}</a></li>`).join('')}</ol>
          <a class="syllabus-link" href="${trackUrl(track)}#module-${escapeHtml(module.id)}">See the full syllabus →</a>
        </nav>
      </aside>
    </div>
  </div>`;
}

function quizPage(model) {
  const { lesson, track, questions, difficulty } = model;
  return `<div class="container narrow page-shell assessment-page">
    ${lessonBreadcrumbs(track, lesson, 'Quiz')}
    <header class="page-head learner-page-head assessment-head">
      <p class="ui-badge">${questions.length} ${questions.length === 1 ? 'question' : 'questions'}</p>
      <h1>${escapeHtml(lesson.title)} quiz</h1>
      ${alerts(model)}
      ${difficultyLinks(lesson, difficulty)}
    </header>
    <form class="quiz-form" data-study-quiz method="post" action="${lessonUrl(lesson)}/quiz">
      ${csrf(model)}<input type="hidden" name="difficulty" value="${escapeHtml(difficulty)}">
      ${questions.length ? `<section class="quiz-progress panel" data-quiz-progress hidden>
        <span data-quiz-count role="status"></span><progress value="0" max="${questions.length}" aria-label="Questions answered"></progress>
      </section>` : ''}
      ${questions.map((question, index) => `<fieldset class="panel quiz-question" data-study-question>
        <legend><span class="quiz-step-number">Question ${index + 1}</span><span>${escapeHtml(question.prompt)}</span></legend>
        ${question.type === 'multi-select' ? '<p class="ui-help">Select all that apply.</p>' : ''}
        ${question.options.map((option, index) => `<label class="quiz-option">
          ${question.type === 'multi-select'
            ? `<input type="checkbox" name="${escapeHtml(question.id)}--${index}" value="1">`
            : `<input type="radio" name="${escapeHtml(question.id)}" value="${index}" required>`}
          <span>${escapeHtml(option)}</span>
        </label>`).join('')}
      </fieldset>`).join('')}
      ${questions.length ? `<div class="ui-toolbar assessment-actions"><button class="button button--primary" type="submit">Submit answers →</button>
        <a class="text-link" href="${lessonUrl(lesson)}#assessment">Back to lesson</a></div>` : '<p class="muted">There are no questions at this level.</p>'}
    </form>
  </div>`;
}

function resultPage(model) {
  const { lesson, track, result, difficulty } = model;
  return `<div class="container narrow page-shell assessment-page">
    ${lessonBreadcrumbs(track, lesson, 'Quiz results')}
    <header class="page-head learner-page-head assessment-head">
      <p class="ui-badge">${escapeHtml(difficultyLabels[difficulty])} quiz</p>
      <h1>${escapeHtml(lesson.title)} results</h1>
      ${alerts(model)}
    </header>
    <section class="panel content-panel assessment-overview">
      <h2>Score</h2>
      <p class="score-display">${escapeHtml(result.score)} <span>of ${escapeHtml(result.maxScore)} points</span></p>
      <progress value="${escapeHtml(result.score)}" max="${escapeHtml(result.maxScore || 1)}" aria-label="Quiz score"></progress>
      <div class="ui-toolbar">
        <a class="button button--primary" href="#answer-review">Review answers ↓</a>
        <a class="button button--secondary" href="${lessonUrl(lesson)}/quiz?difficulty=${escapeHtml(difficulty)}">Retake quiz</a>
        <a class="text-link" href="/dashboard">View dashboard ${arrow()}</a>
      </div>
    </section>
    <section class="section" id="answer-review">
      <h2>Answer review</h2>
      <ol class="results-list">${result.feedback.map((item) => `<li class="panel content-panel">
        <p class="ui-badge ui-badge--${item.passed ? 'success' : 'warning'}">${item.passed ? 'Correct' : 'Needs review'}</p>
        <h3>${escapeHtml(item.prompt)}</h3>
        <dl class="assessment-answer"><div><dt>Your answer</dt><dd>${escapeHtml(item.selected)}</dd></div>
          ${item.passed ? '' : `<div><dt>Correct answer</dt><dd>${escapeHtml(item.correct)}</dd></div>`}</dl>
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
  const showArcade = arcade && arcade.mode !== 'traditional';
  const arcadeFirst = arcade?.mode === 'arcade';
  const nextLesson = resumeLesson ?? recommendation?.lesson;
  const attemptRows = learning.attempts.slice(0, 5).map((attempt) => {
    const lesson = lessons.get(attempt.lessonId);
    return `<li class="activity-row">
      <span>${lesson ? `<a href="${lessonUrl(lesson)}">${escapeHtml(lesson.title)}</a>` : 'Archived lesson'}<span class="row-description">${escapeHtml(difficultyLabels[attempt.difficulty])} · ${displayDate(attempt.createdAt)}</span></span>
      <strong class="ui-badge" aria-label="${escapeHtml(attempt.score)} points out of ${escapeHtml(attempt.maxScore)}">${escapeHtml(attempt.score)} / ${escapeHtml(attempt.maxScore)}</strong>
    </li>`;
  }).join('');
  const savedLessons = learning.bookmarks.map((id) => lessons.get(id)).filter(Boolean);
  const notedLessons = Object.entries(learning.notes).filter(([id, value]) => value && lessons.has(id));
  const recentCompletions = Object.entries(learning.completedAt ?? {})
    .filter(([id]) => lessons.has(id)).sort((a, b) => Date.parse(b[1]) - Date.parse(a[1])).slice(0, 5);
  const readinessByScore = [...readiness].sort((a, b) => a.score - b.score);
  const lowestSkill = readinessByScore.find(item => item.score < 60);
  return `<div class="container page-shell dashboard-page">
    <header class="page-head learner-page-head">
      <h1>Welcome, ${escapeHtml(user.name)}</h1>${alerts(model)}
      <nav class="ui-toolbar learner-quick-links" aria-label="Learning shortcuts">
        <a class="text-link" href="/start">Guided Start</a><a class="text-link" href="/learn">Learning paths</a>
        <a class="text-link" href="/interview">Interview Prep</a><a class="text-link" href="/visuals">Walkthroughs</a>
        <a class="text-link" href="/practice">Projects</a><a class="text-link" href="/arcade">Arcade</a>
      </nav>
    </header>
    <div class="dashboard-overview">
      <section class="panel content-panel dashboard-banner dashboard-continue" aria-labelledby="dashboard-continue">
        <h2 id="dashboard-continue">Continue learning</h2>
        ${arcadeFirst && arcade.resume ? `<p class="ui-badge">Arcade mission in progress</p><h3>${escapeHtml(arcade.resume.title)}</h3>` : ''}
        ${nextLesson && !(arcadeFirst && arcade.resume) ? `<p class="ui-badge">${resumeLesson ? 'Last opened lesson' : 'Recommended lesson'}</p><h3>${escapeHtml(nextLesson.title)}</h3>` : ''}
        ${nextLesson && !resumeLesson ? `<p>${escapeHtml(recommendation.reason)}</p>` : ''}
        ${!nextLesson && !(arcadeFirst && arcade.resume) ? currentTrack
          ? '<p>You’ve finished the published lessons on your current path.</p>'
          : '<p>Choose a learning path to start a lesson or turn a concept into practice in Arcade.</p>' : ''}
        <div class="ui-toolbar">
          ${arcadeFirst ? `<a class="button button--primary" href="${arcade.resume ? '/arcade/' + arcade.resume.id : '/arcade'}">${arcade.resume ? 'Resume Arcade mission' : 'Play an Arcade mission'} →</a>` : ''}
          ${nextLesson ? `<a class="button button--${arcadeFirst ? 'secondary' : 'primary'}" href="${lessonUrl(nextLesson)}"${resumeLesson ? ` aria-label="Resume ${escapeHtml(resumeLesson.title)}"` : ''}>${resumeLesson ? 'Resume' : 'Open lesson'} ${arrow()}</a>` :
    `<a class="button button--${arcadeFirst ? 'secondary' : 'primary'}" href="${currentTrack ? trackUrl(currentTrack) : '/learn'}">${currentTrack ? 'Review your path' : 'Explore a learning path'} ${arrow()}</a>`}
        </div>
        ${resumeLesson && recommendation && recommendation.lesson.id !== resumeLesson.id ? `<div class="dashboard-recommendation">
          <p class="small muted">${escapeHtml(recommendation.reason)}</p><a class="text-link" href="${lessonUrl(recommendation.lesson)}">${escapeHtml(recommendation.lesson.title)} →</a>
        </div>` : ''}
      </section>
      <section class="panel content-panel dashboard-path" aria-labelledby="dashboard-path">
        <h2 id="dashboard-path">Current path</h2>
        ${currentTrack ? `<h3><a href="${trackUrl(currentTrack)}">${escapeHtml(currentTrack.title)}</a></h3>
          ${progressBar(currentTrack.lessons.filter(lesson => learning.completed.includes(lesson.id)).length,
            currentTrack.lessons.length, currentTrack.title + ' lesson progress', 'Published lessons')}
          ${combinedCourseProgress(currentTrack.lessons, learning.completed, arcade)}` :
    '<p>Set a career goal to get a personal lesson recommendation.</p>'}
        <a class="text-link" href="#career-goal">${currentTrack ? 'Change career goal' : 'Choose career goal'} ↓</a>
      </section>
    </div>
    <dl class="dashboard-stats" aria-label="Learning totals">
      <div class="panel stat"><dt>Lessons completed</dt><dd>${learning.completed.length}</dd></div>
      <div class="panel stat"><dt>${Number.isInteger(learning.attemptCount) ? 'Quizzes taken' : 'Recent quiz attempts'}</dt>
        <dd>${learning.attemptCount ?? learning.attempts.length}</dd></div>
      ${Number.isInteger(streak) ? `<div class="panel stat"><dt>Current learning streak</dt><dd>${streak} <small>${streak === 1 ? 'day' : 'days'}</small></dd></div>` : ''}
      ${showArcade ? `<div class="panel stat"><dt>Concepts demonstrated in Arcade</dt><dd>${arcade.skills.size}</dd></div>` : ''}
    </dl>
    ${showArcade ? `<div class="dashboard-grid dashboard-practice">
      <section class="panel content-panel">
        <h2>Daily Arcade challenge</h2>
        ${arcade.daily ? `<p><a class="text-link" href="/arcade/${arcade.daily.id}">${escapeHtml(arcade.daily.title)} →</a></p>
          ${arcade.dailyComplete ? '<p class="ui-badge ui-badge--success">Completed today</p>' : ''}` : '<p>Browse the mission catalog to find a practice challenge.</p>'}
      </section>
      <section class="panel content-panel">
        <h2>Achievements</h2>
        <p>Arcade level ${arcade.level} <span aria-hidden="true">·</span> ${arcade.xp} XP</p>
        ${arcade.badges.length ? `<ul class="dashboard-badges">${arcade.badges.map(label => `<li class="ui-badge ui-badge--success">${escapeHtml(label)}</li>`).join('')}</ul>` :
    '<p class="small muted">Master an Arcade mission to earn your first achievement.</p>'}
      </section>
    </div>` : ''}
    <div class="dashboard-grid dashboard-activity">
      <section class="panel content-panel">
        <h2>Interview readiness</h2><p>Scores reflect the quizzes you’ve taken for each skill.</p>
        ${lowestSkill ? `<p class="ui-badge ui-badge--warning">Review ${escapeHtml(displaySkill(lowestSkill.skill))}</p>` : ''}
        ${readinessByScore.length ? `<ul class="activity-list">${readinessByScore.map((item) =>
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
    <div class="dashboard-grid dashboard-activity">
      <section class="panel content-panel"><h2>Recently completed</h2>
        ${recentCompletions.length ? `<ul class="activity-list">${recentCompletions.map(([id, date]) => `<li class="activity-row">
          <a href="${lessonUrl(lessons.get(id))}">${escapeHtml(lessons.get(id).title)}</a><span class="small muted">${displayDate(date)}</span>
        </li>`).join('')}</ul>` : '<p>Lessons appear here after you mark them complete.</p>'}
      </section>
      <section class="panel content-panel"><h2>Bookmarks</h2>
        ${savedLessons.length ? `<ul class="activity-list">${savedLessons.map((lesson) => `<li class="activity-row"><a href="${lessonUrl(lesson)}">${escapeHtml(lesson.title)}</a></li>`).join('')}</ul>` : '<p>Bookmark a lesson to find it here.</p>'}
      </section>
      <section class="panel content-panel"><h2>Personal notes</h2>
        ${notedLessons.length ? `<ul class="activity-list">${notedLessons.map(([id, value]) => `<li class="activity-row activity-row--note">
          <a href="${lessonUrl(lessons.get(id))}#note">${escapeHtml(lessons.get(id).title)}</a>
          <span class="row-description">${escapeHtml(Array.from(value).slice(0, 180).join(''))}${Array.from(value).length > 180 ? '…' : ''}</span>
        </li>`).join('')}</ul>` : '<p>Notes you save in lessons appear here.</p>'}
      </section>
      <section class="panel content-panel" id="career-goal">
        <h2>Career goal</h2>
        <form class="ui-stack" method="post" action="/dashboard/goal">${csrf(model)}
          <div class="ui-field"><label for="goal">What are you working toward?</label>
            <select id="goal" name="goal" required>
              <option value="" disabled${learning.goal ? '' : ' selected'}>Choose a path</option>
              ${tracks.map(track => `<option value="${escapeHtml(track.id)}"${track.id === learning.goal ? ' selected' : ''}>${escapeHtml(track.title)}</option>`).join('')}
            </select>
          </div>
          <button class="button button--secondary" type="submit">Save career goal</button>
        </form>
      </section>
    </div>
  </div>`;
}

function authPage(page, model) {
  const isNew = page === 'register';
  const title = isNew ? 'Create an account' : 'Welcome back';
  return `<div class="container auth-shell">
    <section class="panel auth-panel">
      <header class="auth-panel-head"><h1>${title}</h1>
        <p>${isNew ? 'Save your progress, quiz results, bookmarks, and notes.' : 'Sign in to pick up where you left off.'}</p></header>
      ${alerts(model)}
      <form class="ui-stack" method="post" action="/${page}">
        ${csrf(model)}
        ${isNew ? '<div class="ui-field"><label for="name">Display name</label><input id="name" name="name" type="text" autocomplete="nickname" maxlength="80" required></div>' : ''}
        <div class="ui-field"><label for="email">Email address</label>
          <input id="email" name="email" type="email" autocomplete="email" autocapitalize="none" maxlength="254" required></div>
        <div class="ui-field"><label for="password">Password</label>
          <input id="password" name="password" type="password" autocomplete="${isNew ? 'new' : 'current'}-password"${isNew ? ' minlength="12" maxlength="128" aria-describedby="password-help"' : ''} required>
          ${isNew ? '<p class="ui-help" id="password-help">Use at least 12 characters. Password recovery is not available yet.</p>' : ''}</div>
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
      <p>Guided Start saves practice results, bookmarks, and notes in this browser. Interview Prep saves review choices and retry dates here. Written interview answers stay in the open page.</p>
    </section>
    <section class="lesson-section">
      <h2>Manage your data</h2>
      <p>You can change or remove your notes from the lesson page. To delete your account and its learning records, sign in and open <a href="/profile">Account</a>. Hosting backups may retain older records until those backups expire.</p>
      <p>Use <a href="/start#local-progress">browser progress</a> to export or reset guided study data. Manage interview review items in <a href="/interview#interview-deck-title">Interview Prep</a>.</p>
    </section>
  </article>`;
}

function profile(model) {
  return `<div class="container narrow page-shell account-page">
    <header class="page-head learner-page-head"><h1>Your account</h1>${alerts(model)}</header>
    <section class="panel content-panel">
      <h2>Profile</h2>
      <dl class="profile-info"><div><dt>Display name</dt><dd>${escapeHtml(model.user.name)}</dd></div>
        <div><dt>Email address</dt><dd>${escapeHtml(model.user.email)}</dd></div></dl>
      <div class="ui-toolbar account-actions"><a class="text-link" href="/arcade#preferences">Learning mode and Arcade privacy preferences →</a>
        ${postButton(model, '/logout', 'Log out')}</div>
    </section>
    <section class="panel content-panel section account-danger">
      <h2>Account deletion</h2>
      <details${model.error ? ' open' : ''}>
        <summary>Review account deletion</summary>
        <p id="deletion-warning">This permanently deletes your account, progress, results, notes, and bookmarks.</p>
        <form method="post" action="/profile/delete" class="ui-stack">${csrf(model)}
          <div class="ui-field"><label for="confirm-password">Confirm with your password</label>
            <input id="confirm-password" name="password" type="password" autocomplete="current-password" aria-describedby="deletion-warning" required></div>
          <button class="button button--danger" type="submit">Delete my account</button>
        </form>
      </details>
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
    <header class="resource-header">
      <a class="text-link resource-crumb" href="/tracks/networking-engineer">← Networking syllabus</a>
      <h1>Network protocol field guide</h1>
      <p class="lede">Follow the exchange, read the frame or packet field by field, and verify what the device does using the CLI or a capture.</p>
      <div class="resource-actions"><a class="text-link" href="/curriculum-map?kind=protocols">View the protocol register</a>
        <a class="text-link" href="/studio/network">Network Studio</a><a class="text-link" href="/visual-inventory">Visualization inventory</a></div>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/protocols" method="get" role="search">
      <div class="ui-field"><label for="protocol-query">Search protocols</label><input id="protocol-query" name="q" type="search" value="${escapeHtml(model.search)}" maxlength="80" placeholder="Ethernet, OSPF, TCP…"></div>
      <div class="ui-field"><label for="protocol-stage">Study stage</label><select id="protocol-stage" name="stage">
        <option value="">Every stage</option>${stagesInOrder.map(item => `<option${item === stage ? ' selected' : ''}>${item}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Filter protocols</button>
    </form>
    ${resultStatus(matches.length, 'guide', model.search || stage ? '/protocols' : '')}
    <details class="panel catalog-fold"><summary>Networking study tools</summary>
      <nav class="path-links" aria-label="Networking study tools">
        <a href="/tools/osi">OSI walkthrough</a><a href="/lessons/network-l1-links">Physical link checks</a>
        <a href="/standards">RFC study index</a><a href="/captures">Packet capture library</a>
        <a href="/configurations">CLI configuration library</a>
      </nav>
    </details>
    ${matches.length ? stagesInOrder.map(item => {
      const current = matches.filter(guide => guide.stage === item);
      return current.length ? `<section class="catalog-section"><div class="section-heading">
        <h2>${item}</h2><span class="small muted">${current.length} guides</span>
        </div>${guideLinks(current)}</section>` : '';
    }).join('') : emptyCatalog('No matching guides', 'Try a protocol name or select a different study stage.', '/protocols', 'View all protocols')}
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
    <header class="resource-header"><a class="text-link resource-crumb" href="/protocols">← Protocol field guide</a>
      <h1>RFC study index</h1>
      <p class="lede">${rfcReadingIndex.length} selected specifications with study prompts, publication dates, and links to their updates or replacements. Check the <a href="https://www.rfc-editor.org/search/rfc_search.php">RFC Editor</a> record before implementing a specification.</p>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/standards" method="get" role="search">
      <div class="ui-field"><label for="rfc-query">Search by RFC number or topic</label>
      <input id="rfc-query" name="q" type="search" value="${escapeHtml(search)}" placeholder="9293 or VXLAN" maxlength="80"></div>
      <button class="button button--primary" type="submit">Search</button>
    </form>
    ${resultStatus([...groups.values()].reduce((count, entries) => count + entries.length, 0), 'RFC', search ? '/standards' : '')}
    ${groups.size ? [...groups.entries()].map(([name, entries]) => `<section class="catalog-section">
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
    </section>`).join('') : emptyCatalog('No matching RFCs', 'Try a different number or a protocol name.', '/standards', 'View the RFC index')}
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

function technicalContents(label, outline) {
  return `<details class="panel technical-contents"><summary>${label}</summary>
    <nav aria-label="${label}"><ul>${outline.map(([id, title]) =>
      `<li><a href="#${id}">${escapeHtml(title)}</a></li>`).join('')}</ul></nav>
  </details>`;
}

function protocolPage({ guide }) {
  const relatedCaptures = captureLibrary.filter(entry => entry.protocols.includes(guide.id));
  const relatedLayouts = layouts.filter(layout => (layout.protocol ?? layout.id) === guide.id);
  const headings = guide.sections.map((section, index) => ['concept-' + (index + 1), section.title]);
  const { profile, knowledgeChecks } = guide;
  const relatedGuides = profile?.relatedIds.map(getProtocol) ?? [];
  const outline = [...(profile ? [['protocol-profile', 'Protocol context']] : []), ...headings,
    ['wire-format', 'Wire format'], ['configuration', 'Commands and configuration'], ['guided-lab', 'Guided lab'],
    ...(knowledgeChecks ? [['knowledge-check', 'Check your understanding']] : []),
    ['sources', 'References']];
  return `<div class="container page-shell">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/protocols">Protocol field guide</a><span> / </span><span aria-current="page">${escapeHtml(guide.title)}</span></nav>
    <article class="technical-layout">
      <header class="resource-header technical-heading"><p class="eyebrow">${escapeHtml(guide.layer)} · ${escapeHtml(guide.stage)}</p>
          <h1>${escapeHtml(guide.title)}</h1><p class="lede">${escapeHtml(guide.summary)}</p>
          ${protocolStudioLinks(guide.id)}</header>
      ${technicalContents('Guide contents', outline)}
      <div class="lesson-article technical-guide">
        ${guide.id === 'ethernet' ? lessonIllustration('network-ethernet', { href: '#wire-format', label: 'Inspect the frame format' }) : ''}
        ${profile ? `<section class="lesson-section" id="protocol-profile"><h2>Protocol context</h2>
          <dl class="checklist-checks">
            <div><dt>Family</dt><dd>${escapeHtml(profile.family)}</dd></div>
            <div><dt>Standards status</dt><dd>${escapeHtml(profile.standardsStatus)}</dd></div>
            <div><dt>Lifecycle</dt><dd>${escapeHtml(profile.lifecycle[0].toUpperCase() + profile.lifecycle.slice(1))}</dd></div>
            <div><dt>Last reviewed</dt><dd><time datetime="${escapeHtml(profile.reviewed)}">${escapeHtml(profile.reviewed)}</time></dd></div>
          </dl><p>${escapeHtml(profile.layerNote)}</p>
          ${relatedGuides.length ? `<nav class="path-links" aria-label="Related protocols">${relatedGuides.map(item =>
            `<a href="${protocolUrl(item)}">${escapeHtml(item.title)}</a>`).join('')}</nav>` : ''}
        </section>` : ''}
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
          ${guide.id === 'sctp' ? '<p><a class="button button--secondary" href="/labs/sctp/inspect_sctp.py" download>Download the offline lab script</a></p>' : ''}
          <ol class="scope-list">${guide.lab.tasks.map(task => `<li>${escapeHtml(task)}</li>`).join('')}</ol>
          <h3>Check your result</h3><ul class="scope-list">${guide.lab.expected.map(result => `<li>${escapeHtml(result)}</li>`).join('')}</ul>
          ${guide.id === 'dot1q' ? '<a class="text-link" href="https://github.com/Bharath-1157/ITVerse/tree/main/networking-labs/vlan-forwarding">Run the Linux access VLAN lab →</a>' : ''}
          ${relatedCaptures.map(entry => `<p><a class="text-link" href="/captures#${entry.id}">${escapeHtml(entry.kind)} — open the capture walkthrough →</a></p>`).join('')}
        </section>
        ${knowledgeChecks ? `<section class="lesson-section ui-stack" id="knowledge-check"><h2>Check your understanding</h2>
          ${knowledgeChecks.map(check => `<details class="panel catalog-fold"><summary>${escapeHtml(check.prompt)}</summary>
            ${paragraphs(check.answer)}</details>`).join('')}
        </section>` : ''}
        <section class="lesson-section references" id="sources"><h2>Primary references</h2>
          <ul>${guide.references.map(referenceItem).join('')}</ul>
        </section>
        ${guide.lessonIds.length ? `<section class="lesson-section"><h2>Related lessons and quizzes</h2>
          ${lessonRows(guide.lessonIds.map(getLesson), [])}</section>` : ''}
        <script src="/copy-code.js" defer></script>
      </div>
    </article>
  </div>`;
}

function capturesPage() {
  return `<div class="container page-shell"><header class="resource-header">
    <a class="text-link resource-crumb" href="/protocols">← Network protocol field guide</a>
    <h1>Packet capture library</h1>
    <p class="lede">Open a capture in Wireshark and follow the frames with the listed filters. Each file identifies its lab or synthetic origin.</p>
  </header><div class="syllabus-sections capture-grid">
    ${captureLibrary.map(entry => `<article class="panel content-panel syllabus-module" id="${entry.id}">
      <p class="eyebrow">${escapeHtml(entry.kind)} · ${entry.frames} frames</p>
      <h2>${escapeHtml(entry.title)}</h2><p>${escapeHtml(entry.summary)}</p>
      <div class="button-row"><a class="button button--primary" href="/captures/${entry.id}/download">Download ${entry.filename.endsWith('.pcapng') ? 'PCAPNG' : 'PCAP'} ↓</a>
        ${entry.lesson ? `<a class="button button--secondary" href="${lessonUrl(getLesson(entry.lesson))}">Open the related lesson</a>` : ''}
        ${entry.runUrl ? `<a class="text-link" href="${escapeHtml(externalUrl(entry.runUrl))}">Linux CI evidence ${arrow()}</a>` : ''}
      </div>
      <details class="capture-provenance catalog-fold"><summary>Capture environment and checksum</summary>
        <dl class="small muted"><dt>Environment</dt><dd>${escapeHtml(entry.environment)}</dd>
        <dt>SHA-256</dt><dd><code class="packet-binary">${entry.sha256}</code></dd></dl></details>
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
    <header class="resource-header"><a class="text-link resource-crumb" href="/protocols">← Protocol field guide</a>
      <h1>Network configuration library</h1>
      <p class="lede">Find configuration and verification commands by platform, protocol, or command text. Check the guide for the topology and expected output.</p>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/configurations" method="get" role="search">
      <div class="ui-field"><label for="cli-query">Search commands</label><input id="cli-query" name="q" type="search" value="${escapeHtml(search)}" maxlength="80" placeholder="Try OSPF or show vlan"></div>
      <div class="ui-field"><label for="cli-platform">Platform</label><select id="cli-platform" name="platform">
        <option value="">All platforms</option>${platforms.map(item => `<option value="${escapeHtml(item)}"${item === platform ? ' selected' : ''}>${escapeHtml(item)}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Find commands</button>
    </form>
    ${resultStatus(matching.length, 'command set', search || platform ? '/configurations' : '')}
    <details class="panel catalog-fold"><summary>Executed Linux and FRRouting labs</summary>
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
    </details>
    <section class="catalog-section" aria-label="Command references">
      ${matching.length ? `
      <div class="syllabus-sections">${matching.map(({ guide, block }) => `<details class="panel content-panel">
        <summary><strong>${escapeHtml(guide.title)}</strong> · ${escapeHtml(block.platform)}</summary>
        <p>${escapeHtml(block.context)}</p>
        <ol class="technical-steps">${block.steps.map(step => `<li><p>${escapeHtml(step.purpose)}</p>${codeBlock(step.command)}
          <p><strong>Expected result</strong> ${escapeHtml(step.expected)}</p></li>`).join('')}</ol>
        <a class="text-link" href="/protocols/${guide.id}#configuration">Read the full guide →</a>
      </details>`).join('')}</div>` : emptyCatalog('No matching commands', 'Try a command name or choose another platform.', '/configurations', 'View all command sets')}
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
  return `<div class="container page-shell"><header class="resource-header">
    <a class="text-link resource-crumb" href="/learn?area=programming">← Programming syllabus</a>
    <h1>Guided programming projects</h1><p class="lede">Build a small program, run it on your machine, then check its normal output and failure cases. Every project includes a reference implementation and suggested reading.</p>
    <div class="resource-actions"><a class="button button--secondary" href="/practice-lab">Open Practice Lab</a></div>
    </header>
    <form class="ui-toolbar panel catalog-toolbar" action="/practice" method="get" aria-label="Filter projects">
      <div class="ui-field"><label for="project-track">Course</label><select id="project-track" name="track">
        <option value="">All courses</option>${programming.map(track => `<option value="${track.id}"${track.id === trackId ? ' selected' : ''}>${escapeHtml(track.shortTitle)}</option>`).join('')}
      </select></div>
      <div class="ui-field"><label for="project-level">Level</label><select id="project-level" name="level">
        <option value="">All levels</option>${projectLevels.map(item => `<option value="${item}"${item === level ? ' selected' : ''}>${projectLevelName(item)}</option>`).join('')}
      </select></div>
      <button class="button button--primary" type="submit">Filter projects</button>
    </form>
    ${resultStatus(matching.length, 'project', trackId || level ? '/practice' : '')}
    ${matching.length ? `<ul class="guide-links">${matching.map(project => `<li class="panel guide-tile">
      <a href="${projectUrl(project)}"><small>${escapeHtml(getTrack(project.trackId).shortTitle)} · ${projectLevelName(project.level)}</small>
        <strong>${escapeHtml(project.title)} <span aria-hidden="true">→</span></strong><span>${escapeHtml(project.summary)}</span>
      </a>
    </li>`).join('')}</ul>` : emptyCatalog('No matching projects', 'Choose another level or include all courses.', '/practice', 'View all projects')}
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

function projectPage({ project, track, studyMode: requested }) {
  const visuals = visualsForProject(project.id);
  const mode = visuals.length ? requested : null;
  const path = projectUrl(project);
  const showRead = !mode || mode === 'read';
  const showVisual = !mode || mode === 'visual';
  const showPractice = !mode || mode === 'practice';
  const outline = [
    ...(showRead ? [['setup', 'Setup'], ['work', 'Build it step by step']] : []),
    ...(showVisual ? visuals.map(visual => [visual.id, visual.title]) : []),
    ...(showPractice ? [['run', 'Run and check'], ['extend', 'Extend the project']] : []),
    ['reading', 'Suggested reading'],
  ];
  const lesson = track.lessons.find(item => item.projectIds?.includes(project.id));
  return `<div class="container page-shell">
    <nav class="breadcrumbs" aria-label="Breadcrumb"><a href="/practice">Projects</a><span> / </span><a href="${trackUrl(track)}">${escapeHtml(track.title)}</a></nav>
    <article class="technical-layout" data-study-mode="${mode ?? 'all'}">
      <header class="resource-header technical-heading"><p class="eyebrow">${escapeHtml(track.shortTitle)} · ${projectLevelName(project.level)}</p>
        <h1>${escapeHtml(project.title)}</h1><p class="lede">${escapeHtml(project.summary)}</p>
        <div class="resource-actions"><a class="button button--primary project-download" href="${projectUrl(project)}/download" download>Download ${escapeHtml(project.filename)} ↓</a>
          <a class="text-link" href="${showPractice ? '#run' : studyHref(path, 'practice', 'run')}">See how to run and check</a>
          ${lesson ? `<a class="text-link" href="${lessonUrl(lesson)}">Read the linked lesson →</a>` : ''}</div>
        ${visuals.length ? `<div class="study-project-modes">${studyNavigation(path, mode)}</div>` : ''}
      </header>
      ${technicalContents('Project contents', outline)}
      <div class="lesson-article technical-guide study-sections" id="study-content">
        ${showRead ? `
        <section class="lesson-section" id="setup"><h2>Setup</h2>${paragraphs(project.setup)}
        </section>
        <section class="lesson-section" id="work"><h2>Build it step by step</h2>
          <ol class="technical-steps">${project.steps.map(step => `<li><h3>${escapeHtml(step.title)}</h3>${paragraphs(step.text)}</li>`).join('')}</ol>
          <details class="panel content-panel"><summary>Reference implementation</summary>${codeBlock(project.code)}</details>
        </section>` : ''}
        ${showVisual ? visuals.map(visual => walkthrough(visual)).join('') : ''}
        ${mode === 'practice' ? `<section class="lesson-section"><h2>Reference source</h2>
          ${codeWorkspace({ title: project.title, code: project.code, filename: project.filename }, track, 'project-source')}</section>` : ''}
        ${showPractice ? `
        <section class="lesson-section" id="run"><h2>Run and check</h2>${codeBlock(project.run)}<h3>Expected result</h3>${codeBlock(project.expected)}
          <ul class="scope-list">${project.checks.map(check => `<li>${escapeHtml(check)}</li>`).join('')}</ul>
          ${projectTestCases(project.verification)}
        </section>
        <section class="lesson-section" id="extend"><h2>Extend the project</h2><ul class="scope-list">
          ${project.extensions.map(extension => `<li>${escapeHtml(extension)}</li>`).join('')}
        </ul></section>` : ''}
        <section class="lesson-section references" id="reading"><h2>Suggested reading</h2><ul>${project.references.map(referenceItem).join('')}</ul></section>
        <script src="/copy-code.js" defer></script>
        ${showVisual && visuals.length ? '<script src="/lesson-visuals.js?v=trace-player" defer></script>' : ''}
        ${mode === 'practice' ? '<script src="/code-workspace.js" defer></script>' : ''}
      </div>
    </article>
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
    case 'visual-index': return visualIndex(model.visualFilters);
    case 'visual': return `<div class="container page-shell"><header class="resource-header">
      <a class="text-link resource-crumb" href="/visuals">← Visual walkthroughs</a>
      <h1 id="${model.visual.id}-heading">${escapeHtml(model.visual.title)}</h1>
      <p class="lede">${escapeHtml(model.visual.summary)}</p>
      <a class="text-link" href="${lessonUrl(model.lesson)}">Read ${escapeHtml(model.lesson.title)} →</a></header>
      ${walkthrough(model.visual, { pageTitle: true })}<script src="/lesson-visuals.js?v=trace-player" defer></script></div>`;
    case 'coverage-index': return masterChecklistPage();
    case 'scope-map': return curriculumMapPage(model.scopeFilters);
    case 'guided-start': return guidedStartPage(model.guidedFilters);
    case 'concept-map': return conceptMapPage(model.guidedFilters);
    case 'network-studio': return networkStudioPage(model.studioFilters);
    case 'c-workshop': return cWorkshopPage(model.workshopFilters);
    case 'interview': return interviewPage(model.interviewFilters);
    case 'visual-inventory': return visualInventoryPage(model.inventoryFilters);
    case 'language-reference': return languageReferencePage(model.referenceFilters);
    case 'practice-lab': return practiceLabPage(model.practiceLabFilters);
    case 'language-workshops': return languageWorkshopsPage(model.languageWorkshopFilters);
    case 'glossary': return glossaryPage(model.glossaryFilters);
    case 'track-coverage': return coveragePage(model.evidence, subjectChecklist(getChecklist(model.evidence.trackId), model.coverageFilters));
    case 'cs-coverage': return computerSciencePage(model.checklist, model.coverageFilters);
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
  const description = (page === 'lesson' ? model.lesson.summary : null) ??
    model.guide?.summary ?? model.project?.summary ??
    (page === 'scope-map' ? 'Compare published and planned programming paths, network protocols, and their prerequisites.' : null) ??
    (page === 'glossary' ? 'Search programming and networking terms with worked examples and links to ITVerse lessons.' : null) ??
    'Learn programming and networking with guided lessons, exercises, and quizzes.';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <title>${escapeHtml(title)} · ITVerse</title>
  <script src="/theme.js"></script>
  <script src="/site-shell.js" defer></script>
  <link rel="stylesheet" href="/design-system.css">
  <link rel="stylesheet" href="/app.css">
  <link rel="stylesheet" href="/study.css?v=trace-player">
  ${['lesson', 'visual', 'project', 'coverage-index', 'track-coverage', 'cs-coverage'].includes(page) ? '<link rel="stylesheet" href="/study-modes.css">' : ''}
  ${page === 'lesson' && model.lesson.id === 'c-types-conversions' ? '<link rel="stylesheet" href="/conversion-lab.css?v=branch-diagram"><script src="/conversion-lab.js?v=branch-diagram" defer></script>' : ''}
  ${catalogPages.has(page) ? '<link rel="stylesheet" href="/catalog.css">' : ''}
  ${['guided-start', 'concept-map', 'lesson'].includes(page) ? '<link rel="stylesheet" href="/guided-learning.css">' : ''}
  ${page === 'network-studio' ? '<link rel="stylesheet" href="/network-studio.css">' : ''}
  ${page === 'c-workshop' ? '<link rel="stylesheet" href="/c-workshop.css">' : ''}
  ${page === 'interview' ? '<link rel="stylesheet" href="/interview.css">' : ''}
  ${page === 'practice-lab' ? '<link rel="stylesheet" href="/practice-lab.css">' : ''}
  ${page === 'language-workshops' ? '<link rel="stylesheet" href="/language-workshops.css">' : ''}
  ${['dashboard', 'profile', 'login', 'register', 'track', 'lesson', 'quiz', 'result', 'mentor'].includes(page) ? '<link rel="stylesheet" href="/learner.css">' : ''}
  ${page.startsWith('arcade') || page === 'learn' ? '<link rel="stylesheet" href="/arcade.css">' : ''}
  ${page === 'arcade-game' ? '<link rel="stylesheet" href="/arcade-scene.css"><link rel="stylesheet" href="/arcade-challenge.css">' : ''}
  ${page === 'lesson' ? '<script src="/lesson-visuals.js?v=trace-player" defer></script><script src="/code-workspace.js" defer></script>' : ''}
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
