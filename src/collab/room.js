// A live room's connection to the server it lives on (relay/relay.py).
//
// What arrives is treated as data from a stranger: it is parsed as JSON and nothing in it is
// ever run or put into the page as markup. A server gone bad can show a different board;
// it cannot make the page do anything else.

const random = (n) => btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(n)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** A new room's name. It is the only thing needed to join, so it is long and random. */
/** Everyone in a room starts on its layer, 'q' (Problem) or 'a' (Solution). Its link says which; the server neither knows nor cares. */
export const newRoom = (layer) => ({ id: random(15), layer });

export const roomLink = (page, { id, layer }) => `${page}#live=${id}${layer === 'a' ? '&on=solution' : ''}`;
export function parseRoomLink(hash) {
  const m = /[#&]live=([A-Za-z0-9_-]{8,64})(?:&|$)/.exec(hash || '');
  return m ? { id: m[1], layer: /[#&]on=solution(?:&|$)/.test(hash) ? 'a' : 'q' } : null;
}

/** The relay is the server the page came from: `room` beside the page. Resolves to its address if it is there. */
export async function findRelay() {
  if (!/^https?:$/.test(location.protocol) || window.top !== window) return null; // a file, or embedded in another site
  const relay = new URL('room', location.href).href;
  try {
    const res = await fetch(relay, { credentials: 'omit' });
    return res.ok && (await res.text()).trim() === 'relay' ? relay : null;
  } catch { return null; }
}

const FLOOD = 2000; // changes accepted in any ten seconds
const parse = (text) => { try { const v = JSON.parse(text); return v && typeof v === 'object' ? v : null; } catch { return null; } };

export class Room {
  /**
   * @param {{id: string, relay: string}} where relay: the address of the server's `room`
   * @param {{state(room: object), message(msg: object), members(n: number), status(s: 'connecting'|'open'|'lost'|'flooded'), at?(where: object)}} on
   *   `state` is the whole room, sent each time a connection opens; `message` is one change;
   *   `at` is where someone's pointer is over the board ({who, x, y} or {who, gone}).
   * @param {string} who our name in the room for this visit (random; it only tells pointers apart)
   */
  constructor(where, on, who) {
    this.who = who;
    this.base = `${where.relay}/${where.id}`;
    this.on = on;
    this.outbox = []; // sent strictly in order, so our own edits keep theirs
    this.sending = false;
    this.closed = false;
    this.queue = Promise.resolve(); // handling can be asynchronous; this keeps arrival order
    this.windowStart = 0; this.count = 0;
  }

  connect() {
    this.on.status('connecting');
    const source = (this.source = new EventSource(this.base + '/events?who=' + encodeURIComponent(this.who)));
    const each = (fn) => (e) => { this.queue = this.queue.then(() => (this.closed ? null : fn(e))).catch((err) => console.warn(err)); };
    source.addEventListener('state', each((e) => { const room = parse(e.data); if (room) { this.on.status('open'); return this.on.state(room); } }));
    source.onmessage = (e) => {
      // More changes than people could make: stop listening rather than be kept busy.
      const now = Date.now();
      if (now - this.windowStart > 10000) { this.windowStart = now; this.count = 0; }
      if (++this.count > FLOOD) { this.close(); this.on.status('flooded'); return; }
      each((ev) => { const msg = parse(ev.data); if (msg) return this.on.message(msg); })(e);
    };
    // Pointers are not changes: nothing is kept, order does not matter, and they are not counted as edits.
    source.addEventListener('at', (e) => { const where = parse(e.data); if (where && !this.closed) this.on.at?.(where); });
    source.addEventListener('members', each((e) => this.on.members(Number(e.data) || 0)));
    source.onerror = () => { if (!this.closed) this.on.status('lost'); }; // the browser reconnects by itself
  }

  close() { this.closed = true; this.source?.close(); }

  /** A ping at that spot: sent at once, on its own, at most about three a second. */
  ping(where) {
    const now = Date.now();
    if (this.closed || now - (this.pinged || 0) < 300) return false;
    this.pinged = now;
    const msg = { t: 'at', who: this.who, x: where.x, y: where.y, ping: true, ...(where.name ? { name: where.name } : {}) };
    fetch(this.base, { method: 'POST', body: JSON.stringify(msg), headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', keepalive: true }).catch(() => {});
    return true;
  }

  /** Tell the room where our pointer is (or `null`: off the board). Only the latest matters, at most about twelve a second. */
  point(where) {
    this.pointing = { t: 'at', who: this.who, ...(where ? { x: where.x, y: where.y, ...(where.name ? { name: where.name } : {}) } : { gone: true }) };
    if (this.pointBusy || this.closed) return;
    this.pointBusy = true;
    (async () => {
      while (this.pointing && !this.closed) {
        const msg = this.pointing; this.pointing = null;
        try { await fetch(this.base, { method: 'POST', body: JSON.stringify(msg), headers: { 'Content-Type': 'text/plain' }, credentials: 'omit', keepalive: true }); } catch { /* a pointer is not worth retrying */ }
        await new Promise((r) => setTimeout(r, 80));
      }
      this.pointBusy = false;
    })();
  }

  send(msg) {
    this.outbox.push(msg);
    if (!this.sending) this.flush();
  }
  async flush() {
    this.sending = true;
    while (this.outbox.length && !this.closed) {
      try {
        const res = await fetch(this.base, { method: 'POST', body: JSON.stringify(this.outbox[0]), headers: { 'Content-Type': 'text/plain' }, credentials: 'omit' });
        if (!res.ok && res.status < 500) console.warn('the room refused a change:', res.status); // not worth retrying
        else if (!res.ok) throw new Error(String(res.status));
        this.outbox.shift();
      } catch {
        this.on.status('lost');
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    this.sending = false;
  }
}
