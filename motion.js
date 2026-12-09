const rectOf = node => {
  const r = node?.getBoundingClientRect();
  if (!r?.width || !r?.height) return null;
  if (node.classList.contains('playing-card')) {
    const w = node.offsetWidth, h = node.offsetHeight;
    return { x: r.x + (r.width - w) / 2, y: r.y + (r.height - h) / 2, w, h };
  }
  return { x: r.x, y: r.y, w: r.width, h: r.height };
};
const center = r => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });

export function createCardMotion({ enabled, renderCard, beat, onStart = () => {}, onRest = () => {}, onEvent = () => {} }) {
  let epoch = 0, locked = false, layer = null;
  const animations = new Set(), hidden = new Set();
  const active = () => enabled() && typeof Element.prototype.animate === 'function' && !document.hidden;
  const capture = () => {
    const cards = new Map(), zones = new Map();
    if (!active()) return { cards, zones, table: null };
    const table = document.querySelector('.game-table');
    table?.querySelectorAll('[data-motion-zone]').forEach(node => {
      const rect = rectOf(node);
      if (rect && !zones.has(node.dataset.motionZone)) zones.set(node.dataset.motionZone, { rect, node });
    });
    table?.querySelectorAll('.playing-card[data-card-id]').forEach(node => {
      const rect = rectOf(node);
      if (rect) cards.set(node.dataset.cardId, { rect, node, face: node.dataset.cardFace, zone: node.closest('[data-motion-zone]')?.dataset.motionZone });
    });
    return { cards, zones, table: rectOf(table) };
  };
  const animate = (node, frames, options = {}) => {
    if (!node?.isConnected) return Promise.resolve();
    const animation = node.animate(frames, { duration: 280, easing: 'cubic-bezier(.2,.75,.25,1)', ...options });
    animations.add(animation);
    let timer;
    const deadline = new Promise(resolve => { timer = setTimeout(() => { animation.cancel(); resolve(); }, (options.duration || 280) + (options.delay || 0) + 350); });
    return Promise.race([animation.finished.catch(() => {}), deadline]).finally(() => { clearTimeout(timer); animations.delete(animation); });
  };
  const mask = node => { hidden.add(node); node.style.visibility = 'hidden'; };
  const clean = () => {
    animations.forEach(a => a.cancel()); animations.clear();
    hidden.forEach(node => { node.style.visibility = ''; }); hidden.clear();
    layer?.remove(); layer = null;
    document.querySelector('[data-motion-busy]')?.removeAttribute('data-motion-busy');
    document.querySelector('.game-status')?.classList.remove('motion-pending');
    document.querySelector('.game-table')?.removeAttribute('data-actor');
    onRest();
    locked = false;
  };
  const cancel = () => { epoch++; clean(); };
  const start = () => {
    cancel(); locked = true;
    document.querySelector('.game-main')?.setAttribute('data-motion-busy', 'true');
    onStart();
    layer = document.createElement('div'); layer.className = 'card-motion-layer'; layer.setAttribute('aria-hidden', 'true');
    layer.inert = true;
    document.body.append(layer);
    return epoch;
  };
  const pulse = node => animate(node, [
    { boxShadow: '0 0 0 0 rgba(240,106,85,.65)' },
    { boxShadow: '0 0 0 5px rgba(240,106,85,.18)', offset: .45 },
    { boxShadow: '0 0 0 8px rgba(240,106,85,0)' },
  ], { duration: 500 });
  const reflow = (before, after, excluded = new Set()) => {
    after.cards.forEach((entry, id) => {
      if (excluded.has(id)) return;
      const old = before.cards.get(id);
      if (!old) return;
      const dx = old.rect.x - entry.rect.x, dy = old.rect.y - entry.rect.y;
      const base = getComputedStyle(entry.node).transform;
      if (Math.abs(dx) + Math.abs(dy) > 1) {
        animate(entry.node, [
          { transform: `translate(${dx}px,${dy}px) ${base === 'none' ? '' : base}` },
          { transform: base },
        ], { duration: 270 });
      }
    });
  };
  const makeGhost = (card, rect, face = 'front') => {
    const node = document.createElement('div');
    node.className = 'card-flight';
    node.innerHTML = `<div class="card-flight-inner"><div class="card-flight-front">${renderCard(card)}</div><div class="card-flight-back">${renderCard(card, { back: true })}</div></div>`;
    const inner = node.firstElementChild;
    node.style.cssText = `left:${rect.x}px;top:${rect.y}px;width:${rect.w}px;height:${rect.h}px;--cw:${rect.w}px;--ch:${rect.h}px`;
    inner.style.transform = face === 'back' ? 'rotateY(180deg)' : 'rotateY(0deg)';
    layer.append(node);
    return { node, inner, rect: { ...rect }, face };
  };
  const flip = async (ghost, face, duration = 240) => {
    if (ghost.face === face) return;
    const from = ghost.face === 'back' ? 180 : 0, to = face === 'back' ? 180 : 0;
    ghost.inner.style.transform = `rotateY(${to}deg)`;
    ghost.face = face;
    await animate(ghost.inner, [{ transform: `rotateY(${from}deg)` }, { transform: `rotateY(${to}deg)` }], { duration });
  };
  const travel = async (ghost, target, { duration = 300, delay = 0, collect = false, angle = 0 } = {}) => {
    const old = ghost.rect, dx = target.x - old.x, dy = target.y - old.y;
    const sx = target.w / old.w, sy = target.h / old.h;
    await animate(ghost.node, [
      { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
      { transform: `translate(${dx * .5}px,${dy * .5 - Math.min(24, Math.abs(dx) * .08 + 10)}px) rotate(${angle}deg) scale(1.05)`, opacity: 1, offset: .48 },
      { transform: `translate(${dx}px,${dy}px) rotate(0deg) scale(${collect ? sx * .6 : sx},${collect ? sy * .6 : sy})`, opacity: collect ? 0 : 1 },
    ], { duration, delay, fill: 'backwards' });
    ghost.rect = { ...target };
    Object.assign(ghost.node.style, { left: `${target.x}px`, top: `${target.y}px`, width: `${target.w}px`, height: `${target.h}px` });
    ghost.node.style.setProperty('--cw', `${target.w}px`); ghost.node.style.setProperty('--ch', `${target.h}px`);
  };
  const anchor = (zone, after, before, size) => {
    const fallback = zone.startsWith('capture:') ? zone.replace('capture:', 'hand:') : zone;
    const known = after.zones.get(zone) || before.zones.get(zone) || after.zones.get(fallback) || before.zones.get(fallback);
    if (known) {
      const p = center(known.rect);
      if (zone === 'deck' && known.rect.w < 100) size = { w: known.rect.w, h: known.rect.h };
      return { x: p.x - size.w / 2, y: p.y - size.h / 2, ...size };
    }
    const table = after.table || before.table;
    const p = center(table || { x: 0, y: 0, w: innerWidth, h: innerHeight });
    if (zone === 'deck') { p.x = (table?.x || 0) + (table?.w || innerWidth) - size.w - 20; p.y = (table?.y || 0) + 44; }
    if (zone.startsWith('hand:') || zone.startsWith('capture:')) {
      const who = Number(zone.split(':')[1]);
      p.y = who ? (table?.y || 0) + 40 : (table?.y || 0) + (table?.h || 500) - 45;
    }
    if (zone.startsWith('trick:')) p.x += (Number(zone.split(':')[1]) - 1.5) * (size.w + 9);
    return { x: p.x - size.w / 2, y: p.y - size.h / 2, ...size };
  };
  const transition = async (before, effects = [], game) => {
    if (!active()) return;
    const after = capture();
    if (!after.table) return;
    const events = effects.filter(e => e.cards.length);
    const ids = new Set(events.flatMap(e => e.cards.map(c => c.id)));
    const token = start();
    const ghosts = new Map(), revealed = new Set();
    const data = new Map(events.flatMap(e => e.cards).map(c => [c.id, c]));
    ids.forEach(id => {
      const entry = after.cards.get(id); if (entry) mask(entry.node);
      const old = before.cards.get(id);
      if (old) ghosts.set(id, makeGhost(data.get(id), old.rect, old.face));
    });
    reflow(before, after, ids);
    document.querySelector('.game-status')?.classList.add('motion-pending');
    const speed = game.id === 'speed' ? .55 : Math.max(.65, Math.min(1, 7 / Math.max(1, events.length)));
    try {
      for (const event of events) {
        if (token !== epoch) return;
        onEvent(event);
        const actor = event.from.startsWith('hand:') ? event.from.split(':')[1] : event.to.startsWith('capture:') ? event.to.split(':')[1] : null;
        if (actor !== null) document.querySelector('.game-table')?.setAttribute('data-actor', actor);
        if (event.kind === 'reveal') {
          revealed.add(event.to);
          await Promise.all(event.cards.map(c => {
            let ghost = ghosts.get(c.id);
            if (!ghost) { const old = before.cards.get(c.id) || after.cards.get(c.id); if (!old) return; ghost = makeGhost(c, old.rect, old.face); ghosts.set(c.id, ghost); }
            return flip(ghost, 'front', 310 * speed);
          }));
          beat('flip'); continue;
        }
        beat(event.kind === 'collect' ? 'collect' : event.from === 'deck' ? 'deal' : 'place');
        await Promise.all(event.cards.map(async (c, i) => {
          const old = before.cards.get(c.id), final = after.cards.get(c.id);
          const size = { w: old?.rect.w || final?.rect.w || 64, h: old?.rect.h || final?.rect.h || 94 };
          let ghost = ghosts.get(c.id);
          if (!ghost || !ghost.node.isConnected) {
            const from = old?.zone === event.from ? old.rect : anchor(event.from, after, before, size);
            const face = event.from === 'deck' || event.from.startsWith('hand:') && event.from !== 'hand:0' ? 'back' : 'front';
            ghost = makeGhost(c, from, face); ghosts.set(c.id, ghost);
          }
          let target = final?.zone === event.to && event.kind !== 'collect' ? final.rect : anchor(event.to, after, before, size);
          if (event.cards.length > 1 && final?.zone !== event.to) target = { ...target, x: target.x + (i - (event.cards.length - 1) / 2) * 11 };
          const face = event.kind === 'collect' || !event.to.startsWith('hand:') || event.to === 'hand:0' || revealed.has(event.to) ? 'front' : 'back';
          await Promise.all([
            travel(ghost, target, { duration: (event.kind === 'collect' ? 270 : 340) * speed, delay: i * 32 * speed, collect: event.kind === 'collect', angle: (i % 2 ? 1 : -1) * 7 }),
            flip(ghost, face, 260 * speed),
          ]);
          if (event.kind === 'collect') { ghost.node.remove(); ghosts.delete(c.id); }
        }));
        if (token !== epoch) return;
        pulse(after.zones.get(event.to)?.node);
      }
      const flips = [...after.cards].filter(([id, entry]) => {
        const face = ghosts.get(id)?.face || before.cards.get(id)?.face;
        return face && face !== entry.face;
      });
      for (const [id, entry] of flips) {
        if (token !== epoch) return;
        mask(entry.node);
        const ghost = ghosts.get(id) || makeGhost(null, entry.rect, before.cards.get(id).face);
        ghost.node.querySelector('.card-flight-front').innerHTML = entry.node.outerHTML;
        ghost.node.querySelector('.card-flight-front .playing-card').style.visibility = '';
        await flip(ghost, entry.face, 250 * speed);
      }
    } finally {
      if (token === epoch) {
        clean();
        ids.forEach(id => { const node = after.cards.get(id)?.node; if (node?.isConnected && !node.classList.contains('card-back')) pulse(node); });
        if (game.done) pulse(document.querySelector('.game-status'));
      }
    }
  };
  const intro = async () => {
    if (!active()) return;
    const after = capture(); if (!after.table) return;
    const token = start(), entries = [...after.cards.values()];
    entries.forEach(e => mask(e.node));
    const w = Math.max(53, Math.min(77, innerWidth * .17)), h = w * 1.44;
    const stage = { x: after.table.x + after.table.w / 2 - w / 2, y: Math.min(after.table.y + after.table.h * .36, innerHeight * .53) - h / 2, w, h };
    const pack = Array.from({ length: 8 }, (_, i) => makeGhost(null, { ...stage, x: stage.x + i * .6, y: stage.y - i * .7 }, 'back'));
    beat('shuffle');
    try {
      await Promise.all(pack.map((g, i) => animate(g.node, [
        { transform: 'translate(0,0) rotate(0deg)' },
        { transform: `translate(${i % 2 ? 48 : -48}px,${-i * 2}px) rotate(${i % 2 ? 16 : -16}deg)`, offset: .22 },
        { transform: 'translate(0,-6px) rotate(0deg)', offset: .46 },
        { transform: `translate(${i % 2 ? -44 : 44}px,${-i * 1.5}px) rotate(${i % 2 ? -12 : 12}deg)`, offset: .71 },
        { transform: 'translate(0,0) rotate(0deg)' },
      ], { duration: 800, delay: i * 9 })));
      if (token !== epoch) return;
      pack.forEach(g => g.node.remove());
      const sorted = entries.sort((a, b) => {
        const ar = a.zone?.startsWith('hand:') ? a.rect.x : a.rect.y;
        const br = b.zone?.startsWith('hand:') ? b.rect.x : b.rect.y;
        return ar - br;
      });
      await Promise.all(sorted.map(async (entry, i) => {
        const ghost = makeGhost(null, stage, 'back');
        ghost.node.querySelector('.card-flight-front').innerHTML = entry.node.outerHTML;
        ghost.node.querySelector('.card-flight-front .playing-card').style.visibility = '';
        await Promise.all([
          travel(ghost, entry.rect, { duration: 370, delay: i * Math.min(35, 600 / Math.max(1, entries.length)), angle: i % 2 ? 10 : -10 }),
          entry.face !== 'back' ? animate(ghost.inner, [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(0deg)' }], { duration: 260, delay: i * Math.min(35, 600 / Math.max(1, entries.length)) + 110, fill: 'forwards' }) : Promise.resolve(),
        ]);
        if (token !== epoch) return;
        entry.node.style.visibility = ''; hidden.delete(entry.node); ghost.node.remove();
        if (i % 4 === 0) beat('deal');
      }));
    } finally { if (token === epoch) clean(); }
  };
  const reject = nodes => {
    if (!active()) return;
    for (const node of nodes) {
      const base = getComputedStyle(node).transform;
      animate(node, [0, -6, 6, -4, 4, 0].map(x => ({ transform: `translateX(${x}px) ${base === 'none' ? '' : base}` })), { duration: 260 });
    }
  };
  return { get busy() { return locked; }, capture, transition, intro, cancel, reject };
}
