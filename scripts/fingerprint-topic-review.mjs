import { readFileSync } from 'node:fs';
import { topicReviewFingerprint } from '../src/curriculum-coverage.mjs';

const [file, title, moduleId] = process.argv.slice(2);
if (!file || !title) {
  throw new Error('Usage: node scripts/fingerprint-topic-review.mjs <review-file> <topic-title> [module-id]');
}

const records = JSON.parse(readFileSync(file, 'utf8'));
const matches = records.filter(record => record.title === title && (!moduleId || record.moduleId === moduleId));
if (matches.length !== 1) throw new Error('Select one topic by exact title and, when needed, module ID.');

const fingerprint = topicReviewFingerprint(matches[0]);
if (!fingerprint) throw new Error('All six checks need evidence tied to current curriculum material.');
console.log(fingerprint);
