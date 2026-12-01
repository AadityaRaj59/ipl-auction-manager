// The auction state machine:
//   SETUP -> PLAYER_UP -> BIDDING -> SOLD | UNSOLD -> PLAYER_UP ... -> ACCELERATED ... -> RESULTS
// Time is passed in (`now` in ms), so the engine is fully testable without real timers.
import { DEFAULT_RULES, bidProblems, nextBid, teamIsDone } from "./rules.js";

export const PHASE = Object.freeze({
  SETUP: "SETUP", PLAYER_UP: "PLAYER_UP", BIDDING: "BIDDING", SOLD: "SOLD",
  UNSOLD: "UNSOLD", ACCELERATED: "ACCELERATED", RESULTS: "RESULTS",
});

export function createAuction({ teams, pool, rules = {}, mode = "mini" }) {
  const r = { ...DEFAULT_RULES, ...rules };
  return {
    mode,
    rules: r,
    phase: PHASE.SETUP,
    round: "main",                       // "main" | "accelerated"
    teams: teams.map((t) => ({ ...t, squad: [...(t.squad || [])], bought: [] })),
    queue: [...pool],
    unsold: [],
    sold: [],
    lot: null,
    log: [],
  };
}

const team = (s, id) => s.teams.find((t) => t.id === id);
const emit = (s, type, data) => s.log.push({ type, ...data });

function allTeamsDone(s) {
  return s.teams.every((t) => teamIsDone(t, s.rules));
}

// Bring the next player up, or move to the accelerated round, or finish.
export function nextPlayer(s, now = 0) {
  if (s.phase === PHASE.RESULTS) return s;
  if (allTeamsDone(s)) return finish(s);
  if (s.queue.length === 0) {
    if (s.round === "main" && s.unsold.length > 0) {
      s.round = "accelerated";
      s.queue = s.unsold.splice(0);
      s.phase = PHASE.ACCELERATED;
      emit(s, "accelerated", { count: s.queue.length });
    } else {
      return finish(s);
    }
  }
  const player = s.queue.shift();
  const timer = s.round === "accelerated" ? s.rules.acceleratedTimerMs : s.rules.timerMs;
  s.lot = { player, currentBid: null, leader: null, bids: [], deadline: now + timer, timer, closed: false };
  s.phase = PHASE.PLAYER_UP;
  emit(s, "player_up", { player: player.name, base: player.base });
  return s;
}

// A team bids the next legal amount. Returns { ok, problems }.
export function placeBid(s, teamId, now = 0, amount = undefined) {
  const t = team(s, teamId);
  if (!t) return { ok: false, problems: ["unknown team"] };
  if (![PHASE.PLAYER_UP, PHASE.BIDDING].includes(s.phase)) return { ok: false, problems: ["bidding is closed"] };
  if (now > s.lot.deadline) return { ok: false, problems: ["the timer has run out"] };
  const amt = amount ?? nextBid(s.lot);
  const problems = bidProblems(t, s.lot, amt, s.rules);
  if (problems.length) return { ok: false, problems };
  s.lot.currentBid = amt;
  s.lot.leader = teamId;
  s.lot.bids.push({ team: teamId, amount: amt, at: now });
  s.lot.deadline = now + s.lot.timer;     // timer resets on every bid
  s.phase = PHASE.BIDDING;
  emit(s, "bid", { team: teamId, amount: amt });
  return { ok: true, problems: [] };
}

// Advance the clock. When the timer runs out the hammer falls: SOLD or UNSOLD.
export function tick(s, now) {
  if (![PHASE.PLAYER_UP, PHASE.BIDDING].includes(s.phase) || now < s.lot.deadline) return s;
  return hammer(s);
}

export function hammer(s) {
  const lot = s.lot;
  lot.closed = true;
  if (lot.leader == null) {
    s.phase = PHASE.UNSOLD;
    if (s.round === "main") s.unsold.push(lot.player);
    emit(s, "unsold", { player: lot.player.name });
  } else {
    const t = team(s, lot.leader);
    const bought = { ...lot.player, price: lot.currentBid };
    t.purse -= lot.currentBid;
    t.squad.push(bought);
    t.bought.push(bought);
    s.sold.push({ ...bought, team: t.id });
    s.phase = PHASE.SOLD;
    emit(s, "sold", { player: lot.player.name, team: t.id, price: lot.currentBid });
  }
  return s;
}

export function finish(s) {
  s.phase = PHASE.RESULTS;
  s.lot = null;
  emit(s, "results", {
    teams: s.teams.map((t) => ({ id: t.id, squad: t.squad.length, purse: t.purse, bought: t.bought.length })),
  });
  return s;
}

export function summary(s) {
  return s.teams.map((t) => ({
    id: t.id,
    squad: t.squad.length,
    overseas: t.squad.filter((p) => p.overseas).length,
    purseLeft: t.purse,
    spent: t.bought.reduce((a, p) => a + p.price, 0),
    belowMinimum: t.squad.length < (t.squadMin ?? s.rules.squadMin),
  }));
}
