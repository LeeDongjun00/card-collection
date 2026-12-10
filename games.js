export const FRUIT_RUSH = {
  fruits: ['사과', '배', '블루베리'],
  rounds: 8,
  roundMs: 5000,
  goal: 12,
};

export const GAMES = [
  { id: 'onecard', name: '원카드', english: 'ONE CARD', category: 'party', people: '나 + 상대', time: '3~5분', tag: '인기', color: 'mint', motif: '7', desc: '같은 무늬, 같은 숫자. 마지막 한 장까지!', rules: ['같은 무늬 또는 숫자의 카드를 내고, 손패를 먼저 비우면 승리해요.', '2는 2장, A는 3장 공격. 공격 카드로 받아치거나 쌓인 만큼 가져오세요.', 'J를 내면 한 번 더! 7을 내면 다음 무늬를 선택할 수 있어요. 카드를 낼 수 있어도 가져올 수 있어요.'] },
  { id: 'oldmaid', name: '도둑잡기', english: 'OLD MAID', category: 'party', people: '나 + 상대', time: '2~4분', tag: '가볍게 한 판', color: 'lilac', motif: 'JOKER', desc: '이 카드, 가져가도 괜찮을까?', rules: ['같은 숫자의 카드 두 장을 자동으로 버리고 시작해요.', '상대의 뒷면 카드 한 장을 선택하세요. 짝이 생기면 자동으로 버려요.', '서로 한 장씩 가져가다가 마지막에 조커를 가진 사람이 패배해요.'] },
  { id: 'poker', name: '세븐포커', english: 'SEVEN POKER', category: 'strategy', people: '나 + 상대', time: '2~3분', tag: '', color: 'blue', motif: 'A', desc: '일곱 장 속에 숨은 최고의 다섯 장.', rules: ['첫 버전은 베팅 없이 족보를 겨루는 쇼다운 모드예요.', '세 장으로 시작해 한 장씩 받아 일곱 장 중 가장 높은 다섯 장을 비교해요.', '스트레이트 플러시 > 포카드 > 풀하우스 > 플러시 > 스트레이트 > 트리플 > 투페어 > 원페어 > 하이카드. 무늬로는 우열을 가리지 않아요.'] },
  { id: 'blackjack', name: '블랙잭', english: 'BLACKJACK', category: 'strategy', people: '나 + 딜러', time: '1~2분', tag: '빠른 게임', color: 'peach', motif: '21', desc: '한 장 더? 21에 가까워지는 짜릿함.', rules: ['21을 넘지 않으면서 딜러보다 높은 합을 만들면 승리해요. J·Q·K는 10, A는 1 또는 11이에요.', '히트로 한 장 더 받고, 스탠드로 멈추세요. 딜러는 소프트 17을 포함한 17 이상에서 멈춰요.', '처음 두 장의 21은 블랙잭! 딜러도 블랙잭이면 무승부예요. 베팅·스플릿·더블다운은 없는 기본 모드예요.'] },
  { id: 'gostop', name: '고스톱 · 맞고', english: 'GO-STOP', category: 'hwatu', people: '나 + 상대', time: '5~10분', tag: '우리의 클래식', color: 'rose', motif: '花', desc: '반가운 화투패로 즐기는 한 판의 손맛.', rules: ['이번 버전은 2인 맞고예요. 손패 10장, 바닥 8장으로 시작하고 같은 월의 패를 맞춰 가져가요.', '손패를 한 장 내고 더미 한 장을 뒤집어요. 같은 월이 두 장이면 가져갈 패를 직접 골라요.', '광·열끗·띠·피, 홍단·청단·초단·고도리를 계산해요. 7점 이상이면 고 또는 스톱! 고 이후 점수가 오르면 다시 선택해요.', '기본 모드: 쌍피는 11·12월에 적용해요. 국진은 열끗으로 고정하며 쪽·뻑·흔들기·폭탄·박·피 뺏기는 생략해요. 더미가 끝나면 점수를 비교해요.'] },
  { id: 'seotda', name: '섯다', english: 'SEOTDA', category: 'hwatu', people: '나 + 상대', time: '1분', tag: '', color: 'sand', motif: '光', desc: '딱 두 장. 짧고 굵은 승부.', rules: ['1~10월 화투 20장 중 두 장을 받아 기본 족보를 겨뤄요. 베팅은 없어요.', '38광땡 > 13·18광땡 > 장땡~삥땡 > 알리 > 독사 > 구삥 > 장삥 > 장사 > 세륙 > 갑오~망통.', '동일 족보는 무승부예요. 암행어사·땡잡이·구사 재경기 등 특수 족보는 적용하지 않아요.'] },
  { id: 'hoola', name: '훌라', english: 'HOOLA', category: 'strategy', people: '나 + 상대', time: '5~8분', tag: '', color: 'sky', motif: '3', desc: '모으고, 내려놓고, 먼저 비우고.', rules: ['일곱 장씩 받고 내 차례에 더미나 버린 패에서 한 장을 가져와요.', '같은 숫자 3장 이상, 또는 같은 무늬의 연속 숫자 3장 이상을 선택해 등록해요. A는 1로만 사용해요.', '등록한 묶음에는 양쪽 모두 한 장씩 붙일 수 있어요. 카드를 한 장 버리면 차례가 끝나요.', '2인 기본 러미 방식의 훌라예요. 땡큐·스톱 선언은 없으며 손패를 모두 비우면 승리해요.'] },
  { id: 'badugi', name: '바둑이', english: 'BADUGI', category: 'strategy', people: '나 + 상대', time: '2~3분', tag: '', color: 'violet', motif: '4', desc: '겹치지 않게, 가장 낮게.', rules: ['서로 다른 무늬와 숫자로 구성된 가장 낮은 패를 만들어요. A는 가장 낮아요.', '바꾸고 싶은 카드를 선택하고 교환하세요. 최대 세 번 바꿀 수 있고 0장을 선택해도 한 번을 사용해요.', '유효한 카드 수가 많은 쪽이 우선! 같은 장수면 가장 높은 숫자부터 낮은 쪽이 승리해요. 베팅 없이 족보만 겨뤄요.'] },
  { id: 'speed', name: '스피드', english: 'SPEED', category: 'party', people: '나 + 상대', time: '1~3분', tag: '순발력!', color: 'lemon', motif: '⚡', desc: '생각보다 손이 빠른 당신을 위해.', rules: ['가운데 두 카드보다 숫자가 하나 높거나 낮은 카드를 빠르게 내세요. A와 K도 이어져요.', '손패는 다섯 장까지 자동으로 채워지고, 상대도 실시간으로 카드를 내요.', '양쪽 모두 낼 수 없으면 가운데 뒤집기를 누르세요. 더미와 손패를 먼저 비우면 승리해요. 교착되면 남은 카드 수로 비교해요.'] },
  { id: 'fruit-rush', name: '과일 러시', english: 'FRUIT RUSH', category: 'solo', people: '혼자 플레이', time: '1분', rules: ['네 카드에서 같은 과일끼리 개수를 더하세요. 제시된 숫자와 합계가 같은 과일을 고르세요. 해당하는 과일이 없으면 ‘없음’을 누르세요.', `라운드마다 ${FRUIT_RUSH.roundMs / 1000}초. 정답은 2점, 오답은 1점 차감, 시간 초과는 0점이에요. 점수는 0점 아래로 내려가지 않아요.`, `${FRUIT_RUSH.rounds}라운드에서 ${FRUIT_RUSH.goal}점을 모으면 성공이에요.`] },
  { id: 'solitaire', name: '솔리테어', english: 'SOLITAIRE', category: 'solo', people: '혼자 플레이', time: '5~15분', tag: '', color: 'sage', motif: 'K', desc: '나만의 속도로, 한 장씩 차근차근.', rules: ['클론다이크 1장 뽑기예요. 일곱 줄의 카드를 빨강·검정 번갈아 내림차순으로 쌓아요.', '카드를 선택하고 이동할 줄을 누르세요. 중간 카드를 고르면 그 아래의 묶음도 함께 이동해요. 빈 줄에는 K만 놓을 수 있어요.', '상단의 완성 칸에 같은 무늬 A부터 K까지 모으면 승리해요. 더미는 반복해서 순환할 수 있어요. 이동 취소도 가능해요.'] },
  { id: 'freecell', name: '프리셀', english: 'FREECELL', category: 'solo', people: '혼자 플레이', time: '5~15분', tag: '', color: 'pink', motif: 'Q', desc: '모든 패가 보이는 작은 두뇌 게임.', rules: ['카드 52장을 모두 펼쳐 시작해요. 빨강·검정 번갈아 내림차순으로 쌓아요.', '상단의 빈 프리셀 네 칸에 한 장씩 임시 보관할 수 있어요. 빈 줄에는 어느 카드든 놓을 수 있어요.', '이동 가능한 연속 묶음 수는 (빈 프리셀 + 1) × 2의 빈 줄 수 제곱이에요. 목적지인 빈 줄은 계산에서 제외해요.', '완성 칸에 같은 무늬 A부터 K까지 모으면 승리해요. 카드를 선택한 뒤 목적지를 누르세요.'] },
  { id: 'hearts', name: '하트', english: 'HEARTS', category: 'strategy', people: '나 + 상대 3명', time: '5~8분', tag: '', color: 'coral', motif: '♥', desc: '하트는 예쁘지만, 받지는 마세요.', rules: ['네 명이 13장씩 받아 한 장씩 내요. 처음 나온 무늬가 있으면 반드시 그 무늬를 내야 해요.', '클로버 2부터 시작해요. 첫 트릭에는 가능한 한 벌점 카드를 낼 수 없고, 하트가 깨지기 전에는 하트 선공을 할 수 없어요.', '처음 나온 무늬 중 가장 높은 카드를 낸 사람이 네 장을 가져가요. 하트는 1점, 스페이드 Q는 13점의 벌점이에요.', '카드 넘기기 없이 13트릭 한 라운드로 진행해요. 가장 낮은 벌점이 승리! 한 명이 26점을 모두 받으면 그 사람은 0점, 나머지는 26점이에요.'] },
];

