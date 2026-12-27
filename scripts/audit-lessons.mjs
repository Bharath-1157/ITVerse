import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { getLesson, getStudyLessons, getSyllabus, tracks } from '../src/curriculum.mjs';
import { getProject } from '../src/field-guides.mjs';
import { trackEvidence, visualsForLesson } from '../src/learning-evidence.mjs';
import { gamesForLesson } from '../src/arcade.mjs';

const benchmarkId = 'c-types-conversions';
const practiceLevels = ['beginner', 'intermediate', 'advanced', 'interview'];
const assessmentLevels = ['beginner', 'advanced', 'interview'];
const programming = tracks.filter(track => track.icon !== 'network');
const browserRegistry = new URL('../curriculum/verification/browser-lessons.json', import.meta.url);
const proseWords = value => value.trim().split(/\s+/).filter(Boolean).length;
const methodology = [
  'Checks lesson structure, timing arithmetic and prerequisite order in both the syllabus and published study sequence.',
  'Counts registered fixtures with matchable lesson source. Use check-lessons.mjs and check-projects.mjs to run the native and browser checks.',
  'The lesson benchmark counts a browser source section once across its registered runs.',
  'Review pacing by working through the examples and practice, then compare observed time with the published split.',
  'Debugging and applied-work titles are leads for editorial review. Claims about depth, mastery or professional proficiency require separate evidence.',
  'Topic links, reference metadata and code workspaces show what is present. Check accuracy, source quality and explanations separately.',
];
const gapLabels = {
  timing: 'Missing explicit or consistent study and practice timing',
  prerequisites: 'Missing prerequisite declaration or invalid published order',
  learningStructure: 'Missing level, objectives, or a step-by-step walkthrough',
  exercise: 'Missing a main practice task',
  workedChallenges: 'Missing a worked challenge at one or more practice levels',
  assessments: 'Missing an explained question at one or more assessment tiers',
  visuals: 'Missing a registered visual walkthrough',
  runnable: 'Missing a registered native or browser fixture',
  references: 'Missing a cited source',
};

function indexBrowserFixtures() {
  const fixturesByLesson = new Map();
  for (const fixture of JSON.parse(readFileSync(browserRegistry, 'utf8'))) {
    const lesson = getLesson(fixture.lessonId);
    const sections = lesson?.body.filter(section => section.title === fixture.title) ?? [];
    const [section] = sections;
    const assertions = Array.isArray(fixture.checks) ? fixture.checks.filter(check =>
      typeof check.selector === 'string' && check.selector.trim() &&
      (typeof check.text === 'string' || (Number.isSafeInteger(check.count) && check.count >= 0) ||
        (check.style && Object.values(check.style).length > 0 &&
          Object.values(check.style).every(value => typeof value === 'string'))),
    ).length : 0;
    if (sections.length !== 1 || !section?.code || assertions === 0 || assertions !== fixture.checks.length) {
      throw new Error('Browser fixture lacks a unique lesson section, source, or assertions: ' +
        fixture.lessonId + ' / ' + fixture.title);
    }
    const registered = fixturesByLesson.get(lesson.id) ?? [];
    registered.push({ section: fixture.title, filename: section.filename ?? null, assertions });
    fixturesByLesson.set(lesson.id, registered);
  }
  return fixturesByLesson;
}

function prerequisitesFor(lesson, studyPositions, syllabusPositions) {
  const declared = Array.isArray(lesson.prerequisites);
  const ids = lesson.prerequisites ?? [];
  const orderProblems = positions => ids.filter(id =>
    !positions.has(id) || positions.get(id) >= positions.get(lesson.id),
  );
  return {
    declared, ids, outOfStudyOrder: orderProblems(studyPositions), outOfSyllabusOrder: orderProblems(syllabusPositions),
  };
}

