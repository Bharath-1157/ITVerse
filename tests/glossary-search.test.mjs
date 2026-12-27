import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogView } from '../src/catalog.mjs';
import { filterGlossary } from '../src/glossary.mjs';
import { glossaryPage } from '../src/glossary-views.mjs';

test('glossary finds aliases and respects subject and course filters', () => {
  const found = filterGlossary({ query: 'UB', group: 'c', trackId: 'c-developer' });
  assert.deepEqual(found.map(term => term.url), ['/glossary#undefined-behavior']);
  assert.deepEqual(filterGlossary({ query: 'UB', group: 'networking' }), []);
  assert.ok(filterGlossary({ query: 'tcp stream', group: 'networking' }).some(term => term.id === 'tcp-byte-stream'));

  const markup = glossaryPage(new URLSearchParams({ q: 'UB', group: 'c' }));
  assert.match(markup, /action="\/glossary" method="get"/);
  assert.match(markup, /<option value="c" selected>C<\/option>/);
  assert.match(markup, /id="undefined-behavior"/);
  assert.match(markup, /\/lessons\/c-types-conversions/);
  assert.match(markup, /n1570\.pdf/);
  assert.doesNotMatch(markup, /id="tcp-byte-stream"/);
  assert.match(glossaryPage(new URLSearchParams({ q: 'unlikely phrase qxxx' })), /No matching terms/);
});

test('curriculum lookup finds example source and protocol fields behind summary hits', () => {
  const lessons = catalogView(new URLSearchParams({ q: 'validate_minutes', track: 'python-developer' }));
  assert.ok(lessons.lessons.some(({ lesson }) => lesson.id === 'python-files-errors'));
  assert.equal(lessons.lessons.every(({ track }) => track.id === 'python-developer'), true);
  assert.equal(lessons.guides.length, 0);

  const field = catalogView(new URLSearchParams({ q: 'QDCOUNT' }));
  assert.ok(field.guides.some(guide => guide.id === 'dns'));
  const tcp = catalogView(new URLSearchParams({ q: 'tcp', area: 'networking' }));
  assert.equal(tcp.guides[0].id, 'tcp');
  assert.ok(tcp.glossary.some(term => term.id === 'tcp-byte-stream'));
  assert.equal(tcp.glossary.every(term => term.group === 'networking'), true);
});

test('curriculum lookup surfaces connected concepts for plain-language questions', () => {
  const pointers = catalogView(new URLSearchParams({ q: 'Why did my pointer change?' }));
  assert.ok(pointers.concepts.some(concept => concept.lesson.trackId === 'c-developer'));
  const routes = catalogView(new URLSearchParams({ q: 'How does a router choose a path?', area: 'networking' }));
  assert.ok(routes.concepts.some(concept => concept.title === 'Longest-prefix forwarding'));
  const unrelated = catalogView(new URLSearchParams({ q: 'Why did my pointer change?', area: 'networking' }));
  assert.deepEqual(unrelated.concepts, []);
});
