function findKeyword(text, keyword) {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'iu').exec(text);
  return match ? match.index + match[1].length : -1;
}

export function reconcileKeywords(text, jobDescription, keywords) {
  if (!jobDescription.trim()) return { matched: [], missing: [] };
  const terms = [...new Map([...keywords.matched, ...keywords.missing]
    .map(value => [value.trim().toLowerCase(), value.trim()])
    .filter(([key, value]) => key && findKeyword(jobDescription, value) >= 0)).values()];
  const present = keyword => findKeyword(text, keyword) >= 0;
  return { matched: terms.filter(present), missing: terms.filter(term => !present(term)) };
}

export function keywordEvidence(text, terms) {
  return Object.fromEntries(terms.flatMap(term => {
    const index = findKeyword(text, term);
    if (index < 0) return [];
    const snippet = text.slice(Math.max(0, index - 45), Math.min(text.length, index + term.length + 45)).replace(/\s+/g, ' ').trim();
    return [[term, snippet]];
  }));
}
