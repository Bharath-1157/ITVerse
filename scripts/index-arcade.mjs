import { writeFileSync } from 'node:fs';
import { arcadeAreas, arcadeFixture, arcadeFormats, arcadeGames, arcadeLevels } from '../src/arcade.mjs';
import { getLesson, tracks } from '../src/curriculum.mjs';

const site = 'https://itverse-production.up.railway.app';
const escapeCell = value => String(value).replaceAll('|', '\\|').replaceAll('\n', ' ');
const row = cells => '| ' + cells.map(escapeCell).join(' | ') + ' |';
const levels = arcadeLevels.map(level => level[0].toUpperCase() + level.slice(1));
const programming = tracks.filter(track => track.icon !== 'network');
const transferRounds = arcadeGames.reduce((sum, game) => sum + (game.transfer?.length ?? 0), 0);
const allRounds = arcadeGames.reduce((sum, game) => sum + game.rounds.length, 0);
const workspaces = arcadeGames.filter(game => game.challenge);
const labels = [...programming.map(track => [track.shortTitle, track.id]), ['Networking', 'networking-engineer'],
  ['Computer science', 'computer-science']];
const categoryCounts = labels.map(([label, group]) => {
  const games = arcadeGames.filter(game => game.group === group);
  return row([label, ...arcadeLevels.map(level => games.filter(game => game.level === level).length),
    new Set(games.map(game => game.lessonId)).size, games.filter(game => game.challenge).length]);
});
const coverageSections = Object.entries(arcadeAreas).map(([area, label]) => {
  const selected = arcadeGames.filter(game => game.area === area);
  return [
    '## ' + label,
    '',
    row(['Mission', 'Objective', 'Lesson', 'Difficulty', 'Format', 'Practice evidence']),
    row(['---', '---', '---', '---', '---', '---']),
    ...selected.map(game => {
      const lesson = getLesson(game.lessonId);
      const linked = [...game.rounds, ...(game.transfer ?? [])].map(round => arcadeFixture(round, lesson)).filter(Boolean);
      const filenames = [...new Set(linked.map(item => item.example?.filename ?? item.filename))];
      return row([
        '[' + game.title + '](' + site + '/arcade/' + game.id + ')',
        game.objective,
        '[' + lesson.title + '](' + site + '/lessons/' + lesson.id + ')',
        levels[arcadeLevels.indexOf(game.level)], arcadeFormats[game.format],
        game.challenge ? '[' + game.challenge.execution + ' workspace](' + site + '/arcade/' + game.id + '#coding-challenge) · ' +
          game.challenge.cases.length + ' acceptance cases' :
          filenames.length ? filenames.map(name => '`' + name + '`').join(', ') : 'Lesson trace or modeled case',
      ]);
    }),
  ].join('\n');
});
const content = [
  '# Arcade mission-to-concept coverage',
  '',
  'The catalog contains **' + arcadeGames.length + ' missions** and **' + allRounds + ' main rounds** plus **' + transferRounds + ' transfer rounds**. Each mission links to the exact published lesson that teaches its objective.',
  'Each verified reference points to a published fixture or a standalone reference checked by the Arcade fixture runner.',
  'Modeled cases describe their assumptions and give a worked answer. ' +
    arcadeGames.filter(game => game.transfer).length + ' missions also have a fresh transfer case for replay.',
  workspaces.length + ' editable workspaces have ' + workspaces.reduce((total, game) => total + game.challenge.cases.length, 0) +
    ' authored acceptance cases, checked in CI. The workspace identifies whether it runs in the browser or on the learner’s computer.',
  '',
  row(['Path', ...levels, 'Linked lessons', 'Workspaces']),
  row(['---', '---:', '---:', '---:', '---:', '---:', '---:']),
  ...categoryCounts,
  '',
  'The [lesson benchmark matrix](LESSON_BENCHMARK_MATRIX.md) and the [programming completion matrix](CURRICULUM_COMPLETION_MATRIX.md) track the wider curriculum.',
  '',
  coverageSections.join('\n\n'),
  '',
].join('\n');
writeFileSync(new URL('../docs/ARCADE_COVERAGE.md', import.meta.url), content);
console.log(arcadeGames.length + ' missions and ' + allRounds + ' rounds indexed.');
