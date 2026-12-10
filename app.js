import { GAMES, FRUIT_RUSH, SUITS, rankName, isRed, createGame, act, onecardLegal, blackjackValue, pokerLabel, badugiLabel, seotdaScore, hwatuScore, speedLegal, speedBlocked, heartsLegal, solitaireAction } from './games.js';
import { createCardHold } from './card-hold.js';

import { createCardMotion } from './motion.js';
import { cardFace, cardBack, coverArt, avatarArt, fruitArt, fruitCard, AVATARS, GAME_THEMES } from './visuals.js';
import { TogetherUI } from './together.js';
import { hamsterSeat, createHamsterDirector, chooseCast, characterName } from './hamster.js';
import { captureFeedbackState, gameFeedback, createGameFeedback } from './feedback.js';

const $ = s => document.querySelector(s);
const app = $('#app');
const modal = $('#modal');
const STORE = 'card-club-v1';
const initial = { favorites: [], recent: [], stats: { played: 0, wins: 0 }, sessions: {}, sound: false, motion: true };
let saved;
try { saved = { ...initial, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { saved = { ...initial }; }
if (!Array.isArray(saved.favorites)) saved.favorites = [];
if (!Array.isArray(saved.recent)) saved.recent = [];
if (!saved.sessions || typeof saved.sessions !== 'object') saved.sessions = {};
saved.stats = { played: 0, wins: 0, byGame: {}, ...(saved.stats || {}) };
if (!saved.stats.byGame || typeof saved.stats.byGame !== 'object') saved.stats.byGame = {};
saved.profile = { name: '플레이어', avatar: 'fox', deck: 'classic', ...(saved.profile || {}) };
saved.profile.name = typeof saved.profile.name === 'string' ? saved.profile.name.slice(0, 16) : '플레이어';
if (!AVATARS.includes(saved.profile.avatar)) saved.profile.avatar = 'fox';
if (!['classic', 'noir'].includes(saved.profile.deck)) saved.profile.deck = 'classic';

let query = '', filter = 'all', route = 'library', game = null, selected = [], source = null, speedPaused = false;
let toastTimer, audioContext, noiseBuffer, resultDismissed = false;
let fruitDeadline = null, fruitTimer;
const motion = createCardMotion({ enabled: () => saved.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches, renderCard: card, beat: sound, onStart: () => hamsters.begin(), onRest: () => { hamsters.cancel(); queueMicrotask(hamsters.schedule); }, onEvent: event => hamsters.event(event, game) });
const hamsters = createHamsterDirector({
  enabled: () => saved.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  canIdle: () => route === 'game' && !!game && !game.done && !motion.busy && !modal.open && !speedPaused
    && (game.network ? together.canAct : game.turn === 0),
});
const feedback = createGameFeedback({ enabled: () => saved.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches, name: who => playerName(who), sound });
const together = new TogetherUI({ profile: () => saved.profile, showModal, toast, onGame: receiveRoomGame, onLobby: () => { route = 'room'; syncNav(); }, onConnection: applyRoomLocks, cancelMotion: () => { motion.cancel(); feedback.cancel(); } });
const playerName = who => game?.players?.[who]?.name || (who === 0 ? saved.profile.name : game ? characterName(game, who) : '상대');
const playerAvatar = who => game?.players?.[who]?.avatar || (who === 0 ? saved.profile.avatar : who === 1 ? 'raven' : AVATARS[who]);
const categories = { all: '전체', party: '파티', strategy: '전략', hwatu: '화투', solo: '솔로' };
const iconPaths = {
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  settings: '<path d="m9 3-1 3-3 1 1 3-2 2 2 2-1 3 3 1 1 3h6l1-3 3-1-1-3 2-2-2-2 1-3-3-1-1-3Z"/><circle cx="12" cy="12" r="3"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .6-1.5 1-1.5 2.5M12 17h.01"/>',
  user: '<circle cx="12" cy="8" r="3"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M6 18 18 6"/>',
  shuffle: '<path d="M3 6h3c5 0 7 12 12 12h3M3 18h3c5 0 7-12 12-12h3m-3-3 3 3-3 3m0 6 3 3-3 3"/>',
  volume: '<path d="m11 4-6 5H2v6h3l6 5ZM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
  undo: '<path d="M3 10h10a7 7 0 0 1 0 14M3 10l5-5m-5 5 5 5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>',
  pause: '<path d="M8 5v14M16 5v14"/>',
};
const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || iconPaths.grid}</svg>`;
const escape = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const persist = () => { try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch { toast('브라우저 저장 공간이 부족해 기록을 저장하지 못했어요.'); } };
function toast(text) { $('#toast').textContent = text; $('#toast').classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2700); }
function sound(kind = 'place') {
  if (!saved.sound) return;
  try {
    audioContext ||= new AudioContext();
    audioContext.resume();
    const now = audioContext.currentTime, gain = audioContext.createGain();
    gain.connect(audioContext.destination);
    if (['deal', 'shuffle', 'collect', 'place'].includes(kind)) {
      if (!noiseBuffer) {
        noiseBuffer = audioContext.createBuffer(1, audioContext.sampleRate * .24, audioContext.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      }
      const source = audioContext.createBufferSource(), filter = audioContext.createBiquadFilter();
      source.buffer = noiseBuffer; filter.type = 'bandpass';
      filter.frequency.value = ({ deal: 2100, shuffle: 1200, collect: 800, place: 450 })[kind];
      filter.Q.value = .8; source.connect(filter); filter.connect(gain);
      const length = kind === 'shuffle' ? .21 : kind === 'place' ? .065 : .09;
      gain.gain.setValueAtTime(.001, now);
      gain.gain.exponentialRampToValueAtTime(.055, now + .007);
      gain.gain.exponentialRampToValueAtTime(.001, now + length);
      source.start(now); source.stop(now + length + .01);
    } else {
      const notes = kind === 'win' ? [440, 554, 660] : kind === 'loss' ? [330, 294] : [kind === 'select' ? 900 : 740];
      notes.forEach((frequency, i) => {
        const oscillator = audioContext.createOscillator(), level = audioContext.createGain();
        oscillator.type = 'sine'; oscillator.frequency.value = frequency;
        oscillator.connect(level); level.connect(audioContext.destination);
        const t = now + i * .065, length = notes.length > 1 ? .22 : .045;
        level.gain.setValueAtTime(.001, t); level.gain.exponentialRampToValueAtTime(.025, t + .006);
        level.gain.exponentialRampToValueAtTime(.001, t + length);
        oscillator.start(t); oscillator.stop(t + length + .01);
      });
    }
  } catch {}
}
function art(g) { return coverArt(g.id); }
function brand() {
  return '<span class="brand-mark" aria-hidden="true">♣</span><span>카드클럽</span>';
}
function renderShell() {
  document.documentElement.dataset.motion = saved.motion ? 'on' : 'off';
  document.documentElement.dataset.deck = saved.profile.deck;
  app.innerHTML = '<aside class="sidebar"><a href="#library" class="brand" aria-label="카드클럽 홈">' + brand() + '</a><nav aria-label="메인 메뉴"><a href="#library" data-nav="library">' + icon('grid') + '라이브러리</a><a href="#favorites" data-nav="favorites">' + icon('heart') + '즐겨찾기<span id="fav-count" class="nav-count"></span></a><a href="#recent" data-nav="recent">' + icon('clock') + '최근 플레이</a><a href="#together" data-nav="together">' + icon('people') + '함께하기</a></nav><div class="sidebar-bottom"><button data-action="guide">' + icon('help') + '도움말</button><button data-action="settings">' + icon('settings') + '설정</button><button class="guest-profile" data-action="profile"><span class="avatar">' + avatarArt(playerAvatar(0)) + '</span><b>' + escape(playerName(0)) + '</b></button></div></aside><div class="workspace"><header class="mobile-header"><a href="#library" class="brand" aria-label="카드클럽 홈">' + brand() + '</a><button class="profile-trigger" data-action="profile" aria-label="프로필">' + avatarArt(playerAvatar(0)) + '</button></header><main id="main"></main><nav class="mobile-nav" aria-label="모바일 메뉴"><a href="#library" data-nav="library">' + icon('grid') + '라이브러리</a><a href="#favorites" data-nav="favorites">' + icon('heart') + '즐겨찾기</a><a href="#recent" data-nav="recent">' + icon('clock') + '최근 플레이</a><a href="#together" data-nav="together">' + icon('people') + '함께하기</a></nav></div>';
}
function syncNav() {
  document.querySelector('.workspace').dataset.view = route;
  document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('active', el.dataset.nav === route));
  $('#fav-count').textContent = saved.favorites.length || '';
}
function renderLibrary() {
  syncNav();
  const title = { library: '라이브러리', favorites: '즐겨찾기', recent: '최근 플레이' }[route];
  const resume = saved.sessions.onecard && !saved.sessions.onecard.done;
  $('#main').className = 'library-main';
  $('#main').innerHTML = '<div class="library-heading"><h1>' + title + '<span id="result-count"></span></h1><div class="library-controls"><label class="search-box">' + icon('search') + '<input id="search" type="search" placeholder="게임 검색" aria-label="게임 검색" value="' + escape(query) + '"></label><button class="shuffle-button" data-action="random" aria-label="랜덤 플레이">' + icon('shuffle') + '</button></div></div>' + (route === 'library' ? '<section class="feature room-feature"><img class="feature-keyart" src="./assets/card-room.webp" alt="" fetchpriority="high"><div class="feature-shade"></div><div class="feature-copy"><h2>원카드</h2><a class="feature-play" href="#game/onecard">' + icon('play') + (resume ? '이어하기' : '플레이') + '</a></div><button class="feature-info" data-action="game-info" data-game-id="onecard" aria-label="원카드 게임 정보">' + icon('info') + '</button></section>' : '') + '<section class="catalog-section" aria-label="게임팩"><div class="catalog-toolbar"><div class="filters" role="group" aria-label="게임 카테고리">' + Object.entries(categories).map(([id, name]) => '<button data-filter="' + id + '" class="filter ' + (filter === id ? 'active' : '') + '" aria-pressed="' + (filter === id) + '">' + name + '</button>').join('') + '</div></div><div id="game-grid" class="game-grid"></div></section>';
  renderGrid();
}
function renderGrid() {
  const pool = route === 'favorites' ? GAMES.filter(g => saved.favorites.includes(g.id)) : route === 'recent' ? saved.recent.map(id => GAMES.find(g => g.id === id)).filter(Boolean) : GAMES;
  const found = pool.filter(g => (filter === 'all' || g.category === filter) && (g.name + ' ' + g.english + (g.id === 'poker' ? ' 포커' : '')).toLowerCase().includes(query.trim().toLowerCase()));
  $('#result-count').textContent = found.length;
  const feature = $('.feature');
  if (feature) feature.hidden = !!query.trim() || filter !== 'all';
  $('#game-grid').innerHTML = found.length ? found.map(g => {
    const resume = saved.sessions[g.id] && !saved.sessions[g.id].done;
    const favorite = saved.favorites.includes(g.id);
    return '<article class="game-pack"><div class="pack-cover"><a href="#game/' + g.id + '" class="pack-link" aria-label="' + g.name + ' 플레이">' + art(g) + '<span class="cover-play">' + icon('play') + '</span></a><button class="favorite-button ' + (favorite ? 'selected' : '') + '" data-favorite="' + g.id + '" aria-label="' + g.name + ' 즐겨찾기 ' + (favorite ? '해제' : '추가') + '" aria-pressed="' + favorite + '">' + icon('heart') + '</button></div><div class="pack-info"><h2><a href="#game/' + g.id + '">' + g.name + '</a></h2><div class="pack-utilities">' + (resume ? '<a class="resume-link" href="#game/' + g.id + '" aria-label="' + g.name + ' 이어서 하기">' + icon('play') + '</a>' : '') + '<button class="game-info-button" data-action="game-info" data-game-id="' + g.id + '" aria-label="' + g.name + ' 게임 정보">' + icon('info') + '</button></div></div></article>';
  }).join('') : '<div class="empty-state">' + icon(query ? 'search' : route === 'favorites' ? 'heart' : 'clock') + '<h2>' + (query ? '검색 결과가 없습니다' : route === 'favorites' ? '즐겨찾는 게임이 없습니다' : route === 'recent' ? '최근 플레이한 게임이 없습니다' : '게임이 없습니다') + '</h2><button class="secondary-button" data-action="reset-filters">전체 게임</button></div>';
}
function saveGame() {
  if (!game || game.network) return;
  if (game.done && !game.recorded) {
    game.recorded = true;
    saved.stats.played++;
    if (game.outcome === 'win') saved.stats.wins++;
    const record = saved.stats.byGame[game.id] || { played: 0, wins: 0 };
    record.played++; if (game.outcome === 'win') record.wins++;
    saved.stats.byGame[game.id] = record;
  }
  saved.sessions[game.id] = game; persist();
}
function openGame(id, fresh = false) {
  feedback.cancel(); motion.cancel();
  const info = GAMES.find(g => g.id === id);
  if (!info) { location.hash = 'library'; return; }
  const resume = !fresh && saved.sessions[id] && !saved.sessions[id].done;
  game = resume ? saved.sessions[id] : createGame(id);
  if (info.category !== 'solo') game.cast ||= chooseCast(id);
  selected = []; source = null; resultDismissed = false; speedPaused = game.id === 'speed' && game.phase === 'play';
  saved.recent = [id, ...saved.recent.filter(x => x !== id)].slice(0, 12); saveGame(); renderGame();
  window.scrollTo(0, 0);
  if (!resume && id !== 'fruit-rush') void motion.intro();
}
function card(c, opts = {}) {
  const { back = false, action, index, selected = false, disabled = false, canReject = false, extra = '', area, offset, zone, fanAngle = 0, fanLift = 0 } = opts;
  const identity = (c?.id ? 'data-card-id="' + c.id + '" data-card-face="' + (back ? 'back' : 'front') + '"' : '') + (zone ? ' data-motion-zone="' + zone + '"' : '');
  const attrs = identity + ' ' + (action ? 'data-action="' + action + '"' : '') + (index !== undefined ? ' data-index="' + index + '"' : '') + (area ? ' data-area="' + area + '" data-offset="' + (offset ?? 0) + '"' : '') + ' style="--fan-angle:' + fanAngle + 'deg;--fan-lift:' + fanLift + 'px"';
  const tag = action ? 'button' : 'div';
  const state = (selected ? ' chosen' : '') + (disabled ? ' is-unavailable' : '');
  const disabledAttr = disabled ? canReject ? 'aria-disabled="true"' : 'disabled' : '';
  if (back || !c || c.hidden) return '<' + tag + ' ' + attrs + ' class="playing-card card-back ' + extra + state + '" ' + disabledAttr + ' aria-label="' + (action === 'pick' ? '상대의 숨겨진 카드 선택' : action ? '카드 더미에서 가져오기' : '숨겨진 카드') + '">' + cardBack() + '</' + tag + '>';
  if (c.m) {
    const type = { b: '광', a: '열끗', r: '띠', p: '피', d: '쌍피' }[c.type];
    return '<' + tag + ' ' + attrs + ' class="playing-card hwatu-card month-' + c.m + ' ' + extra + state + '" ' + disabledAttr + (action ? ' aria-label="' + c.m + '월 ' + type + '" aria-pressed="' + selected + '"' : '') + '>' + cardFace(c) + '<span class="hwatu-month">' + c.m + '<small>월</small></span><b class="hwatu-type type-' + c.type + '">' + type + '</b></' + tag + '>';
  }
  const rank = c.r === 0 ? 'J' : rankName(c.r), mark = c.r === 0 ? '★' : SUITS[c.s];
  return '<' + tag + ' ' + attrs + ' class="playing-card ' + (isRed(c) ? 'red-card ' : '') + (c.r === 0 ? 'joker-card ' : '') + extra + state + '" ' + disabledAttr + (action ? ' aria-label="' + (c.r === 0 ? '조커' : SUITS[c.s] + ' ' + rankName(c.r)) + '" aria-pressed="' + selected + '"' : '') + '>' + cardFace(c) + '<span class="card-corner">' + rank + '<small>' + mark + '</small></span><span class="card-corner card-corner-bottom">' + rank + '<small>' + mark + '</small></span></' + tag + '>';
}
function hand(cards, options = {}) {
  const zone = options.zone || 'hand:0', own = zone === 'hand:0', fan = own ? cards.length <= 9 : !!options.fan;
  const canReject = own && !!options.legal && !game.done && (game.network ? together.canAct : game.turn === 0)
    && (game.id !== 'speed' || game.phase === 'play' && !speedPaused);
  return '<div data-motion-zone="' + zone + '" class="card-hand ' + (own ? 'own-hand ' : '') + (fan ? 'fan-hand ' : '') + (options.class || '') + '" style="--hand-count:' + cards.length + '">' + cards.map((c, i) => {
    const d = i - (cards.length - 1) / 2;
    return card(c, { ...options, index: i, canReject, selected: own && selected.includes(i), disabled: options.legal ? !options.legal(c, i) : options.disabled, back: typeof options.back === 'function' ? options.back(c, i) : options.back, fanAngle: fan ? own ? d * .9 : Math.max(-22, Math.min(22, d * 2.7)) : 0, fanLift: fan ? Math.abs(d) * (own ? .65 : 1.35) : 0 });
  }).join('') + '</div>';
}
function opponent(extra = '') {
  const n = game.hands[1].length;
  return '<section class="opponent-zone">' + hamsterSeat(game) + hand(game.hands[1], { zone: 'hand:1', fan: true, back: (_, i) => !game.done && !(game.id === 'blackjack' && !game.network && i === 0), action: game.id === 'oldmaid' && !game.done ? 'pick' : undefined, class: game.id === 'oldmaid' ? 'pick-hand' : '' }) + '<div class="player-label"><span><b>' + (escape(playerName(1))) + '<small>' + n + '장 ' + extra + '</small></b></span>' + (game.done && game.id === 'blackjack' ? '<strong class="score-pill">' + blackjackValue(game.hands[1]) + '</strong>' : '') + '</div></section>';
}
function turnLabel() {
  if (game.done) return '';
  if (game.network && !together.peerOnline) return '연결 대기';
  if (game.network && ['poker', 'badugi', 'seotda'].includes(game.id)) return game.ready?.[0] ? '선택 완료' : '선택 중';
  if (game.id === 'speed') return speedPaused ? '일시정지' : game.phase === 'ready' ? '준비' : '진행 중';
  if (game.phase === 'choose') return '패 선택';
  if (game.phase === 'gostop') return '고 · 스톱';
  return game.turn === 0 ? '내 차례' : '';
}
function ownHand(options = {}) {
  const turn = turnLabel();
  return '<section class="own-zone"><div class="player-label"><button class="player-avatar own-avatar" data-action="profile" aria-label="프로필">' + avatarArt(playerAvatar(0)) + '</button><span><b>' + escape(playerName(0)) + '<small>' + game.hands[0].length + '장 ' + (options.label || '') + '</small></b></span>' + (turn ? '<span class="turn-chip">' + turn + '</span>' : '') + (options.score !== undefined ? '<strong class="score-pill">' + options.score + '</strong>' : '') + '</div>' + hand(game.hands[0], options) + '</section>';
}
function heartSeat(g, who, score) {
  const held = who ? '<div class="hearts-held-fan" aria-hidden="true" data-motion-zone="hand:' + who + '">' + Array.from({ length: Math.min(3, g.hands[who].length) }, (_, i) => '<div class="held-card" style="--held-index:' + i + '">' + card(null, { back: true }) + '</div>').join('') + '</div>' : '';
  return '<div data-seat="' + who + '" class="hearts-player ' + (g.turn === who && !g.done ? 'current' : '') + '">' + (who ? hamsterSeat(g, who, true) : '<span class="player-avatar">' + avatarArt(playerAvatar(0)) + '</span>') + held + '<b>' + escape(playerName(who)) + '</b><span>벌점 <strong>' + score + '</strong></span><small>' + g.hands[who].length + '장</small></div>';
}
const button = (text, action, disabled = false, style = 'primary-button') => `<button class="${style}" data-action="${action}" ${disabled ? 'disabled' : ''}>${text}</button>`;

const fruitTimeLeft = () => fruitDeadline === null ? game.remainingMs : Math.max(0, fruitDeadline - performance.now());
function renderFruitRush(g) {
  const round = `<div class="fruit-rush-meta"><span>라운드 <b>${g.round} / ${FRUIT_RUSH.rounds}</b></span><span>점수 <b>${g.score} / ${FRUIT_RUSH.goal}</b></span></div>`;
  const controls = (action, label) => `<button class="primary-button" data-action="${action}" data-fruit-focus>${label}</button>`;
  if (g.phase === 'ready') {
    return `<div class="fruit-rush">${round}<div class="fruit-rush-intro"><div aria-hidden="true">${FRUIT_RUSH.fruits.map((_, i) => fruitArt(i)).join('')}</div>${controls('fruit-next', '게임 시작')}</div></div>`;
  }
  if (g.phase === 'play' && fruitDeadline === null) {
    return `<div class="fruit-rush">${round}<div class="fruit-rush-intro"><p>일시정지</p>${controls('fruit-resume', '계속 플레이')}</div></div>`;
  }

  const playing = g.phase === 'play';
  const remaining = playing ? fruitTimeLeft() : 0;
  const clock = playing ? `<div class="fruit-rush-clock"><progress aria-label="남은 시간" max="${FRUIT_RUSH.roundMs}" value="${remaining}"></progress><span>${Math.ceil(remaining / 1000)}초</span></div>` : '';
  const cards = g.cards.map(c => `<div role="img" aria-label="${FRUIT_RUSH.fruits[c.fruit]} ${c.count}개">${fruitCard(c)}</div>`).join('');
  const answers = FRUIT_RUSH.fruits.map((label, i) => `<button class="secondary-button" data-action="fruit-answer" data-index="${i}" ${i === 0 ? 'data-fruit-focus' : ''}>${fruitArt(i)}${label}</button>`).join('');
  const actions = playing ? `<div class="fruit-rush-answers">${answers}<button class="secondary-button" data-action="fruit-answer" data-index="-1">없음</button></div>${button('일시정지', 'fruit-pause', false, 'table-text-button')}` : g.done ? `<p>${escape(g.roundResult)}</p>` : controls('fruit-next', '다음 라운드');
  return `<div class="fruit-rush">${round}${clock}<p class="fruit-rush-target">어떤 과일이 <strong>${g.target}개</strong>일까요?</p><div class="fruit-rush-cards">${cards}</div>${actions}</div>`;
}

function stopFruitClock() {
  clearInterval(fruitTimer);
  fruitDeadline = null;
}
function pauseFruitRush(render = true) {
  if (fruitDeadline === null) return;
  game.remainingMs = fruitTimeLeft();
  stopFruitClock();
  saveGame();
  if (render) renderGame();
}
function startFruitClock() {
  fruitDeadline = performance.now() + game.remainingMs;
  fruitTimer = setInterval(() => {
    const remaining = fruitTimeLeft();
    if (!remaining) { updateFruitRush('fruit-timeout'); return; }
    $('.fruit-rush-clock progress').value = remaining;
    const clock = $('.fruit-rush-clock span');
    const seconds = `${Math.ceil(remaining / 1000)}초`;
    if (clock.textContent !== seconds) clock.textContent = seconds;
  }, 50);
}
function updateFruitRush(action, value) {
  if (action === 'fruit-pause') {
    pauseFruitRush();
  } else if (action === 'fruit-resume') {
    if (fruitDeadline !== null || game.phase !== 'play') return;
    startFruitClock();
    renderGame();
  } else {
    if (action === 'fruit-answer' && fruitDeadline === null) return;
    if (fruitDeadline !== null && fruitTimeLeft() === 0) action = 'fruit-timeout';
    if (!act(game, action, value)) return;
    stopFruitClock();
    if (game.phase === 'play') startFruitClock();
    else if (game.done) sound(game.outcome === 'win' ? 'win' : 'loss');
    saveGame();
    renderGame();
  }
  $('[data-fruit-focus], .round-result [data-action=new-game]')?.focus({ preventScroll: true });
}

function renderTable() {
  const g = game;
  if (g.id === 'fruit-rush') return renderFruitRush(g);
  if (['solitaire', 'freecell'].includes(g.id)) return renderSolitaire();
  if (g.id === 'gostop') {
    const score = hwatuScore(g.captures[0]), cpu = hwatuScore(g.captures[1]);
    return `${opponent(`· ${cpu.total}점`)}<div class="hwatu-floor"><div class="table-section-label">바닥 패 <span>남은 더미 ${g.deck.length}장</span></div>${g.pending ? `<div class="pending-card" data-motion-zone="floor">뒤집힌 패 ${card(g.pending.card)}</div>` : ''}<div class="floor-cards" data-motion-zone="floor">${g.floor.map((c, i) => card(c, { action: g.phase === 'choose' && g.pending.matches.includes(c.id) ? 'choose-hwatu' : undefined, index: i, extra: g.phase === 'choose' && g.pending.matches.includes(c.id) ? 'legal-card' : '' })).join('')}</div></div><div class="capture-bar" data-motion-zone="capture:0"><b>내가 모은 패 <strong>${score.total}점</strong>${g.go[0] ? `<em>${g.go[0]}고</em>` : ''}</b><span>광 ${score.bright} <i>·</i> 열끗 ${score.animal} <i>·</i> 띠 ${score.ribbon} <i>·</i> 피 ${score.pi}</span><details><summary>모은 패 보기 (${g.captures[0].length})</summary><div class="collected-cards">${g.captures[0].map(c => card(c)).join('') || ''}</div></details></div>${ownHand({ action: 'play-card', disabled: g.done || g.phase !== 'play' })}<div class="table-actions">${g.phase === 'gostop' && !g.done ? `${button('스톱 · 승리 확정', 'stop')}${button(`고! (${g.go[0] + 1}고)`, 'go', false, 'secondary-button')}` : ''}</div>`;
  }
  if (g.id === 'hearts') {
    const trick = g.trick.length ? g.trick : g.lastTrick || [];
    return `<div class="hearts-players">${g.scores.map((score, i) => heartSeat(g, i, score)).join('')}</div><div class="hearts-center" data-motion-zone="trick"><div class="table-section-label">${g.trick.length ? '현재 트릭' : '직전 트릭'}<span>${g.tricks} / 13 완료 ${g.broken ? '· 하트 열림' : ''}</span></div><div class="trick-cards">${trick.map(x => `<div><small>${escape(playerName(x.who))}</small>${card(x.card, { zone: 'trick:' + x.who })}</div>`).join('') || '<span class="table-tip">클로버 2로 시작해요.</span>'}</div></div>${ownHand({ action: 'play-card', score: g.scores[0], label: '· 벌점', legal: (_, i) => !g.done && g.turn === 0 && heartsLegal(g, i) })}`;
  }
  if (g.id === 'speed') {
    return `${opponent(`· 더미 ${g.stocks[1].length}장`)}<div class="speed-center"><span class="table-section-label">하나 높게, 또는 하나 낮게</span><div class="speed-lanes">${g.centers.map((c, i) => card(c, { zone: 'center:' + i })).join('')}</div>${g.phase === 'ready' ? button(`${icon('play')}스피드 시작`, 'speed-start') : speedPaused ? game.network && !together.state.paused[together.seat] ? button('상대 일시정지', 'speed-pause', true, 'secondary-button') : button('계속 플레이', 'speed-pause') : button(`${icon('pause')}잠깐 멈춤`, 'speed-pause', g.done, 'table-text-button')}<div>${button('가운데 뒤집기', 'flip', g.done || g.phase !== 'play' || !(g.network ? g.blocked : speedBlocked(g)) || speedPaused, 'secondary-button')}</div></div>${ownHand({ action: 'play-card', legal: c => !g.done && g.phase === 'play' && !speedPaused && (speedLegal(g, c, 0) || speedLegal(g, c, 1)), label: `· 더미 ${g.stocks[0].length}장` })}`;
  }
  if (g.id === 'hoola') return `${opponent()}<div class="hoola-center"><div class="draw-piles"><div>${card(null, { back: true, zone: 'deck', action: 'draw', disabled: g.phase !== 'draw' || g.done })}<small>더미 ${g.deck.length}장</small></div><div>${g.discard.length ? card(g.discard.at(-1), { zone: 'discard', action: 'waste', disabled: g.phase !== 'draw' || g.done }) : '<div class="empty-card">비어 있음</div>'}<small>버린 카드</small></div></div><div class="meld-list" data-motion-zone="meld"><span class="table-section-label">등록된 묶음 </span>${g.melds.map((m, i) => `<button class="meld-group" data-action="attach" data-index="${i}" ${g.done || g.phase !== 'meld' || selected.length !== 1 ? 'disabled' : ''}><small>${m.owner ? '상대' : '나'}</small><span>${m.cards.map(c => `<b class="${isRed(c) ? 'red-text' : ''}">${rankName(c.r)}${SUITS[c.s]}</b>`).join(' ')}</span></button>`).join('') || ''}</div></div>${ownHand({ action: 'select-card', disabled: g.done || g.phase !== 'meld' })}<div class="table-actions">${button('등록', 'meld', g.done || g.phase !== 'meld' || selected.length < 3)}${button('버리기', 'discard', g.done || g.phase !== 'meld' || selected.length !== 1, 'secondary-button')}</div>`;
  const top = opponent();
  if (g.id === 'onecard') return `${top}<div class="onecard-center"><div class="draw-piles"><div>${card(null, { back: true, zone: 'deck', action: 'draw', disabled: g.done })}<small>${g.attack ? `${g.attack}장 가져오기` : '한 장 가져오기'}</small></div><div>${card(g.discard.at(-1), { zone: 'discard' })}<small>현재 무늬 <b class="${g.suit === 1 || g.suit === 2 ? 'light-red' : ''}">${SUITS[g.suit]}</b></small></div></div>${g.attack ? `<span class="attack-notice">공격 +${g.attack}</span>` : ''}</div>${ownHand({ action: 'play-card', legal: c => !g.done && onecardLegal(g, c) })}`;
  if (g.id === 'oldmaid') return `${top}<div class="table-middle"></div>${ownHand()}`;
  if (g.id === 'blackjack') return `${top}<div class="table-middle blackjack-center"></div>${ownHand({ score: blackjackValue(g.hands[0]) })}<div class="table-actions">${button('히트', 'hit', g.done)}${button('스탠드', 'stand', g.done, 'secondary-button')}</div>`;
  if (g.id === 'poker') return `${top}<div class="table-middle"><div class="deal-progress">${Array.from({ length: 7 }, (_, i) => `<span class="${i < g.hands[0].length ? 'filled' : ''}"></span>`).join('')}</div><span class="deal-count">${g.hands[0].length} / 7</span></div>${ownHand({ label: `· ${pokerLabel(g.hands[0])}` })}<div class="table-actions">${button(g.hands[0].length === 6 ? '승부 보기' : '카드 받기', 'deal', g.done)}</div>`;
  if (g.id === 'seotda') return `${top}<div class="table-middle"><p><strong>${seotdaScore(g.hands[0]).label}</strong></p></div>${ownHand()}<div class="table-actions">${button('승부 보기', 'reveal', g.done)}</div>`;
  if (g.id === 'badugi') return `${top}<div class="table-middle"><div class="exchange-steps">${[0, 1, 2].map((n, i) => `<span class="${g.round > i ? 'complete' : g.round === i ? 'now' : ''}">${g.round > i ? '✓' : i + 1}<small>${['아침', '점심', '저녁'][i]}</small></span>`).join('')}</div><p>${badugiLabel(g.hands[0])}</p></div>${ownHand({ action: 'select-card', disabled: g.done })}<div class="table-actions">${button(selected.length ? `${selected.length}장 교환하기` : '유지', 'exchange', g.done)}<span class="table-tip">${3 - g.round}번 남음</span></div>`;
  return '';
}
function renderSolitaire() {
  const g = game, free = g.id === 'freecell';
  const slot = (area, index, content, label) => `<div class="solitaire-slot" data-motion-zone="${area}:${index}" data-action="destination" data-area="${area}" data-index="${index}" role="button" tabindex="0" aria-label="${label}">${content}</div>`;
  const foundations = `<div class="foundation-slots">${g.foundations.map((f, i) => slot('foundation', i, f.length ? card(f.at(-1)) : `<span class="foundation-symbol ${i === 1 || i === 2 ? 'red-text' : ''}">${SUITS[i]}</span>`, SUITS[i] + ' 완성 칸')).join('')}</div>`;
  const utilities = free ? `<div class="freecell-slots">${g.cells.map((c, i) => slot('cell', i, c ? card(c, { action: 'source', index: i, area: 'cell', selected: source?.area === 'cell' && source.index === i }) : '<span class="slot-cross">+</span>', '프리셀 ' + (i + 1))).join('')}</div>` : `<div class="stock-slots"><div>${g.deck.length ? card(null, { back: true, zone: 'deck', action: 'stock' }) : button('↻', 'stock', !g.waste.length, 'solitaire-slot reset-stock')}<small>더미 ${g.deck.length}</small></div><div>${g.waste.length ? card(g.waste.at(-1), { action: 'source', zone: 'waste', area: 'waste', selected: source?.area === 'waste' }) : '<div class="solitaire-slot"><span class="slot-cross">·</span></div>'}<small>뽑은 카드</small></div></div>`;
  return `<div class="solitaire-board ${free ? 'freecell-board' : ''}"><div class="solitaire-top">${utilities}${foundations}</div><div class="solitaire-columns" style="--columns:${g.columns.length}">${g.columns.map((col, i) => `<div class="solitaire-column" data-motion-zone="column:${i}" data-action="destination" data-area="column" data-index="${i}" role="button" tabindex="0" aria-label="${i + 1}번째 줄"><span class="empty-column-mark">${free ? '+' : 'K'}</span>${col.map((c, j) => `<div class="stack-card" style="--row:${j};--depth:${j}" >${card(c, { action: c.up ? 'source' : undefined, back: !c.up, index: i, offset: j, area: 'column', selected: source?.area === 'column' && source.index === i && source.offset <= j })}</div>`).join('')}</div>`).join('')}</div></div><div class="solitaire-controls">${button(`${icon('undo')}한 수 되돌리기`, 'undo', !g.history.length, 'secondary-button')}<span class="table-tip">${source ? '이동할 칸 선택' : ''}</span><span class="foundation-count">완성 ${g.foundations.reduce((n, f) => n + f.length, 0)} / 52</span></div>`;
}
function renderDeck() {
  if (!['blackjack', 'poker', 'badugi', 'gostop', 'seotda', 'speed'].includes(game.id)) return '';
  return '<div class="table-deck" data-motion-zone="deck" aria-label="카드 더미">' + card(null, { back: true }) + '</div>';
}
function resultMetric(who) {
  if (game.id === 'blackjack') return blackjackValue(game.hands[who]) + '점';
  if (game.id === 'poker') return pokerLabel(game.hands[who]);
  if (game.id === 'badugi') return badugiLabel(game.hands[who]);
  if (game.id === 'seotda') return seotdaScore(game.hands[who]).label;
  if (game.id === 'gostop') return hwatuScore(game.captures[who]).total + '점';
  if (game.id === 'hearts') return (who ? Math.min(...game.scores.slice(1)) : game.scores[0]) + '점';
  return game.hands[who].length + '장';
}
function renderRoundResult() {
  if (!game.done || resultDismissed) return '';
  const solo = ['solitaire', 'freecell'].includes(game.id);
  const fruitRush = game.id === 'fruit-rush';
  const titles = { win: solo ? '완성' : '승리', loss: '패배', draw: '무승부' };
  const title = fruitRush ? (game.outcome === 'win' ? '목표 달성' : '도전 종료') : titles[game.outcome];
  const burst = game.outcome === 'win' ? '<div class="result-burst" aria-hidden="true">' + Array.from({ length: 8 }, (_, i) => '<span style="--i:' + i + '">' + SUITS[i % 4] + '</span>').join('') + '</div>' : '';
  const metric = fruitRush ? `${game.score}점 · 목표 ${FRUIT_RUSH.goal}점` : '52장 정리 완료';
  return '<section class="round-result outcome-' + game.outcome + '" aria-label="게임 결과"><button class="icon-button result-close" data-action="result-close" aria-label="결과 닫기">' + icon('close') + '</button>' + burst + '<div class="result-seal" aria-hidden="true">' + GAME_THEMES[game.id].symbol + '</div><h2>' + title + '</h2>' + (solo || fruitRush ? '<div class="result-solo">' + metric + '</div>' : '<div class="result-comparison"><div><span>' + escape(playerName(0)) + '</span><strong>' + resultMetric(0) + '</strong></div><i>:</i><div><span>' + (game.id === 'hearts' ? '상대 최저' : escape(playerName(1))) + '</span><strong>' + resultMetric(1) + '</strong></div></div>') + '<div class="result-actions">' + replayMarkup() + '<a class="secondary-button" href="#library">라이브러리</a></div></section>';
}
function displayStatus() {
  const concise = {
    '같은 무늬나 숫자의 카드를 내보세요.': '낼 카드를 선택하세요',
    '내 차례예요. 낼 손패를 선택하세요.': '낼 패를 선택하세요',
    '한 장 더 받을까요, 여기서 멈출까요?': '히트 또는 스탠드',
    '상대의 카드 중 한 장을 골라보세요.': '상대의 카드를 선택하세요',
    '바꾸고 싶은 카드를 고르세요. 세 번 교환할 수 있어요.': '교환할 카드를 선택하세요',
  };
  const message = String(game.message || '').replaceAll('컴퓨터', '상대');
  return concise[message] || message;
}
function renderGame() {
  cardHold.cancel();
  syncNav();
  const info = GAMES.find(g => g.id === game.id), theme = GAME_THEMES[game.id];
  $('#main').className = 'game-main' + (game.network ? ' network-game' : '');
  $('#main').innerHTML = '<div class="game-heading"><div><a href="#library" class="back-link" aria-label="라이브러리">' + icon('back') + '라이브러리</a><div class="room-heading"><span class="room-mark" aria-hidden="true">' + theme.symbol + '</span><h1>' + info.name + '</h1></div></div><div class="game-tools"><button class="secondary-button" data-action="rules" aria-label="규칙">' + icon('help') + '규칙</button><button class="secondary-button" data-action="restart" aria-label="새 게임">' + icon('shuffle') + '새 게임</button><button class="favorite-button game-favorite ' + (saved.favorites.includes(info.id) ? 'selected' : '') + '" data-favorite="' + info.id + '" aria-label="즐겨찾기" aria-pressed="' + saved.favorites.includes(info.id) + '">' + icon('heart') + '</button></div></div>' + (game.network ? '<div class="room-ribbon"><span class="room-link-state" role="status">' + together.connectionText() + '</span><button class="table-text-button" data-action="room-leave">방 나가기</button></div>' : '') + '<div class="game-status ' + (game.done ? 'finished-' + game.outcome : '') + '" role="status" aria-live="polite"><p>' + escape(displayStatus()) + '</p></div><section class="game-table room-' + theme.room + ' ' + (game.id === 'solitaire' || game.id === 'freecell' ? 'solo-table' : '') + ' game-' + game.id + (info.category !== 'solo' ? ' has-character' : '') + '" aria-label="' + info.name + ' 게임 테이블"><span class="table-mark" aria-hidden="true">' + theme.symbol + '</span>' + renderDeck() + renderTable() + '</section>' + renderRoundResult();
  hamsters.schedule();
  if (game.network) {
    applyRoomLocks();
    const restart = document.querySelector('[data-action=restart]');
    if (restart) { restart.dataset.action = 'room-rematch'; restart.setAttribute('aria-label', '재대결'); restart.innerHTML = icon('shuffle') + '재대결'; restart.disabled = !game.done || together.state.rematch[together.seat]; }
  }
}
function showModal(title, body, cls = '') {
  pauseFruitRush();
  modal.className = cls;
  modal.innerHTML = '<div class="modal-heading"><h2>' + title + '</h2><button class="icon-button" data-action="close-modal" aria-label="닫기">' + icon('close') + '</button></div>' + body;
  modal.showModal();
}
function rules(id = game?.id) {
  const g = GAMES.find(g => g.id === id);
  if (!g) return;
  const rules = game?.network && g.id === 'blackjack' ? [
    '양쪽 모두 자신의 패로 히트 또는 스탠드를 선택하는 21점 대결입니다.',
    'J·Q·K는 10, A는 1 또는 11입니다. 21 이상이면 자동으로 멈춥니다.',
    '둘 다 멈추면 공개합니다. 21을 넘지 않은 높은 점수가 승리하고, 처음 두 장의 21이 일반 21보다 높습니다. 둘 다 버스트면 무승부입니다.',
  ] : g.rules;
  showModal(g.name + ' 규칙', (game?.network && g.id === 'hearts' ? '<p class="modal-subtitle">두 사람이 참여하고 나머지 두 자리는 자동 상대가 맡습니다.</p>' : '') + '<ol class="rules-list">' + rules.map(r => '<li>' + r + '</li>').join('') + '</ol><button class="primary-button modal-full" data-action="close-modal">확인</button>');
}
function settings() {
  showModal('설정', '<label class="setting-row"><b>효과음</b><input type="checkbox" data-setting="sound" ' + (saved.sound ? 'checked' : '') + '><span class="toggle"></span></label><label class="setting-row"><b>애니메이션</b><input type="checkbox" data-setting="motion" ' + (saved.motion ? 'checked' : '') + '><span class="toggle"></span></label><button class="primary-button modal-full" data-action="close-modal">완료</button>');
}
function gameInfo(id) {
  const info = GAMES.find(g => g.id === id);
  if (!info) return;
  const record = saved.stats.byGame[id], resume = saved.sessions[id] && !saved.sessions[id].done;
  showModal(info.name, '<div class="game-profile-art">' + art(info) + '</div><div class="game-profile-facts"><span>' + icon(info.category === 'solo' ? 'user' : 'people') + info.people + '</span><span>' + icon('clock') + info.time + '</span></div>' + (record?.played ? '<div class="game-profile-record"><span>플레이 <b>' + record.played + '</b></span><span>승리 <b>' + record.wins + '</b></span></div>' : '') + '<details class="game-profile-rules"><summary>플레이 규칙</summary><ol class="rules-list">' + info.rules.map(r => '<li>' + r + '</li>').join('') + '</ol></details><button class="primary-button modal-full" data-action="info-play" data-game-id="' + id + '">' + icon('play') + (resume ? '이어하기' : '플레이') + '</button>', 'game-profile-modal');
}
function profile() {
  motion.cancel();
  if (route === 'game' && game?.id === 'speed') { speedPaused = true; if (game.network) together.setPaused(true); renderGame(); }
  const labels = ['여우', '까마귀', '고양이', '토끼'];
  showModal('플레이어', '<form id="profile-form"><div class="avatar-options" role="group" aria-label="아바타">' + AVATARS.map((key, i) => '<button type="button" data-avatar="' + key + '" class="avatar-option ' + (saved.profile.avatar === key ? 'selected' : '') + '" aria-label="' + labels[i] + '" aria-pressed="' + (saved.profile.avatar === key) + '">' + avatarArt(key) + '</button>').join('') + '</div><label class="profile-name">이름<input name="name" maxlength="16" value="' + escape(playerName(0)) + '" required autocomplete="nickname"></label><div class="profile-record"><div><strong>' + saved.stats.played + '</strong><span>플레이</span></div><div><strong>' + saved.stats.wins + '</strong><span>승리</span></div><div><strong>' + (saved.stats.played ? Math.round(saved.stats.wins / saved.stats.played * 100) + '%' : '—') + '</strong><span>승률</span></div></div><div class="deck-heading">카드 뒷면</div><div class="deck-options" role="group" aria-label="카드 뒷면">' + [['classic', '클래식', '#853e34'], ['noir', '누아르', '#203a3b']].map(([key, label, color]) => '<button type="button" class="deck-option ' + (saved.profile.deck === key ? 'selected' : '') + '" data-deck="' + key + '" aria-pressed="' + (saved.profile.deck === key) + '"><span class="deck-preview" style="--back-base:' + color + '">' + cardBack() + '</span><span>' + label + '</span></button>').join('') + '</div><div class="profile-actions"><button class="primary-button" type="submit">저장</button><button type="button" class="secondary-button" data-action="settings" aria-label="설정">' + icon('settings') + '</button></div></form>', 'player-profile-modal');
}
function guide() {
  showModal('도움말', '<div class="guide-content"><h3>플레이</h3><p>게임을 선택하면 시작합니다. 각 테이블의 규칙 버튼에서 플레이 방법을 확인할 수 있습니다.</p><h3>즐겨찾기</h3><p>게임의 하트 버튼을 눌러 추가하거나 해제합니다.</p><h3>저장</h3><p>진행 상태는 이 브라우저에 자동 저장됩니다. 최근 플레이에서 이어할 수 있습니다. 브라우저 데이터를 삭제하면 기록도 삭제됩니다.</p><h3>게임 모드</h3><p>상대 대전과 1인 플레이를 지원합니다. 함께하기에서 방을 만들고 같은 Wi-Fi의 옆 사람을 QR로 초대할 수 있습니다. 방장 화면은 열어 두세요.</p></div><button class="primary-button modal-full" data-action="close-modal">확인</button>');
}
function applyGameAction(run, action, origin) {
  if (motion.busy) return false;
  const before = motion.capture(), previous = captureFeedbackState(game);
  useDropOrigin(before, origin);
  feedback.cancel();
  const changed = run();
  if (changed) {
    selected = []; source = null; saveGame(); renderGame();
    const current = game;
    void motion.transition(before, game.effects || [], game).then(() => { if (game === current && route === 'game') { const notices = gameFeedback(previous, current, current.effects); feedback.show(notices); hamsters.react(notices, current); if (game.done) sound(game.outcome === 'win' ? 'win' : 'loss'); } });
  } else if (action !== 'tick') {
    toast(game.message);
    motion.reject([...document.querySelectorAll('.playing-card.chosen')]);
  }
  return changed;
}
function updateGame(action, value, origin) {
  if (game?.network) {
    const index = typeof value === 'object' ? value?.index : value;
    const cardId = action === 'play' && Number.isInteger(index) ? game.hands[0][index]?.id : undefined;
    if (origin) roomDrop = { origin, game };
    const sent = together.send(action, value, cardId);
    if (!sent && origin) roomDrop = null;
    return sent;
  }
  return applyGameAction(() => act(game, action, value), action, origin);
}
function renderSelection() {
  const updateCard = (node, chosen) => {
    node.classList.toggle('chosen', chosen);
    if (node.hasAttribute('aria-pressed')) node.setAttribute('aria-pressed', String(chosen));
  };
  for (const node of document.querySelectorAll('.own-hand [data-action=select-card]')) {
    updateCard(node, selected.includes(Number(node.dataset.index)));
  }
  for (const node of document.querySelectorAll('.solitaire-board [data-action=source]')) {
    const chosen = source && source.area === node.dataset.area
      && (source.area === 'waste' || source.index === Number(node.dataset.index))
      && (source.area !== 'column' || source.offset <= Number(node.dataset.offset));
    updateCard(node, !!chosen);
  }
  const hint = document.querySelector('.solitaire-controls .table-tip');
  if (hint) hint.textContent = source ? '이동할 칸 선택' : '';
  const exchange = document.querySelector('[data-action=exchange]');
  if (exchange) exchange.textContent = selected.length ? `${selected.length}장 교환하기` : '유지';
  for (const node of document.querySelectorAll('.game-hoola [data-action=meld], .game-hoola [data-action=discard], .game-hoola [data-action=attach]')) {
    const valid = node.dataset.action === 'meld' ? selected.length >= 3 : selected.length === 1;
    node.disabled = game.done || game.phase !== 'meld' || !valid;
  }
  applyRoomLocks();
  sound('select');
}
function sourceClick(el) {
  const next = { area: el.dataset.area, index: Number(el.dataset.index || 0), offset: Number(el.dataset.offset || 0) };
  if (source && source.area === next.area && source.index === next.index && source.offset === next.offset) { source = null; renderSelection(); return; }
  if (source && next.area === 'column' && !(source.area === 'column' && source.index === next.index)) {
    const move = { source, target: { area: 'column', index: next.index } };
    if (applyGameAction(() => solitaireAction(game, 'move', move), 'move')) return;
  }
  source = next; renderSelection();
}
let committingCard = null;
let roomDrop, suitDrop;
const rejectionTimers = new WeakMap();

function useDropOrigin(before, origin) {
  const entry = origin && before.cards.get(origin.id);
  if (!entry) return;
  const { x, y, width, height } = origin.rect;
  entry.rect = { ...entry.rect, x: x + (width - entry.rect.w) / 2, y: y + (height - entry.rect.h) / 2 };
}

function rejectCard(card) {
  clearTimeout(rejectionTimers.get(card));
  card.classList.add('card-rejected');
  rejectionTimers.set(card, setTimeout(() => card.classList.remove('card-rejected'), 650));
}

async function commitCard(card, play) {
  if (!saved.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) { play(); return; }
  const current = game;
  committingCard = card;
  card.classList.add('card-commit');
  await new Promise(resolve => setTimeout(resolve, game.id === 'speed' ? 85 : 125));
  committingCard = null;
  if (document.hidden || game !== current || !card.isConnected || card.disabled) {
    card.classList.remove('card-commit');
    return;
  }
  play();
  if (!modal.open) card.classList.remove('card-commit');
}

function playHandCard(index, lane, origin) {
  if (game.id === 'onecard' && game.hands[0][index].r === 7) {
    suitDrop = origin;
    showModal('무늬 선택', `<div class="suit-choices">${SUITS.map((s, i) => `<button data-action="choose-suit" data-index="${index}" data-suit="${i}" class="${i === 1 || i === 2 ? 'red-text' : ''}" aria-label="${s} 무늬 선택">${s}</button>`).join('')}</div>`);
    return;
  }
  const value = game.id === 'onecard' ? { index } : lane === undefined ? index : { index, lane };
  updateGame('play', value, origin);
}

function dropTargets(card) {
  if (card.dataset.action !== 'play-card') return [];
  const allowed = card.getAttribute('aria-disabled') !== 'true';
  if (game.id === 'speed') {
    const held = game.hands[0][Number(card.dataset.index)];
    return [...document.querySelectorAll('.speed-lanes .playing-card')].map((node, lane) => ({ node, lane, allowed: allowed && speedLegal(game, held, lane) }));
  }
  const selector = { onecard: '.onecard-center .draw-piles', gostop: '.hwatu-floor', hearts: '.trick-cards' }[game.id];
  const node = selector && document.querySelector(selector);
  return node ? [{ node, allowed }] : [];
}

const cardHold = createCardHold({
  canStart: card => route === 'game' && game && !game.done && card.isConnected && !card.disabled && !motion.busy
    && !committingCard && !modal.open && (!game.network || together.canAct),
  targetsFor: dropTargets,
  motionEnabled: () => saved.motion && !matchMedia('(prefers-reduced-motion: reduce)').matches,
  onReject: rejectCard,
  onDrop: (card, target, rect) => playHandCard(Number(card.dataset.index), target.lane, { id: card.dataset.cardId, rect }),
});

function clickHandler(event) {
  if (cardHold.suppressesClick(event)) return;
  if (event.target.closest('[data-action=room-leave]')) { together.confirmLeave(); return; }
  const link = event.target.closest('a[href^="#"]');
  if (together.active && link && link.getAttribute('href') !== '#room') { event.preventDefault(); together.confirmLeave(link.getAttribute('href')); return; }
  if ((motion.busy || committingCard || cardHold.busy) && event.target.closest('.game-main [data-action],.game-main [data-favorite]')) return;
  const avatarOption = event.target.closest('[data-avatar]');
  if (avatarOption) { document.querySelectorAll('[data-avatar]').forEach(node => { const active = node === avatarOption; node.classList.toggle('selected', active); node.setAttribute('aria-pressed', String(active)); }); return; }
  const deckOption = event.target.closest('.deck-option[data-deck]');
  if (deckOption) { document.querySelectorAll('.deck-option').forEach(node => { const active = node === deckOption; node.classList.toggle('selected', active); node.setAttribute('aria-pressed', String(active)); }); return; }
  const fav = event.target.closest('[data-favorite]');
  if (fav) {
    const id = fav.dataset.favorite; saved.favorites = saved.favorites.includes(id) ? saved.favorites.filter(x => x !== id) : [...saved.favorites, id]; persist();
    if (route === 'game') renderGame(); else { syncNav(); renderGrid(); } return;
  }
  const category = event.target.closest('[data-filter]');
  if (category) { filter = category.dataset.filter; renderLibrary(); return; }
  const el = event.target.closest('[data-action]'); if (!el || el.disabled) return;
  if (el.matches('.playing-card[aria-disabled=true]')) { rejectCard(el); return; }
  const action = el.dataset.action, index = Number(el.dataset.index);
  if (together.handleAction(action)) return;
  if (action === 'close-modal') { modal.close(); return; }
  if (action === 'guide') { guide(); return; }
  if (action === 'settings') { settings(); return; }
  if (action === 'profile') { profile(); return; }
  if (action === 'game-info') { gameInfo(el.dataset.gameId); return; }
  if (action === 'info-play') {
    const id = el.dataset.gameId; modal.close();
    if (route === 'game' && game?.id === id) { if (game.done) openGame(id, true); }
    else location.hash = 'game/' + id;
    return;
  }
  if (action === 'reset-filters') { query = ''; filter = 'all'; if (route !== 'library') location.hash = 'library'; else renderLibrary(); return; }
  if (action === 'random') { const pick = GAMES[Math.floor(Math.random() * GAMES.length)]; location.hash = 'game/' + pick.id; return; }
  if (!game || route !== 'game') return;
  if (action === 'result-close') { resultDismissed = true; renderGame(); return; }
  if (action === 'rules') { rules(); return; }
  if (action === 'restart') { showModal('새 게임을 시작할까요?', '<p class="modal-subtitle">진행 중인 판이 초기화됩니다.</p><div class="modal-actions"><button class="secondary-button" data-action="close-modal">계속 플레이</button><button class="primary-button" data-action="new-game">새 게임 시작</button></div>'); return; }
  if (action === 'new-game') { if (modal.open) modal.close(); openGame(game.id, true); return; }
  if (game.id === 'fruit-rush' && action.startsWith('fruit-')) { updateFruitRush(action, index); return; }
  if (action === 'select-card') { selected = selected.includes(index) ? selected.filter(i => i !== index) : [...selected, index]; renderSelection(); return; }
  if (action === 'source') { sourceClick(el); return; }
  if (action === 'destination') {
    if (!source) { toast('먼저 이동할 카드를 선택하세요.'); return; }
    const move = { source, target: { area: el.dataset.area, index } };
    if (!applyGameAction(() => solitaireAction(game, 'move', move), 'move')) motion.reject([el]);
    return;
  }
  if (action === 'stock' || action === 'undo') { applyGameAction(() => solitaireAction(game, action === 'stock' ? 'draw' : 'undo'), action); return; }
  if (action === 'speed-pause') { if (game.network) { together.setPaused(!together.state.paused[together.seat]); return; } speedPaused = !speedPaused; renderGame(); return; }
  if (action === 'speed-start') { updateGame('start'); return; }
  if (action === 'play-card') { void commitCard(el, () => playHandCard(index)); return; }
  if (action === 'choose-suit') { const origin = suitDrop; modal.close(); updateGame('play', { index, suit: Number(el.dataset.suit) }, origin); return; }
  if (action === 'choose-hwatu') { void commitCard(el, () => updateGame('choose', game.floor[index].id)); return; }
  if (action === 'pick') { void commitCard(el, () => updateGame('pick', index)); return; }
  if (action === 'exchange' || action === 'meld') { updateGame(action, selected); return; }
  if (action === 'discard') { updateGame(action, selected[0]); return; }
  if (action === 'attach') { updateGame(action, { card: selected[0], meld: index }); return; }
  updateGame(action, Number.isNaN(index) ? undefined : index);
}
document.addEventListener('click', clickHandler);
document.addEventListener('submit', event => {
  if (event.target.id !== 'profile-form') return;
  event.preventDefault();
  const form = event.target;
  saved.profile = {
    name: new FormData(form).get('name').trim().slice(0, 16) || '플레이어',
    avatar: form.querySelector('[data-avatar].selected')?.dataset.avatar || 'fox',
    deck: form.querySelector('[data-deck].selected')?.dataset.deck || 'classic',
  };
  persist(); modal.close(); renderShell();
  if (route === 'game') renderGame(); else if (route === 'room' || route === 'together') { syncNav(); together.render(); } else renderLibrary();
});
document.addEventListener('pointermove', event => {
  if (!saved.motion || event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cover = event.target.closest('.pack-cover'); if (!cover) return;
  const r = cover.getBoundingClientRect();
  cover.style.setProperty('--tilt-x', ((event.clientY - r.y) / r.height - .5) * -5 + 'deg');
  cover.style.setProperty('--tilt-y', ((event.clientX - r.x) / r.width - .5) * 5 + 'deg');
});
document.addEventListener('pointerout', event => {
  const cover = event.target.closest('.pack-cover');
  if (cover && !cover.contains(event.relatedTarget)) { cover.style.setProperty('--tilt-x', '0deg'); cover.style.setProperty('--tilt-y', '0deg'); }
});
document.addEventListener('change', e => { if (e.target.id === 'room-game') { together.choose(e.target.value); return; } if (e.target.dataset.setting) { saved[e.target.dataset.setting] = e.target.checked; document.documentElement.dataset.motion = saved.motion ? 'on' : 'off'; persist(); if (!saved.motion) motion.cancel(); else hamsters.schedule(); if (saved.sound) sound(); } });
document.addEventListener('input', e => { if (e.target.id === 'search') { query = e.target.value; renderGrid(); } });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName) && !modal.open && $('#search')) { e.preventDefault(); $('#search').focus(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-action]')) { e.preventDefault(); e.target.click(); }
});
modal.addEventListener('click', e => { if (e.target === modal) { const r = modal.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close(); } });
function replayMarkup() {
  if (!game.network) return '<button class="primary-button" data-action="new-game">다시 플레이</button>';
  const waiting = together.state.rematch[together.seat];
  return '<button class="primary-button" data-action="room-rematch" ' + (waiting ? 'disabled' : '') + '>' + (waiting ? '상대 동의 대기' : '재대결') + '</button>';
}
function applyRoomLocks() {
  if (!game?.network) return;
  const table = document.querySelector('.game-table'); if (!table) return;
  table.classList.toggle('network-sending', !!together.client?.busy);
  table.classList.toggle('network-locked', !together.canAct);
  table.querySelectorAll('button[data-action]:not([data-action=profile]):not([data-action=speed-pause])').forEach(el => {
    if (!together.canAct && !el.disabled) { el.dataset.roomDisabled = 'true'; el.disabled = true; }
    else if (together.canAct && el.dataset.roomDisabled) { el.disabled = false; delete el.dataset.roomDisabled; }
  });
}
async function receiveRoomGame(next, previous) {
  if (!together.session) return;
  const before = motion.capture(), old = game?.network ? game : null;
  if (roomDrop?.game === old && next.effects?.some(e => e.from === 'hand:0' && e.cards.some(c => c.id === roomDrop.origin.id))) {
    useDropOrigin(before, roomDrop.origin);
  }
  roomDrop = null;
  const chosenIds = old ? selected.map(i => old.hands[0][i]?.id).filter(Boolean) : [];
  const sameHand = old && old.hands[0].map(c => c.id).join(',') === next.game.hands[0].map(c => c.id).join(',');
  const ownChoiceFinished = next.game.ready?.[0] && !old?.ready?.[0];
  feedback.cancel();
  selected = sameHand && !ownChoiceFinished && !next.game.done ? chosenIds.map(id => next.game.hands[0].findIndex(c => c.id === id)).filter(i => i >= 0) : [];
  source = null;
  const first = !previous?.game || next.match !== previous.match;
  game = next.game;
  game.cast = !first && old?.cast ? old.cast : chooseCast(game.id);
  route = 'game'; resultDismissed = first ? false : resultDismissed;
  speedPaused = next.paused.some(Boolean); renderGame();
  const current = game;
  if (game.done) {
    const key = together.client.info.invite + ':' + next.match;
    saved.roomResults ||= [];
    if (!saved.roomResults.includes(key)) {
      saved.roomResults = [key, ...saved.roomResults].slice(0, 80);
      saved.stats.played++; if (game.outcome === 'win') saved.stats.wins++;
      const record = saved.stats.byGame[game.id] || { played: 0, wins: 0 };
      record.played++; if (game.outcome === 'win') record.wins++;
      saved.stats.byGame[game.id] = record; persist();
    }
  }
  if (first) await motion.intro(); else await motion.transition(before, next.effects || [], game);
  if (game === current && route === 'game') {
    const notices = gameFeedback(old, game, next.effects); feedback.show(notices); hamsters.react(notices, game);
    if (game.done && !old?.done) sound(game.outcome === 'win' ? 'win' : 'loss');
  }
}
function navigate() {
  pauseFruitRush(false);
  cardHold.cancel();
  roomDrop = null;
  feedback.cancel(); motion.cancel();
  if (modal.open) modal.close();
  const hash = location.hash.slice(1);
  if (together.active && hash !== 'room') { history.replaceState(null, '', '#room'); together.confirmLeave('#' + hash); return; }
  if (hash === 'room' || hash === 'together') {
    route = hash; game = null; syncNav();
    if (together.state?.game) { void receiveRoomGame(together.state, together.state); } else if (hash === 'room' && !together.session && !together.loading) void together.restore(); else together.render();
  } else if (hash.startsWith('join/')) { route = 'room'; game = null; syncNav(); void together.join(hash.slice(5)); }
  else if (hash.startsWith('game/')) { route = 'game'; openGame(hash.split('/')[1]); }
  else { route = ['favorites', 'recent'].includes(hash) ? hash : 'library'; query = ''; filter = 'all'; game = null; renderLibrary(); }
  window.scrollTo(0, 0);
}
modal.addEventListener('close', () => {
  suitDrop = null;
  document.querySelectorAll('.card-commit').forEach(card => card.classList.remove('card-commit'));
  hamsters.schedule();
});
window.addEventListener('hashchange', navigate);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hamsters.schedule(); if (document.hidden) { pauseFruitRush(); cardHold.cancel(); feedback.cancel(); motion.cancel(); if (game?.network) together.setPaused(true); } if (document.hidden && game?.id === 'speed') { speedPaused = true; if (route === 'game') renderGame(); } });
window.addEventListener('resize', () => { cardHold.cancel(); feedback.cancel(); motion.cancel(); });
window.addEventListener('cardclub:pause', () => { pauseFruitRush(); cardHold.cancel(); feedback.cancel(); motion.cancel(); if (game?.network) together.setPaused(true); if (game?.id === 'speed') { speedPaused = true; if (route === 'game') renderGame(); } });
window.addEventListener('pagehide', () => pauseFruitRush());
setInterval(() => {
  if (!game?.network && !motion.busy && !committingCard && !cardHold.busy && route === 'game' && game?.id === 'speed' && game.phase === 'play' && !game.done && !speedPaused && !modal.open && !document.hidden) {
    if (game.hands[1].some(c => speedLegal(game, c, 0) || speedLegal(game, c, 1))) updateGame('tick');
  }
}, 1400);
renderShell(); navigate();
