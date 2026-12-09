import { DuelRoom } from './duel.js';

const keyFor = invite => 'card-club-room-' + invite;
const requestId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);

export class RoomClient {
  constructor({ profile, onUpdate, onError, onConnection }) {
    this.profile = profile; this.onUpdate = onUpdate; this.onError = onError; this.onConnection = onConnection;
    this.info = null; this.core = null; this.snapshot = null; this.pending = null;
    this.revision = -1; this.active = false; this.running = false; this.timer = null; this.lastContact = 0; this.connection = '';
    this.publishedRevision = -1; this.publishedSince = -1;
  }
  async api(path, body = {}) {
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 4500);
    try {
      const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...this.info, ...body }), signal: controller.signal });
      const data = await response.json();
      if (!response.ok || data.error && !data.id) throw new Error(data.error || '연결을 확인해 주세요.');
      return data;
    } finally { clearTimeout(timer); }
  }
  async host(gameId) {
    if (window.CardRoom) {
      this.info = JSON.parse(window.CardRoom.open(JSON.stringify({ profile: this.profile, gameId })));
      if (this.info.error) throw new Error(this.info.error);
      this.core = new DuelRoom(this.profile, gameId);
    } else this.info = await this.api('/api/create', { profile: this.profile, gameId });
    this.activate(); return this.info;
  }
  async join(invite) {
    let stored;
    try { stored = JSON.parse(sessionStorage.getItem(keyFor(invite)) || 'null'); } catch {}
    this.info = stored?.invite === invite ? stored : await this.api('/api/join', { invite, profile: this.profile });
    this.activate(); return this.info;
  }
  activate() {
    this.active = true; this.lastContact = Date.now();
    try { sessionStorage.setItem(keyFor(this.info.invite), JSON.stringify(this.info)); sessionStorage.setItem('card-club-current-room', JSON.stringify(this.info)); } catch {}
    this.loop();
  }
  async restore() {
    let stored;
    try { stored = JSON.parse(sessionStorage.getItem('card-club-current-room') || 'null'); } catch {}
    if (!stored?.invite) return false;
    if (window.CardRoom && stored.seat === 0) { window.CardRoom.close(stored.token); sessionStorage.removeItem('card-club-current-room'); return false; }
    this.info = stored;
    try { await this.api('/api/poll', { revision: -1 }); } catch { this.info = null; return false; }
    this.activate(); return true;
  }
  get seat() { return this.info?.seat ?? 0; }
  get busy() { return !!this.pending; }
  connected(value) {
    if (this.connection === value) return;
    this.connection = value; this.onConnection?.(value);
  }
  async loop() {
    if (!this.active || this.running) return;
    clearTimeout(this.timer); this.running = true;
    try {
      let next;
      if (this.core) {
        const transport = JSON.parse(window.CardRoom.drain(this.info.token));
        if (transport.error) throw new Error(transport.error);
        if (transport.guest && !this.core.players[1]) this.core.join(transport.guest);
        for (const command of transport.commands) this.core.command(1, command);
        if (this.pending) {
          if (this.core.players[1] && !transport.guestOnline) throw new Error('상대의 연결을 기다리고 있습니다.');
          this.core.command(0, this.pending);
        }
        if (transport.guest && (this.publishedRevision !== this.core.revision || this.publishedSince !== transport.guestRevision)) {
          window.CardRoom.publish(this.info.token, JSON.stringify(this.core.snapshot(1, transport.guestRevision)));
          this.publishedRevision = this.core.revision;
          this.publishedSince = transport.guestRevision;
        }
        next = { ...this.core.poll(0, this.revision, true), hostOnline: true, guestOnline: transport.guestOnline };
      } else {
        if (this.pending && !this.pending.sent) {
          const pending = this.pending;
          await this.api('/api/action', { command: pending });
          if (!this.active) return;
          if (this.pending === pending) pending.sent = true;
        }
        next = await this.api('/api/poll', { revision: this.revision, compact: true });
      }
      if (!this.active) return;
      this.lastContact = Date.now();
      if (!next.waiting) {
        if (next.unchanged) {
          if (!this.snapshot || next.revision !== this.revision) { this.revision = -1; return; }
          const { revision, hostOnline, guestOnline, closed } = next;
          next = { ...this.snapshot, revision, hostOnline, guestOnline, closed: closed ?? this.snapshot.closed, effects: [] };
        }
        const ack = this.pending && next.acks?.find(a => a.id === this.pending.id);
        if (ack) { if (ack.error) this.onError(ack.error); this.pending = null; }
        const peerOnline = this.seat ? next.hostOnline : next.guestOnline;
        this.connected(!next.players?.[1] ? 'waiting' : peerOnline ? 'connected' : 'reconnecting');
        if (next.closed) throw new Error('상대가 방을 나갔습니다.');
        const changed = next.revision !== this.revision || next.hostOnline !== this.snapshot?.hostOnline || next.guestOnline !== this.snapshot?.guestOnline;
        this.snapshot = next;
        if (changed) { this.revision = next.revision; await this.onUpdate(next); }
        if (!this.pending && next.game?.id === 'speed' && typeof this.pauseWanted === 'boolean' && next.paused[this.seat] !== this.pauseWanted) this.send('pause', this.pauseWanted);
      }
    } catch (e) {
      if (!this.active) return;
      const text = e.message || '연결을 확인해 주세요.';
      if (/종료|찾을 수 없는|권한|나갔/.test(text)) {
        this.active = false; this.pending = null; this.connected('closed'); this.onError(text);
      } else {
        if (this.pending) this.pending.sent = false;
        this.connected(Date.now() - this.lastContact > 5000 ? 'reconnecting' : 'connecting');
        if (this.pending && Date.now() - this.pending.created > 10000) { this.pending = null; this.onError('요청을 처리하지 못했습니다. 연결 후 다시 선택하세요.'); }
      }
    } finally {
      this.running = false;
      if (this.active) this.timer = setTimeout(() => this.loop(), this.core ? 180 : 300);
    }
  }
  send(action, value, cardId) {
    if (!this.active || this.pending) return false;
    this.pending = { id: requestId(), revision: this.revision, action, value, cardId, round: this.snapshot?.game?.round, dealCount: this.snapshot?.game?.hands[0].length, created: Date.now() };
    this.loop(); return true;
  }
  async close() {
    this.active = false; clearTimeout(this.timer);
    try { sessionStorage.removeItem(keyFor(this.info.invite)); sessionStorage.removeItem('card-club-current-room'); } catch {}
    try {
      if (this.core) window.CardRoom.close(this.info.token);
      else await this.api('/api/close');
    } catch {}
    this.info = null; this.pending = null;
  }
}
