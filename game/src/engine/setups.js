// Two ways to start an auction:
//   mega: every franchise starts (almost) empty with the full salary cap, big pool, marquee set first.
//   mini: franchises start from their real retained squads and the purse they have left (e.g. 2027).
import { makePlan } from "../ai/plan.js";

export const FRANCHISES = [
  ["CSK", "Chennai Super Kings"], ["DC", "Delhi Capitals"], ["GT", "Gujarat Titans"],
  ["KKR", "Kolkata Knight Riders"], ["LSG", "Lucknow Super Giants"], ["MI", "Mumbai Indians"],
  ["PBKS", "Punjab Kings"], ["RR", "Rajasthan Royals"], ["RCB", "Royal Challengers Bengaluru"],
  ["SRH", "Sunrisers Hyderabad"],
];

const ROLE_ORDER = ["batter", "keeper", "allrounder", "bowler"];

// player_values.json row -> engine player
export function toPlayer(v, i) {
  return {
    id: v.id || `p${i}`,
    name: v.player,
    role: v.role || "allrounder",
    overseas: !!v.overseas,
    base: v.base_lakh,
    fair: v.fair_value_lakh ?? v.base_lakh,
    capped: v.capped ?? null,
    confidence: v.confidence ?? null,
    reasons: v.reasons ?? [],
  };
}

// Marquee set first, then sets of `setSize` cycling through roles, best players first in each role.
export function orderPool(players, { marqueeSize = 10, setSize = 8 } = {}) {
  const byFair = [...players].sort((a, b) => b.fair - a.fair);
  const marquee = byFair.slice(0, marqueeSize).map((p) => ({ ...p, set: "Marquee" }));
  const rest = byFair.slice(marqueeSize);
  const queues = Object.fromEntries(ROLE_ORDER.map((r) => [r, rest.filter((p) => p.role === r)]));
  const other = rest.filter((p) => !ROLE_ORDER.includes(p.role));
  const out = [...marquee];
  let n = 1;
  while (ROLE_ORDER.some((r) => queues[r].length)) {
    for (const r of ROLE_ORDER) {
      const chunk = queues[r].splice(0, setSize);
      if (chunk.length) out.push(...chunk.map((p) => ({ ...p, set: `Set ${n++}: ${r}s` })));
    }
  }
  return [...out, ...other.map((p) => ({ ...p, set: "Others" }))];
}

export function megaSetup(values, { salaryCapLakh = 13000 } = {}) {
  const teams = FRANCHISES.map(([id, name]) => ({ id, name, purse: salaryCapLakh, squad: [], plan: makePlan([], 25, 8) }));
  const pool = orderPool(values.map(toPlayer), { marqueeSize: 12 });
  return { mode: "mega", teams, pool };
}

export function miniSetup(teamsJson, values) {
  const teams = teamsJson.teams.map((t) => ({
    id: t.short,
    name: t.team,
    purse: Math.round(t.purse_cr * 100),
    squad: t.retained.map((p) => ({ name: p.player, overseas: p.nationality !== "India", role: p.role ?? null,
                                    price: p.salary_lakh, retained: true })),
    // Use the officially reported open slots, even where the retention list disagrees.
    squadMax: t.retained.length + t.slots_left,
    overseasMax: t.retained.filter((p) => p.nationality !== "India").length + t.overseas_slots_left,
    plan: t.plan ?? makePlan(t.retained.map((p) => ({ role: p.role })), t.slots_left, t.overseas_slots_left),
  }));
  const rules = { squadMax: teamsJson.squad_max, squadMin: teamsJson.squad_min, overseasMax: teamsJson.overseas_max };
  const pool = orderPool(values.map(toPlayer), { marqueeSize: 6 });
  return { mode: "mini", teams, pool, rules };
}

// Quick auction: the 2027 mini auction cut to 30 players (the best of each role) with faster timers.
// About 10 minutes for a human.
export function quickSetup(teamsJson, values, { size = 30 } = {}) {
  const base = miniSetup(teamsJson, values);
  const byRole = Object.fromEntries(ROLE_ORDER.map((r) => [r, base.pool.filter((p) => p.role === r).sort((a, b) => b.fair - a.fair)]));
  const share = { batter: 0.3, keeper: 0.1, allrounder: 0.25, bowler: 0.35 };
  let picked = ROLE_ORDER.flatMap((r) => byRole[r].slice(0, Math.round(size * share[r])));
  const rest = base.pool.filter((p) => !picked.includes(p)).sort((a, b) => b.fair - a.fair);
  picked = [...picked, ...rest].slice(0, size);
  return { ...base, mode: "quick", pool: orderPool(picked, { marqueeSize: 4, setSize: 4 }),
           rules: { ...base.rules, timerMs: 6000, acceleratedTimerMs: 3500 } };
}

// History replay: a real past auction (held out from model training). Every franchise starts empty with
// what it really spent (plus a little slack), as many slots as it really filled and as many overseas
// slots as it really used. The AI owners remember the real market: they value each player near what
// they really went for. The AI Scout shows the model's out-of-sample price instead.
export function historySetup(auction, { marketMemory = 0.85 } = {}) {
  const teams = auction.teams.map((t) => ({
    id: t.id, name: t.name, purse: t.purse_lakh, squad: [],
    squadMax: t.slots, overseasMax: t.overseas_slots, realSpent: t.spent_lakh,
    plan: makePlan([], t.slots, t.overseas_slots),
  }));
  const players = auction.players.map((v, i) => ({
    ...toPlayer(v, i),
    id: `h${auction.season}-${i}`,
    fair: Math.max(v.base_lakh, Math.round(v.real_price_lakh * marketMemory)),
    scout: v.fair_value_lakh,
    confidence: "out of sample",
    realTeam: v.real_team, realPrice: v.real_price_lakh,
  }));
  const pool = orderPool(players, { marqueeSize: auction.players.length > 120 ? 12 : 6 });
  return { mode: "history", teams, pool, rules: { squadMin: 0, squadMax: 25, overseasMax: 8 }, season: auction.season, label: auction.label };
}

// A team's real buys at a past auction, shaped like squad entries (for "you vs the real franchise").
export const realBuys = (auction, teamId) => auction.players.filter((p) => p.real_team === teamId)
  .map((p) => ({ name: p.player, role: p.role, overseas: p.overseas, price: p.real_price_lakh }));
