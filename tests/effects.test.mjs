import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, act, hwatuDeck, heartsLegal, solitaireAction } from '../games.js';

const card = (r, s = 0) => ({ id: `${s}-${r}`, r, s, up: true });
const hwatu = (m, type) => hwatuDeck().find(c => c.m === m && c.type === type);

test('onecard shows the human play before the computer draws its penalty', () => {
  const g = createGame('onecard');
  g.hands = [[card(2), card(9, 2)], [card(3, 1), card(4, 2)]];
  g.discard = [card(5)]; g.suit = 0;
  assert.ok(act(g, 'play', { index: 0 }));
  assert.deepEqual(g.effects.map(e => [e.kind, e.from, e.to, e.cards.length]), [
    ['move', 'hand:0', 'discard', 1], ['move', 'deck', 'hand:1', 2],
  ]);
  assert.equal(g.effects[0].cards[0].r, 2);
  assert.equal(g.hands[0].length, 1); assert.equal(g.hands[1].length, 4);
});

test('effects do not enter saved games and invalid actions cannot replay a previous effect', () => {
  const g = createGame('poker');
  act(g, 'deal'); assert.ok(g.effects.length);
  assert.equal(Object.hasOwn(JSON.parse(JSON.stringify(g)), 'effects'), false);
  act(g, 'invalid'); assert.deepEqual(g.effects, []);
});

test('badugi exchange records selected outgoing cards and their replacements', () => {
  const g = createGame('badugi'), old = [...g.hands[0]];
  act(g, 'exchange', [0, 2]);
  const outgoing = g.effects.find(e => e.from === 'hand:0');
  const incoming = g.effects.find(e => e.to === 'hand:0');
  assert.deepEqual(new Set(outgoing.cards.map(c => c.id)), new Set([old[0].id, old[2].id]));
  assert.equal(incoming.cards.length, 2);
  assert.equal(outgoing.kind, 'collect'); assert.equal(incoming.kind, 'move');
  assert.equal(g.hands[0][1].id, old[1].id); assert.equal(g.hands[0][3].id, old[3].id);
  assert.ok(incoming.cards.every(c => g.hands[0].some(h => h.id === c.id)));
});

test('gostop collects the played match before turning the stock card', () => {
  const g = createGame('gostop');
  g.hands = [[hwatu(1, 'b'), hwatu(6, 'p')], [hwatu(9, 'a'), hwatu(4, 'p')]];
  g.floor = [hwatu(1, 'r')]; g.deck = [hwatu(3, 'p'), hwatu(2, 'a')];
  act(g, 'play', 0);
  assert.deepEqual(g.effects.slice(0, 3).map(e => [e.kind, e.from, e.to]), [
    ['move', 'hand:0', 'floor'], ['collect', 'floor', 'capture:0'], ['move', 'deck', 'floor'],
  ]);
  assert.equal(g.effects[1].cards.length, 2);
  assert.equal(g.captures[0].length, 2);
});

test('hearts effects keep turn order and collect exactly four cards per trick', () => {
  const g = createGame('hearts');
  let collected = 0;
  while (!g.done) {
    const i = g.hands[0].findIndex((_, i) => heartsLegal(g, i));
    assert.ok(i >= 0); act(g, 'play', i);
    for (const e of g.effects) {
      assert.ok(e.cards.every(c => c?.id));
      if (e.kind === 'collect') { assert.equal(e.cards.length, 4); assert.equal(new Set(e.cards.map(c => c.id)).size, 4); collected++; }
    }
  }
  assert.equal(collected, 13);
});

test('solitaire movement carries the whole stack and reveals its former top', () => {
  const g = createGame('solitaire');
  g.columns = [[{ ...card(13), up: false }, card(5), card(4, 1)], [card(6, 1)], [], [], [], [], []];
  assert.ok(solitaireAction(g, 'move', { source: { area: 'column', index: 0, offset: 1 }, target: { area: 'column', index: 1 } }));
  assert.deepEqual(g.effects[0].cards.map(c => c.r), [5, 4]);
  assert.equal(g.effects[0].from, 'column:0'); assert.equal(g.effects[0].to, 'column:1');
  assert.equal(g.columns[0][0].up, true);
});
