import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, hwatuDeck } from '../games.js';
import { captureFeedbackState, gameFeedback } from '../feedback.js';

test('the feedback snapshot is independent of hand and capture mutations', () => {
  const g = createGame('gostop');
  const before = captureFeedbackState(g);
  const cards = g.floor.splice(0, 2);
  g.captures[0].push(...cards);
  assert.equal(before.captures[0].length, 0);
  assert.equal(gameFeedback(before, g)[0].title, '패 획득');
  assert.equal('deck' in before, false);
});

test('hwatu awards identify the new scoring set and actual score increase', () => {
  const g = createGame('gostop'), d = hwatuDeck();
  g.captures = [d.filter(c => c.type === 'r' && [1, 2].includes(c.m)), []];
  const next = structuredClone(g);
  next.captures[0].push(d.find(c => c.type === 'r' && c.m === 3));
  assert.deepEqual(gameFeedback(g, next), [{ who: 0, title: '홍단', value: '+3점', tone: 'gain' }]);
});

test('taking hearts is shown as a penalty rather than a reward', () => {
  const g = createGame('hearts');
  const effects = [{ kind: 'collect', to: 'capture:1', cards: [{ r: 12, s: 0 }, { r: 5, s: 1 }] }];
  assert.deepEqual(gameFeedback(g, g, effects), [{ who: 1, title: '트릭 획득', value: '벌점 +14', tone: 'penalty' }]);
});

test('oldmaid pair effects and solitaire undo do not invent score gains', () => {
  const g = createGame('oldmaid');
  assert.equal(gameFeedback(g, g, [{ kind: 'collect', to: 'capture:0', cards: [{ r: 4 }, { r: 4 }] }])[0].title, '짝 완성');
  const solo = createGame('solitaire'), before = structuredClone(solo);
  before.foundations[0].push({ r: 1, s: 0 });
  assert.deepEqual(gameFeedback(before, solo), []);
});
