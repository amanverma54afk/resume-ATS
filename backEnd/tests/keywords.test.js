import { test } from 'node:test';
import assert from 'node:assert/strict';
import { reconcileKeywords } from '../services/keywords.js';

test('matches evidence in the resume regardless of AI classification', () => {
  const result = reconcileKeywords('Built APIs with PostgreSQL, C++ and React.', 'PostgreSQL, C++, React and Go', { matched: ['Go'], missing: ['postgresql', 'C++', 'POSTGRESQL', 'React'] });
  assert.deepEqual(result, { matched: ['POSTGRESQL', 'C++', 'React'], missing: ['Go'] });
});
test('does not report generic keyword matches without a job description', () => {
  assert.deepEqual(reconcileKeywords('Python', '', { matched: ['Python'], missing: [] }), { matched: [], missing: [] });
});
test('does not match a term only as part of another word', () => {
  assert.deepEqual(reconcileKeywords('JavaScript', 'Java', { matched: ['Java'], missing: [] }), { matched: [], missing: ['Java'] });
});
