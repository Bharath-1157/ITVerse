import { escapeHtml } from './html.mjs';

const families = {
  c: 'c', h: 'c', cpp: 'c', hpp: 'c', java: 'c', go: 'c', rs: 'c',
  js: 'c', mjs: 'c', ts: 'c', css: 'style', py: 'shell', sh: 'shell', sql: 'sql', html: 'markup',
};
const keywords = new Set((
  'abstract alignas as async await bool boolean break byte case catch char class const constexpr continue ' +
  'def defer del do double elif else enum except export extends false final finally float fn for from func ' +
  'go goto if impl import in int interface is let long match mod new nil none null package pass private ' +
  'protected pub public raise readonly ref return select self short signed static struct super switch template ' +
  'then this throw throws trait true try type typedef typeof union unsigned use var void while with yield '
).trim().split(/\s+/));
const sqlKeywords = new Set((
  'add alter and as asc begin between by case check commit constraint create cross default delete desc distinct drop ' +
  'else end exists foreign from full group having in index inner insert into is join key left limit not null on or ' +
  'order outer over primary references returning right rollback select set table then transaction union unique update ' +
  'using values view when where window with'
).split(' '));
const comments = {
  c: String.raw`//[^\n]*|/\*[\s\S]*?(?:\*/|$)`,
  style: String.raw`/\*[\s\S]*?(?:\*/|$)`,
  shell: String.raw`#[^\n]*`,
  sql: String.raw`--[^\n]*|/\*[\s\S]*?(?:\*/|$)`,
  markup: String.raw`<!--[\s\S]*?(?:-->|$)`,
};
const scanner = Object.fromEntries(Object.entries(comments).map(([family, comment]) => {
  const string = family === 'markup' ? String.raw`"[^"\n]*"|'[^'\n]*'` :
    String.raw`"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|\x60(?:[^\x60\\\n]|\\.)*\x60`;
  const word = family === 'markup' ? String.raw`</?[a-zA-Z][\w:-]*|/?>` :
    family === 'style' ? String.raw`[-a-zA-Z][\w-]*(?=\s*:)` : String.raw`\b[A-Za-z_$][\w$]*\b`;
  const number = String.raw`\b(?:0[xX][\da-fA-F]+|[0-9]+(?:\.[0-9]+)?)\b`;
  return [family, new RegExp(`(?<comment>${comment})|(?<string>${string})|(?<number>${number})|(?<word>${word})`, 'g')];
}));

export function colorCodeLines(source, filename) {
  const extension = filename.split('.').at(-1)?.toLowerCase();
  if (!Object.hasOwn(families, extension)) return source.split('\n').map(escapeHtml);
  const family = families[extension];
  const lines = [''];
  function append(value, kind) {
    for (const [index, part] of value.split('\n').entries()) {
      if (index) lines.push('');
      if (!part) continue;
      const text = escapeHtml(part);
      lines[lines.length - 1] += kind ? `<span class="code-token--${kind}">${text}</span>` : text;
    }
  }

  let offset = 0;
  for (const match of source.matchAll(scanner[family])) {
    append(source.slice(offset, match.index));
    const { comment, string, number, word } = match.groups;
    const keyword = word && (family === 'sql' ? sqlKeywords.has(word.toLowerCase()) :
      family === 'markup' || family === 'style' || keywords.has(word.toLowerCase()));
    append(match[0], comment ? 'comment' : string ? 'string' : number ? 'number' : keyword ? 'keyword' : null);
    offset = match.index + match[0].length;
  }
  append(source.slice(offset));
  return lines;
}
