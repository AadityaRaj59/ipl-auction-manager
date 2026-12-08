// Online private rooms: one host runs the auction; friends join with a room code from their own phones
// and bid for their franchise. The host is the referee: guests only send "pick" and "bid".
//
// Two transports, same API:
//  - relay (default): messages go through a free public MQTT broker over secure WebSockets. Everyone
//    connects outward to the broker, so it works on mobile data, office Wi-Fi and behind any NAT. If
//    one broker is down the host moves to the next, and guests look for the room on all of them.
//  - p2p (?net=p2p): direct WebRTC through PeerJS's free broker. Lower latency, but it fails on some
//    mobile networks because there is no TURN relay.
// Nothing is stored anywhere: a room lives only while the host keeps the page open.

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const makeCode = (rng = Math.random) => [...Array(5)].map(() => CODE_CHARS[Math.floor(rng() * CODE_CHARS.length)]).join("");
export const cleanCode = (c) => String(c ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);

export const BROKERS = [
  "wss://broker.emqx.io:8084/mqtt",
  "wss://broker.hivemq.com:8884/mqtt",
  "wss://test.mosquitto.org:8081/mqtt",
];
const TOPIC = "purse-power/v1/room";
const HEARTBEAT_MS = 5000, GUEST_TIMEOUT_MS = 20000, CONNECT_MS = 7000, FIND_MS = 9000;
const SEND_GAP_MS = 200, HOST_GRACE_MS = 15000;   // at most 5 state pushes a second per guest

const params = () => new URLSearchParams(typeof location === "undefined" ? "" : location.search);
// ?broker=ws://127.0.0.1:8888 points every page at one broker (local testing).
const brokers = () => (params().get("broker") ? [params().get("broker")] : BROKERS);
const useP2P = () => params().get("net") === "p2p" || params().has("peerhost");
const rid = () => Math.random().toString(36).slice(2, 10);

let mqttLib = null;
async function mqtt() {
  mqttLib ??= (await import("mqtt")).default;
  return mqttLib;
}
function connect(url, opts) {
  return mqtt().then((m) => new Promise((res, rej) => {
    const c = m.connect(url, { connectTimeout: CONNECT_MS, reconnectPeriod: 2000, clean: true, ...opts });
    const t = setTimeout(() => { c.end(true); rej(new Error("timeout")); }, CONNECT_MS + 500);
    c.once("connect", () => { clearTimeout(t); res(c); });
    c.once("error", (e) => { clearTimeout(t); c.end(true); rej(e); });
  }));
}
const enc = (o) => JSON.stringify(o);
const dec = (b) => { try { return JSON.parse(b.toString()); } catch { return null; } };

// ---------------- relay (MQTT) ----------------
function relayHost({ onGuest, onMessage, onError }) {
  const code = makeCode();
  const base = `${TOPIC}/${code}`;
  const guests = new Map();          // guestId -> { team, seen, lastSend, pending }
  const past = new Map();            // guestId -> team, for guests who dropped and may come back
  let client = null, closed = false, sweep = null;
  const ready = (async () => {
    let lastErr = null;
    for (const url of brokers()) {
      try {
        client = await connect(url, { clientId: `pp-h-${code}-${rid()}`, will: { topic: `${base}/host`, payload: "", retain: true, qos: 1 } });
        break;
      } catch (e) { lastErr = e; }
    }
    if (!client) throw Object.assign(new Error("no relay reachable"), { type: "network", cause: lastErr });
    if (closed) { client.end(true); throw new Error("closed"); }
    client.on("message", (topic, buf) => {
      const msg = dec(buf);
      if (!msg?.from) return;
      const known = guests.get(msg.from);
      if (msg.m?.t === "__bye") { if (known) { past.set(msg.from, known.team); guests.delete(msg.from); onGuest?.(guests); } return; }
      // A guest who reloads the page keeps its id (per tab), so it gets its franchise back.
      if (!known) { guests.set(msg.from, { team: past.get(msg.from) ?? null, seen: Date.now(), lastSend: 0, pending: null }); onGuest?.(guests); }
      else known.seen = Date.now();
      if (msg.m && !msg.m.t?.startsWith("__")) onMessage?.(msg.from, msg.m, guests);
    });
    client.on("error", (e) => onError?.(e));
    await client.subscribeAsync(`${base}/up`, { qos: 1 });
    const announce = () => client.publishAsync(`${base}/host`, enc({ t: "room", v: 1, at: Date.now() }), { retain: true, qos: 1 });
    await announce();
    // After a network blip the broker fires our will (clearing the room); say we're back.
    client.on("connect", () => { if (!closed) announce().catch(() => {}); });
    sweep = setInterval(() => {
      const dead = [...guests].filter(([, g]) => Date.now() - g.seen > GUEST_TIMEOUT_MS).map(([id]) => id);
      dead.forEach((id) => { past.set(id, guests.get(id).team); guests.delete(id); });
      if (dead.length) onGuest?.(guests);
    }, HEARTBEAT_MS);
    return code;
  })();
  ready.catch((e) => onError?.(e));
  const sendNow = (id, msg) => client?.connected && client.publish(`${base}/down/${id}`, enc(msg), { qos: msg.t === "state" ? 0 : 1 });
  // Live state is throttled per guest; anything else goes out at once and in order.
  const send = (id, msg) => {
    const g = guests.get(id);
    if (!g) return;
    if (msg.t !== "state") { g.pending = null; return sendNow(id, msg); }
    const wait = g.lastSend + SEND_GAP_MS - Date.now();
    if (wait <= 0) { g.lastSend = Date.now(); return sendNow(id, msg); }
    if (!g.pending) setTimeout(() => { if (g.pending && guests.get(id) === g) { g.lastSend = Date.now(); sendNow(id, g.pending); g.pending = null; } }, wait);
    g.pending = msg;
  };
  return {
    code, guests, ready, transport: "relay",
    send,
    broadcast: (msgFor) => { for (const [id, g] of guests) send(id, msgFor(g, id)); },
    close: () => {
      closed = true; clearInterval(sweep);
      for (const id of guests.keys()) sendNow(id, { t: "__closed" });
      if (client?.connected) client.publish(`${base}/host`, "", { retain: true, qos: 1 }, () => client.end());
      else client?.end(true);
    },
  };
}

