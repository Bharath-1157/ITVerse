function solve(input) {
  const tiers = new Set(['beginner', 'intermediate', 'advanced']);
  let request;
  try {
    request = JSON.parse(input);
  } catch {
    return 'INVALID';
  }
  if (!request || !Array.isArray(request.rows) || typeof request.query !== 'string' ||
      (request.tier !== '' && !tiers.has(request.tier))) return 'INVALID';
  const words = request.query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const seen = new Set();
  const matches = [];
  for (const row of request.rows) {
    if (!row || typeof row.id !== 'string' || !row.id.trim() ||
        typeof row.title !== 'string' || !row.title.trim() || !tiers.has(row.tier) || seen.has(row.id)) continue;
    seen.add(row.id);
    const title = row.title.toLowerCase();
    if ((!request.tier || row.tier === request.tier) && words.every(word => title.includes(word))) {
      matches.push({ id: row.id, title });
    }
  }
  const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0;
  matches.sort((a, b) => compare(a.title, b.title) || compare(a.id, b.id));
  return JSON.stringify(matches.map(({ id }) => id));
}
