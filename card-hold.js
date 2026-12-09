export function createCardHold({ canStart, targetsFor, onDrop, onReject, motionEnabled }) {
  let hold = null, returning = null, blockedClick = null;

  function draw(state) {
    const dx = state.x - state.startX, dy = state.y - state.startY;
    const tilt = motionEnabled() ? Math.max(-5, Math.min(5, dx * .026)) : 0;
    state.transform = `translate3d(${dx}px, ${dy - 10}px, 0) rotate(${tilt}deg) scale(1.10)`;
    state.card.style.transform = state.transform;
    const hovered = state.targets.find(({ rect }) => state.x >= rect.left && state.x <= rect.right && state.y >= rect.top && state.y <= rect.bottom);
    for (const target of state.targets) target.marker.classList.toggle('over', target === hovered);
    state.card.classList.toggle('hold-blocked', state.source.getAttribute('aria-disabled') === 'true' || hovered?.allowed === false);
    return hovered;
  }

  function cancelReturn() {
    if (!returning) return;
    const { state, animation } = returning;
    returning = null;
    animation.cancel();
    state.source.classList.remove('hold-origin');
    state.layer.remove();
  }

  function lift(state) {
    if (state.lifted) return;
    state.lifted = true;
    document.body.append(state.layer);
    state.source.classList.add('hold-origin');
    draw(state);
  }

  function finish(event, cancelled = false, immediately = false) {
    if (!hold || event && event.pointerId !== hold.pointerId) return;
    const state = hold;
    hold = null;
    clearTimeout(state.liftTimer);
    cancelAnimationFrame(state.frame);
    if (!cancelled && state.moved) lift(state);
    const drop = !cancelled && state.moved ? draw(state) : null;
    const didHold = state.moved || performance.now() - state.started > 190;
    if (didHold || cancelled) blockedClick = { x: state.x, y: state.y, until: performance.now() + 400 };
    for (const target of state.targets) target.marker.remove();
    if (drop?.allowed && canStart(state.source)) {
      const rect = state.card.getBoundingClientRect();
      state.layer.remove();
      state.source.classList.remove('hold-origin');
      onDrop(state.source, drop, rect);
    } else if (didHold && state.lifted && !immediately && motionEnabled() && state.source.isConnected) {
      const animation = state.card.animate([{ transform: state.transform }, { transform: state.rest }], { duration: 160, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'forwards' });
      returning = { state, animation };
      animation.finished.catch(() => {}).then(() => {
        if (returning?.animation !== animation) return;
        cancelReturn();
        if (!cancelled && drop && !drop.allowed && state.source.isConnected) onReject(state.source);
      });
    } else {
      state.layer.remove();
      state.source.classList.remove('hold-origin');
      if (!cancelled && drop && !drop.allowed) onReject(state.source);
    }
  }

  document.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || hold) return;
    blockedClick = null;
    cancelReturn();
    const source = event.target.closest('.own-hand button[data-action=play-card], .own-hand button[data-action=select-card]');
    if (!source || !canStart(source)) return;
    const rect = source.getBoundingClientRect();
    const w = source.offsetWidth, h = source.offsetHeight;
    const layer = document.createElement('div');
    layer.className = 'card-hold-layer';
    layer.inert = true;
    layer.setAttribute('aria-hidden', 'true');
    const card = source.cloneNode(true);
    card.className = source.className.replace(/\b(chosen|card-commit|card-rejected|is-unavailable)\b/g, '').trim() + ' held-playing-card';
    card.removeAttribute('data-action');
    card.style.left = `${rect.left + (rect.width - w) / 2}px`;
    card.style.top = `${rect.top + (rect.height - h) / 2}px`;
    card.style.setProperty('--cw', `${w}px`);
    card.style.setProperty('--ch', `${h}px`);
    const targets = targetsFor(source).map(target => {
      const r = target.node.getBoundingClientRect(), pad = target.lane === undefined ? 10 : 12;
      const side = target.lane === undefined ? pad : 5;
      const bounds = { left: r.left - side, right: r.right + side, top: r.top - pad, bottom: r.bottom + pad };
      const marker = document.createElement('div');
      marker.className = `card-hold-target${target.allowed ? '' : ' hold-blocked'}`;
      marker.style.cssText = `left:${bounds.left}px;top:${bounds.top}px;width:${bounds.right - bounds.left}px;height:${bounds.bottom - bounds.top}px`;
      marker.textContent = target.allowed ? '여기에 놓기' : '';
      layer.append(marker);
      return { ...target, rect: bounds, marker };
    });
    layer.append(card);
    source.setPointerCapture(event.pointerId);
    hold = { source, layer, card, targets, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY,
      x: event.clientX, y: event.clientY, started: performance.now(), moved: false,
      rest: getComputedStyle(source).transform };
    const state = hold;
    state.liftTimer = setTimeout(() => { if (hold === state) lift(state); }, 100);
  });
  document.addEventListener('pointermove', event => {
    if (!hold || event.pointerId !== hold.pointerId) return;
    hold.x = event.clientX; hold.y = event.clientY;
    hold.moved ||= Math.hypot(hold.x - hold.startX, hold.y - hold.startY) >= 8;
    if (hold.moved) lift(hold);
    if (hold.lifted && !hold.frame) hold.frame = requestAnimationFrame(() => { if (hold) { hold.frame = 0; draw(hold); } });
  });
  document.addEventListener('pointerup', event => {
    if (hold?.pointerId === event.pointerId) {
      hold.x = event.clientX; hold.y = event.clientY;
      hold.moved ||= Math.hypot(hold.x - hold.startX, hold.y - hold.startY) >= 8;
    }
    finish(event);
  });
  document.addEventListener('pointercancel', event => finish(event, true));
  document.addEventListener('lostpointercapture', event => finish(event, true));
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && hold) finish(null, true); });
  window.addEventListener('blur', () => finish(null, true, true));

  return {
    get busy() { return !!hold; },
    cancel() { finish(null, true, true); cancelReturn(); },
    suppressesClick(event) {
      if (!event.detail || !blockedClick || performance.now() > blockedClick.until) return false;
      const suppress = Math.hypot(event.clientX - blockedClick.x, event.clientY - blockedClick.y) < 12;
      blockedClick = null;
      return suppress;
    },
  };
}
