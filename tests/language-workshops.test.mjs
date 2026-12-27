import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import test from 'node:test';
import { languageWorkshops, languageWorkshopSelection } from '../src/language-workshops.mjs';
import { languageWorkshopsPage } from '../src/language-workshops-view.mjs';

const paths = (process.env.PATH ?? '').split(delimiter);
const installed = name => paths.map(path => join(path, name)).find(existsSync);
const root = process.env.ITVERSE_WORKSHOP_TOOLCHAINS;
const strict = process.env.ITVERSE_WORKSHOP_REQUIRE_TOOLCHAINS === '1';
const find = (name, bundled) => root && bundled && existsSync(join(root, bundled)) ? join(root, bundled) : installed(name);
const java = find('java', '../stage3-java-tools/jdk21/Contents/Home/bin/java');
const erlang = find('erl', 'otp/bin/erl');
const erlangCompiler = find('erlc', 'otp/bin/erlc');
const nativeR = installed('Rscript');
const webR = root && join(root, 'webr/package/dist/webr.cjs');

function runtimeFor(language) {
  switch (language) {
    case 'swift': return find('swiftc');
    case 'ruby': return find('ruby');
    case 'lua': return find('lua', 'lua/lua-5.4.8/src/lua');
    case 'php': return find('php', 'php/php-8.4.20/sapi/cli/php');
    case 'dart': return find('dart', 'dart/dart-sdk/bin/dart');
    case 'kotlin': return java && find('kotlinc', 'kotlin/kotlinc/bin/kotlinc');
    case 'csharp': return find('dotnet', 'dotnet/dotnet');
    case 'scala': return root && java && existsSync(join(root, 'scala/scala-compiler.jar')) ? java : undefined;
    case 'elixir': return erlang && find('elixir', 'elixir/bin/elixir');
    case 'erlang': return erlangCompiler && erlang;
    case 'haskell': return find('ghc', 'ghc/runtime/bin/ghc');
    case 'r': return nativeR || (webR && existsSync(webR) ? webR : undefined);
    default: throw new Error('Missing workshop runner for ' + language);
  }
}

