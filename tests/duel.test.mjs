import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, heartsLegal, hwatuDeck, speedLegal, speedBlocked } from '../games.js';
import { actForSeat, projectGame, DuelRoom } from '../duel.js';

const profiles = [{ name: '첫 번째', avatar: 'fox' }, { name: '두 번째', avatar: 'cat' }];
const card = (r, s = 0) => ({ id: `${s}-${r}`, r, s });

test('two players alternate without an automatic opponent move', () => {
  const g = createGame('onecard', { humans: [0, 1] });
  g.hands = [[card(4), card(8)], [card(4, 1), card(9, 2)]];
  g.discard = [card(6)]; g.suit = 0;
  assert.ok(actForSeat(g, 0, 'play', { index: 0 }));
  assert.equal(g.turn, 1); assert.equal(g.hands[1].length, 2);
  assert.equal(actForSeat(g, 0, 'draw'), false);
  assert.ok(actForSeat(g, 1, 'play', { index: 0 }));
  assert.equal(g.turn, 0); assert.equal(g.hands[1].length, 1);
  assert.equal(g.effects[0].from, 'hand:1');
});

test('second player win is presented from each seat correctly', () => {
  const g = createGame('onecard', { humans: [0, 1] });
  g.turn = 1; g.hands = [[card(8)], [card(4)]]; g.discard = [card(6)]; g.suit = 0;
  assert.ok(actForSeat(g, 1, 'play', { index: 0 }));
  assert.equal(g.outcome, 'loss');
  assert.equal(projectGame(g, 1, profiles).outcome, 'win');
});

test('poker, seotda and badugi wait for both players each round', () => {
  for (const id of ['poker', 'seotda', 'badugi']) {
    const g = createGame(id, { humans: [0, 1] });
    const action = { poker: 'deal', seotda: 'reveal', badugi: 'exchange' }[id];
    const original = g.hands.map(h => h.length);
    assert.ok(actForSeat(g, 0, action, []));
    assert.deepEqual(g.hands.map(h => h.length), original);
    assert.equal(g.done, false);
    assert.equal(actForSeat(g, 0, action, []), false);
    assert.ok(actForSeat(g, 1, action, []));
    if (id === 'poker') assert.equal(g.hands[0].length, 4);
    if (id === 'seotda') assert.equal(g.done, true);
    if (id === 'badugi') assert.equal(g.round, 1);
  }
});

test('second player chooses a hwatu match and retains the turn through that choice', () => {
  const g = createGame('gostop', { humans: [0, 1] }), d = hwatuDeck();
  const month = d.filter(c => c.m === 1);
  g.turn = 1; g.hands = [[d.find(c => c.m === 4)], [month[0], d.find(c => c.m === 5)]];
  g.floor = month.slice(1, 3); g.deck = d.filter(c => c.m === 8);
  assert.ok(actForSeat(g, 1, 'play', 0));
  assert.equal(g.phase, 'choose'); assert.equal(g.pending.who, 1);
  assert.equal(actForSeat(g, 0, 'choose', month[1].id), false);
  assert.ok(actForSeat(g, 1, 'choose', month[1].id));
  assert.equal(g.captures[1].length, 2); assert.equal(g.turn, 0);
});

test('hearts keeps circular turn order with two human seats and two automatic seats', () => {
  const g = createGame('hearts', { humans: [0, 1] });
  let moves = 0;
  while (!g.done && moves++ < 60) {
    assert.ok([0, 1].includes(g.turn));
    const seat = g.turn, index = g.hands[seat].findIndex((_, i) => heartsLegal(g, i));
    assert.ok(actForSeat(g, seat, 'play', index));
  }
  assert.equal(g.done, true); assert.equal(g.tricks, 13);
  assert.ok(g.hands.every(h => h.length === 0));
});

test('blackjack human duel does not draw or stand on behalf of the other player', () => {
  const g = createGame('blackjack', { humans: [0, 1] });
  g.hands = [[card(10), card(7)], [card(10, 1), card(9, 2)]];
  assert.ok(actForSeat(g, 0, 'stand')); assert.equal(g.done, false);
  assert.equal(g.turn, 1); assert.equal(g.hands[1].length, 2);
  assert.ok(actForSeat(g, 1, 'stand')); assert.equal(g.done, true); assert.equal(g.outcome, 'loss');
});

test('room snapshots never disclose another hand or the stock', () => {
  const room = new DuelRoom(profiles[0]); room.join(profiles[1]);
  room.command(0, { id: 'start', action: 'start-game' });
  const view = room.snapshot(1);
  assert.ok(view.game.hands[0].every(c => c.r));
  assert.ok(view.game.hands[1].every(c => c.hidden && !c.r && !c.s));
  assert.ok(view.game.deck.every(c => c.hidden && !c.r && !c.s));
});

test('oldmaid only draws one way until the next human takes a turn', () => {
  const g = createGame('oldmaid', { humans: [0, 1] });
  g.hands = [[card(4), card(7)], [card(4, 1), card(8, 1), { id: 'joker', r: 0, s: 0 }]];
  assert.ok(actForSeat(g, 0, 'pick', 0));
  assert.equal(g.turn, 1); assert.equal(g.hands[0].length, 1); assert.equal(g.hands[1].length, 2);
  assert.ok(g.effects.some(e => e.kind === 'collect' && e.to === 'capture:0'));
  assert.equal(actForSeat(g, 0, 'pick', 0), false);
});

