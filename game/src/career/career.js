// Career mode (V3): play the season with your XI, form changes, retentions, then the next auction.
// Pure functions: no DOM, so every rule is unit-tested.
import { lineup, playMatch } from "../sim/match.js";
import { ratePlayer, pickXI } from "../sim/strength.js";
import { orderPool } from "../engine/setups.js";
import { makePlan } from "../ai/plan.js";

export const CAP_LAKH = 13000;            // salary cap per franchise (₹130 cr)
export const MAX_RETAIN = 6;
export const SQUAD_MAX = 25, SQUAD_MIN = 18, OVERSEAS_MAX = 8;
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

// Auction squad entry -> career player (ratings attached, salary = price paid)
export function toCareerPlayer(p, ratings) {
  const r = ratePlayer(p, ratings);
  return { name: p.name, role: r.role, overseas: !!p.overseas, bat: r.bat, bowl: r.bowl, type: r.type,
           price: Math.round(p.price ?? 30), seasons: 0, form: [] };
}

export function newCareer(auctionState, ratings, human, season = 2027) {
  return {
    v: 1, season, human,
    teams: auctionState.teams.map((t) => ({ id: t.id, name: t.name, squad: t.squad.map((p) => toCareerPlayer(p, ratings)) })),
    pool: [...auctionState.unsold, ...auctionState.queue].map((p) => toCareerPlayer({ ...p, price: p.base }, ratings)),
    history: [],
  };
}

export const bestXI = (team) => pickXI(team.squad.map((p) => ({ ...p, value: Math.max(p.bat, p.bowl) + 0.35 * Math.min(p.bat, p.bowl) })));

// One season: every team plays every other twice, top 4, IPL-style playoffs. Collects player stats.
export function playLeague(career, xis, P, rng) {
  const ids = career.teams.map((t) => t.id);
  const L = Object.fromEntries(ids.map((id) => [id, lineup(xis[id], P.bands)]));
  const pts = Object.fromEntries(ids.map((id) => [id, 0]));
  const stats = {}, mine = [];
  const game = (a, b, label = null) => {
    const m = playMatch(L[a], L[b], P, rng, stats);
    const w = m.winner === "a" ? a : b;
    if (a === career.human || b === career.human) {
      const chased = m.second.runs > m.first.runs;
      const margin = chased ? `${10 - m.second.wkts} wicket${10 - m.second.wkts === 1 ? "" : "s"}`
        : m.first.runs === m.second.runs ? "super over" : `${m.first.runs - m.second.runs} run${m.first.runs - m.second.runs === 1 ? "" : "s"}`;
      mine.push({ label, opp: a === career.human ? b : a, won: w === career.human, margin, first: m.first, second: m.second });
    }
    return w;
  };
  for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) for (let g = 0; g < 2; g++) pts[game(ids[i], ids[j])] += 2;
  const table = [...ids].sort((a, b) => pts[b] - pts[a] || rng() - 0.5);
  const [t1, t2, t3, t4] = table;
  const q1 = game(t1, t2, "Qualifier 1"), el = game(t3, t4, "Eliminator");
  const q2 = game(q1 === t1 ? t2 : t1, el, "Qualifier 2");
  const champion = game(q1, q2, "Final");
  const top = (k, f) => Object.entries(stats).sort((a, b) => f(b[1]) - f(a[1])).slice(0, k).map(([name, s]) => ({ name, ...s }));
  return { table, pts, champion, mine, stats, orangeCap: top(3, (s) => s.runs), purpleCap: top(3, (s) => s.wkts) };
}

// Form: ratings move towards how a player actually did this season, plus a little luck, and drift to the middle.
export function updateForm(career, stats, rng) {
  const all = Object.values(stats);
  const lgSR = all.reduce((a, s) => a + s.runs, 0) / Math.max(1, all.reduce((a, s) => a + s.balls, 0));
  const lgEcon = all.reduce((a, s) => a + s.conceded, 0) / Math.max(1, all.reduce((a, s) => a + s.bowled, 0));
  const lgWkt = all.reduce((a, s) => a + s.wkts, 0) / Math.max(1, all.reduce((a, s) => a + s.bowled, 0));
  const noise = () => (rng() + rng() + rng() - 1.5) * 3;
  const changes = [];
  for (const t of career.teams) for (const p of t.squad) {
    const s = stats[p.name];
    const before = [p.bat, p.bowl];
    let db = 0, dw = 0;
    if (s?.balls >= 30) db = clamp(((s.runs / s.balls) / lgSR - 1) * 25 + (s.runs / Math.max(1, s.outs) - 25) / 6, -7, 7);
    if (s?.bowled >= 48) dw = clamp((1 - (s.conceded / s.bowled) / lgEcon) * 25 + ((s.wkts / s.bowled) / lgWkt - 1) * 6, -7, 7);
    p.bat = Math.round(clamp(p.bat + db + noise() - 0.08 * (p.bat - 50), 1, 99));
    if (p.bowl > 15) p.bowl = Math.round(clamp(p.bowl + dw + noise() - 0.08 * (p.bowl - 50), 1, 99));
    p.seasons++;
    p.form.push({ season: career.season, runs: s?.runs ?? 0, wkts: s?.wkts ?? 0 });
    if (t.id === career.human) changes.push({ name: p.name, bat: [before[0], p.bat], bowl: [before[1], p.bowl] });
  }
  for (const p of career.pool) {               // unsold players: luck only
    p.bat = Math.round(clamp(p.bat + noise(), 1, 99)); if (p.bowl > 15) p.bowl = Math.round(clamp(p.bowl + noise(), 1, 99));
  }
  return changes;
}

