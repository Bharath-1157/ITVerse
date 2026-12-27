// Finite, data-only teaching model. The four controls select rules, not source code.
export const ruleChoices = Object.freeze({
  guard: Object.freeze(['both', 'either']),
  order: Object.freeze(['earliest', 'latest']),
  tie: Object.freeze(['a', 'b']),
  tail: Object.freeze(['append', 'discard']),
});

export const supportedRules = rules => rules && Object.entries(ruleChoices)
  .every(([name, allowed]) => Object.hasOwn(rules, name) && allowed.includes(rules[name]));

export function orderedStream(values) {
  return Array.isArray(values) && values.length <= 12 && values.every((value, index) =>
    Number.isInteger(value) && value >= -50 && value <= 50 && (!index || values[index - 1] <= value));
}

function reading(time, stream, offset) {
  return { time, stream, offset, token: stream + offset + '@' + time };
}

function describe(reading) {
  return reading.stream + reading.offset + ' at time ' + reading.time;
}

export function inspectMerge({ left, right }, rules) {
  if (!supportedRules(rules) || !orderedStream(left) || !orderedStream(right)) {
    throw new Error('Choose supported controls and provide bounded, ordered streams.');
  }
  let i = 0;
  let j = 0;
  let fault = '';
  const output = [];
  const frames = [];
  function frame(note) {
    frames.push({ i, j, note, output: output.map(item => item.token) });
  }

  frame('Start at the first reading in each stream.');
  while (rules.guard === 'both' ? i < left.length && j < right.length : i < left.length || j < right.length) {
    if (i === left.length || j === right.length) {
      fault = (i === left.length ? 'A' : 'B') + ' is exhausted. A pairwise comparison needs a reading from each stream.';
      frame(fault);
      break;
    }

    const a = reading(left[i], 'A', i);
    const b = reading(right[j], 'B', j);
    const tied = a.time === b.time;
    const useA = tied ? rules.tie === 'a' :
      (rules.order === 'earliest' ? a.time < b.time : a.time > b.time);
    const item = useA ? a : b;
    if (useA) i++;
    else j++;
    output.push(item);
    frame('Compare ' + describe(a) + ' with ' + describe(b) + '. Append ' + item.stream + item.offset + ' and advance ' + item.stream + '.');
  }

  if (!fault) {
    if (rules.tail === 'append') {
      while (i < left.length) {
        output.push(reading(left[i], 'A', i));
        i++;
        frame('B is exhausted. Append ' + output.at(-1).token + ' from the remaining A stream.');
      }
      while (j < right.length) {
        output.push(reading(right[j], 'B', j));
        j++;
        frame('A is exhausted. Append ' + output.at(-1).token + ' from the remaining B stream.');
      }
    } else if (i < left.length || j < right.length) {
      frame('Stop with unread entries left in a stream. Review the remainder rule.');
    }
    frame('End this run with ' + output.length + ' readings.');
  }
  return { output, frames, fault };
}

function gradeCase(fixture, rules) {
  const { output, frames, fault } = inspectMerge(fixture, rules);
  const tokens = output.map(item => item.token);
  const observed = new Set(tokens);
  const missing = fixture.expected.filter(token => !observed.has(token));
  const inversion = output.findIndex((item, index) => index && output[index - 1].time > item.time);
  const timesFromB = new Set();
  const outOfTieOrder = output.find(item => {
    if (item.stream === 'A') return timesFromB.has(item.time);
    timesFromB.add(item.time);
    return false;
  });
  const evidence = {
    bounds: !fault,
    order: inversion < 0,
    ties: !outOfTieOrder,
    complete: missing.length === 0 && output.length === fixture.expected.length,
  };
  const passed = evidence.bounds && tokens.length === fixture.expected.length &&
    tokens.every((token, index) => token === fixture.expected[index]);
  const issues = [
    fault,
    inversion < 0 ? '' : tokens[inversion - 1] + ' appears before an earlier timestamp, ' + tokens[inversion] + '.',
    !outOfTieOrder ? '' : outOfTieOrder.token + ' follows B at the same time. The lab contract gives A priority.',
    missing.length ? 'Missing ' + missing.join(', ') + '.' : '',
  ].filter(Boolean);
  return { id: fixture.id, title: fixture.title, expected: fixture.expected, tokens, frames, evidence, issues, passed };
}

export function gradeMerge(fixtures, rules) {
  const cases = fixtures.map(fixture => gradeCase(fixture, rules));
  const passed = cases.filter(fixture => fixture.passed).length;
  return { cases, passed, demonstrated: cases.length > 0 && passed === cases.length };
}
