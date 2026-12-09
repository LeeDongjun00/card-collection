import { GAMES, createGame, act, speedBlocked } from './games.js';

export const DUEL_GAMES = GAMES.filter(g => g.category !== 'solo');
const copy = value => JSON.parse(JSON.stringify(value));
const reverseOutcome = outcome => outcome === 'win' ? 'loss' : outcome === 'loss' ? 'win' : outcome;
const seatMap = (g, seat) => Array.from({ length: g.hands.length }, (_, i) => (i + seat) % g.hands.length);

function mapState(g, order) {
  const out = copy(g), index = n => order.indexOf(n);
  for (const key of ['hands', 'captures', 'go', 'lastGo', 'scores', 'stocks', 'ready']) {
    if (g[key]) out[key] = order.map(n => g[key][n]);
  }
  out.turn = index(g.turn);
  if (g.humans) out.humans = g.humans.map(index);
  if (g.pending) out.pending.who = index(g.pending.who);
  for (const key of ['trick', 'lastTrick']) if (g[key]) out[key] = g[key].map(x => ({ ...x, who: index(x.who) }));
  if (g.melds) out.melds = g.melds.map(m => ({ ...m, owner: index(m.owner) }));
  if (out.done && order[0] !== 0 && g.id !== 'hearts') out.outcome = reverseOutcome(out.outcome);
  if (out.done && g.id === 'hearts') {
    const best = Math.min(...out.scores);
    out.outcome = out.scores[0] > best ? 'loss' : out.scores.filter(n => n === best).length > 1 ? 'draw' : 'win';
  }
  return out;
}

function mapEffects(effects, order) {
  const zone = z => z.replace(/^(hand|capture|trick):(\d+)$/, (_, kind, who) => kind + ':' + order.indexOf(Number(who)));
  return effects.map(e => ({ ...copy(e), from: zone(e.from), to: zone(e.to) }));
}

export function actForSeat(g, seat, action, value) {
  if (![0, 1].includes(seat) || !g.humans?.includes(seat)) return false;
  const order = seatMap(g, seat), rotated = mapState(g, order);
  if (!act(rotated, action, value)) return false;
  const inverse = order.map((_, i) => order.indexOf(i));
  const restored = mapState(rotated, inverse);
  if (rotated.done && g.id === 'hearts') restored.outcome = restored.scores[0] > Math.min(...restored.scores) ? 'loss' : restored.scores.filter(s => s === Math.min(...restored.scores)).length > 1 ? 'draw' : 'win';
  Object.assign(g, restored);
  Object.defineProperty(g, 'effects', { value: mapEffects(rotated.effects || [], inverse), writable: true, configurable: true, enumerable: false });
  return true;
}

export function projectGame(g, seat, profiles) {
  const order = seatMap(g, seat), view = mapState(g, order);
  const hidden = (n, count, kind = 'hand') => Array.from({ length: count }, (_, i) => ({ id: `hidden-${kind}-${n}-${i}`, hidden: true }));
  view.players = order.map(n => profiles[n] || { name: '상대 ' + (n - 1), avatar: ['fox', 'raven', 'cat', 'hare'][n] });
  view.deck = hidden(0, g.deck.length, 'deck');
  view.hands = order.map((n, i) => i === 0 || g.done ? copy(g.hands[n]) : hidden(i, g.hands[n].length));
  if (g.stocks) view.stocks = order.map((n, i) => hidden(i, g.stocks[n].length, 'stock'));
  if (g.id === 'speed') view.blocked = speedBlocked(g);
  view.message = g.done ? '이번 판이 끝났습니다.' : view.ready?.[0] && ['poker', 'badugi', 'seotda'].includes(g.id) ? '상대의 선택을 기다립니다' : g.id === 'speed' ? (g.phase === 'ready' ? '양쪽 모두 준비하면 시작합니다' : '가운데 카드에 이어서 내세요') : view.turn === 0 ? g.phase === 'choose' ? '가져올 패를 선택하세요' : g.phase === 'gostop' ? '고 또는 스톱을 선택하세요' : '내 차례입니다' : '상대 차례입니다';
  if (!g.done && !view.ready?.[0] && ['poker', 'badugi', 'seotda'].includes(g.id)) view.message = g.id === 'badugi' ? '교환할 카드를 선택하세요' : '양쪽 모두 선택하면 공개합니다';
  view.log = [];
  view.network = true;
  return view;
}