function run(command, args, cwd, env = {}) {
  const result = spawnSync(command, args, { cwd, env: { ...process.env, ...env }, timeout: 60000, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.signal, null, result.stderr);
  return result;
}

function compile(command, args, cwd, env) {
  const result = run(command, args, cwd, env);
  assert.equal(result.status, 0, result.stderr + result.stdout);
}

function prepare(language, runtime, file, cwd) {
  switch (language) {
    case 'swift':
      compile(runtime, ['-warnings-as-errors', '-module-cache-path', join(cwd, 'swift-cache'), file, '-o', 'sample'], cwd);
      return [join(cwd, 'sample'), []];
    case 'ruby': return [runtime, [file]];
    case 'lua': return [runtime, [file]];
    case 'php': return [runtime, ['-d', 'display_errors=stderr', file]];
    case 'dart': return [runtime, ['--disable-dart-dev', file]];
    case 'kotlin': {
      const env = root ? { JAVA_HOME: join(root, '../stage3-java-tools/jdk21/Contents/Home') } : {};
      compile(runtime, [file, '-Werror', '-include-runtime', '-d', 'sample.jar'], cwd, env);
      return [java, ['-jar', 'sample.jar']];
    }
    case 'csharp': {
      const env = {
        DOTNET_CLI_HOME: cwd, DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1',
        DOTNET_SKIP_FIRST_TIME_EXPERIENCE: '1', DOTNET_CLI_USE_MSBUILD_SERVER: '0',
      };
      writeFileSync(join(cwd, 'sample.csproj'),
        '<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType>' +
        '<TargetFramework>net8.0</TargetFramework><ImplicitUsings>enable</ImplicitUsings>' +
        '<Nullable>enable</Nullable></PropertyGroup></Project>');
      writeFileSync(join(cwd, 'NuGet.Config'), '<configuration><packageSources><clear/></packageSources></configuration>');
      compile(runtime, ['build', 'sample.csproj', '-warnaserror', '-p:UseSharedCompilation=false'], cwd, env);
      return [runtime, [join(cwd, 'bin/Debug/net8.0/sample.dll')], env];
    }
    case 'scala': {
      const jars = ['scala-compiler.jar', 'scala-library.jar', 'scala-reflect.jar'].map(name => join(root, 'scala', name));
      compile(runtime, ['-cp', jars.join(delimiter), 'scala.tools.nsc.Main', '-usejavacp', '-Werror', '-d', cwd, file], cwd);
      return [runtime, ['-cp', [cwd, jars[1]].join(delimiter), file.slice(0, -'.scala'.length)]];
    }
    case 'elixir': return [runtime, [file], { PATH: [dirname(erlang), process.env.PATH].join(delimiter) }];
    case 'erlang':
      compile(erlangCompiler, ['-Werror', file], cwd);
      return [runtime, ['-noshell', '-pa', '.', '-s', file.slice(0, -'.erl'.length), 'main', '-extra']];
    case 'haskell':
      compile(runtime, ['-Wall', '-Werror', file, '-o', 'sample'], cwd);
      return [join(cwd, 'sample'), []];
    case 'r': return [runtime, ['--vanilla', file]];
    default: throw new Error('Missing fixture executor for ' + language);
  }
}

async function verifyWebR(lesson) {
  const { WebR } = createRequire(import.meta.url)(webR);
  for (const fixture of lesson.fixtures) {
    const engine = new WebR({ RArgs: ['--quiet', '--no-save', '--vanilla', '--args', ...fixture.args] });
    try {
      await engine.init();
      const shelter = await new engine.Shelter();
      try {
        const { output } = await shelter.captureR(lesson.example.code);
        assert.equal(fixture.status, 0);
        assert.ok(output.every(item => item.type === 'stdout' || item.type === 'stderr'));
        const lines = channel => output.filter(item => item.type === channel).map(item => item.data).join('\n');
        assert.equal(lines('stdout'), fixture.stdout, lesson.id + ' stdout');
        assert.equal(lines('stderr'), fixture.stderr, lesson.id + ' stderr');
      } finally {
        await shelter.purge();
      }
    } finally {
      engine.close();
    }
  }
}

test('language workshop predictions are scoped to an existing language and lesson', () => {
  const right = new URLSearchParams('language=swift&lesson=optional-reads&choice=1');
  const wrong = new URLSearchParams('language=swift&lesson=optional-reads&choice=2');
  const stale = new URLSearchParams('language=unknown&lesson=optional-reads&choice=1');
  assert.equal(languageWorkshopSelection(right).submitted.label, 'Optional binding succeeds and the reading is accepted.');
  assert.match(languageWorkshopsPage(right), /data-result="correct"/);
  assert.match(languageWorkshopsPage(wrong), /data-result="try-again"/);
  assert.doesNotMatch(languageWorkshopsPage(stale), /data-result=/);
  assert.match(languageWorkshopsPage(), /aria-label="Workshop languages"/);
});

for (const language of languageWorkshops) {
  const runtime = runtimeFor(language.id);
  test(language.title + ' workshop examples and edge cases', { skip: !runtime && !strict ? 'Workshop toolchain unavailable' : false }, async () => {
    assert.ok(runtime, language.title + ' toolchain is required');
    for (const lesson of language.lessons) {
      if (language.id === 'r' && runtime === webR) {
        await verifyWebR(lesson);
        continue;
      }
      const cwd = mkdtempSync(join(tmpdir(), 'itverse-workshop-'));
      try {
        const file = language.id === 'csharp' ? 'Program.cs' : lesson.example.file;
        writeFileSync(join(cwd, file), lesson.example.code);
        const [command, baseline, env] = prepare(language.id, runtime, file, cwd);
        for (const fixture of lesson.fixtures) {
          const result = run(command, [...baseline, ...fixture.args], cwd, env);
          assert.equal(result.status, fixture.status, lesson.id + ' ' + fixture.args.join(' ') + '\n' + result.stderr);
          assert.equal(result.stdout.trimEnd(), fixture.stdout, lesson.id + ' stdout');
          assert.equal(result.stderr.trimEnd(), fixture.stderr, lesson.id + ' stderr');
        }
      } finally {
        rmSync(cwd, { recursive: true, force: true });
      }
    }
  });
}
