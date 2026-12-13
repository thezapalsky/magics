import assert from 'node:assert/strict';
import { test } from 'node:test';
import { drawOpeningHand } from '../src/lib/opening-hand.ts';

test('draws at most seven physical copies from the main deck without mutating it', () => {
  const cards = Object.freeze([
    Object.freeze({ name: 'Island', quantity: 4 }),
    Object.freeze({ name: 'Swamp', quantity: 2 }),
    Object.freeze({ name: 'Opt', quantity: 1 }),
    Object.freeze({ name: 'Duress', quantity: 1 }),
    Object.freeze({ name: 'Mountain', quantity: 5 }),
  ]);
  assert.deepEqual(drawOpeningHand(cards, () => 0).map(card => card.name),
    ['Island', 'Island', 'Island', 'Island', 'Swamp', 'Swamp', 'Opt']);
  assert.deepEqual(drawOpeningHand(cards, () => 0.999).map(card => card.name),
    ['Mountain', 'Island', 'Island', 'Island', 'Island', 'Swamp', 'Swamp']);
  assert.deepEqual(cards.map(card => card.quantity), [4, 2, 1, 1, 5]);
});

test('short and empty main decks draw only what is available', () => {
  const cards = [{ name: 'Mountain', quantity: 2 }, { name: 'Shock', quantity: 1 }];
  assert.deepEqual(drawOpeningHand(cards, () => 0).map(card => card.name), ['Mountain', 'Mountain', 'Shock']);
  assert.deepEqual(drawOpeningHand([], () => assert.fail('empty decks do not need randomness')), []);
});
