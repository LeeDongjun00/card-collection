import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, FRUIT_RUSH, createGame, deck52, act, pokerScore, blackjackValue, badugiBest, hwatuDeck, hwatuScore, seotdaScore, onecardLegal, heartsLegal, speedLegal, speedBlocked, solitaireAction, isMeld } from '../games.js';

const c = (r, s = 0) => ({ r, s, id: `${s}-${r}`, up: true });
const hw = (m, type) => hwatuDeck().find(c => c.m === m && c.type === type);

test('all thirteen packs start with valid unique cards', () => {
  assert.equal(GAMES.length, 13);
  for (const info of GAMES) {
    const g = createGame(info.id);
    assert.equal(g.id, info.id);
    assert.ok(g.message);
    const cards = info.id === 'oldmaid' ? g.hands.flat() : info.id === 'speed' ? [...g.hands.flat(), ...g.stocks.flat(), ...g.centers] : ['solitaire', 'freecell'].includes(info.id) ? [...g.deck, ...g.columns.flat()] : [...g.deck, ...g.hands.flat(), ...(g.discard || []), ...(g.floor || [])];
    assert.equal(cards.length, new Set(cards.map(c => c.id)).size, info.id);
    assert.ok(cards.every(Boolean));
    if (info.id === 'seotda') { assert.equal(cards.length, 20); for (let m = 1; m <= 10; m++) assert.equal(cards.filter(c => c.m === m).length, 2); }
  }
});

test('fruit rush generates solvable boards and resumes an unfinished match', () => {
  let g = createGame('fruit-rush');
  const seen = new Set();
  for (let round = 1; round <= FRUIT_RUSH.rounds; round++) {
    assert.ok(act(g, 'fruit-next'));
    assert.equal(g.round, round);
    assert.equal(g.remainingMs, FRUIT_RUSH.roundMs);
    assert.equal(g.cards.length, 4);
    for (const card of g.cards) {
      assert.ok(!seen.has(card.id));
      seen.add(card.id);
      assert.ok(card.count >= 1 && card.count <= 4);
    }
    const totals = FRUIT_RUSH.fruits.map((_, i) => g.cards.filter(c => c.fruit === i).reduce((sum, c) => sum + c.count, 0));
    const answers = totals.map((total, i) => total === g.target ? i : -1).filter(i => i !== -1);
    assert.deepEqual(answers, g.answer === -1 ? [] : [g.answer]);
    g = JSON.parse(JSON.stringify(g));
    assert.equal(act(g, 'fruit-next'), false);
    assert.equal(act(g, 'fruit-answer', 3), false);
    assert.ok(act(g, 'fruit-answer', g.answer));
    assert.equal(g.score, 2 * round);
    assert.equal(act(g, 'fruit-answer', g.answer), false);
  }
  assert.equal(g.done, true);
  assert.equal(g.outcome, 'win');
  assert.equal(act(g, 'fruit-next'), false);
});

test('fruit rush scores wrong answers and timeouts without dropping below zero', () => {
  const g = createGame('fruit-rush');
  for (let round = 1; round <= FRUIT_RUSH.rounds; round++) {
    assert.ok(act(g, 'fruit-next'));
    if (round === 1) {
      assert.ok(act(g, 'fruit-answer', g.answer));
      assert.equal(g.score, 2);
    } else if (round <= 4) {
      assert.ok(act(g, 'fruit-answer', g.answer === -1 ? 0 : -1));
      assert.equal(g.score, Math.max(0, 3 - round));
    } else {
      assert.ok(act(g, 'fruit-timeout'));
      assert.equal(g.score, 0);
      assert.match(g.roundResult, /시간 초과/);
    }
  }
  assert.equal(g.outcome, 'loss');
});

test('poker ranks, ace-low straights, kickers and best five of seven', () => {
  assert.deepEqual(pokerScore([c(1), c(2), c(3), c(4), c(5)]), [8, 5]);
  assert.equal(pokerScore([c(1, 0), c(2, 1), c(3, 2), c(4, 3), c(5, 0)])[0], 4);
  assert.equal(pokerScore([c(13), c(13, 1), c(13, 2), c(13, 3), c(2)])[0], 7);
  assert.equal(pokerScore([c(3), c(3, 1), c(3, 2), c(2), c(2, 1)])[0], 6);
  assert.deepEqual(pokerScore([c(9), c(10), c(11), c(12), c(13), c(2, 1), c(3, 2)]), [8, 13]);
  assert.deepEqual(pokerScore([c(2), c(2, 1), c(1), c(13), c(9)]), [1, 2, 14, 13, 9]);
});

test('blackjack aces and naturals beat a normal 21', () => {
  assert.equal(blackjackValue([c(1), c(1), c(9)]), 21);
  assert.equal(blackjackValue([c(1), c(6), c(10)]), 17);
  const g = createGame('blackjack');
  g.done = false; g.hands = [[c(10), c(6)], [c(10), c(7)]]; g.deck = [c(8)];
  act(g, 'hit'); assert.equal(g.outcome, 'loss'); assert.equal(g.hands[1].length, 2);
});

test('badugi prefers four distinct cards and lowest valid subset', () => {
  assert.equal(badugiBest([c(1), c(2, 1), c(3, 2), c(4, 3)]).length, 4);
  const best = badugiBest([c(1), c(2), c(3, 1), c(3, 2)]);
  assert.equal(best.length, 2); assert.ok(best.some(c => c.r === 1));
});

