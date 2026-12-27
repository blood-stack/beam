import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  defaults,
  confText,
  damageAdd,
  stepFade,
} from '../prototype/model.mjs';

test('confText writes the default scalar keys', () => {
  const text = confText(defaults);
  const lines = text.split('\n');
  const has = (line) => lines.includes(line);
  assert.ok(has('backend = xrender'));
  assert.ok(has('vsync = true'));
  assert.ok(has('use-damage = true'));
  assert.ok(has('shadow = true'));
  assert.ok(has('shadow-radius = 7'));
  assert.ok(has('shadow-offset-x = -7'));
  assert.ok(has('shadow-offset-y = -7'));
  assert.ok(has('fading = false'));
  assert.ok(has('frame-opacity = 0.7'));
  assert.ok(has('transparent-clipping = true'));
  assert.ok(has('blur-method = 3x3box'));
});

test('confText reflects changed state', () => {
  const cfg = { ...defaults, shadow: false, cornerRadius: 12, blurMethod: 'none' };
  const text = confText(cfg);
  assert.match(text, /shadow = false/);
  assert.match(text, /corner-radius = 12/);
  assert.match(text, /blur-method = none/);
});

test('damageAdd clips, drops empty, and merges overlaps', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  let list = damageAdd([], { x: 10, y: 10, w: 20, h: 20 }, bounds, 32);
  assert.equal(list.length, 1);
  list = damageAdd(list, { x: 200, y: 200, w: 10, h: 10 }, bounds, 32);
  assert.equal(list.length, 1, 'offscreen rect dropped');
  list = damageAdd(list, { x: -5, y: -5, w: 10, h: 10 }, bounds, 32);
  assert.equal(list.length, 2, 'clipped rect kept beside the first');
  assert.deepEqual(list[1], { x: 0, y: 0, w: 5, h: 5 });
  list = damageAdd(list, { x: 2, y: 2, w: 20, h: 20 }, bounds, 32);
  assert.equal(list.length, 1, 'overlap merged');
  assert.deepEqual(list[0], { x: 0, y: 0, w: 30, h: 30 });
});

test('damageAdd keeps disjoint rects and caps the list', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  let list = damageAdd([], { x: 10, y: 10, w: 10, h: 10 }, bounds, 3);
  list = damageAdd(list, { x: 50, y: 50, w: 10, h: 10 }, bounds, 3);
  assert.equal(list.length, 2);
  list = damageAdd(list, { x: 20, y: 20, w: 10, h: 10 }, bounds, 3);
  assert.equal(list.length, 1, 'cap merges into one bounding box');
  assert.deepEqual(list[0], { x: 10, y: 10, w: 50, h: 50 });
});

test('damageAdd drops rects with no area', () => {
  const bounds = { x: 0, y: 0, w: 100, h: 100 };
  assert.equal(damageAdd([], { x: 5, y: 5, w: 0, h: 10 }, bounds, 32).length, 0);
  assert.equal(damageAdd([], { x: 5, y: 5, w: 10, h: -2 }, bounds, 32).length, 0);
});

test('stepFade moves toward target without overshoot', () => {
  assert.equal(stepFade(0, 1, 0.03, 0.03), 0.03);
  assert.equal(stepFade(0.99, 1, 0.03, 0.03), 1);
  assert.equal(stepFade(0.01, 0, 0.03, 0.03), 0);
  assert.equal(stepFade(1, 0, 0.03, 0.03), 0.97);
  assert.equal(stepFade(0.5, 0.5, 0.03, 0.03), 0.5);
});

test('stepFade clamps to [0, 1]', () => {
  assert.equal(stepFade(-0.5, 1, 0.03, 0.03), 0);
  assert.equal(stepFade(2, 0, 0.03, 0.03), 1);
});
