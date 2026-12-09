import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { DuelRoom } from './duel.js';

const token = () => randomBytes(18).toString('base64url');
export const cleanProfile = p => ({ name: String(p?.name || '플레이어').trim().slice(0, 16) || '플레이어', avatar: ['fox', 'raven', 'cat', 'hare'].includes(p?.avatar) ? p.avatar : 'fox' });
export const lanAddresses = () => Object.values(networkInterfaces()).flat().filter(n => n && n.family === 'IPv4' && !n.internal && /^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)).map(n => n.address);

export class RoomHub {
  constructor({ port, now = Date.now } = {}) { this.rooms = new Map(); this.port = port; this.now = now; }
  prune() {
    for (const [id, r] of this.rooms) if (this.now() - Math.max(...r.seen) > 60 * 60 * 1000 || r.core.closed) this.rooms.delete(id);
  }
  request(path, body, host) {
    this.prune();
    if (path === '/api/create') {
      if (this.rooms.size >= 32) throw new Error('방이 가득 찼습니다. 잠시 후 다시 시도하세요.');
      const invite = token(), tokens = [token(), null];
      const room = { core: new DuelRoom(cleanProfile(body.profile), body.gameId, this.now), tokens, seen: [this.now(), 0], url: '' };
      const ip = host.startsWith('127.') || host.startsWith('localhost') ? lanAddresses()[0] || '127.0.0.1' : host.split(':')[0];
      room.url = `http://${ip}:${this.port}/#join/${invite}`;
      this.rooms.set(invite, room);
      return { invite, token: tokens[0], url: room.url, seat: 0 };
    }
    const room = this.rooms.get(body.invite);
    if (!room || room.core.closed) throw new Error('종료되었거나 찾을 수 없는 방입니다.');
    if (path === '/api/join') {
      room.core.join(cleanProfile(body.profile)); room.tokens[1] = token(); room.seen[1] = this.now();
      return { invite: body.invite, token: room.tokens[1], url: room.url, seat: 1 };
    }
    const seat = room.tokens.findIndex(t => t && t === body.token);
    if (seat < 0) throw new Error('참여 권한이 없습니다. QR로 다시 참여하세요.');
    room.seen[seat] = this.now();
    if (path === '/api/close') {
      if (seat === 0) room.core.closed = true;
      else { room.core.closed = true; room.core.update(); }
      return { closed: true };
    }
    if (path === '/api/action') {
      if (this.now() - room.seen[1 - seat] > 10000) throw new Error('상대의 연결을 기다리고 있습니다.');
      return room.core.command(seat, body.command || {});
    }
    if (path !== '/api/poll') throw new Error('알 수 없는 요청입니다.');
    return { ...room.core.poll(seat, Number(body.revision ?? -1), body.compact === true), hostOnline: this.now() - room.seen[0] < 10000, guestOnline: !!room.tokens[1] && this.now() - room.seen[1] < 10000 };
  }
}
