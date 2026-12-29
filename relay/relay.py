#!/usr/bin/env python3
# The editor's server: the static files, plus live rooms.
# One package: `pip install aiohttp` (3.9 or later), then `python3 relay/relay.py` and open http://localhost:8080/.
#
# A room holds one board: the whole board as someone last sent it (a Penpa link, kept as
# text), and on top of it the latest value of every mark changed since. Later edits to the
# same mark replace earlier ones, so a room's size depends on the board, not on how long
# people have been editing. Nothing else about puzzles is known here.
#
#   GET  /room                Says "relay": how the page finds out it can offer rooms.
#   GET  /room/<id>/events    Server-sent events: first `event: state` with the room as it is
#                             ({seq, board: {id, link} | null, marks: [...]}), then each change as it
#                             is made; `event: members` carries how many are connected. With ?who=<name>
#                             the others are told (`event: at`, gone) when this connection ends.
#   POST /room/<id>           A change, as JSON:
#                               {t: "op", layer: "q"|"a", ops: [{prop, key, value?, color?} | {prop, list: true, value, color?}], …}
#                               {t: "board", id, link, …}    replaces the board and clears the marks
#                               {t: "at", who, x, y, name?, ping?} or {t: "at", who, gone: true}    where someone's pointer is over
#                                 the board: passed on at once as `event: at` and not kept
#                             Other fields are passed along untouched (the page uses them to know its own changes).
#
# Everything else is a file from STATIC_DIR. The files can equally be served by something else
# (nginx, a CDN) with only /room passed through to this.
#
# Settings (environment): PORT (8080), HOST (127.0.0.1: this machine only, for a proxy in front or local use;
# 0.0.0.0 to be reachable directly), STATIC_DIR (the folder above this file; "" serves no files),
# DATA_DIR (unset: rooms live in memory only), MAX_MESSAGE (1000000 bytes), MAX_MARKS (200000 per room),
# IDLE_DAYS (30).

import asyncio
import json
import os
import re
import time
from urllib.parse import unquote

from aiohttp import web

HERE = os.path.dirname(os.path.realpath(__file__))
PORT = int(os.environ.get('PORT') or 8080)
HOST = os.environ.get('HOST') or '127.0.0.1'
DATA_DIR = os.environ.get('DATA_DIR') or ''
MAX_MESSAGE = int(float(os.environ.get('MAX_MESSAGE') or 1e6))
MAX_MARKS = int(float(os.environ.get('MAX_MARKS') or 2e5))
STATIC_DIR = os.path.dirname(HERE) if 'STATIC_DIR' not in os.environ else os.environ['STATIC_DIR'] and os.path.realpath(os.environ['STATIC_DIR'])
IDLE = float(os.environ.get('IDLE_DAYS') or 30) * 86400
ROOM = re.compile(r'/room/([A-Za-z0-9_-]{8,64})(/events)?')
CORS = {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400'}
BEHIND = 1000  # events a listener may have waiting before it is dropped (it connects again and is sent the room afresh)


class Room:
    def __init__(self):
        self.seq = 0
        self.board = None    # {id, link} | None
        self.marks = {}      # "layer prop key" → [layer, op]
        self.clients = {}    # per listener: its queue of events → the task writing them out
        self.used = time.time()
        self.dirty = False


rooms = {}  # id → Room
file_of = lambda id: os.path.join(DATA_DIR, id + '.json')
dumps = lambda value: json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(',', ':'))  # no line breaks, so one message is one event


def room_of(id):
    room = rooms.get(id)
    if not room:
        room = Room()
        if DATA_DIR:
            try:
                with open(file_of(id), encoding='utf-8') as f:
                    saved = json.load(f)
                room.seq, room.board, room.marks = saved['seq'], saved['board'], dict(saved['marks'])
            except Exception:
                room = Room()  # a new room
        rooms[id] = room
    room.used = time.time()
    return room


def tell(room, text):
    for queue, task in list(room.clients.items()):
        try:
            queue.put_nowait(text)
        except asyncio.QueueFull:  # not reading: let it go rather than keep everything it has missed
            del room.clients[queue]
            task.cancel()


