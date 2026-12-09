const states = ['neutral', 'thinking', 'happy', 'sad', 'blink'];
const cast = {
  mori: '모리', luna: '루나', otto: '오토', leo: '레오', noir: '누아', remy: '레미',
};
const characterIds = Object.keys(cast);
const hasCharacter = id => Object.hasOwn(cast, id);
const image = (id, state) => id === 'mori' ? `./assets/hamster-${state}.webp` : `./assets/cast/${id}-${state}.webp`;
const texturesFor = id => id === 'mori' ? states : ['neutral', 'happy'];
export const CAST_ASSETS = characterIds.flatMap(id => texturesFor(id).map(state => image(id, state).slice(2)));

export function chooseCast(gameId, random = Math.random) {
  const pool = [...characterIds];
  return Array.from({ length: gameId === 'hearts' ? 3 : 1 }, () => pool.splice(Math.floor(random() * pool.length), 1)[0]);
}

const characterAt = (game, seat) => hasCharacter(game.cast?.[seat - 1]) ? game.cast[seat - 1] : 'mori';
export const characterName = (game, seat) => cast[characterAt(game, seat)];

export function hamsterMood(game, who = 1) {
  if (game.done) {
    if (game.id === 'hearts') return game.scores[who] === Math.min(...game.scores) ? 'happy' : 'sad';
    return game.outcome === 'loss' ? 'happy' : game.outcome === 'win' ? 'sad' : 'neutral';
  }
  return game.turn === who ? 'thinking' : 'neutral';
}

export function hamsterSeat(game, who = 1, compact = false) {
  const mood = hamsterMood(game, who), id = characterAt(game, who);
  const textures = texturesFor(id);
  return `<div class="hamster-seat ${compact ? 'hamster-compact' : ''}" data-character="${id}" data-character-seat="${who}" data-mood="${mood}" data-base-mood="${mood}" data-pose="idle" style="--seat-index:${who}"><span class="hamster-shadow" aria-hidden="true"></span><div class="hamster-rig hamster-body" aria-hidden="true"><div class="hamster-textures">${textures.map(state => `<img class="hamster-texture texture-${state}" src="${image(id, state)}" alt="" draggable="false" decoding="async">`).join('')}</div></div></div>`;
}

export function createHamsterDirector({ enabled, canIdle }) {
  const timers = new Set();
  let idleTimer;
  const seats = () => [...document.querySelectorAll('[data-character-seat]')];
  const later = (fn, ms) => {
    const timer = setTimeout(() => { timers.delete(timer); fn(); }, ms);
    timers.add(timer);
  };
  const cancel = () => {
    clearTimeout(idleTimer); idleTimer = undefined;
    timers.forEach(clearTimeout); timers.clear();
    for (const seat of seats()) reset(seat);
  };
  const reset = seat => { seat.dataset.mood = seat.dataset.baseMood; seat.dataset.pose = 'idle'; };
  const schedule = () => {
    if (idleTimer !== undefined || !enabled() || document.hidden || !canIdle() || !seats().length) return;
    idleTimer = setTimeout(() => {
      idleTimer = undefined;
      if (!enabled() || document.hidden || !canIdle()) { schedule(); return; }
      const available = seats().filter(seat => seat.dataset.pose === 'idle');
      if (available.length) {
        const seat = available[Math.floor(Math.random() * available.length)];
        seat.dataset.pose = 'tease';
        seat.dataset.mood = 'happy';
        later(() => { if (seat.isConnected && seat.dataset.pose === 'tease') reset(seat); }, 1450);
      }
      schedule();
    }, 3800 + Math.random() * 3600);
  };
  const begin = () => cancel();
  const event = (effect, game) => {
    const actor = effect.from.match(/^hand:(\d+)$/)?.[1];
    const recipient = effect.to.match(/^capture:(\d+)$/)?.[1];
    if (actor && actor !== '0') {
      const seat = document.querySelector(`[data-character-seat="${actor}"]`);
      if (seat) { seat.dataset.mood = 'thinking'; seat.dataset.pose = enabled() ? 'play' : 'idle'; }
    }
    if (effect.kind === 'collect' && recipient !== undefined) {
      const penalty = game?.id === 'hearts' && effect.cards.some(c => c.s === 1 || c.s === 0 && c.r === 12);
      for (const seat of seats()) {
        const own = seat.dataset.characterSeat === recipient;
        const pleased = penalty ? !own : own;
        seat.dataset.mood = pleased ? 'happy' : 'sad'; seat.dataset.pose = enabled() ? pleased ? 'pleased' : 'rueful' : 'idle';
      }
    }
  };
  const react = (notices, game) => {
    if (!notices.length || document.hidden) return;
    const last = notices.at(-1);
    for (const seat of seats()) {
      const gained = String(last.who) === seat.dataset.characterSeat;
      const pleased = last.tone === 'penalty' ? !gained : gained;
      seat.dataset.mood = game.done ? hamsterMood(game, Number(seat.dataset.characterSeat)) : pleased ? 'happy' : 'sad';
      seat.dataset.pose = enabled() ? pleased ? 'pleased' : 'rueful' : 'idle';
      later(() => { if (seat.isConnected) reset(seat); }, 2300);
    }
  };
  return { cancel, begin, event, react, schedule };
}
