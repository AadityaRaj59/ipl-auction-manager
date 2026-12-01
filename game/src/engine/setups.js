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