test('hwatu deck and score sets are consistent', () => {
  const d = hwatuDeck(); assert.equal(d.length, 48); assert.equal(d.filter(c => c.type === 'b').length, 5);
  assert.equal(hwatuScore([hw(1, 'b'), hw(3, 'b'), hw(8, 'b')]).total, 3);
  assert.equal(hwatuScore([hw(1, 'b'), hw(3, 'b'), hw(12, 'b')]).total, 2);
  assert.equal(hwatuScore([hw(2, 'a'), hw(4, 'a'), hw(8, 'a')]).total, 5);
  assert.equal(hwatuScore([hw(1, 'r'), hw(2, 'r'), hw(3, 'r')]).total, 3);
  assert.equal(hwatuScore(d.filter(c => c.type === 'b')).total, 15);
  assert.equal(seotdaScore([hw(3, 'b'), hw(8, 'b')]).label, '38광땡');
  assert.ok(seotdaScore([hw(3, 'b'), hw(8, 'b')]).value > seotdaScore([hw(10, 'a'), hw(10, 'r')]).value);
});

test('one card attack stacking, jack repeat and invalid moves', () => {
  const g = createGame('onecard'); g.hands = [[c(2), c(11, 1), c(8, 2)], [c(3, 1), c(4, 2)]]; g.discard = [c(5)]; g.suit = 0;
  assert.equal(act(g, 'play', { index: 2 }), false);
  act(g, 'play', { index: 0 }); assert.equal(g.attack, 0); assert.equal(g.hands[1].length, 4);
  g.suit = 1; act(g, 'play', { index: 0 }); assert.equal(g.turn, 0); assert.equal(g.hands[0].length, 1);
});

test('hoola validates runs, sets and invalid selections', () => {
  assert.ok(isMeld([c(2), c(3), c(4)]));
  assert.ok(isMeld([c(4), c(4, 1), c(4, 2)]));
  assert.ok(!isMeld([c(1), c(12), c(13)]));
  assert.ok(!isMeld([c(2), c(3, 1), c(4)]));
});

test('solitaire enforces king-only empty columns, foundations and undo', () => {
  const g = createGame('solitaire');
  g.columns = [[c(5, 0)], [c(6, 1)], [], [], [], [], []];
  const source = { area: 'column', index: 0, offset: 0 };
  assert.equal(solitaireAction(g, 'move', { source, target: { area: 'column', index: 2 } }), false);
  assert.ok(solitaireAction(g, 'move', { source, target: { area: 'column', index: 1 } }));
  assert.equal(g.columns[1].length, 2); assert.ok(solitaireAction(g, 'undo')); assert.equal(g.columns[0].length, 1);
  g.columns[0] = [c(1)];
  assert.ok(solitaireAction(g, 'move', { source, target: { area: 'foundation', index: 0 } }));
  assert.equal(g.foundations[0].length, 1);
});

test('freecell capacity depends on empty cells and empty columns', () => {
  const g = createGame('freecell');
  g.columns = [[c(5), c(4, 1)], [c(6, 1)], ...Array.from({ length: 6 }, (_, i) => [c(9, i % 4)])];
  g.cells = [c(2), c(3), c(4), c(5)];
  const move = { source: { area: 'column', index: 0, offset: 0 }, target: { area: 'column', index: 1 } };
  assert.equal(solitaireAction(g, 'move', move), false);
  g.cells[0] = null; assert.ok(solitaireAction(g, 'move', move));
});

test('hearts follows suit, blocks early hearts and resolves all 26 penalty points', () => {
  const g = createGame('hearts');
  g.turn = 0; g.hands[0] = [c(2, 3), c(4, 1), c(5)]; g.trick = []; g.tricks = 0;
  assert.equal(heartsLegal(g, 0), true); assert.equal(heartsLegal(g, 1), false);
  for (let round = 0; round < 40; round++) {
    const game = createGame('hearts');
    for (let n = 0; n < 30 && !game.done; n++) { const i = game.hands[0].findIndex((_, i) => heartsLegal(game, i)); assert.ok(i >= 0); act(game, 'play', i); }
    assert.ok(game.done); assert.equal(game.hands.flat().length, 0);
    assert.ok([26, 78].includes(game.scores.reduce((a, b) => a + b, 0)));
  }
});

test('AI games can reach a result without missing cards or blocking a turn', () => {
  for (let trial = 0; trial < 30; trial++) {
    for (const id of ['onecard', 'oldmaid', 'poker', 'blackjack', 'seotda', 'badugi', 'gostop', 'speed']) {
      const g = createGame(id);
      for (let step = 0; step < 1500 && !g.done; step++) {
        if (id === 'onecard') { const i = g.hands[0].findIndex(c => onecardLegal(g, c)); act(g, i >= 0 ? 'play' : 'draw', i >= 0 ? { index: i } : undefined); }
        if (id === 'oldmaid') act(g, 'pick', Math.floor(Math.random() * g.hands[1].length));
        if (id === 'poker') act(g, 'deal');
        if (id === 'blackjack') act(g, blackjackValue(g.hands[0]) < 16 ? 'hit' : 'stand');
        if (id === 'seotda') act(g, 'reveal');
        if (id === 'badugi') { const keep = badugiBest(g.hands[0]); act(g, 'exchange', g.hands[0].map((_, i) => i).filter(i => !keep.includes(g.hands[0][i]))); }
        if (id === 'gostop') { if (g.phase === 'choose') act(g, 'choose', g.pending.matches[0]); else if (g.phase === 'gostop') act(g, 'stop'); else act(g, 'play', 0); }
        if (id === 'speed') { if (g.phase === 'ready') act(g, 'start'); else { const i = g.hands[0].findIndex(c => speedLegal(g, c, 0) || speedLegal(g, c, 1)); if (i >= 0) act(g, 'play', i); else if (speedBlocked(g)) act(g, 'flip'); else act(g, 'tick'); } }
        assert.ok(g.hands.flat().every(Boolean), id);
      }
      assert.ok(g.done, `${id} did not finish`);
    }
  }
});
