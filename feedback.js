import { hwatuScore, blackjackValue } from './games.js';

export function captureFeedbackState(game) {
  const state = { id: game.id };
  if (game.id === 'gostop') {
    state.captures = game.captures.map(cards => cards.slice());
    state.go = game.go.slice();
  } else if (game.id === 'blackjack') {
    state.hands = game.hands.map(cards => cards.slice());
  } else if (game.foundations) {
    state.foundations = game.foundations.map(cards => cards.slice());
  }
  return state;
}

const milestones = cards => {
  const score = hwatuScore(cards), results = [];
  const ribbons = cards.filter(c => c.type === 'r').map(c => c.m);
  for (const [name, months] of [['홍단', [1, 2, 3]], ['초단', [4, 5, 7]], ['청단', [6, 9, 10]]]) if (months.every(m => ribbons.includes(m))) results.push(name);
  if ([2, 4, 8].every(m => cards.some(c => c.m === m && c.type === 'a'))) results.push('고도리');
  if (score.bright >= 3) results.push(score.bright === 5 ? '오광' : score.bright === 4 ? '사광' : '삼광');
  return results;
};

export function gameFeedback(before, after, effects = []) {
  if (!before || !after || before.id !== after.id) return [];
  const notices = [];
  if (after.id === 'gostop') {
    for (let who = 0; who < 2; who++) {
      const old = before.captures[who], cards = after.captures[who], count = cards.length - old.length;
      if (count <= 0) continue;
      const delta = hwatuScore(cards).total - hwatuScore(old).total;
      const oldSets = milestones(old), newSet = milestones(cards).filter(s => !oldSets.includes(s));
      notices.push({ who, title: newSet.join(' · ') || '패 획득', value: delta > 0 ? `+${delta}점` : `${count}장`, tone: 'gain' });
    }
    if (after.go[0] > before.go[0]) notices.push({ who: 0, title: '고', value: `${after.go[0]}고`, tone: 'gain' });
  } else if (after.id === 'hearts') {
    for (const event of effects.filter(e => e.kind === 'collect')) {
      const who = Number(event.to.split(':')[1]), points = event.cards.reduce((sum, c) => sum + (c.s === 1 ? 1 : c.s === 0 && c.r === 12 ? 13 : 0), 0);
      notices.push({ who, title: '트릭 획득', value: points ? `벌점 +${points}` : '벌점 0', tone: points ? 'penalty' : 'neutral' });
    }
  } else if (after.id === 'oldmaid') {
    for (const event of effects.filter(e => e.kind === 'collect' && e.to.startsWith('capture:'))) notices.push({ who: Number(event.to.split(':')[1]), title: '짝 완성', value: `${event.cards.length / 2}쌍`, tone: 'gain' });
  } else if (after.id === 'hoola') {
    for (const event of effects.filter(e => e.to === 'meld')) notices.push({ who: Number(event.from.split(':')[1]), title: event.cards.length > 1 ? '묶음 등록' : '카드 붙이기', value: `${event.cards.length}장`, tone: 'gain' });
  } else if (after.foundations) {
    const count = after.foundations.flat().length - before.foundations.flat().length;
    if (count > 0) notices.push({ who: 0, title: '완성 칸', value: `+${count}장`, tone: 'gain' });
  } else if (after.id === 'blackjack') {
    for (let who = 0; who < 2; who++) {
      if (after.hands[who].some(c => c.hidden) || before.hands[who].some(c => c.hidden)) continue;
      const old = blackjackValue(before.hands[who]), value = blackjackValue(after.hands[who]);
      if (old < 21 && value >= 21) notices.push({ who, title: value > 21 ? '버스트' : '21', value: value > 21 ? `${value}점` : '정확히 21점', tone: value > 21 ? 'penalty' : 'gain' });
    }
  } else if (after.id === 'onecard') {
    const attack = effects.filter(e => e.to === 'discard' && [1, 2].includes(e.cards[0]?.r));
    for (const e of attack) notices.push({ who: Number(e.from.split(':')[1]), title: '공격', value: `+${e.cards[0].r === 1 ? 3 : 2}장`, tone: 'attack' });
  }
  return notices;
}

export function createGameFeedback({ enabled, name, sound }) {
  let layer = null, timer;
  const cancel = () => { clearTimeout(timer); layer?.remove(); layer = null; };
  const show = notices => {
    cancel();
    if (!notices.length || document.hidden) return;
    const table = document.querySelector('.game-table'); if (!table) return;
    layer = document.createElement('div'); layer.className = 'event-layer'; layer.setAttribute('aria-live', 'polite');
    const reduced = !enabled(); layer.dataset.motion = reduced ? 'off' : 'on';
    const chosen = notices.slice(0, 3);
    chosen.forEach((event, i) => {
      const badge = document.createElement('div'); badge.className = 'game-event event-' + event.tone;
      badge.style.setProperty('--event-index', i);
      const player = document.createElement('span'); player.className = 'event-player'; player.textContent = name(event.who);
      const title = document.createElement('b'); title.textContent = event.title;
      const value = document.createElement('strong'); value.textContent = event.value;
      badge.append(player, title, value); layer.append(badge);
      const anchor = table.querySelector(table.querySelector('.hearts-players') ? '.hearts-player:nth-child(' + (event.who + 1) + ') .player-avatar' : event.who === 0 ? '.own-avatar' : '.bot-avatar');
      if (anchor && !reduced) {
        anchor.animate([{ boxShadow: '0 0 0 0 #dfc482', filter: 'brightness(1)' }, { boxShadow: '0 0 0 13px #dfc48200', filter: 'brightness(1.45)', offset: .55 }, { boxShadow: '0 0 0 22px #dfc48200', filter: 'brightness(1)' }], { duration: 950 });
      }
      if (!reduced) for (let n = 0; n < 8; n++) {
        const spark = document.createElement('i'); spark.className = 'event-spark';
        spark.style.setProperty('--spark-angle', n * 45 + 'deg'); spark.style.setProperty('--event-index', i); layer.append(spark);
      }
    });
    table.append(layer); sound(chosen.some(e => e.tone === 'gain') ? 'collect' : 'place');
    timer = setTimeout(cancel, reduced ? 2100 : 2600);
  };
  return { show, cancel };
}