function visibleEffects(g, effects, seat) {
  const order = seatMap(g, seat);
  return mapEffects(effects, order).map(e => ({ ...e, cards: e.cards.map(c => {
    const privateMove = !g.done && /^hand:[1-3]$/.test(e.to) && e.from === 'deck';
    const privateExchange = !g.done && /^hand:[1-3]$/.test(e.from) && e.to === 'deck';
    return privateMove || privateExchange ? { id: 'hidden-effect', hidden: true } : c;
  }) }));
}

export class DuelRoom {
  constructor(profile, gameId = 'onecard', now = Date.now) {
    this.now = now;
    this.players = [profile, null];
    this.gameId = DUEL_GAMES.some(g => g.id === gameId) ? gameId : 'onecard';
    this.game = null;
    this.revision = 0;
    this.history = [];
    this.acks = [[], []];
    this.rematch = [false, false];
    this.paused = [false, false];
    this.closed = false;
    this.match = 0;
  }
  update(effects = []) {
    this.revision++;
    this.history.push({ revision: this.revision, effects: copy(effects) });
    if (this.history.length > 40) this.history.shift();
  }
  join(profile) {
    if (this.closed || this.players[1]) throw new Error('이미 다른 플레이어가 참여한 방입니다.');
    this.players[1] = profile; this.update();
  }
  command(seat, request) {
    const { id, action, value, revision } = request;
    if (![0, 1].includes(seat) || !this.players[seat] || this.closed) throw new Error('종료된 방입니다.');
    if (typeof id !== 'string' || id.length > 80) throw new Error('올바르지 않은 요청입니다.');
    const previous = this.acks[seat].find(a => a.id === id);
    if (previous) return previous;
    let error = '';
    try {
      if (action === 'select-game' && seat === 0 && !this.game) {
        if (!DUEL_GAMES.some(g => g.id === value)) throw new Error('선택할 수 없는 게임입니다.');
        this.gameId = value;
      } else if (action === 'start-game' && seat === 0 && !this.game && this.players[1]) {
        this.game = createGame(this.gameId, { humans: [0, 1] });
        this.match++;
      } else if (action === 'rematch' && this.game?.done) {
        this.rematch[seat] = true;
        if (this.rematch.every(Boolean)) { this.game = createGame(this.gameId, { humans: [0, 1] }); this.match++; this.rematch = [false, false]; this.paused = [false, false]; }
      } else if (action === 'pause' && this.game?.id === 'speed') this.paused[seat] = !!value;
      else {
        if (!this.game || !this.players[1] || this.paused.some(Boolean)) throw new Error('지금은 진행할 수 없습니다.');
        const simultaneous = ['poker', 'badugi', 'seotda'].includes(this.game.id) && request.round === this.game.round && request.dealCount === this.game.hands[seat].length;
        if (revision !== this.revision && this.game.id !== 'speed' && !simultaneous) throw new Error('화면을 갱신했습니다. 다시 선택하세요.');
        if (action === 'tick' || !['play', 'draw', 'pick', 'hit', 'stand', 'deal', 'reveal', 'exchange', 'choose', 'stop', 'go', 'waste', 'meld', 'attach', 'discard', 'start', 'flip'].includes(action)) throw new Error('허용되지 않는 동작입니다.');
        const actual = copy(value ?? null);
        if (request.cardId) {
          const index = this.game.hands[seat].findIndex(c => c.id === request.cardId);
          if (index < 0) throw new Error('이미 이동한 카드입니다.');
          if (this.game.id === 'onecard') actual.index = index;
          else if (this.game.id === 'speed' && actual && typeof actual === 'object') actual.index = index;
          else if (!Number.isInteger(actual) || actual !== index) throw new Error('손패가 변경되었습니다.');
        }
        if (!actForSeat(this.game, seat, action, actual)) throw new Error('지금은 선택할 수 없는 동작입니다.');
      }
    } catch (e) { error = e.message || '요청을 처리하지 못했습니다.'; }
    const ack = { id, error };
    this.acks[seat].push(ack); if (this.acks[seat].length > 24) this.acks[seat].shift();
    this.update(error ? [] : this.game?.effects || []);
    if (this.game?.effects) this.game.effects = [];
    return ack;
  }
  snapshot(seat, since = -1) {
    return {
      revision: this.revision, match: this.match, gameId: this.gameId, players: copy(this.players),
      game: this.game ? projectGame(this.game, seat, this.players) : null,
      effects: this.game ? this.history.filter(h => h.revision > since).flatMap(h => visibleEffects(this.game, h.effects, seat)) : [],
      acks: copy(this.acks[seat]), rematch: [...this.rematch], paused: [...this.paused], closed: this.closed,
    };
  }

  poll(seat, since, compact) {
    if (compact && since === this.revision) return { revision: this.revision, unchanged: true, closed: this.closed };
    return this.snapshot(seat, since);
  }
}
