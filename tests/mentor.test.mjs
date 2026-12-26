import assert from 'node:assert/strict';
import test from 'node:test';
import { createMentor } from '../src/mentor.mjs';

const origin = 'http://127.0.0.1:11434';
const model = 'test-model:latest';
const noEvidence = /could not establish an answer from the published ITVerse material/i;

function response(answer, status = 200) {
  return new Response(JSON.stringify({ message: { content: JSON.stringify(answer) } }), { status });
}

test('mentor stays disabled without settings and rejects invalid operator settings', () => {
  assert.equal(createMentor(), null);
  assert.equal(createMentor({ origin: '', model: '' }), null);
  assert.throws(() => createMentor({ model }), /bare HTTP or HTTPS origin/);
  assert.throws(() => createMentor({ origin }), /valid Ollama model name/);
  for (const invalid of [
    'file:///tmp/ollama',
    'https://example.test/api/chat',
    'https://user:secret@example.test',
    'https://example.test/?target=other.test',
    'https://example.test/#chat',
    ' https://example.test',
  ]) {
    assert.throws(() => createMentor({ origin: invalid, model }), /bare HTTP or HTTPS origin/);
  }
  assert.throws(() => createMentor({ origin, model: '../../other' }), /valid Ollama model name/);
});

test('mentor retrieves ITVerse RFC and protocol evidence, then maps known citation IDs', async () => {
  const mentor = createMentor({
    origin,
    model,
    fetcher(url, request) {
      assert.equal(url, origin + '/api/chat');
      assert.equal(request.method, 'POST');
      assert.equal(request.redirect, 'error');
      assert.ok(request.signal instanceof AbortSignal);
      const envelope = JSON.parse(request.body);
      assert.equal(envelope.model, model);
      assert.equal(envelope.stream, false);
      assert.equal(envelope.tools, undefined);
      assert.equal(envelope.messages[0].role, 'system');

      const { question, references } = JSON.parse(envelope.messages[1].content);
      assert.equal(question, 'What does RFC 9293 say about TCP sequence numbers?');
      assert.ok(references.length >= 1 && references.length <= 6);
      const rfc = references.find(reference => reference.title.startsWith('RFC 9293:'));
      assert.ok(rfc?.text.includes('ITVerse reading focus'));
      assert.ok(references.some(reference => /\bTCP\b/.test(reference.title) && /sequence/i.test(reference.text)));
      assert.ok(references.every(reference => reference.text.length <= 950 && !Object.hasOwn(reference, 'url')));
      assert.deepEqual(envelope.format.properties.sourceIds.items.enum, references.map(reference => reference.id));
      return response({
        grounded: true,
        answer: 'TCP counts byte positions in the stream.',
        sourceIds: [rfc.id, rfc.id],
      });
    },
  });
  const answer = await mentor.ask('What does RFC 9293 say about TCP sequence numbers?');
  assert.equal(answer.answer, 'TCP counts byte positions in the stream.');
  assert.deepEqual(answer.sources, [{
    title: 'RFC 9293: Transmission Control Protocol (TCP)',
    url: '/standards?q=9293',
  }]);
});

test('mentor refuses empty, oversized and unsupported questions without calling the provider', async () => {
  const mentor = createMentor({ origin, model, fetcher() { assert.fail('unexpected model call'); } });
  await assert.rejects(() => mentor.ask(' '), RangeError);
  await assert.rejects(() => mentor.ask('x'.repeat(801)), RangeError);
  await assert.rejects(() => mentor.ask(null), RangeError);
  const result = await mentor.ask('Explain xenozoological flibbertwastification.');
  assert.match(result.answer, noEvidence);
  assert.deepEqual(result.sources, []);
});

test('mentor declines ungrounded, malformed and fabricated citations', async () => {
  const answers = [
    { grounded: false, answer: 'Someone guessed', sourceIds: [] },
    { grounded: true, answer: 'Someone guessed', sourceIds: [] },
    { grounded: true, answer: 'Someone guessed', sourceIds: ['https://untrusted.example/'] },
    { grounded: true, answer: 'Someone guessed', sourceIds: ['s999'] },
    { grounded: true, answer: 'See https://untrusted.example/ instead.', sourceIds: ['s1'] },
    { grounded: true, answer: 'x'.repeat(2401), sourceIds: ['s1'] },
  ];
  let count = 0;
  const mentor = createMentor({
    origin, model,
    fetcher() {
      const index = count++;
      if (index === answers.length) {
        return new Response(JSON.stringify({ message: { content: 'not structured JSON' } }));
      }
      return response(answers[index]);
    },
  });
  for (let i = 0; i <= answers.length; i++) {
    assert.deepEqual(await mentor.ask('Explain TCP handshake SYN ACK'), {
      answer: 'I could not establish an answer from the published ITVerse material I found. Try a specific lesson, protocol, or packet field.',
      sources: [],
    });
  }
  assert.equal(count, answers.length + 1);
});

test('mentor fails closed on provider errors and oversized data without echoing provider details', async () => {
  const transports = [
    () => { throw new Error('provider-token-123'); },
    () => new Response('provider-token-123', { status: 503 }),
    () => new Response('x'.repeat(40_000)),
    () => new Response('invalid provider JSON'),
  ];
  for (const fetcher of transports) {
    const mentor = createMentor({ origin, model, fetcher });
    await assert.rejects(() => mentor.ask('Explain TCP handshake SYN ACK'), {
      message: 'The configured Mentor is unavailable.',
    });
  }
});
