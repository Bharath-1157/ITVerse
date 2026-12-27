export function searchWords(text) {
  return text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}+#]+/gu) ?? [];
}

export function searchDocument(fields) {
  return new Set(searchWords(fields.filter(Boolean).join(' ')));
}

export function matchesSearch(document, terms) {
  return terms.every(term => {
    if (document.has(term)) return true;
    if (term.length <= 2) return false;
    for (const word of document) {
      if (word.startsWith(term)) return true;
    }
    return false;
  });
}