test('hoola maps the second player meld owner and hand without an automatic discard', () => {
  const g = createGame('hoola', { humans: [0, 1] });
  g.turn = 1; g.phase = 'meld'; g.hands = [[card(9)], [card(4), card(4, 1), card(4, 2), card(7)]];
  assert.ok(actForSeat(g, 1, 'meld', [0, 1, 2]));
  assert.equal(g.melds[0].owner, 1); assert.equal(g.turn, 1);
  assert.ok(actForSeat(g, 1, 'discard', 0));
  assert.equal(g.done, true); assert.equal(g.outcome, 'loss');
});

test('speed starts only when both players are ready and never uses automatic ticks', () => {
  const g = createGame('speed', { humans: [0, 1] });
  assert.ok(actForSeat(g, 0, 'start')); assert.equal(g.phase, 'ready');
  assert.ok(actForSeat(g, 1, 'start')); assert.equal(g.phase, 'play');
  assert.equal(actForSeat(g, 0, 'tick'), false);
  for (let i = 0; i < 250 && !g.done; i++) {
    let moved = false;
    for (let seat = 0; seat < 2 && !g.done; seat++) {
      const n = g.hands[seat].findIndex(c => speedLegal(g, c, 0) || speedLegal(g, c, 1));
      if (n >= 0) { assert.ok(actForSeat(g, seat, 'play', n)); moved = true; }
    }
    if (!moved) { assert.equal(speedBlocked(g), true); assert.ok(actForSeat(g, 0, 'flip')); }
  }
  assert.equal(g.done, true);
});

test('a speed drop uses the chosen pile and rejects a nonmatching pile', () => {
  const g = createGame('speed', { humans: [0, 1] });
  g.phase = 'play';
  g.hands[1] = [card(5), card(13)];
  g.centers = [card(4, 1), card(6, 2)];
  assert.equal(actForSeat(g, 1, 'play', { index: 1, lane: 1 }), false);
  assert.ok(actForSeat(g, 1, 'play', { index: 0, lane: 1 }));
  assert.deepEqual(g.centers, [card(4, 1), card(5)]);
  assert.equal(g.effects[0].to, 'center:1');
});

test('rematch requires both votes and increments the match identity', () => {
  const room = new DuelRoom(profiles[0], 'seotda'); room.join(profiles[1]);
  room.command(0, { id: 'start', action: 'start-game' });
  room.command(0, { id: 'reveal-0', action: 'reveal', revision: room.revision });
  room.command(1, { id: 'reveal-1', action: 'reveal', revision: room.revision });
  assert.equal(room.game.done, true);
  const match = room.match;
  room.command(0, { id: 'rematch-0', action: 'rematch' }); assert.equal(room.match, match);
  room.command(1, { id: 'rematch-1', action: 'rematch' });
  assert.equal(room.match, match + 1); assert.equal(room.game.done, false);
});

test('independent exchange choices tolerate the other player finishing the same round first', () => {
  const room = new DuelRoom(profiles[0], 'badugi'); room.join(profiles[1]);
  room.command(0, { id: 'start', action: 'start-game' });
  const revision = room.revision;
  assert.equal(room.command(0, { id: 'swap-0', action: 'exchange', value: [], revision, round: 0, dealCount: 4 }).error, '');
  assert.equal(room.command(1, { id: 'swap-1', action: 'exchange', value: [], revision, round: 0, dealCount: 4 }).error, '');
  assert.equal(room.game.round, 1);
  assert.ok(room.command(0, { id: 'old-round', action: 'exchange', value: [], revision, round: 0, dealCount: 4 }).error);
});

test('private exchanges do not disclose replacement cards through effect history', () => {
  const room = new DuelRoom(profiles[0], 'badugi'); room.join(profiles[1]);
  room.command(0, { id: 'start', action: 'start-game' });
  room.command(0, { id: 'swap', action: 'exchange', value: [0, 1], revision: room.revision });
  const snapshot = room.snapshot(1, 2);
  assert.ok(snapshot.effects.length > 0);
  assert.ok(snapshot.effects.flatMap(e => e.cards).every(c => c.hidden && !c.r && !c.s));
});

test('room rejects stale and out-of-turn moves and deduplicates requests', () => {
  const room = new DuelRoom(profiles[0]); room.join(profiles[1]);
  room.command(0, { id: 'start', action: 'start-game' });
  const before = JSON.stringify(room.game);
  assert.ok(room.command(1, { id: 'bad-turn', revision: room.revision, action: 'draw' }).error);
  assert.equal(JSON.stringify(room.game), before);
  assert.ok(room.command(0, { id: 'stale', revision: -1, action: 'draw' }).error);
  const request = { id: 'draw-once', revision: room.revision, action: 'draw' };
  assert.equal(room.command(0, request).error, '');
  const length = room.game.hands[0].length;
  room.command(0, request); assert.equal(room.game.hands[0].length, length);
});
