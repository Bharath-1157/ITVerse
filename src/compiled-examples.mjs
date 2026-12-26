const warnings = ['-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic'];

export function cCompileArguments(example, executable) {
  return [
    '-std=' + (example.standard ?? 'c17'), ...warnings,
    ...(example.threaded ? ['-pthread'] : []), example.filename,
    ...(example.companions ?? []).filter(name => name.endsWith('.c')), '-o', executable, '-lm',
  ];
}

export function cppCompileArguments(example, executable) {
  return [
    '-std=' + (example.standard ?? 'c++17'), ...warnings, '-pthread', example.filename,
    ...(example.companions ?? []).filter(name => name.endsWith('.cpp')), '-o', executable,
  ];
}
