import test from 'node:test';
import assert from 'node:assert/strict';
import { GAMES, hwatuDeck } from '../games.js';
import { cardFace, cardBack, coverArt, avatarArt, AVATARS, GAME_THEMES } from '../visuals.js';

test('number cards show their actual number of suit marks', () => {
  for (let s = 0; s < 4; s++) {
    for (let r = 1; r <= 10; r++) {
      const art = cardFace({ r, s });
      assert.equal((art.match(/data-pip=/g) || []).length, r);
      assert.equal((art.match(new RegExp(`data-pip="${s}"`, 'g')) || []).length, r);
    }
  }
});

test('all playing cards and hwatu cards have self-contained artwork', () => {
  const cards = Array.from({ length: 52 }, (_, i) => ({ r: i % 13 + 1, s: Math.floor(i / 13) }));
  const faces = cards.map(cardFace);
  assert.equal(new Set(faces).size, 52);
  for (const art of [...faces, cardFace({ r: 0, s: 0 }), cardBack(), ...hwatuDeck().map(cardFace)]) {
    assert.ok(art.startsWith('<svg '));
    assert.ok(art.endsWith('</svg>'));
    assert.doesNotMatch(art, /undefined|NaN|<image|(?:href|src)=/);
  }
});

test('every game pack has a distinct cover and table theme', () => {
  const covers = GAMES.map(g => coverArt(g.id));
  assert.equal(new Set(covers).size, GAMES.length);
  for (const g of GAMES) {
    assert.ok(GAME_THEMES[g.id]);
    const cover = coverArt(g.id);
    assert.equal((cover.match(/<svg /g) || []).length, 1);
    assert.doesNotMatch(cover, /undefined|NaN/);
  }
  assert.equal(new Set(AVATARS.map(avatarArt)).size, AVATARS.length);
});