members = lambda room: tell(room, f'event: members\ndata: {len(room.clients)}\n\n')
state_of = lambda room: dumps({'seq': room.seq, 'board': room.board, 'marks': list(room.marks.values())})
at = lambda room, where: tell(room, f'event: at\ndata: {dumps(where)}\n\n')

WHO = re.compile(r'[A-Za-z0-9_-]{4,40}')
is_who = lambda who: isinstance(who, str) and bool(WHO.fullmatch(who))


async def events(request, room, who):
    res = web.StreamResponse(headers={**CORS, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no'})
    await res.prepare(request)
    queue = asyncio.Queue(BEHIND)
    try:
        await res.write(f'event: state\ndata: {state_of(room)}\n\n'.encode())
        room.clients[queue] = asyncio.current_task()
        members(room)
        while True:
            try:
                text = await asyncio.wait_for(queue.get(), 25)
            except asyncio.TimeoutError:
                text = ': keep\n\n'  # keeps the connection open through proxies
            await res.write(text.encode())
    except ConnectionError:
        pass  # the client has gone
    except asyncio.CancelledError:  # it has gone, or was dropped for not reading, or the server is stopping
        if request.transport:
            request.transport.abort()  # whatever is still unsent is not waited for
        raise
    finally:
        room.clients.pop(queue, None)
        members(room)
        if is_who(who):
            at(room, {'who': who, 'gone': True})
    return res


KEY = re.compile(r'[0-9]+(,[0-9]+)*')
NAME = re.compile(r'[A-Za-z_]{1,40}')
finite = lambda n: isinstance(n, (int, float)) and not isinstance(n, bool) and abs(n) < 1e300  # false for NaN and the infinities


def valid_op(op):
    if not isinstance(op, dict) or not isinstance(op.get('prop'), str) or not NAME.fullmatch(op['prop']):
        return False
    if op.get('list') is True:
        return isinstance(op.get('value'), list)
    key = op.get('key')
    return (isinstance(key, int) and not isinstance(key, bool) and key >= 0) or (isinstance(key, str) and bool(KEY.fullmatch(key)))


def valid(msg):
    """Is this a change we understand? Shapes only; whether it makes sense as a puzzle is the page's business."""
    if not isinstance(msg, dict):
        return False
    t = msg.get('t')
    if t == 'at':
        name = msg.get('name')
        return is_who(msg.get('who')) and (msg.get('gone') is True or (finite(msg.get('x')) and finite(msg.get('y')))) and (name is None or (isinstance(name, str) and len(name) <= 48))
    if t == 'board':
        return isinstance(msg.get('id'), str) and len(msg['id']) <= 40 and isinstance(msg.get('link'), str)
    ops = msg.get('ops')
    if t != 'op' or msg.get('layer') not in ('q', 'a') or not isinstance(ops, list) or len(ops) > 5000:
        return False
    return all(valid_op(op) for op in ops)


def refuse(text):  # NaN and Infinity are not JSON
    raise ValueError(text)


async def post(request, room):
    try:
        body = await request.read()
    except web.HTTPRequestEntityTooLarge:
        return web.Response(status=413, headers=CORS, text='too large')
    msg = None
    try:
        msg = json.loads(body.decode('utf-8'), parse_constant=refuse)
        dumps(msg).encode()  # a lone surrogate, or a number too large (1e999), parses but could not be sent on or saved
    except (ValueError, RecursionError):
        msg = None  # refused below
    if msg is None or not valid(msg):
        return web.Response(status=400, headers=CORS, text='not a change')
    # A pointer's place is told to those here now and forgotten: it is not part of the room.
    if msg['t'] == 'at':
        if msg.get('gone'):
            at(room, {'who': msg['who'], 'gone': True})
        else:
            at(room, {'who': msg['who'], 'x': msg['x'], 'y': msg['y'], **({'name': msg['name']} if msg.get('name') else {}), **({'ping': True} if msg.get('ping') is True else {})})
        return web.Response(headers=CORS, text='ok')
    if msg['t'] == 'board':
        room.board = {'id': msg['id'], 'link': msg['link']}
        room.marks.clear()
    else:
        for op in msg['ops']:
            room.marks[f"{msg['layer']} {op['prop']} {'*' if op.get('list') else op['key']}"] = [msg['layer'], op]
        if len(room.marks) > MAX_MARKS:
            room.marks.clear()
            return web.Response(status=507, headers=CORS, text='room is full')
    room.seq += 1
    msg['seq'] = room.seq
    room.dirty = True
    tell(room, f'data: {dumps(msg)}\n\n')
    return web.Response(headers=CORS, text=str(room.seq))


TYPES = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
         '.md': 'text/markdown; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon'}


def read(full):
    with open(full, 'rb') as f:
        return f.read()


async def file(path):
    """A static file. Only known types, nothing hidden, nothing outside STATIC_DIR, and not this server's own folder."""
    missing = web.Response(status=404, text='not found')
    try:
        name = unquote(path, errors='strict')
    except UnicodeDecodeError:
        return missing
    if name.endswith('/'):
        name += 'index.html'
    if not STATIC_DIR or '\0' in name or '\\' in name or any(part.startswith('.') for part in name.split('/')):
        return missing
    full = os.path.realpath(os.path.join(STATIC_DIR, name.lstrip('/')))
    kind = TYPES.get(os.path.splitext(full)[1])
    if not kind or not full.startswith(STATIC_DIR + os.sep) or full.startswith(HERE + os.sep):
        return missing
    try:
        data = await asyncio.to_thread(read, full)
    except OSError:
        return missing
    return web.Response(body=data, headers={'Content-Type': kind, 'Cache-Control': 'no-cache', 'X-Content-Type-Options': 'nosniff'})


async def handle(request):
    path = request.rel_url.raw_path
    if request.method == 'OPTIONS':
        return web.Response(status=204, headers=CORS)
    if path == '/room':
        return web.Response(headers=CORS, text='relay')
    m = ROOM.fullmatch(path)
    if m and m[2] and request.method == 'GET':
        return await events(request, room_of(m[1]), request.query.get('who'))
    if m and not m[2] and request.method == 'POST':
        return await post(request, room_of(m[1]))
    if not path.startswith('/room') and request.method in ('GET', 'HEAD'):
        return await file(path)
    return web.Response(status=404, headers=CORS, text='not found')


def write(id, text):
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(file_of(id) + '.part', 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(file_of(id) + '.part', file_of(id))


def saved_text(room):
    room.dirty = False
    return dumps({'seq': room.seq, 'board': room.board, 'marks': list(room.marks.items())})


async def keep():
    """Write changed rooms to disk, forget idle ones, and remove room files nobody has touched for IDLE_DAYS."""
    swept = time.time()
    while True:
        await asyncio.sleep(5)
        now = time.time()
        for id, room in list(rooms.items()):
            if DATA_DIR and room.dirty:
                try:
                    await asyncio.to_thread(write, id, saved_text(room))
                except OSError as err:
                    room.dirty = True
                    print('could not save room:', err)
            # An empty room leaves memory after ten minutes if it is on disk, or after IDLE_DAYS if it is not.
            if not room.clients and not room.dirty and now - room.used > (600 if DATA_DIR else IDLE):
                rooms.pop(id, None)
        if DATA_DIR and now - swept > 3600:
            swept = now
            try:
                for name in os.listdir(DATA_DIR):
                    full = os.path.join(DATA_DIR, name)
                    if name.endswith('.json') and name[:-5] not in rooms and now - os.stat(full).st_mtime > IDLE:
                        os.unlink(full)
            except OSError:
                pass


async def started(app):
    app['keep'] = asyncio.create_task(keep())


async def stopping(app):
    """Let the listeners go (so stopping does not wait for them) and keep what has not been written yet."""
    app['keep'].cancel()
    for room in rooms.values():
        for task in list(room.clients.values()):
            task.cancel()
    if DATA_DIR:
        for id, room in rooms.items():
            if room.dirty:
                try:
                    write(id, saved_text(room))
                except OSError as err:
                    print('could not save room:', err)


if __name__ == '__main__':
    app = web.Application(client_max_size=MAX_MESSAGE)
    app.router.add_route('*', '/{anything:.*}', handle)
    app.on_startup.append(started)
    app.on_shutdown.append(stopping)
    said = f"relay listening on {HOST}:{PORT}{', rooms kept in ' + DATA_DIR if DATA_DIR else ''}"
    web.run_app(app, host=HOST, port=PORT, access_log=None, handler_cancellation=True, print=lambda *_: print(said, flush=True))
