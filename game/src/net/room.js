// Online friends room (Phase 5): one host runs the auction; friends join with a room code from their
// own phones and bid for their franchise. Peer-to-peer over WebRTC with PeerJS's free public broker,
// so there is no server of our own. The host is the referee: guests only send "bid" and "pick".
import { Peer } from "peerjs";

const PREFIX = "purse-power-";
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const makeCode = (rng = Math.random) => [...Array(5)].map(() => CODE_CHARS[Math.floor(rng() * CODE_CHARS.length)]).join("");

// Optional self-hosted broker for testing: play.html?peerhost=localhost:9000
function peerOptions() {
  const h = new URLSearchParams(location.search).get("peerhost");
  if (!h) return {};
  const [host, port] = h.split(":");
  return { host, port: +port || 9000, path: "/", secure: false };
}

export function hostRoom({ onGuest, onMessage, onError }) {
  const code = makeCode();
  const peer = new Peer(PREFIX + code, peerOptions());
  const guests = new Map();   // conn.peer -> { conn, team }
  peer.on("connection", (conn) => {
    conn.on("open", () => { guests.set(conn.peer, { conn, team: null }); onGuest?.(guests); });
    conn.on("data", (msg) => onMessage?.(conn.peer, msg, guests));
    conn.on("close", () => { guests.delete(conn.peer); onGuest?.(guests); });
  });
  peer.on("error", (e) => onError?.(e));
  return {
    code, guests, peer,
    ready: new Promise((res, rej) => { peer.on("open", () => res(code)); peer.on("error", rej); }),
    send: (id, msg) => guests.get(id)?.conn.open && guests.get(id).conn.send(msg),
    broadcast: (msgFor) => { for (const [id, g] of guests) if (g.conn.open) g.conn.send(msgFor(g, id)); },
    close: () => peer.destroy(),
  };
}

export function joinRoom(code, { onMessage, onClose, onError }) {
  const peer = new Peer(undefined, peerOptions());
  let conn = null;
  const ready = new Promise((res, rej) => {
    peer.on("open", () => {
      conn = peer.connect(PREFIX + code.trim().toUpperCase(), { reliable: true });
      conn.on("open", () => res());
      conn.on("data", (m) => onMessage?.(m));
      conn.on("close", () => onClose?.());
      conn.on("error", (e) => onError?.(e));
    });
    peer.on("error", (e) => { onError?.(e); rej(e); });
  });
  return { ready, send: (m) => conn?.open && conn.send(m), close: () => peer.destroy() };
}
