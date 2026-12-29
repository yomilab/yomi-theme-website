import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const copy = readFileSync(join(root, 'src/copy.ts'), 'utf8');
const styles = readFileSync(join(root, 'src/styles.css'), 'utf8');
const favicon = readFileSync(join(root, 'public/favicon.svg'), 'utf8');
const llms = readFileSync(join(root, 'public/llms.txt'), 'utf8');

test('copy stays free of third-party brand names and personal paths', () => {
  const brandPattern = /\b(?:x\s+articles?|twitter|chirp|lights\s+out)\b/i;
  for (const [name, content] of [['src/copy.ts', copy], ['public/llms.txt', llms]]) {
    assert.doesNotMatch(content, brandPattern, `third-party brand leak in ${name}`);
    assert.doesNotMatch(content, /\/Users\//, `local user path leak in ${name}`);
  }
});

test('Yomi Highlights brand description honors local-only invariant', () => {
  assert.doesNotMatch(copy, /local-first/i, 'Yomi Highlights must be described as local-only, not local-first');
  assert.doesNotMatch(llms, /local-first/i, 'llms.txt must not say local-first');
  assert.match(copy, /local-only/i);
});

test('CSS optical corner clearance and single-owner surface invariants hold', () => {
  const radiusCard = Number(styles.match(/--radius-card:\s*(\d+)px/)?.[1]);
  const spaceCard = Number(styles.match(/--space-card:\s*(\d+)px/)?.[1]);
  assert.ok(radiusCard > 0 && spaceCard > 0, 'card radius and padding tokens must exist');
  const minClearance = Math.ceil(0.293 * radiusCard + 4.2);
  assert.ok(
    spaceCard >= minClearance,
    `card padding (${spaceCard}px) must be >= ceil(0.293 * ${radiusCard} + 4.2) = ${minClearance}px`,
  );

  const labCardBlock = styles.match(/\.lab-card\s*\{([^}]+)\}/)?.[1] ?? '';
  assert.doesNotMatch(labCardBlock, /--radius-pill|999px/, 'multi-row cards must never use capsule/pill radius');
});

test('favicon.svg is a transparent theme-adaptive vector mark', () => {
  assert.match(favicon, /<svg\b[^>]*viewBox="0 0 32 32"/);
  assert.match(favicon, /prefers-color-scheme:\s*dark/);
  assert.doesNotMatch(favicon, /<rect[^>]*width="32"[^>]*height="32"/, 'favicon must not wrap mark in an opaque full-bleed square');
});
