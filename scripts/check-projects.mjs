import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getProject } from '../src/field-guides.mjs';

const requireAll = process.argv.includes('--require-all');
const directory = mkdtempSync(join(tmpdir(), 'itverse-projects-'));
const programs = [
  ['c-developer', 'cc', ['--version'], [['cc', '-std=c17', '-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic', 'measure.c', '-o', 'measure']], ['./measure', '8', '12', '10']],
  ['cpp-developer', 'c++', ['--version'], [['c++', '-std=c++17', '-Wall', '-Wextra', '-Werror', '-pedantic', 'inventory.cpp', '-o', 'inventory']], ['./inventory']],
  ['java-developer', 'javac', ['-version'], [['javac', '-Xlint:all', '-Werror', 'IncidentReport.java']], ['java', 'IncidentReport']],
  ['python-developer', 'python3', ['--version'], [], ['python3', 'service_summary.py']],
  ['javascript-developer', process.execPath, ['--version'], [], [process.execPath, 'stock.mjs']],
  ['typescript-developer', process.execPath, ['--version'], [], [process.execPath, 'readings.ts']],
  ['sql-developer', 'sqlite3', ['--version'], [], ['sqlite3', '-batch', '-separator', '|', ':memory:']],
  ['bash-scripting', 'bash', ['--version'], [], ['bash', 'checklist.sh']],
  ['go-developer', 'go', ['version'], [], ['go', 'run', 'latency.go']],
  ['rust-developer', 'rustc', ['--version'], [['rustc', '--edition=2021', '-D', 'warnings', 'measurements.rs', '-o', 'measurements']], ['./measurements']],
];

function launch([command, ...args], input) {
  return spawnSync(command, args, { cwd: directory, encoding: 'utf8', timeout: 90_000, input });
}

function success(command, input) {
  const result = launch(command, input);
  assert.equal(result.status, 0, command[0] + ' failed: ' + (result.stderr || result.error));
  return result.stdout.trim().replaceAll('\r\n', '\n');
}

try {
  for (const [id, executable, probe, build, run] of programs) {
    const installed = launch([executable, ...probe]).status === 0;
    if (!installed && !requireAll) {
      console.log('SKIP ' + id + ' (' + executable + ' unavailable)');
      continue;
    }
    assert.ok(installed, 'Missing required runtime: ' + executable);
    const project = getProject(id);
    writeFileSync(join(directory, project.filename), project.code);
    for (const command of build) success(command);
    const input = id === 'sql-developer' ? project.code : id === 'bash-scripting'
      ? '# release\nConfirm DNS lookup\nVerify log path \\var\\log' : undefined;
    assert.equal(success(run, input), project.expected, id + ' expected output');
    if (id === 'c-developer') {
      for (const invalid of ['12oops', '0', '1000001', '9999999999999999999999999']) {
        const result = launch(['./measure', invalid]);
        assert.equal(result.status, 1);
        assert.equal(result.stdout, '');
        assert.match(result.stderr, /invalid measurement/);
      }
    }
    if (id === 'bash-scripting') {
      const result = launch(['bash', 'checklist.sh'], 'good\ncontains\ta tab\n');
      assert.equal(result.status, 1);
      assert.match(result.stderr, /line 2 contains a tab/);
    }
    console.log('PASS ' + id);
  }

  if (launch(['tsc', '--version']).status === 0) {
    success(['tsc', '--strict', '--noEmit', '--target', 'ES2022', 'readings.ts']);
    console.log('PASS TypeScript strict type checking');
  } else if (requireAll) {
    assert.fail('Missing required TypeScript compiler');
  } else {
    console.log('SKIP TypeScript static checking (tsc unavailable)');
  }
} finally {
  rmSync(directory, { recursive: true, force: true });
}