function lessonAudit(lesson, module, studyPositions, syllabusPositions, concepts, browserFixtures) {
  const titleWithSource = (kind, item) => ({ kind, title: item.title });
  const prerequisites = prerequisitesFor(lesson, studyPositions, syllabusPositions);
  const visuals = visualsForLesson(lesson.id).map(visual => ({
    id: visual.id, title: visual.title, frames: visual.frames.length,
  }));
  const native = lesson.body.flatMap(({ title, example }) => example ? [{
    section: title,
    filename: example.filename,
    runtime: example.runtime,
    standard: example.standard ?? null,
    browserPlayground: example.browser === true,
    embeddedTests: example.testCount ?? null,
    companions: example.companions ?? [],
  }] : []);
  const browser = browserFixtures.get(lesson.id) ?? [];
  const browserSections = new Set(browser.map(example => example.section));
  const companionNames = new Set(native.flatMap(example => example.companions));
  const otherCodeSections = lesson.body.filter(section =>
    section.code && !section.example && !browserSections.has(section.title) && !companionNames.has(section.filename),
  ).map(section => ({ title: section.title, filename: section.filename ?? null }));
  const challenges = (lesson.challenges ?? []).filter(challenge => challenge.prompt.trim() && challenge.solution.trim());
  const tiers = Object.fromEntries(assessmentLevels.map(level => [level,
    lesson.questions.filter(question => question.difficulty === level && question.explanation.trim()).length,
  ]));
  const timing = {
    total: lesson.minutes, study: lesson.timing?.study ?? null, practice: lesson.timing?.practice ?? null,
  };
  const references = lesson.references.map(reference => ({
    title: reference.title, url: reference.url, accessed: reference.accessed ?? null,
  }));
  const projects = (lesson.projectIds ?? []).map(id => {
    const project = getProject(id);
    if (!project || project.trackId !== lesson.trackId) {
      throw new Error('Lesson ' + lesson.id + ' links to a missing project or a project in another course: ' + id);
    }
    return {
      id, title: project.title, level: project.level,
      fixtureRuntime: project.verification?.runtime ?? null,
      registeredChecks: project.verification?.cases?.length ?? project.verification?.checks?.length ?? 0,
    };
  });
  const assessedTitles = [
    ...lesson.body.map(item => titleWithSource('section', item)),
    ...challenges.map(item => titleWithSource('worked challenge', item)),
    ...projects.map(item => titleWithSource('linked project', item)),
  ];
  const evidence = {
    timing: [timing.study, timing.practice].every(value => Number.isSafeInteger(value) && value > 0) &&
      timing.study + timing.practice === timing.total,
    prerequisites: prerequisites.declared &&
      prerequisites.outOfStudyOrder.length === 0 && prerequisites.outOfSyllabusOrder.length === 0,
    learningStructure: Boolean(lesson.level && lesson.objectives?.length && lesson.flow?.steps.length >= 2),
    exercise: Boolean(lesson.exercise.trim()),
    workedChallenges: practiceLevels.every(level => challenges.some(challenge => challenge.level === level)),
    assessments: assessmentLevels.every(level => tiers[level] > 0),
    visuals: visuals.length > 0,
    runnable: native.length + browser.length > 0,
    references: references.length > 0,
  };
  return {
    id: lesson.id, trackId: lesson.trackId, moduleId: module.id, title: lesson.title,
    studyPosition: studyPositions.get(lesson.id) + 1, syllabusPosition: syllabusPositions.get(lesson.id) + 1,
    level: lesson.level ?? null, revision: lesson.revision, timing, prerequisites, concepts,
    objectives: lesson.objectives ?? [], flowSteps: lesson.flow?.steps.length ?? 0,
    visuals, fixtures: { native, browser, otherCodeSections },
    exercise: lesson.exercise, workedChallenges: challenges.map(({ level, title }) => ({ level, title })),
    assessmentTiers: tiers, references, projects, evidence,
    instructionalWords: lesson.body.reduce((total, section) => total + proseWords(section.text ?? ''), 0),
    arcade: gamesForLesson(lesson.id).map(game => ({ id: game.id, project: game.challenge?.execution ?? null })),
    gaps: Object.keys(gapLabels).filter(key => !evidence[key]),
    editorialSignals: {
      debugging: assessedTitles.filter(({ title }) =>
        /\b(debug|debugger|debugging|diagnos\w*|troubleshoot\w*|gdb|lldb|sanitizer\w*|valgrind|xtrace|stack trace|devtools)\b/i.test(title)),
      appliedWork: assessedTitles.filter(({ title }) =>
        /\b(benchmark\w*|profil\w*|production|deployment|deploy|release|observability|supervis\w*|integration|publish\w*|automation)\b/i.test(title)),
    },
  };
}

