import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { tmpdir } from 'node:os';

function run([command, ...args], directory, input, timeout = 5000) {
  const result = spawnSync(command, args, { cwd: directory, input, encoding: 'utf8', timeout, maxBuffer: 100_000 });
  if (result.error) throw new Error(command + ': ' + result.error.message);
  if (result.signal) throw new Error(command + ' stopped with ' + result.signal);
  return result;
}

function compile(command, directory) {
  const result = run(command, directory, undefined, 45_000);
  if (result.status !== 0) throw new Error(result.stderr.trim() || result.stdout.trim() || 'Compiler exited ' + result.status);
}

function commandFor({ runtime, filename, standard }, directory) {
  const name = basename(filename, '.' + filename.split('.').at(-1));
  if (runtime === 'c' || runtime === 'cpp') {
    compile([runtime === 'c' ? 'cc' : 'c++', '-std=' + (standard ?? (runtime === 'c' ? 'c17' : 'c++20')),
      '-Wall', '-Wextra', '-Werror', '-pedantic', filename, '-o', 'arcade-solution'], directory);
    return ['./arcade-solution'];
  }
  if (runtime === 'java') {
    compile(['javac', '--release', standard ?? '21', '-Xlint:all', '-Werror', filename], directory);
    return ['java', name];
  }
  if (runtime === 'go') {
    compile(['go', 'build', '-o', 'arcade-solution', filename], directory);
    return ['./arcade-solution'];
  }
  if (runtime === 'rust') {
    compile(['rustc', '--edition=' + (standard ?? '2021'), '-D', 'warnings', '-o', 'arcade-solution', filename], directory);
    return ['./arcade-solution'];
  }
  if (runtime === 'typescript') {
    compile(['tsc', '--strict', '--target', 'ES2022', '--module', 'commonjs', '--outDir', 'compiled', filename], directory);
    return [process.execPath, join('compiled', name + '.js')];
  }
  if (runtime === 'bash') {
    compile(['bash', '-n', filename], directory);
    return ['bash', filename];
  }
  if (runtime === 'python') return ['python3', '-B', filename];
  if (runtime === 'sqlite') return ['sqlite3', '-batch', '-bail', '-noheader', ':memory:'];
  if (runtime === 'javascript') {
    const harness = "\nimport { readFileSync as readArcadeInput } from 'node:fs';\nconsole.log(await solve(readArcadeInput(0, 'utf8')));\n";
    writeFileSync(join(directory, 'arcade-solution.mjs'), readFileSync(join(directory, filename), 'utf8') + harness);
    return [process.execPath, 'arcade-solution.mjs'];
  }
  throw new Error('Unsupported local runtime ' + runtime);
}

// Compare terminal line endings without forgiving interior spaces or missing rows.
export const normalizeOutput = value => value.replaceAll('\r\n', '\n').replace(/\n$/, '');

export function checkPracticeCode(project, source) {
  const directory = mkdtempSync(join(tmpdir(), 'itverse-project-'));
  try {
    const file = join(directory, project.filename);
    writeFileSync(file, source);
    const command = commandFor(project, directory);
    const query = project.runtime === 'sqlite' ? readFileSync(file, 'utf8') : null;
    return project.cases.map(test => {
      try {
        const result = run(command, directory, query === null ? test.input : test.input + '\n' + query + '\n');
        const passed = result.status === (test.status ?? 0) &&
          normalizeOutput(result.stdout) === normalizeOutput(test.stdout) &&
          normalizeOutput(result.stderr) === normalizeOutput(test.stderr ?? '');
        return { name: test.name, passed, status: result.status, stdout: result.stdout, stderr: result.stderr };
      } catch (error) {
        return { name: test.name, passed: false, error: error.message };
      }
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

export function runPracticeKit(project, [action, ...args]) {
  try {
    if (action === 'init' && args.length === 0) {
      writeFileSync(project.filename, project.starter, { flag: 'wx' });
      console.log('Created ' + project.filename + '. Edit that file and run this checker with the check command.');
    } else if (action === 'check' && args.length <= 1) {
      const source = readFileSync(args[0] ?? project.filename, 'utf8');
      const results = checkPracticeCode(project, source);
      for (const [index, result] of results.entries()) {
        console.log((result.passed ? 'PASS ' : 'FAIL ') + result.name);
        if (result.error) console.log(result.error);
        else if (!result.passed) {
          const expected = project.cases[index];
          console.log('Expected exit ' + (expected.status ?? 0) + ', stdout ' + JSON.stringify(expected.stdout) +
            ', stderr ' + JSON.stringify(expected.stderr ?? ''));
          console.log('Observed exit ' + result.status + ', stdout ' + JSON.stringify(result.stdout) + ', stderr ' + JSON.stringify(result.stderr));
        }
      }
      if (!results.every(result => result.passed)) process.exitCode = 1;
    } else {
      console.log('Run this file with init to create the starter, or check to build and test the source.');
      process.exitCode = 2;
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
