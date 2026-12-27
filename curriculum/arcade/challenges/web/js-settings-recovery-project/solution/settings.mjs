function solve(input) {
  const defaults = { theme: 'system', compact: false, retryLimit: 3 };
  let record;
  try {
    record = JSON.parse(input);
  } catch {
    return JSON.stringify(defaults);
  }
  if (record === null || typeof record !== 'object' || Array.isArray(record) ||
      ![1, 2].includes(record.version)) return JSON.stringify(defaults);
  const theme = record.version === 1
    ? (typeof record.dark === 'boolean' ? (record.dark ? 'dark' : 'light') : defaults.theme)
    : (['system', 'dark', 'light'].includes(record.theme) ? record.theme : defaults.theme);
  const compact = typeof record.compact === 'boolean' ? record.compact : defaults.compact;
  const limit = record.retryLimit;
  const retryLimit = Number.isInteger(limit) && limit >= 0 && limit <= 5 ? limit : defaults.retryLimit;
  return JSON.stringify({ theme, compact, retryLimit });
}
