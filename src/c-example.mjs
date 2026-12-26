export function cCompileArguments(example, executable) {
  return [
    '-std=' + (example.standard ?? 'c17'), '-Wall', '-Wextra', '-Wconversion', '-Werror', '-pedantic',
    ...(example.threaded ? ['-pthread'] : []), example.filename,
    ...(example.companions ?? []).filter(name => name.endsWith('.c')), '-o', executable, '-lm',
  ];
}
