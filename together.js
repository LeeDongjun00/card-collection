import qrcode from './vendor/qrcode.mjs';
import { GAMES } from './games.js';
import { DUEL_GAMES } from './duel.js';
import { coverArt, avatarArt } from './visuals.js';
import { RoomClient } from './room-client.js';

const escape = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export class TogetherUI {
  constructor({ profile, showModal, toast, onGame, onLobby, onConnection, cancelMotion }) {
    Object.assign(this, { profile, showModal, toast, onGame, onLobby, onConnection, cancelMotion });
    this.client = null; this.state = null; this.loading = false; this.choice = 'onecard'; this.leaveTarget = '#library';
  }
  get session() { return !!this.client?.info; }
  get active() { return !!this.client?.active; }
  get seat() { return this.client?.seat || 0; }
  get peerOnline() { return this.seat ? this.state?.hostOnline : this.state?.guestOnline; }
  get canAct() {
    const g = this.state?.game;
    if (!g || g.done || !this.active || this.client.busy || !this.peerOnline || this.state.paused.some(Boolean)) return false;
    if (['poker', 'badugi', 'seotda'].includes(g.id) || g.id === 'speed' && g.phase === 'ready') return !g.ready[0];
    return g.id === 'speed' || g.turn === 0;
  }
  connectionText() {
    const state = this.client?.connection;
    if (state === 'closed') return '방이 종료되었습니다';
    if (state === 'reconnecting' || state === 'connecting') return '연결을 다시 확인하는 중';
    if (!this.state?.players?.[1]) return '상대 입장 대기';
    if (!this.peerOnline) return '상대 연결 대기';
    return '함께 플레이';
  }
  updateConnection() {
    document.querySelectorAll('.room-link-state').forEach(node => { node.textContent = this.connectionText(); node.dataset.online = String(this.active && !!this.peerOnline); });
    this.onConnection?.();
  }
  makeClient() {
    this.client = new RoomClient({ profile: this.profile(),
      onUpdate: async snapshot => {
        const previous = this.state; this.state = snapshot;
        if (snapshot.game) await this.onGame(snapshot, previous);
        else { this.onLobby(); this.render(); }
        this.updateConnection();
      }, onError: text => { this.toast(text); this.updateConnection(); }, onConnection: () => this.updateConnection(),
    });
    return this.client;
  }
  async host() {
    if (this.loading || this.session) return;
    this.loading = true; this.makeClient(); location.hash = 'room'; this.render();
    try { await this.client.host(this.choice); } catch (e) { this.toast(e.message); this.client = null; }
    this.loading = false; this.render();
  }
  async join(invite) {
    if (this.loading) return;
    this.loading = true; this.makeClient(); location.hash = 'room'; this.render();
    try { await this.client.join(invite); } catch (e) { this.toast(e.message); this.client = null; }
    this.loading = false;
    if (!this.state?.game) this.render();
  }
  async restore() {
    if (this.session || this.loading) return;
    this.loading = true; this.makeClient(); this.render();
    const restored = await this.client.restore();
    if (!restored) this.client = null;
    this.loading = false;
    if (!this.state?.game) this.render();
  }
  qr() {
    const qr = qrcode(0, 'M'); qr.addData(this.client.info.url); qr.make();
    return '<div class="invite-qr" role="img" aria-label="함께하기 초대 QR" data-invite-url="' + escape(this.client.info.url) + '">' + qr.createSvgTag(5, 20) + '</div>';
  }
  options(value) { return DUEL_GAMES.map(g => `<option value="${g.id}" ${g.id === value ? 'selected' : ''}>${g.name}</option>`).join(''); }
  render() {
    if (this.state?.game) return;
    const main = document.querySelector('#main'); main.className = 'together-main';
    const active = this.session, gameId = this.state?.gameId || this.choice;
    const info = GAMES.find(g => g.id === gameId), own = this.profile();
    const person = (p, label) => '<div class="room-person ' + (!p ? 'empty' : '') + '"><span class="room-person-avatar">' + (p ? avatarArt(p.avatar) : '<span>+</span>') + '</span><div><b>' + escape(p?.name || '입장 대기') + '</b><span>' + label + '</span></div></div>';
    main.innerHTML = '<div class="together-heading"><a href="#library" class="back-link">‹ 라이브러리</a><h1>함께하기</h1>' + (active ? '<button class="secondary-button" data-action="room-leave">방 나가기</button>' : '') + '</div>' +
      (this.loading && !active ? '<div class="room-loading" role="status">방을 연결하는 중</div>' : active ?
        '<section class="room-lobby"><div class="room-invitation">' + (this.seat === 0 ? this.qr() + '<h2>QR로 초대하세요</h2><p>같은 Wi-Fi에서 카메라로 읽으면 참여합니다.</p><button class="table-text-button" data-action="room-copy">초대 링크 복사</button>' : '<div class="guest-room-art">' + coverArt(gameId) + '</div><h2>' + info.name + '</h2>') + '</div><div class="room-lobby-controls"><div class="room-people">' + person(this.state?.players?.[this.seat] || own, '나') + person(this.state?.players?.[1 - this.seat], '상대') + '</div>' + (this.seat === 0 ? '<label class="room-game-choice">게임<select id="room-game">' + this.options(gameId) + '</select></label>' : '<p class="room-waiting">방장이 시작하면 함께 플레이합니다.</p>') + '<div class="room-rule-note">' + (gameId === 'hearts' ? '2인 참여 · 나머지 두 자리는 자동 상대' : gameId === 'blackjack' ? '21점 대결 · 양쪽 모두 히트·스탠드 선택' : '') + '</div><p class="room-link-state" role="status">' + this.connectionText() + '</p>' + (this.seat === 0 ? '<button class="primary-button room-start" data-action="room-start" ' + (!this.state?.players?.[1] || !this.peerOnline ? 'disabled' : '') + '>함께 시작</button>' : '') + '</div></section>' :
        '<section class="together-create"><div class="together-cover">' + coverArt(gameId) + '</div><div class="together-create-controls"><h2>옆 사람과 한 판</h2><p>같은 Wi-Fi에서 QR로 참여하세요.</p><label class="room-game-choice">게임<select id="room-game">' + this.options(gameId) + '</select></label><div class="room-rule-note">' + (gameId === 'hearts' ? '2인 참여 · 나머지 두 자리는 자동 상대' : gameId === 'blackjack' ? '21점 대결 · 양쪽 모두 직접 선택' : '') + '</div><button class="primary-button" data-action="start-room">방 만들기</button></div></section>');
  }
  choose(id) {
    this.choice = id;
    if (this.active) this.send('select-game', id); else this.render();
  }
  send(action, value, cardId) {
    if (this.client?.send(action, value, cardId)) { this.onConnection?.(); return true; }
    return false;
  }
  setPaused(value) {
    if (this.state?.game?.id !== 'speed' || !this.active) return;
    this.client.pauseWanted = value;
    if (!this.client.busy && this.state.paused[this.seat] !== value) this.send('pause', value);
  }
  confirmLeave(target = '#library') {
    if (!this.active) { void this.leave(target); return; }
    this.leaveTarget = target; this.cancelMotion();
    this.showModal('방을 나갈까요?', '<p class="modal-subtitle">함께 진행 중인 방이 종료됩니다.</p><div class="modal-actions"><button class="secondary-button" data-action="close-modal">계속 플레이</button><button class="primary-button" data-action="room-confirm-leave">방 나가기</button></div>');
  }
  async leave(target = '#library') {
    this.cancelMotion(); const current = this.client;
    this.client = null; this.state = null; this.loading = false;
    document.querySelector('#modal').close(); location.hash = target;
    if (current?.info) await current.close();
  }
  handleAction(action) {
    if (action === 'start-room') void this.host();
    else if (action === 'room-start') this.send('start-game');
    else if (action === 'room-leave') this.confirmLeave();
    else if (action === 'room-confirm-leave') void this.leave(this.leaveTarget);
    else if (action === 'room-rematch') this.send('rematch');
    else if (action === 'room-copy') {
      const url = this.client?.info?.url;
      if (url) {
        if (navigator.clipboard?.writeText) navigator.clipboard.writeText(url).then(() => this.toast('초대 링크를 복사했습니다.')).catch(() => this.showLink(url));
        else this.showLink(url);
      }
    } else return false;
    return true;
  }
  showLink(url) { this.showModal('초대 링크', '<input class="invite-link" readonly aria-label="초대 링크" value="' + escape(url) + '"><p class="modal-subtitle">주소를 길게 눌러 복사하세요.</p>'); }
}
