import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { roundPriceUp } from './roundPrice.js';

test('rounds prices up to the next ten cents', () => {
  assert.equal(roundPriceUp(1.74), 1.8);
  assert.equal(roundPriceUp(1.71), 1.8);
  assert.equal(roundPriceUp(1.64), 1.7);
  assert.equal(roundPriceUp(0), 0);
});

test('keeps prices already at a ten-cent boundary', () => {
  assert.equal(roundPriceUp(1.7), 1.7);
  assert.equal(roundPriceUp(1.8000000000000003), 1.8);
  assert.equal(roundPriceUp(100), 100);
});

test('rounds to cents before rounding up', () => {
  assert.equal(roundPriceUp(1.704), 1.7);
  assert.equal(roundPriceUp(1.705), 1.8);
});