const runnableExampleCount = lesson => lesson.fixtures.native.length +
  new Set(lesson.fixtures.browser.map(fixture => fixture.section)).size;
const frameCount = lesson => lesson.visuals.reduce((total, visual) => total + visual.frames, 0);

function editorialPriorities(lesson, benchmark) {
  const actions = [];
  if (!lesson.evidence.prerequisites) actions.push('Declare or correct prerequisite sequence');
  if (!lesson.evidence.learningStructure) actions.push('Add measurable objectives and a guided trace');
  if (!lesson.evidence.workedChallenges) actions.push('Add worked practice at each tier');
  if (runnableExampleCount(lesson) < 2) actions.push('Add an independent runnable example');
  if (frameCount(lesson) < frameCount(benchmark)) actions.push('Review trace depth');
  if (!lesson.arcade.some(game => game.project) && !lesson.projects.length) actions.push('Add a tested applied task');
  if (!actions.length) actions.push('Review explanation, diagnostics, and measured practice time');
  return actions.join(' · ');
}

function benchmarkMatrix({ courses, benchmark }) {
  const lessons = courses.flatMap(course => course.lessons);
  const site = 'https://itverse-production.up.railway.app';
  const clean = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ');
  const row = cells => '| ' + cells.map(clean).join(' | ') + ' |';
  const coverageChecks = [lesson => lesson.evidence.prerequisites, lesson => lesson.evidence.learningStructure,
    lesson => lesson.evidence.workedChallenges, lesson => runnableExampleCount(lesson) >= 2,
    lesson => frameCount(lesson) >= frameCount(benchmark), lesson => lesson.arcade.some(game => game.project)];
  const threshold = [benchmark.objectives.length, benchmark.flowSteps, frameCount(benchmark), runnableExampleCount(benchmark)];
  const counts = lesson => [lesson.objectives.length, lesson.flowSteps, frameCount(lesson), runnableExampleCount(lesson)];
  return [
    '# Lesson-by-lesson benchmark matrix', '',
    'This evidence audit examines **' + lessons.length + ' published lessons** across **' + courses.length + ' paths**.',
    'The reference is [Choose C types and reason about conversions](' + site + '/lessons/' + benchmark.id + ').',
    '',
    'The C reference has ' + threshold[0] + ' objectives, ' + threshold[1] + ' walkthrough steps, ' + threshold[2] +
      ' visual frames, ' + threshold[3] + ' runnable examples and ' + benchmark.workedChallenges.length + ' worked practice levels.',
    'Counts surface the next review target. They do not judge accuracy, teaching depth, or whether the estimate matches observed learner time.',
    'The course gate looks for at least two independently runnable examples. Each browser source section counts once across viewport, preference, and other registered runs.',
    'The networking path uses the same evidence rubric. Protocol evidence and hardware validation are tracked in the [networking matrix](NETWORKING_COVERAGE_MATRIX.md).',
    '',
    row(['Path', 'Lessons', 'Declared prerequisites in order', 'Objectives and trace', 'Worked tiers', '≥2 runnable examples',
      '≥' + threshold[2] + ' visual frames', 'Linked Arcade workspaces']),
    row(['---', '---:', '---:', '---:', '---:', '---:', '---:', '---:']),
    ...courses.map(course => row([course.shortTitle, course.lessons.length,
      ...coverageChecks.map(check => course.lessons.filter(check).length)])),
    row(['**Total**', lessons.length, ...coverageChecks.map(check => lessons.filter(check).length)]),
    '', 'In each lesson row, the four evidence counts list objectives, walkthrough steps, visual frames and runnable examples.',
    'The timing column lists study and practice minutes. Text and example counts provide context for a human reader review.', '',
    ...courses.flatMap(course => [
      '## ' + course.shortTitle, '',
      row(['Lesson', 'Study + practice', 'Evidence counts', 'Instruction words', 'Worked tiers', 'Arcade workspace', 'Next editorial checks']),
      row(['---', '---:', '---:', '---:', '---:', '---', '---']),
      ...course.lessons.map(lesson => row([
        '[' + lesson.title + '](' + site + '/lessons/' + lesson.id + ')',
        lesson.timing.study + ' + ' + lesson.timing.practice, counts(lesson).join(' / '), lesson.instructionalWords,
        lesson.workedChallenges.length,
        lesson.arcade.filter(game => game.project).map(game => '[' + game.project + '](' + site + '/arcade/' + game.id + '#coding-challenge)').join(', ') || '—',
        editorialPriorities(lesson, benchmark),
      ])), '',
    ]),
    'Regenerate with `node scripts/audit-lessons.mjs --matrix`. Use `--all --json` for underlying evidence, including assessment tiers, references, lesson links, and registered fixtures.',
  ].join('\n');
}

