import test from 'node:test';
import assert from 'node:assert/strict';
import { hamsterMood, chooseCast, characterName } from '../hamster.js';

test('the six cast members are eligible and hearts draws three distinct seats', () => {
  const draws = Array.from({ length: 6 }, (_, i) => chooseCast('badugi', () => (i + .5) / 6)[0]);
  assert.equal(new Set(draws).size, 6);
  const cast = chooseCast('hearts', () => 0);
  assert.equal(new Set(cast).size, 3);
  assert.equal(new Set(cast.map((_, i) => characterName({ cast }, i + 1))).size, 3);
});

test('opponent reactions reflect the opponent result, not the human result', () => {
  assert.equal(hamsterMood({ done: true, id: 'onecard', outcome: 'win' }), 'sad');
  assert.equal(hamsterMood({ done: true, id: 'poker', outcome: 'loss' }), 'happy');
  assert.equal(hamsterMood({ done: true, id: 'badugi', outcome: 'draw' }), 'neutral');
});

test('hearts reactions use the actual penalty score for each seat', () => {
  const g = { done: true, id: 'hearts', scores: [9, 0, 13, 4] };
  assert.equal(hamsterMood(g, 1), 'happy'); assert.equal(hamsterMood(g, 2), 'sad');
  assert.equal(hamsterMood({ done: false, turn: 2 }, 2), 'thinking');
});
