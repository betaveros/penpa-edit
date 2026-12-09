#!/usr/bin/env node
// The editor's server: the static files, plus live rooms.
// No dependencies: `node relay/relay.js` (Node 18 or later), then open http://localhost:8080/.
//
// A room holds one board: the whole board as someone last sent it (a Penpa link, kept as
// text), and on top of it the latest value of every mark changed since. Later edits to the
// same mark replace earlier ones, so a room's size depends on the board, not on how long
// people have been editing. Nothing else about puzzles is known here.
//
//   GET  /room                Says "relay": how the page finds out it can offer rooms.
//   GET  /room/<id>/events    Server-sent events: first `event: state` with the room as it is
//                             ({seq, board: {id, link} | null, marks: [...]}), then each change as it
//                             is made; `event: members` carries how many are connected. With ?who=<name>
//                             the others are told (`event: at`, gone) when this connection ends.
//   POST /room/<id>           A change, as JSON:
//                               {t: "op", layer: "q"|"a", ops: [{prop, key, value?, color?} | {prop, list: true, value, color?}], …}
//                               {t: "board", id, link, …}    replaces the board and clears the marks
//                               {t: "at", who, x, y, name?, ping?} or {t: "at", who, gone: true}    where someone's pointer is over
//                                 the board: passed on at once as `event: at` and not kept
//                             Other fields are passed along untouched (the page uses them to know its own changes).
//
// Everything else is a file from STATIC_DIR. The files can equally be served by something else
// (nginx, a CDN) with only /room passed through to this.
//
// Settings (environment): PORT (8080), HOST (127.0.0.1: this machine only, for a proxy in front or local use;
// 0.0.0.0 to be reachable directly), STATIC_DIR (the folder above this file; "" serves no files),
// DATA_DIR (unset: rooms live in memory only), MAX_MESSAGE (1000000 bytes), MAX_MARKS (200000 per room),
// IDLE_DAYS (30).

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '127.0.0.1';
const DATA_DIR = process.env.DATA_DIR || '';
const MAX_MESSAGE = Number(process.env.MAX_MESSAGE) || 1e6;
const MAX_MARKS = Number(process.env.MAX_MARKS) || 2e5;
const STATIC_DIR = process.env.STATIC_DIR === undefined ? path.join(__dirname, '..') : process.env.STATIC_DIR && path.resolve(process.env.STATIC_DIR);
const IDLE_MS = (Number(process.env.IDLE_DAYS) || 30) * 864e5;
const ROOM = /^\/room\/([A-Za-z0-9_-]{8,64})(\/events)?$/;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' };

/** id → { seq, board: {id, link} | null, marks: Map<"layer prop key", [layer, op]>, clients: Set<res>, used, dirty } */
const rooms = new Map();
const fileOf = (id) => path.join(DATA_DIR, id + '.json');

function roomOf(id) {
  let room = rooms.get(id);
  if (!room) {
    room = { seq: 0, board: null, marks: new Map(), clients: new Set(), used: Date.now(), dirty: false };
    if (DATA_DIR) {
      try {
        const saved = JSON.parse(fs.readFileSync(fileOf(id), 'utf8'));
        room.seq = saved.seq; room.board = saved.board; room.marks = new Map(saved.marks);
      } catch { /* a new room */ }
    }
    rooms.set(id, room);
  }
  room.used = Date.now();
  return room;
}

const send = (res, text) => { try { res.write(text); } catch { /* the client has gone */ } };
const members = (room) => { for (const c of room.clients) send(c, `event: members\ndata: ${room.clients.size}\n\n`); };
const stateOf = (room) => JSON.stringify({ seq: room.seq, board: room.board, marks: [...room.marks.values()] });

const WHO = /^[A-Za-z0-9_-]{4,40}$/;
const at = (room, where) => { const line = `event: at\ndata: ${JSON.stringify(where)}\n\n`; for (const c of room.clients) send(c, line); };

