import test from 'node:test';
import assert from 'node:assert/strict';
import { RoomHub } from '../room-server.mjs';

const profile = { name: '테스트', avatar: 'fox' };

test('compact polls preserve presence and send state only when the revision changes', () => {
  let clock = 100000;
  const hub = new RoomHub({ port: 5174, now: () => clock });
  const host = hub.request('/api/create', { profile }, 'localhost');
  const guest = hub.request('/api/join', { invite: host.invite, profile }, 'localhost');
  hub.request('/api/action', { ...host, command: { id: 'start', action: 'start-game' } }, '');
  const full = hub.request('/api/poll', guest, '');
  const options = { ...guest, revision: full.revision, compact: true };
  const idle = hub.request('/api/poll', options, '');
  assert.deepEqual(idle, { revision: full.revision, unchanged: true, closed: false, hostOnline: true, guestOnline: true });
  assert.ok(hub.request('/api/poll', { ...options, compact: false }, '').game);
  clock += 11000;
  assert.equal(hub.request('/api/poll', options, '').hostOnline, false);
  hub.request('/api/action', { ...host, command: { id: 'draw', action: 'draw', revision: full.revision } }, '');
  const changed = hub.request('/api/poll', options, '');
  assert.ok(changed.revision > full.revision);
  assert.equal(changed.game.turn, 0);
  assert.ok(changed.effects.length);
});
test('invitation grants one guest seat and credentials cannot be reused for another room', () => {
  const hub = new RoomHub({ port: 5174 });
  const host = hub.request('/api/create', { profile }, '127.0.0.1:5174');
  const guest = hub.request('/api/join', { invite: host.invite, profile }, '127.0.0.1:5174');
  assert.notEqual(host.token, guest.token);
  assert.ok(!host.url.includes(host.token));
  assert.throws(() => hub.request('/api/join', { invite: host.invite, profile }, ''), /이미/);
  assert.throws(() => hub.request('/api/poll', { invite: host.invite, token: 'wrong' }, ''), /권한/);
  const second = hub.request('/api/create', { profile }, '127.0.0.1:5174');
  assert.throws(() => hub.request('/api/poll', { invite: second.invite, token: guest.token }, ''), /권한/);
});

test('peer disconnect blocks actions, valid credentials reconnect, leaving ends the room', () => {
  let clock = 100000;
  const hub = new RoomHub({ port: 5174, now: () => clock });
  const host = hub.request('/api/create', { profile }, 'localhost');
  const guest = hub.request('/api/join', { invite: host.invite, profile }, 'localhost');
  clock += 11000;
  assert.equal(hub.request('/api/poll', host, '').guestOnline, false);
  assert.throws(() => hub.request('/api/action', { ...host, command: { id: 'start', action: 'start-game' } }, ''), /연결/);
  hub.request('/api/poll', guest, '');
  assert.equal(hub.request('/api/action', { ...host, command: { id: 'start', action: 'start-game' } }, '').error, '');
  const state = hub.request('/api/poll', guest, '');
  assert.equal(state.game.network, true);
  hub.request('/api/close', host, '');
  assert.throws(() => hub.request('/api/poll', guest, ''), /종료/);
});