function relayJoin(code, { onMessage, onClose, onError }) {
  code = cleanCode(code);
  const base = `${TOPIC}/${code}`;
  let me = rid();
  try { me = sessionStorage.getItem(`pp-guest-${code}`) || me; sessionStorage.setItem(`pp-guest-${code}`, me); } catch { /* private mode */ }
  let client = null, beat = null, ended = false, gone = null;
  const ready = (async () => {
    // Look for the room on every broker at once; keep the one where the host is.
    const tries = brokers().map((url) => connect(url, { clientId: `pp-g-${me}-${rid()}`,
      will: { topic: `${base}/up`, payload: enc({ from: me, m: { t: "__bye" } }), qos: 1 } }).then((c) => new Promise((res, rej) => {
      const t = setTimeout(() => { c.end(true); rej(new Error("not here")); }, FIND_MS);
      c.on("message", (topic, buf) => { if (topic === `${base}/host` && buf.length) { clearTimeout(t); res(c); } });
      c.subscribe(`${base}/host`, { qos: 1 });
    })));
    const settled = await Promise.allSettled(tries);
    const found = settled.filter((r) => r.status === "fulfilled").map((r) => r.value);
    if (!found.length) {
      const reachable = settled.some((r) => r.reason?.message === "not here");
      throw Object.assign(new Error(reachable ? "room not found" : "no relay reachable"), { type: reachable ? "not-found" : "network" });
    }
    [client] = found;
    found.slice(1).forEach((c) => c.end(true));
    if (ended) { client.end(true); throw new Error("closed"); }
    client.removeAllListeners("message");
    client.on("message", (topic, buf) => {
      if (topic === `${base}/host`) {
        // An empty marker means the host left, or briefly lost its connection: give it time to come back.
        clearTimeout(gone);
        if (!buf.length && !ended) gone = setTimeout(() => { ended = true; clearInterval(beat); onClose?.(); client.end(true); }, HOST_GRACE_MS);
        return;
      }
      const m = dec(buf);
      if (m?.t === "__closed") { if (!ended) { ended = true; clearInterval(beat); onClose?.(); client.end(true); } }
      else if (m) onMessage?.(m);
    });
    await client.subscribeAsync(`${base}/down/${me}`, { qos: 1 });
    const hello = () => client.connected && client.publish(`${base}/up`, enc({ from: me, m: { t: "__hello" } }), { qos: 1 });
    hello();
    beat = setInterval(hello, HEARTBEAT_MS);
  })();
  ready.catch((e) => onError?.(e));
  return {
    ready, transport: "relay",
    send: (m) => client?.connected && client.publish(`${base}/up`, enc({ from: me, m }), { qos: 1 }),
    close: () => { ended = true; clearInterval(beat); if (client?.connected) client.publish(`${base}/up`, enc({ from: me, m: { t: "__bye" } }), { qos: 1 }, () => client.end()); else client?.end(true); },
  };
}

// ---------------- p2p (PeerJS) ----------------
const PREFIX = "purse-power-";
function peerOptions() {
  const h = params().get("peerhost");
  if (!h) return {};
  const [host, port] = h.split(":");
  return { host, port: +port || 9000, path: "/", secure: false };
}
async function Peer() { return (await import("peerjs")).Peer; }

function p2pHost({ onGuest, onMessage, onError }) {
  const code = makeCode();
  const guests = new Map();
  let peer = null;
  const ready = Peer().then((P) => new Promise((res, rej) => {
    peer = new P(PREFIX + code, peerOptions());
    peer.on("connection", (conn) => {
      conn.on("open", () => { guests.set(conn.peer, { conn, team: null }); onGuest?.(guests); });
      conn.on("data", (msg) => onMessage?.(conn.peer, msg, guests));
      conn.on("close", () => { guests.delete(conn.peer); onGuest?.(guests); });
    });
    peer.on("open", () => res(code));
    peer.on("error", (e) => { onError?.(e); rej(e); });
  }));
  return {
    code, guests, ready, transport: "p2p",
    send: (id, msg) => guests.get(id)?.conn.open && guests.get(id).conn.send(msg),
    broadcast: (msgFor) => { for (const [id, g] of guests) if (g.conn.open) g.conn.send(msgFor(g, id)); },
    close: () => peer?.destroy(),
  };
}

function p2pJoin(code, { onMessage, onClose, onError }) {
  let peer = null, conn = null;
  const ready = Peer().then((P) => new Promise((res, rej) => {
    peer = new P(undefined, peerOptions());
    peer.on("open", () => {
      conn = peer.connect(PREFIX + cleanCode(code), { reliable: true });
      conn.on("open", () => res());
      conn.on("data", (m) => onMessage?.(m));
      conn.on("close", () => onClose?.());
      conn.on("error", (e) => onError?.(e));
    });
    peer.on("error", (e) => { onError?.(e); rej(e); });
  }));
  return { ready, transport: "p2p", send: (m) => conn?.open && conn.send(m), close: () => peer?.destroy() };
}

export const hostRoom = (h) => (useP2P() ? p2pHost(h) : relayHost(h));
export const joinRoom = (code, h) => (useP2P() ? p2pJoin(code, h) : relayJoin(code, h));