function events(req, res, room, who) {
  res.writeHead(200, { ...CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  send(res, `event: state\ndata: ${stateOf(room)}\n\n`);
  room.clients.add(res);
  members(room);
  req.on('close', () => { room.clients.delete(res); members(room); if (WHO.test(who || '')) at(room, { who, gone: true }); });
}

const KEY = /^[0-9]+(,[0-9]+)*$/;
const NAME = /^[A-Za-z_]{1,40}$/;
/** Is this a change we understand? Shapes only; whether it makes sense as a puzzle is the page's business. */
function valid(msg) {
  if (!msg || typeof msg !== 'object') return false;
  if (msg.t === 'at') return WHO.test(msg.who) && (msg.gone === true || (Number.isFinite(msg.x) && Number.isFinite(msg.y))) && (msg.name === undefined || (typeof msg.name === 'string' && msg.name.length <= 48));
  if (msg.t === 'board') return typeof msg.id === 'string' && msg.id.length <= 40 && typeof msg.link === 'string';
  if (msg.t !== 'op' || (msg.layer !== 'q' && msg.layer !== 'a') || !Array.isArray(msg.ops) || msg.ops.length > 5000) return false;
  return msg.ops.every((op) => op && typeof op === 'object' && NAME.test(op.prop) && (op.list === true ? Array.isArray(op.value) : KEY.test(String(op.key))));
}

function post(req, res, room) {
  const chunks = [];
  let size = 0;
  req.on('data', (chunk) => {
    size += chunk.length;
    if (size > MAX_MESSAGE) { res.writeHead(413, CORS).end('too large'); req.destroy(); } else chunks.push(chunk);
  });
  req.on('end', () => {
    if (res.writableEnded) return;
    let msg = null;
    try { msg = JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { /* refused below */ }
    if (!valid(msg)) { res.writeHead(400, CORS).end('not a change'); return; }
    // A pointer's place is told to those here now and forgotten: it is not part of the room.
    if (msg.t === 'at') { at(room, msg.gone ? { who: msg.who, gone: true } : { who: msg.who, x: msg.x, y: msg.y, ...(msg.name ? { name: msg.name } : {}), ...(msg.ping === true ? { ping: true } : {}) }); res.writeHead(200, { ...CORS, 'Content-Type': 'text/plain' }).end('ok'); return; }
    if (msg.t === 'board') { room.board = { id: msg.id, link: msg.link }; room.marks.clear(); }
    else {
      for (const op of msg.ops) room.marks.set(`${msg.layer} ${op.prop} ${op.list ? '*' : op.key}`, [msg.layer, op]);
      if (room.marks.size > MAX_MARKS) { room.marks.clear(); res.writeHead(507, CORS).end('room is full'); return; }
    }
    msg.seq = ++room.seq;
    room.dirty = true;
    const line = `data: ${JSON.stringify(msg)}\n\n`; // JSON.stringify leaves no line breaks, so one message is one event
    for (const c of room.clients) send(c, line);
    res.writeHead(200, { ...CORS, 'Content-Type': 'text/plain' }).end(String(msg.seq));
  });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

/** A static file. Only known types, nothing hidden, nothing outside STATIC_DIR, and not this server's own folder. */
function file(pathname, req, res) {
  let name;
  try { name = decodeURIComponent(pathname); } catch { name = '\0'; }
  if (name.endsWith('/')) name += 'index.html';
  const full = path.join(STATIC_DIR, name), type = TYPES[path.extname(full)];
  const inside = STATIC_DIR && full.startsWith(STATIC_DIR + path.sep);
  if (!inside || !type || name.includes('\0') || name.split('/').some((part) => part.startsWith('.')) || full.startsWith(__dirname + path.sep)) {
    res.writeHead(404).end('not found'); return;
  }
  fs.readFile(full, (err, data) => {
    if (err) { res.writeHead(404).end('not found'); return; }
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://x'); } catch { res.writeHead(400).end('bad request'); return; }
  if (req.method === 'OPTIONS') { res.writeHead(204, CORS).end(); return; }
  if (url.pathname === '/room') { res.writeHead(200, { ...CORS, 'Content-Type': 'text/plain' }).end('relay'); return; }
  const m = ROOM.exec(url.pathname);
  if (m && m[2] && req.method === 'GET') events(req, res, roomOf(m[1]), url.searchParams.get('who'));
  else if (m && !m[2] && req.method === 'POST') post(req, res, roomOf(m[1]));
  else if (!url.pathname.startsWith('/room') && (req.method === 'GET' || req.method === 'HEAD')) file(url.pathname, req, res);
  else res.writeHead(404, CORS).end('not found');
}).listen(PORT, HOST, () => console.log(`relay listening on ${HOST}:${PORT}${DATA_DIR ? ', rooms kept in ' + DATA_DIR : ''}`));

// Keep connections open through proxies, write changed rooms to disk, forget idle ones.
setInterval(() => { for (const room of rooms.values()) for (const c of room.clients) send(c, ': keep\n\n'); }, 25000).unref();
setInterval(() => {
  for (const [id, room] of rooms) {
    if (DATA_DIR && room.dirty) {
      room.dirty = false;
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFile(fileOf(id), JSON.stringify({ seq: room.seq, board: room.board, marks: [...room.marks] }), () => {});
    }
    // An empty room leaves memory after ten minutes if it is on disk, or after IDLE_DAYS if it is not.
    if (!room.clients.size && !room.dirty && Date.now() - room.used > (DATA_DIR ? 6e5 : IDLE_MS)) rooms.delete(id);
  }
}, 5000).unref();
// Room files nobody has touched for IDLE_DAYS are removed.
if (DATA_DIR) setInterval(() => {
  fs.readdir(DATA_DIR, (err, names) => {
    for (const name of err ? [] : names) {
      const file = path.join(DATA_DIR, name);
      if (name.endsWith('.json') && !rooms.has(name.slice(0, -5))) fs.stat(file, (e, st) => { if (!e && Date.now() - st.mtimeMs > IDLE_MS) fs.unlink(file, () => {}); });
    }
  });
}, 36e5).unref();
