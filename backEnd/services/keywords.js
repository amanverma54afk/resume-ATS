export function reconcileKeywords(text, jobDescription, keywords) {
  if (!jobDescription.trim()) return { matched: [], missing: [] };
  const terms = [...new Map([...keywords.matched, ...keywords.missing]
    .map(value => [value.trim().toLowerCase(), value.trim()])
    .filter(([key]) => key)).values()];
  const present = keyword => {
    const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}(?=$|[^\\p{L}\\p{N}])`, 'iu').test(text);
  };
  return { matched: terms.filter(present), missing: terms.filter(term => !present(term)) };
}
