import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkReadiness } from '../services/readiness.js';

test('detects common resume sections and a valid email', () => {
  const checks = checkReadiness('EDUCATION\nUniversity\nTECHNICAL SKILLS\nPython\nPROJECTS\nSoftware project\nEmail: person@example.com\n' + 'Experience text. '.repeat(8)).checks;
  assert.ok(checks.every(check => check.passed));
});
test('does not claim to detect a missing skills heading', () => {
  const checks = checkReadiness('Education\nUniversity\nProjects\nA project\n' + 'Text. '.repeat(20)).checks;
  assert.equal(checks.find(check => check.label === 'Skills section').passed, false);
});
