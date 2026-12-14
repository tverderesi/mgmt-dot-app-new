import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

test('brand anchors match the four exact fills of the original pattern', () => {
  const svg = readFileSync(new URL('../../public/pattern.svg', import.meta.url), 'utf8');
  const css = readFileSync(new URL('./theme.css', import.meta.url), 'utf8');
  const artwork = new Set([...svg.matchAll(/\bfill:(#[\da-f]{6})\b/gi)].map((m) => m[1]));
  const anchors = Object.fromEntries([...css.matchAll(/--brand-([\w-]+): (#[\da-f]{6});/g)].map((m) => [m[1], m[2]]));
  assert.deepEqual(anchors, { coral: '#ff6f5c', slate: '#70798c', sand: '#dad2bc', charcoal: '#252323' });
  assert.deepEqual(new Set(Object.values(anchors)), artwork);
});