// Value of a player for the next auction, in lakh: rating-based, blended with what he was paid.
export function fairValue(p) {
  const v = Math.max(p.bat, p.bowl) + 0.35 * Math.min(p.bat, p.bowl);
  const byRating = 30 + 0.45 * Math.max(0, v - 45) ** 2;
  return Math.round(clamp(0.6 * byRating + 0.4 * (p.price ?? byRating), 30, 2500));
}
export const basePrice = (fair) => [200, 150, 100, 75, 50, 30].find((b) => fair >= b * 2.2) ?? 30;

// AI retention: keep up to 5 whose value clearly beats their salary, best first.
export function aiRetain(team, max = 5) {
  return [...team.squad].map((p) => ({ p, edge: fairValue(p) - p.price * 0.8 }))
    .filter((x) => x.edge > 0 && fairValue(x.p) >= 150).sort((a, b) => fairValue(b.p) - fairValue(a.p))
    .slice(0, max).map((x) => x.p.name);
}

export function retentionProblems(team, names) {
  const kept = team.squad.filter((p) => names.includes(p.name));
  const probs = [];
  if (kept.length > MAX_RETAIN) probs.push(`at most ${MAX_RETAIN} retentions`);
  if (kept.filter((p) => p.overseas).length > 2) probs.push("at most 2 overseas retentions");
  if (kept.reduce((a, p) => a + p.price, 0) > CAP_LAKH * 0.6) probs.push("retentions can use at most 60% of the cap");
  return probs;
}

// Apply everyone's retentions and build the next auction (mega-style: cap minus retained salaries).
export function nextAuction(career, humanKeep) {
  const released = [];
  const teams = career.teams.map((t) => {
    const keepNames = t.id === career.human ? humanKeep : aiRetain(t);
    const kept = t.squad.filter((p) => keepNames.includes(p.name));
    released.push(...t.squad.filter((p) => !keepNames.includes(p.name)));
    const spent = kept.reduce((a, p) => a + p.price, 0);
    return {
      id: t.id, name: t.name, purse: CAP_LAKH - spent,
      squad: kept.map((p) => ({ ...p, retained: true })),
      plan: makePlan(kept, SQUAD_MAX - kept.length, OVERSEAS_MAX - kept.filter((p) => p.overseas).length),
    };
  });
  const toLot = (p, i) => {
    const fair = fairValue(p);
    return { id: `c${career.season}-${i}`, name: p.name, role: p.role, overseas: p.overseas, base: basePrice(fair), fair,
             bat: p.bat, bowl: p.bowl, type: p.type, confidence: "career", reasons: [`last season: batting ${p.bat}, bowling ${p.bowl}`, `last salary ₹${(p.price / 100).toFixed(2)} cr`] };
  };
  const pool = orderPool([...released, ...career.pool].map(toLot), { marqueeSize: 12 });
  career.season += 1;
  return { mode: "career", teams, pool, rules: { squadMax: SQUAD_MAX, squadMin: SQUAD_MIN, overseasMax: OVERSEAS_MAX } };
}

// After the next auction: carry the new squads (with ratings) and the unsold players into the career.
export function absorbAuction(career, auctionState) {
  const byName = new Map(auctionState.teams.flatMap((t) => t.squad.map((p) => [p.name, p])));
  career.teams = auctionState.teams.map((t) => ({ id: t.id, name: t.name, squad: t.squad.map((p) => ({
    name: p.name, role: p.role, overseas: !!p.overseas, bat: p.bat ?? 40, bowl: p.bowl ?? 30, type: p.type ?? null,
    price: Math.round(p.price ?? 30), seasons: p.seasons ?? 0, form: p.form ?? [] })) }));
  career.pool = [...auctionState.unsold, ...auctionState.queue].filter((p) => !byName.has(p.name))
    .map((p) => ({ name: p.name, role: p.role, overseas: !!p.overseas, bat: p.bat ?? 40, bowl: p.bowl ?? 30, type: p.type ?? null, price: p.base, seasons: 0, form: [] }));
  return career;
}