export const SUITS = ['♠', '♥', '♦', '♣'];
export const rankName = n => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K', 0: '★' }[n] || String(n));
export const isRed = c => c.s === 1 || c.s === 2;
export function shuffle(cards) {
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const deck52 = () => SUITS.flatMap((_, s) => Array.from({ length: 13 }, (_, i) => ({ id: `${s}-${i + 1}`, s, r: i + 1 })));
const sorted = a => a.sort((a, b) => a.s - b.s || a.r - b.r);
const log = (g, text) => { g.message = text; g.log = [text, ...(g.log || [])].slice(0, 6); };
const finish = (g, outcome, text) => { g.done = true; g.outcome = outcome; log(g, text); };

function fruitRushRound(g) {
  const types = [0, 1, 2];
  const repeated = Math.floor(Math.random() * types.length);
  g.cards = shuffle([...types, repeated]).map((fruit, index) => ({
    id: `fruit-${g.round}-${index}`, fruit, count: 1 + Math.floor(Math.random() * 4),
  }));
  const totals = types.map(fruit => g.cards.reduce((sum, card) => sum + (card.fruit === fruit ? card.count : 0), 0));
  const targets = Array.from({ length: 7 }, (_, i) => i + 2);
  const matches = targets.filter(target => totals.filter(total => total === target).length === 1);
  const misses = targets.filter(target => !totals.includes(target));
  const choices = !matches.length || Math.random() < .25 ? misses : matches;
  g.target = choices[Math.floor(Math.random() * choices.length)];
  g.answer = totals.indexOf(g.target);
  g.remainingMs = FRUIT_RUSH.roundMs;
  g.phase = 'play';
  log(g, '카드 네 장의 과일을 세어 보세요.');
}

function actFruitRush(g, action, value) {
  if (g.done) return false;
  if (action === 'fruit-next' && (g.phase === 'ready' || g.phase === 'review')) {
    g.round++;
    fruitRushRound(g);
    return true;
  }
  if (g.phase !== 'play') return false;
  const timedOut = action === 'fruit-timeout';
  if (!timedOut && (action !== 'fruit-answer' || ![-1, 0, 1, 2].includes(value))) return false;

  const correct = !timedOut && value === g.answer;
  const points = timedOut ? 0 : correct ? 2 : -1;
  const score = Math.max(0, g.score + points);
  const change = score - g.score;
  const answer = g.answer === -1 ? '없음' : FRUIT_RUSH.fruits[g.answer];
  g.score = score;
  g.phase = 'review';
  g.remainingMs = 0;
  const result = timedOut ? '시간 초과' : correct ? '정답' : '오답';
  g.roundResult = `${result} · 정답 ${answer} · ${change > 0 ? '+' : ''}${change}점`;
  if (g.round === FRUIT_RUSH.rounds) {
    finish(g, g.score >= FRUIT_RUSH.goal ? 'win' : 'loss', `최종 점수 ${g.score}점`);
  } else {
    log(g, g.roundResult);
  }
  return true;
}
const beginEffects = g => Object.defineProperty(g, 'effects', { value: [], writable: true, configurable: true, enumerable: false });
const effect = (g, kind, cards, from, to) => g.effects?.push({ kind, cards: cards.filter(Boolean).map(c => ({ ...c })), from, to });
function drawToHand(g, who) {
  const c = g.deck.pop();
  if (!c) return;
  g.hands[who].push(c);
  effect(g, 'move', [c], 'deck', `hand:${who}`);
}
const compare = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { if ((a[i] || 0) !== (b[i] || 0)) return Math.sign((a[i] || 0) - (b[i] || 0)); } return 0; };
function combinations(arr, n) {
  if (!n) return [[]];
  return arr.flatMap((x, i) => combinations(arr.slice(i + 1), n - 1).map(t => [x, ...t]));
}
export function pokerScore(cards) {
  if (cards.length > 5) return combinations(cards, 5).map(pokerScore).sort((a, b) => compare(b, a))[0];
  const ranks = cards.map(c => c.r === 1 ? 14 : c.r).sort((a, b) => b - a);
  const counts = [...new Set(ranks)].map(r => [ranks.filter(n => n === r).length, r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  const flush = cards.length === 5 && cards.every(c => c.s === cards[0].s);
  const unique = [...new Set(ranks)];
  const straight = unique.length === 5 && (unique[0] - unique[4] === 4 ? unique[0] : unique.join() === '14,5,4,3,2' ? 5 : 0);
  if (flush && straight) return [8, straight];
  if (counts[0][0] === 4) return [7, counts[0][1], counts[1][1]];
  if (counts[0][0] === 3 && counts[1]?.[0] === 2) return [6, counts[0][1], counts[1][1]];
  if (flush) return [5, ...ranks];
  if (straight) return [4, straight];
  if (counts[0][0] === 3) return [3, ...counts.map(x => x[1])];
  if (counts[0][0] === 2 && counts[1]?.[0] === 2) return [2, ...counts.map(x => x[1])];
  if (counts[0][0] === 2) return [1, ...counts.map(x => x[1])];
  return [0, ...ranks];
}
export const pokerLabel = cards => ['하이카드', '원페어', '투페어', '트리플', '스트레이트', '플러시', '풀하우스', '포카드', '스트레이트 플러시'][pokerScore(cards)[0]];
export function blackjackValue(cards) {
  let sum = cards.reduce((n, c) => n + (c.r === 1 ? 11 : Math.min(c.r, 10)), 0);
  let aces = cards.filter(c => c.r === 1).length;
  while (sum > 21 && aces-- > 0) sum -= 10;
  return sum;
}
export function badugiBest(cards) {
  return [1, 2, 3, 4].flatMap(n => combinations(cards, n)).filter(a => new Set(a.map(c => c.r)).size === a.length && new Set(a.map(c => c.s)).size === a.length).sort((a, b) => b.length - a.length || compare(a.map(c => c.r).sort((a, b) => b - a), b.map(c => c.r).sort((a, b) => b - a)))[0];
}
export const badugiLabel = cards => { const best = badugiBest(cards); return `${best.length === 4 ? '바둑이' : best.length + '장 유효'} · ${best.map(c => c.r).sort((a, b) => b - a).map(rankName).join('·')}`; };

export function hwatuDeck() {
  const types = ['b,r,p,p', 'a,r,p,p', 'b,r,p,p', 'a,r,p,p', 'a,r,p,p', 'a,r,p,p', 'a,r,p,p', 'b,a,p,p', 'a,r,p,p', 'a,r,p,p', 'b,d,p,p', 'b,a,r,d'];
  return types.flatMap((t, i) => t.split(',').map((type, j) => ({ id: `h${i + 1}-${j}`, m: i + 1, type, r: i + 1, bright: type === 'b' })));
}
export function hwatuScore(cards) {
  const brights = cards.filter(c => c.type === 'b');
  const animals = cards.filter(c => c.type === 'a');
  const ribbons = cards.filter(c => c.type === 'r');
  const pi = cards.reduce((n, c) => n + (c.type === 'p' ? 1 : c.type === 'd' ? 2 : 0), 0);
  const sets = [[1, 2, 3], [4, 5, 7], [6, 9, 10]].filter(ms => ms.every(m => ribbons.some(c => c.m === m))).length;
  const godori = [2, 4, 8].every(m => animals.some(c => c.m === m));
  const brightScore = brights.length === 5 ? 15 : brights.length === 4 ? 4 : brights.length === 3 ? brights.some(c => c.m === 12) ? 2 : 3 : 0;
  return { total: brightScore + Math.max(0, animals.length - 4) + Math.max(0, ribbons.length - 4) + Math.max(0, pi - 9) + sets * 3 + (godori ? 5 : 0), bright: brights.length, animal: animals.length, ribbon: ribbons.length, pi };
}
export function seotdaScore(cards) {
  const [a, b] = [...cards].sort((a, b) => a.m - b.m);
  if (a.bright && b.bright) return { value: a.m === 3 && b.m === 8 ? 100 : 99, label: `${a.m}${b.m}광땡` };
  if (a.m === b.m) return { value: 80 + a.m, label: a.m === 10 ? '장땡' : `${a.m}땡` };
  const special = { '1,2': [79, '알리'], '1,4': [78, '독사'], '1,9': [77, '구삥'], '1,10': [76, '장삥'], '4,10': [75, '장사'], '4,6': [74, '세륙'] }[`${a.m},${b.m}`];
  const k = (a.m + b.m) % 10;
  return special ? { value: special[0], label: special[1] } : { value: k, label: k === 9 ? '갑오' : k === 0 ? '망통' : `${k}끗` };
}

export function createGame(id, options = {}) {
  if (id === 'fruit-rush') {
    return { id, deck: [], hands: [[], []], cards: [], done: false, turn: 0, phase: 'ready', round: 0, score: 0, log: [], message: '숫자에 맞는 과일을 제한 시간 안에 고르세요.' };
  }
  const g = { id, deck: shuffle(deck52()), hands: [[], []], log: [], done: false, turn: 0, phase: 'play', round: 0, selection: [] };
  if (options.humans) g.humans = [...options.humans];
  if (g.humans?.length > 1) g.ready = [false, false];
  const deal = n => { for (let i = 0; i < n; i++) g.hands.forEach(h => h.push(g.deck.pop())); };
  if (id === 'onecard') { deal(7); g.discard = [g.deck.pop()]; g.suit = g.discard[0].s; g.attack = 0; log(g, '같은 무늬나 숫자의 카드를 내보세요.'); }
  if (id === 'oldmaid') {
    const d = shuffle([...g.deck, { id: 'joker', r: 0, s: 0 }]);
    g.hands = [d.filter((_, i) => i % 2 === 0), d.filter((_, i) => i % 2 === 1)].map(removePairs);
    log(g, '상대의 카드 중 한 장을 골라보세요.');
    if (!g.hands[0].length || !g.hands[1].length) finish(g, !g.hands[0].length ? 'win' : 'loss', '모든 짝을 정리했어요. 조커가 남은 쪽의 패배!');
  }
  if (id === 'blackjack') {
    deal(2); log(g, '한 장 더 받을까요, 여기서 멈출까요?');
    if (!g.humans && (blackjackValue(g.hands[0]) === 21 || blackjackValue(g.hands[1]) === 21)) settleBlackjack(g, true);
  }
  if (id === 'poker') { deal(3); log(g, '첫 세 장이에요. 카드를 한 장씩 받아 족보를 완성하세요.'); }
  if (id === 'badugi') { deal(4); log(g, '바꾸고 싶은 카드를 고르세요. 세 번 교환할 수 있어요.'); }
  if (id === 'seotda') {
    g.deck = shuffle(hwatuDeck().filter(c => c.m <= 10 && ['b', 'a', 'r'].includes(c.type)));
    for (let m = 1; m <= 10; m++) { const month = g.deck.filter(c => c.m === m); if (month.length < 2) g.deck.push(hwatuDeck().find(c => c.m === m && c.type === 'p')); }
    deal(2); log(g, '두 장에 담긴 운! 준비되면 패를 공개하세요.');
  }
  if (id === 'gostop') { g.deck = shuffle(hwatuDeck()); deal(10); g.floor = g.deck.splice(0, 8); g.captures = [[], []]; g.go = [0, 0]; g.lastGo = [0, 0]; log(g, '같은 월의 패를 맞춰 가져가세요.'); }
  if (id === 'hoola') { deal(7); g.discard = [g.deck.pop()]; g.melds = []; g.phase = 'draw'; log(g, '더미 또는 버린 카드에서 한 장을 가져오세요.'); }
  if (id === 'speed') { g.hands = [g.deck.splice(0, 5), g.deck.splice(0, 5)]; g.centers = g.deck.splice(0, 2); g.stocks = [g.deck.splice(0, 20), g.deck.splice(0, 20)]; log(g, '시작을 누르면 상대도 카드를 내기 시작해요.'); g.phase = 'ready'; }
  if (id === 'solitaire' || id === 'freecell') {
    g.columns = Array.from({ length: id === 'freecell' ? 8 : 7 }, () => []);
    g.foundations = [[], [], [], []]; g.cells = [null, null, null, null]; g.waste = []; g.history = [];
    if (id === 'freecell') { g.deck.forEach((c, i) => g.columns[i % 8].push({ ...c, up: true })); g.deck = []; }
    else g.columns.forEach((col, i) => { for (let j = 0; j <= i; j++) col.push({ ...g.deck.pop(), up: j === i }); });
    log(g, '이동할 카드를 선택한 다음, 놓을 칸을 눌러주세요.');
  }
  if (id === 'hearts') {
    g.hands = [[], [], [], []]; deal(13); g.hands.forEach(sorted); g.scores = [0, 0, 0, 0]; g.trick = []; g.broken = false; g.tricks = 0;
    g.turn = g.hands.findIndex(h => h.some(c => c.r === 2 && c.s === 3)); log(g, '클로버 2를 가진 사람이 시작해요.'); advanceHearts(g);
  }
  return g;
}

function recycle(g) {
  if (!g.deck.length && g.discard.length > 1) { const top = g.discard.pop(); g.deck = shuffle(g.discard); g.discard = [top]; }
}
function takeCards(g, who, n) {
  const cards = [];
  for (let i = 0; i < n; i++) { recycle(g); if (g.deck.length) { const c = g.deck.pop(); g.hands[who].push(c); cards.push(c); } }
  effect(g, 'move', cards, 'deck', `hand:${who}`);
}
export function onecardLegal(g, c) { return g.attack ? c.r === 2 || c.r === 1 : c.s === g.suit || c.r === g.discard.at(-1).r || c.r === 7; }
function playOne(g, who, i, suit) {
  const c = g.hands[who][i];
  if (!c || !onecardLegal(g, c)) return false;
  g.hands[who].splice(i, 1); g.discard.push(c); g.suit = c.r === 7 ? (suit ?? mostSuit(g.hands[who])) : c.s;
  effect(g, 'move', [c], `hand:${who}`, 'discard');
  if (c.r === 2 || c.r === 1) g.attack += c.r === 2 ? 2 : 3;
  log(g, `${who ? '상대' : '내가'} ${rankName(c.r)}${SUITS[c.s]} 카드를 냈어요.${c.r === 7 ? ` 다음 무늬는 ${SUITS[g.suit]}!` : ''}`);
  if (!g.hands[who].length) finish(g, who ? 'loss' : 'win', who ? '상대가 먼저 카드를 모두 냈어요.' : '모든 카드를 냈어요. 원카드 승리!');
  else g.turn = c.r === 11 ? who : 1 - who;
  return true;
}
const mostSuit = h => [0, 1, 2, 3].sort((a, b) => h.filter(c => c.s === b).length - h.filter(c => c.s === a).length)[0];
function cpuOne(g) {
  let limit = 0;
  while (!g.done && g.turn === 1 && !g.humans?.includes(1) && limit++ < 60) {
    const i = g.hands[1].findIndex(c => onecardLegal(g, c));
    if (i >= 0) playOne(g, 1, i);
    else { const n = g.attack || 1; takeCards(g, 1, n); g.attack = 0; g.turn = 0; log(g, `상대가 ${n}장을 가져왔어요. 내 차례예요.`); }
  }
}
function removePairs(hand) {
  const kept = [];
  for (const c of hand) { const i = kept.findIndex(k => k.r === c.r && c.r !== 0); if (i >= 0) kept.splice(i, 1); else kept.push(c); }
  return shuffle(kept);
}
function settleBlackjack(g, natural = false) {
  const a = blackjackValue(g.hands[0]);
  effect(g, 'reveal', g.hands[1], 'hand:1', 'hand:1');
  if (!natural && a <= 21) while (blackjackValue(g.hands[1]) < 17) drawToHand(g, 1);
  const b = blackjackValue(g.hands[1]);
  const playerNatural = g.hands[0].length === 2 && a === 21;
  const dealerNatural = g.hands[1].length === 2 && b === 21;
  const result = natural && playerNatural !== dealerNatural ? (playerNatural ? 1 : -1) : a > 21 ? -1 : b > 21 ? 1 : Math.sign(a - b);
  finish(g, result > 0 ? 'win' : result < 0 ? 'loss' : 'draw', `${a > 21 ? '버스트! ' : b > 21 ? '딜러 버스트! ' : playerNatural ? '블랙잭! ' : ''}나 ${a} : 딜러 ${b} · ${result > 0 ? '승리했어요.' : result < 0 ? '딜러가 이겼어요.' : '무승부예요.'}`);
}
function showdown(g, score, label) {
  effect(g, 'reveal', g.hands[1], 'hand:1', 'hand:1');
  const result = compare(score(g.hands[0]), score(g.hands[1]));
  finish(g, result > 0 ? 'win' : result < 0 ? 'loss' : 'draw', `나: ${label(g.hands[0])} / 상대: ${label(g.hands[1])} · ${result > 0 ? '승리!' : result < 0 ? '아쉬운 패배' : '무승부'}`);
}

function captureHwatu(g, card, who, next) {
  const matches = g.floor.filter(c => c.m === card.m);
  if (matches.length === 2 && (who === 0 || g.humans?.includes(who))) { g.pending = { card, who, next, matches: matches.map(c => c.id) }; g.phase = 'choose'; log(g, `${card.m}월 패가 두 장이에요. 가져올 바닥 패를 골라주세요.`); return; }
  if (matches.length) {
    const chosen = matches.length === 3 ? matches : [matches.sort((a, b) => ({ b: 5, d: 4, a: 3, r: 2, p: 1 }[b.type] - { b: 5, d: 4, a: 3, r: 2, p: 1 }[a.type]))[0]];
    g.captures[who].push(card, ...chosen); g.floor = g.floor.filter(c => !chosen.includes(c));
    effect(g, 'collect', [card, ...chosen], 'floor', `capture:${who}`);
  } else g.floor.push(card);
  continueHwatu(g, who, next);
}
function continueHwatu(g, who, next) {
  if (next === 'flip' && g.deck.length) { const card = g.deck.pop(); effect(g, 'move', [card], 'deck', 'floor'); captureHwatu(g, card, who, 'end'); }
  else endHwatuTurn(g, who);
}
function endHwatuTurn(g, who) {
  const score = hwatuScore(g.captures[who]).total;
  if (score >= 7 && score > g.lastGo[who]) {
    if (!who || g.humans?.includes(who)) { g.turn = who; g.phase = 'gostop'; log(g, `${score}점! 여기서 스톱할까요, 고를 외칠까요?`); return; }
    finish(g, 'loss', `상대가 ${score}점으로 스톱했어요.`); return;
  }
  if (!g.deck.length || !g.hands.some(h => h.length)) {
    const a = hwatuScore(g.captures[0]).total, b = hwatuScore(g.captures[1]).total;
    finish(g, a > b ? 'win' : a < b ? 'loss' : 'draw', `패가 모두 소진됐어요. 나 ${a}점 · 상대 ${b}점`); return;
  }
  g.phase = 'play'; g.turn = 1 - who;
  if (g.humans?.includes(g.turn)) { log(g, '다음 차례입니다.'); return; }
  if (g.turn === 1 && g.hands[1].length) {
    const i = g.hands[1].findIndex(c => g.floor.some(f => f.m === c.m));
    const c = g.hands[1].splice(Math.max(0, i), 1)[0]; effect(g, 'move', [c], 'hand:1', 'floor'); captureHwatu(g, c, 1, 'flip');
  } else { g.turn = 0; log(g, '내 차례예요. 낼 손패를 선택하세요.'); }
}

export function isMeld(cards) {
  if (cards.length < 3) return false;
  if (cards.length <= 4 && cards.every(c => c.r === cards[0].r)) return true;
  const sorted = [...cards].sort((a, b) => a.r - b.r);
  return sorted.every((c, i) => c.s === sorted[0].s && (!i || c.r === sorted[i - 1].r + 1));
}
function autoMeld(g) {
  let moved = true;
  while (moved && g.hands[1].length) {
    moved = false;
    for (let n = Math.min(4, g.hands[1].length); n >= 3; n--) {
      const set = combinations(g.hands[1], n).find(isMeld);
      if (set) { g.melds.push({ cards: set, owner: 1 }); g.hands[1] = g.hands[1].filter(c => !set.includes(c)); effect(g, 'move', set, 'hand:1', 'meld'); moved = true; break; }
    }
    if (!moved) for (const meld of g.melds) { const c = g.hands[1].find(c => isMeld([...meld.cards, c])); if (c) { meld.cards.push(c); g.hands[1] = g.hands[1].filter(k => k !== c); effect(g, 'move', [c], 'hand:1', 'meld'); moved = true; break; } }
  }
}
function cpuHoola(g) {
  recycle(g);
  if (!g.deck.length) { const a = g.hands[0].reduce((s, c) => s + c.r, 0), b = g.hands[1].reduce((s, c) => s + c.r, 0); finish(g, a < b ? 'win' : a > b ? 'loss' : 'draw', `더미가 끝났어요. 남은 패 합계 나 ${a}, 상대 ${b}. 낮은 쪽이 승리해요.`); return; }
  drawToHand(g, 1); autoMeld(g);
  if (g.hands[1].length) { g.hands[1].sort((a, b) => a.r - b.r); const c = g.hands[1].pop(); g.discard.push(c); effect(g, 'move', [c], 'hand:1', 'discard'); }
  if (!g.hands[1].length) finish(g, 'loss', '상대가 먼저 손패를 모두 비웠어요.');
  else { g.phase = 'draw'; log(g, '상대가 패를 버렸어요. 가져올 카드를 선택하세요.'); }
}
export const speedLegal = (g, c, lane) => !!c && [1, 12].includes(Math.abs(c.r - g.centers[lane].r));
function speedPlay(g, who, i, target) {
  const c = g.hands[who][i];
  const lane = target === undefined ? [0, 1].find(l => speedLegal(g, c, l)) : [0, 1].includes(target) && speedLegal(g, c, target) ? target : undefined;
  if (lane === undefined) return false;
  g.centers[lane] = g.hands[who].splice(i, 1)[0];
  effect(g, 'move', [c], `hand:${who}`, `center:${lane}`);
  if (g.stocks[who].length) { const added = g.stocks[who].pop(); g.hands[who].push(added); effect(g, 'move', [added], 'deck', `hand:${who}`); }
  if (!g.hands[who].length) finish(g, who ? 'loss' : 'win', who ? '상대가 먼저 모든 카드를 냈어요!' : '누구보다 빠르게! 모든 카드를 냈어요.');
  return true;
}
export const speedBlocked = g => g.hands.every(h => h.every(c => !speedLegal(g, c, 0) && !speedLegal(g, c, 1)));

export function heartsLegal(g, index) {
  const hand = g.hands[g.turn], c = hand[index];
  if (!c) return false;
  if (!g.tricks && !g.trick.length) return c.s === 3 && c.r === 2;
  if (g.trick.length && hand.some(k => k.s === g.trick[0].card.s)) return c.s === g.trick[0].card.s;
  if (!g.tricks && g.trick.length && hand.some(k => k.s !== 1 && !(k.s === 0 && k.r === 12))) return c.s !== 1 && !(c.s === 0 && c.r === 12);
  if (!g.trick.length && !g.broken && hand.some(k => k.s !== 1)) return c.s !== 1;
  return true;
}
function playHeart(g, i) {
  const card = g.hands[g.turn].splice(i, 1)[0]; g.trick.push({ who: g.turn, card });
  effect(g, 'move', [card], `hand:${g.turn}`, `trick:${g.turn}`);
  if (card.s === 1) g.broken = true;
  if (g.trick.length === 4) {
    const lead = g.trick[0].card.s;
    const winner = g.trick.filter(x => x.card.s === lead).sort((a, b) => (b.card.r === 1 ? 14 : b.card.r) - (a.card.r === 1 ? 14 : a.card.r))[0].who;
    const points = g.trick.reduce((n, x) => n + (x.card.s === 1 ? 1 : x.card.s === 0 && x.card.r === 12 ? 13 : 0), 0);
    effect(g, 'collect', g.trick.map(x => x.card), 'trick', `capture:${winner}`);
    g.scores[winner] += points; g.lastTrick = [...g.trick]; g.trick = []; g.tricks++; g.turn = winner;
    log(g, `${winner === 0 ? '내가' : `상대 ${winner}이(가)`} 트릭을 가져갔어요. 벌점 ${points}점`);
    if (g.tricks === 13) {
      const moon = g.scores.indexOf(26); if (moon >= 0) g.scores = g.scores.map((_, i) => i === moon ? 0 : 26);
      const best = Math.min(...g.scores), own = g.scores[0];
      finish(g, own > best ? 'loss' : g.scores.filter(s => s === best).length > 1 ? 'draw' : 'win', `라운드 종료! 내 벌점 ${own}점 · 최저 벌점 ${best}점${moon >= 0 ? ' · 슛 더 문!' : ''}`);
    }
  } else g.turn = (g.turn + 1) % 4;
}
function advanceHearts(g) {
  let guard = 0;
  while (!g.done && !(g.humans || [0]).includes(g.turn) && guard++ < 60) {
    const legal = g.hands[g.turn].map((c, i) => ({ c, i })).filter(x => heartsLegal(g, x.i));
    legal.sort((a, b) => (a.c.r === 1 ? 14 : a.c.r) - (b.c.r === 1 ? 14 : b.c.r));
    playHeart(g, legal[0].i);
  }
  if (!g.done) log(g, `${g.tricks + 1}번째 트릭 · ${g.trick.length ? SUITS[g.trick[0].card.s] + ' 무늬를 따라 내세요.' : '내가 먼저 낼 차례예요.'}`);
}

export function act(g, action, value) {
  beginEffects(g);
  if (g.id === 'fruit-rush') return actFruitRush(g, action, value);
  if (g.done && action !== 'undo') return false;
  if (g.humans && !['speed', 'poker', 'badugi', 'seotda'].includes(g.id) && g.turn !== 0) return false;
  if (g.id === 'onecard') {
    if (g.turn !== 0) return false;
    if (action === 'play') { if (!playOne(g, 0, value.index, value.suit)) return false; }
    else if (action === 'draw') { const n = g.attack || 1; takeCards(g, 0, n); g.attack = 0; g.turn = 1; log(g, `${n}장을 가져왔어요.`); }
    else return false;
    cpuOne(g);
  } else if (g.id === 'oldmaid' && action === 'pick') {
    if (!g.hands[1][value]) return false;
    const picked = g.hands[1].splice(value, 1)[0];
    const pair = g.hands[0].find(c => c.r === picked.r && c.r !== 0);
    effect(g, 'move', [picked], 'hand:1', 'hand:0');
    if (pair) effect(g, 'collect', [pair, picked], 'hand:0', 'capture:0');
    g.hands[0].push(picked); g.hands[0] = removePairs(g.hands[0]);
    if (!g.hands[0].length || !g.hands[1].length) { finish(g, !g.hands[0].length ? 'win' : 'loss', !g.hands[0].length ? '조커를 피했어요! 도둑잡기 승리.' : '마지막 조커가 내 손에 남았어요.'); return true; }
    if (g.humans?.includes(1)) { g.turn = 1; log(g, '짝을 정리했습니다. 다음 차례입니다.'); return true; }
    const i = Math.floor(Math.random() * g.hands[0].length), cpuPicked = g.hands[0].splice(i, 1)[0];
    const cpuPair = g.hands[1].find(c => c.r === cpuPicked.r && c.r !== 0);
    effect(g, 'move', [cpuPicked], 'hand:0', 'hand:1');
    if (cpuPair) effect(g, 'collect', [cpuPair, cpuPicked], 'hand:1', 'capture:1');
    g.hands[1].push(cpuPicked); g.hands[1] = removePairs(g.hands[1]);
    if (!g.hands[0].length || !g.hands[1].length) finish(g, !g.hands[0].length ? 'win' : 'loss', !g.hands[0].length ? '상대가 조커를 가져갔어요! 승리.' : '마지막 조커가 내 손에 남았어요.');
    else log(g, '짝이 맞는 카드를 정리했어요. 다시 한 장 골라보세요.');
  } else if (g.id === 'blackjack') {
    if (g.humans) {
      if (action === 'hit') { drawToHand(g, 0); if (blackjackValue(g.hands[0]) >= 21) g.ready[0] = true; }
      else if (action === 'stand') g.ready[0] = true;
      else return false;
      if (g.ready.every(Boolean)) {
        const score = h => { const n = blackjackValue(h); return [n > 21 ? -1 : n, h.length === 2 && n === 21 ? 1 : 0]; };
        showdown(g, score, h => blackjackValue(h) + '점');
      } else if (g.ready[0]) { g.turn = 1; log(g, '상대의 선택을 기다립니다.'); }
      else log(g, '히트 또는 스탠드');
      return true;
    }
    if (action === 'hit') { drawToHand(g, 0); if (blackjackValue(g.hands[0]) >= 21) settleBlackjack(g); else log(g, `현재 ${blackjackValue(g.hands[0])}점. 한 장 더 받을까요?`); }
    else if (action === 'stand') settleBlackjack(g);
    else return false;
  } else if (g.id === 'poker' && action === 'deal') {
    if (g.humans) { if (g.ready[0]) return false; g.ready[0] = true; if (!g.ready.every(Boolean)) { log(g, '공개 준비 완료'); return true; } g.ready = [false, false]; }
    g.hands.forEach((_, who) => drawToHand(g, who));
    if (g.hands[0].length === 7) showdown(g, pokerScore, pokerLabel);
    else log(g, `${g.hands[0].length}장 받았어요. 다음 카드를 확인하세요.`);
  } else if (g.id === 'seotda' && action === 'reveal') {
    if (g.humans) { if (g.ready[0]) return false; g.ready[0] = true; if (!g.ready.every(Boolean)) { log(g, '공개 준비 완료'); return true; } }
    showdown(g, h => [seotdaScore(h).value], h => seotdaScore(h).label);
  }
  else if (g.id === 'badugi' && action === 'exchange') {
    if (g.humans && g.ready[0]) return false;
    const indices = [...new Set(value || [])].filter(i => Number.isInteger(i) && g.hands[0][i]).sort((a, b) => b - a);
    const removed = indices.map(i => g.hands[0][i]), added = [];
    for (const i of indices) { g.hands[0][i] = g.deck.pop(); added.push(g.hands[0][i]); }
    effect(g, 'collect', removed, 'hand:0', 'deck');
    effect(g, 'move', added, 'deck', 'hand:0');
    if (g.humans) {
      g.ready[0] = true;
      if (!g.ready.every(Boolean)) { log(g, '교환 완료 · 상대를 기다립니다.'); return true; }
      g.ready = [false, false];
    } else {
    const keep = badugiBest(g.hands[1]), cpuRemoved = [], cpuAdded = [];
    g.hands[1] = g.hands[1].map(c => { if (keep.includes(c)) return c; cpuRemoved.push(c); const next = g.deck.pop(); cpuAdded.push(next); return next; });
    effect(g, 'collect', cpuRemoved, 'hand:1', 'deck');
    effect(g, 'move', cpuAdded, 'deck', 'hand:1');
    }
    g.round++;
    if (g.round === 3) showdown(g, h => { const b = badugiBest(h); return [b.length, ...b.map(c => -c.r).sort((a, b) => a - b)]; }, badugiLabel);
    else log(g, `${g.round}차 교환 완료 · ${badugiLabel(g.hands[0])}`);
  } else if (g.id === 'gostop') {
    if (action === 'play' && g.phase === 'play' && g.turn === 0) { const c = g.hands[0][value]; if (!c) return false; g.hands[0].splice(value, 1); effect(g, 'move', [c], 'hand:0', 'floor'); captureHwatu(g, c, 0, 'flip'); }
    else if (action === 'choose' && g.pending?.matches.includes(value)) {
      const { card, who, next } = g.pending; const chosen = g.floor.find(c => c.id === value); g.captures[who].push(card, chosen); g.floor = g.floor.filter(c => c !== chosen); effect(g, 'collect', [card, chosen], 'floor', `capture:${who}`); g.pending = null; g.phase = 'play'; continueHwatu(g, who, next);
    } else if (action === 'stop' && g.phase === 'gostop') finish(g, 'win', `${hwatuScore(g.captures[0]).total}점, ${g.go[0]}고로 스톱! 승리했어요.`);
    else if (action === 'go' && g.phase === 'gostop') { g.go[0]++; g.lastGo[0] = hwatuScore(g.captures[0]).total; g.phase = 'play'; endHwatuTurn(g, 0); }
    else return false;
  } else if (g.id === 'hoola') {
    if ((action === 'draw' || action === 'waste') && g.phase === 'draw') {
      if (action === 'draw') { recycle(g); if (!g.deck.length) { cpuHoola(g); return true; } drawToHand(g, 0); }
      else { if (!g.discard.length) return false; const c = g.discard.pop(); g.hands[0].push(c); effect(g, 'move', [c], 'discard', 'hand:0'); }
      g.phase = 'meld'; log(g, '묶음을 등록하거나 붙인 다음, 한 장을 버리세요.');
    } else if (action === 'meld' && g.phase === 'meld') {
      const cs = [...new Set(value)].map(i => g.hands[0][i]).filter(Boolean);
      if (!isMeld(cs)) { log(g, '같은 숫자 3장 이상 또는 같은 무늬의 연속 숫자 3장 이상을 골라주세요.'); return false; }
      g.melds.push({ cards: cs, owner: 0 }); g.hands[0] = g.hands[0].filter(c => !cs.includes(c)); log(g, '새 묶음을 등록했어요!');
      effect(g, 'move', cs, 'hand:0', 'meld');
    } else if (action === 'attach' && g.phase === 'meld') {
      const c = g.hands[0][value.card], m = g.melds[value.meld]; if (!c || !m || !isMeld([...m.cards, c])) { log(g, '이 묶음에는 해당 카드를 붙일 수 없어요.'); return false; }
      m.cards.push(c); g.hands[0].splice(value.card, 1); log(g, '묶음에 카드를 붙였어요.');
      effect(g, 'move', [c], 'hand:0', 'meld');
    } else if (action === 'discard' && g.phase === 'meld' && g.hands[0][value]) {
      const c = g.hands[0].splice(value, 1)[0]; g.discard.push(c); effect(g, 'move', [c], 'hand:0', 'discard'); if (g.hands[0].length) { if (g.humans?.includes(1)) { g.turn = 1; g.phase = 'draw'; log(g, '다음 차례입니다.'); } else cpuHoola(g); }
    } else return false;
    if (!g.done && !g.hands[0].length) finish(g, 'win', '손패를 모두 비웠어요. 훌라 승리!');
  } else if (g.id === 'speed') {
    if (action === 'start' && g.phase === 'ready') {
      if (g.humans) { if (g.ready[0]) return false; g.ready[0] = true; if (!g.ready.every(Boolean)) { log(g, '준비 완료 · 상대를 기다립니다.'); return true; } }
      g.phase = 'play'; log(g, '시작! 가운데 카드와 이어지는 카드를 내세요.'); }
    else if (g.phase !== 'play') return false;
    else if (action === 'play') { if (!speedPlay(g, 0, value?.index ?? value, value?.lane)) return false; }
    else if (action === 'tick' && !g.humans) { const i = g.hands[1].findIndex(c => speedLegal(g, c, 0) || speedLegal(g, c, 1)); if (i >= 0) speedPlay(g, 1, i); }
    else if (action === 'flip' && speedBlocked(g)) {
      if (g.stocks.some(s => s.length)) g.stocks.forEach((s, i) => { if (s.length) { g.centers[i] = s.pop(); effect(g, 'move', [g.centers[i]], 'deck', `center:${i}`); } });
      else { const a = g.hands[0].length, b = g.hands[1].length; finish(g, a < b ? 'win' : a > b ? 'loss' : 'draw', `더 낼 수 있는 패가 없어요. 남은 패 나 ${a}장 · 상대 ${b}장`); }
    } else return false;
  } else if (g.id === 'hearts' && action === 'play') {
    if (g.turn !== 0 || !heartsLegal(g, value)) return false; playHeart(g, value); advanceHearts(g);
  } else return false;
  return true;
}

const solitaireSnapshot = g => JSON.stringify({ deck: g.deck, columns: g.columns, foundations: g.foundations, cells: g.cells, waste: g.waste });
function remember(g) { g.history.push(solitaireSnapshot(g)); if (g.history.length > 120) g.history.shift(); }
function getSource(g, source) {
  if (source.area === 'column') return g.columns[source.index].slice(source.offset);
  if (source.area === 'cell') return g.cells[source.index] ? [g.cells[source.index]] : [];
  if (source.area === 'waste') return g.waste.length ? [g.waste.at(-1)] : [];
  return [];
}
function removeSource(g, source, count) {
  if (source.area === 'column') { const col = g.columns[source.index]; col.splice(source.offset, count); if (col.length) col.at(-1).up = true; }
  if (source.area === 'cell') g.cells[source.index] = null;
  if (source.area === 'waste') g.waste.pop();
}
export function solitaireAction(g, action, data) {
  beginEffects(g);
  if (action === 'undo') {
    const previous = g.history.pop(); if (!previous) return false;
    Object.assign(g, JSON.parse(previous)); g.done = false; delete g.outcome; log(g, '한 수 되돌렸어요.'); return true;
  }
  if (g.done) return false;
  if (action === 'draw' && g.id === 'solitaire') {
    if (!g.deck.length && !g.waste.length) return false;
    remember(g);
    if (g.deck.length) { g.waste.push({ ...g.deck.pop(), up: true }); effect(g, 'move', [g.waste.at(-1)], 'deck', 'waste'); }
    else { effect(g, 'collect', g.waste.slice(-3), 'waste', 'deck'); g.deck = g.waste.reverse().map(c => ({ ...c, up: false })); g.waste = []; }
    return true;
  }
  if (action !== 'move') return false;
  const { source, target } = data;
  const cards = getSource(g, source); if (!cards.length || cards.some(c => !c.up)) return false;
  if (source.area === target.area && source.index === target.index) return false;
  const c = cards[0];
  if (target.area === 'foundation') {
    if (cards.length !== 1 || c.s !== target.index || c.r !== g.foundations[target.index].length + 1) return false;
  } else if (target.area === 'cell') {
    if (g.id !== 'freecell' || cards.length !== 1 || g.cells[target.index]) return false;
  } else if (target.area === 'column') {
    const dest = g.columns[target.index], last = dest.at(-1);
    if (last ? isRed(last) === isRed(c) || last.r !== c.r + 1 : g.id === 'solitaire' && c.r !== 13) return false;
    if (!cards.every((card, i) => !i || isRed(card) !== isRed(cards[i - 1]) && card.r === cards[i - 1].r - 1)) return false;
    if (g.id === 'freecell') {
      const empties = g.columns.filter((col, i) => !col.length && i !== target.index).length;
      if (cards.length > (g.cells.filter(c => !c).length + 1) * 2 ** empties) return false;
    }
  } else return false;
  remember(g); removeSource(g, source, cards.length);
  const zone = slot => slot.area === 'waste' ? 'waste' : `${slot.area}:${slot.index}`;
  effect(g, 'move', cards, zone(source), zone(target));
  if (target.area === 'foundation') g.foundations[target.index].push(...cards);
  else if (target.area === 'cell') g.cells[target.index] = c;
  else g.columns[target.index].push(...cards);
  if (g.foundations.every(f => f.length === 13)) finish(g, 'win', '52장을 모두 정리했어요. 멋진 완성입니다!');
  return true;
}