function courseAudit(track, browserFixtures) {
  const ordered = getStudyLessons(track.id);
  const studyPositions = new Map(ordered.map(({ id }, index) => [id, index]));
  const modules = new Map(getSyllabus(track.id).modules.flatMap(module =>
    module.lessonIds.map(id => [id, module])));
  const syllabusPositions = new Map([...modules.keys()].map((id, index) => [id, index]));
  const inventory = trackEvidence(track.id);
  const concepts = inventory?.modules.flatMap(module => module.concepts) ?? [];
  return {
    id: track.id, title: track.title, shortTitle: track.shortTitle,
    topics: { tracked: concepts.length, linked: concepts.filter(concept => concept.lessonId).length },
    lessons: ordered.map(lesson => lessonAudit(lesson, modules.get(lesson.id), studyPositions, syllabusPositions,
      concepts.filter(concept => concept.lessonId === lesson.id).map(({ title }) => title), browserFixtures)),
  };
}

const count = (lessons, key) => lessons.filter(lesson => lesson.evidence[key]).length;

function markdown(report) {
  const { courses, benchmark } = report;
  const lessons = courses.flatMap(course => course.lessons);
  const scope = 'Audited ' + lessons.length + ' published lessons across ' + courses.length + ' programming courses.';
  const nativeTotal = lessons.reduce((sum, lesson) => sum + lesson.fixtures.native.length, 0);
  const browserFixtures = lessons.flatMap(lesson => lesson.fixtures.browser);
  const browserAssertions = browserFixtures.reduce((sum, fixture) => sum + fixture.assertions, 0);
  const fixtureCoverage = nativeTotal + ' native examples and ' + browserFixtures.length +
    ' browser fixtures (' + browserAssertions + ' assertions) are registered.';
  const columns = [
    ['Timing', 'timing'], ['Prerequisites', 'prerequisites'], ['Learning structure', 'learningStructure'],
    ['Practice', 'exercise'], ['Worked levels', 'workedChallenges'], ['Quiz tiers', 'assessments'],
    ['Visual', 'visuals'], ['Runnable', 'runnable'], ['Sources', 'references'],
  ];
  const courseRows = [
    '| Course | Lessons | ' + columns.map(([label]) => label).join(' | ') + ' |',
    '| --- | ---: | ' + columns.map(() => '---:').join(' | ') + ' |',
    ...courses.map(course => '| ' + course.shortTitle + ' | ' + course.lessons.length + ' | ' +
      columns.map(([, key]) => count(course.lessons, key)).join(' | ') + ' |'),
    '| **Total** | **' + lessons.length + '** | ' +
      columns.map(([, key]) => '**' + count(lessons, key) + '**').join(' | ') + ' |',
  ];
  const benchmarkHeading = '**' + benchmark.title + '** (`' + benchmark.id + '`, revision ' + benchmark.revision + ')';
  const benchmarkRows = [
    '- ' + benchmark.timing.total + ' minutes (' + benchmark.timing.study + ' study and ' + benchmark.timing.practice + ' practice).',
    '- ' + benchmark.objectives.length + ' objectives, ' + benchmark.flowSteps + ' walkthrough steps and ' +
      benchmark.visuals.reduce((sum, visual) => sum + visual.frames, 0) + ' diagram frames.',
    '- Runnable examples are ' + benchmark.fixtures.native.map(({ filename }) => '`' + filename + '`').join(', ') + '.',
    '- Worked practice covers ' + benchmark.workedChallenges.map(({ level }) => level).join(', ') + '.',
    ...benchmark.objectives.map(objective => '- ' + objective),
    '- Explained questions by tier are ' +
      Object.entries(benchmark.assessmentTiers).map(([level, total]) => total + ' ' + level).join(', ') + '.',
    '- Reference sources include ' + benchmark.references.map(({ title, url }) => '[' + title + '](' + url + ')').join(', ') + '.',
  ];
  const gapRows = Object.entries(gapLabels).flatMap(([key, label]) => {
    const affected = lessons.filter(lesson => !lesson.evidence[key]);
    if (!affected.length) return [];
    const sample = affected.slice(0, 6).map(({ id }) => '`' + id + '`').join(', ');
    const more = affected.length > 6 ? ' and ' + (affected.length - 6) + ' more' : '';
    const unit = affected.length === 1 ? ' lesson' : ' lessons';
    return ['- ' + label + ' in ' + affected.length + unit + ' (' + sample + more + ').'];
  });
  return [
    '# Programming lesson benchmark audit', '', scope, fixtureCoverage, '', ...courseRows, '',
    '## Reference lesson', '', benchmarkHeading, '', ...benchmarkRows, '', '## Structural gaps', '',
    ...(gapRows.length ? gapRows : ['Every audited lesson has the structural evidence listed above.']),
    '', '## How to read the audit', '', ...report.methodology.map(note => '- ' + note),
    '', 'Use `--json` for every lesson’s evidence, gaps and editorial leads.', '',
  ].join('\n');
}

const { values } = parseArgs({ options: {
  json: { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
  all: { type: 'boolean' }, matrix: { type: 'boolean' }, track: { type: 'string' }, lesson: { type: 'string' },
} });
if (values.help) {
  console.log('Usage: node scripts/audit-lessons.mjs [--all] [--matrix|--json] [--track <track-id>] [--lesson <lesson-id>]');
} else {
  const browserFixtures = indexBrowserFixtures();
  const allCourses = (values.all || values.matrix ? tracks : programming).map(track => courseAudit(track, browserFixtures));
  const benchmark = allCourses.flatMap(course => course.lessons).find(lesson => lesson.id === benchmarkId);
  if (!benchmark) throw new Error('Benchmark lesson is missing: ' + benchmarkId);
  const courses = allCourses.filter(course => !values.track || course.id === values.track)
    .map(course => ({
      ...course, lessons: course.lessons.filter(lesson => !values.lesson || lesson.id === values.lesson),
    }))
    .filter(course => course.lessons.length);
  if (!courses.length) throw new Error('No published lessons match that scope.');
  const report = { methodology, benchmark, courses };
  console.log(values.json ? JSON.stringify(report, null, 2) : values.matrix || values.all ? benchmarkMatrix(report) : markdown(report));
}
