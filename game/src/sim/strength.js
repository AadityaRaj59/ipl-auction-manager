// Brain 3, part 2: squad strength. Every squad gets a 0-100 dominance score from five parts
// (workflow section 2.5). Ratings come from player_ratings.json (built from Cricsheet by
// ml/src/build_ratings.py). A player with no rating gets a modest guess for his role.

export const WEIGHTS = { batting: 0.25, bowling: 0.25, balance: 0.2, overseas: 0.15, bench: 0.15 };
export const PARTS = ["batting", "bowling", "balance", "overseas", "bench"];
export const PART_LABEL = { batting: "Batting", bowling: "Bowling", balance: "Balance", overseas: "Overseas", bench: "Bench" };

const GUESS = {
  batter: { bat: 35, bowl: 5 }, keeper: { bat: 32, bowl: 5 },
  allrounder: { bat: 30, bowl: 30 }, bowler: { bat: 10, bowl: 35 },
};
const BOWL_OPTION = 35;     // bowl rating that makes a player a real bowling option
const ALLROUNDER = 40;      // both ratings at least this
const clamp = (x, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, x));
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
// strike rate 110 -> 0, 190 -> 100 ; economy 12 -> 0, 6 -> 100
const srScore = (sr) => clamp(((sr - 110) / 80) * 100);
const econScore = (e) => clamp(((12 - e) / 6) * 100);

// Squad entry ({name, role, overseas}) + ratings table -> rated player
export function ratePlayer(p, ratings = {}) {
  const r = ratings[p.name];
  const g = GUESS[p.role] ?? GUESS.allrounder;
  // Career mode carries updated ratings on the player itself; otherwise use the ratings table.
  const bat = p.bat ?? r?.bat ?? g.bat, bowl = p.bowl ?? r?.bowl ?? g.bowl;
  return {
    name: p.name, role: p.role ?? r?.role ?? "allrounder", overseas: !!p.overseas,
    bat, bowl, type: p.type ?? r?.bowl_type ?? null, guessed: !r && p.bat == null,
    sr_pp: r?.sr_pp ?? null, sr_death: r?.sr_death ?? null,
    econ_pp: r?.econ_pp ?? null, econ_death: r?.econ_death ?? null,
    value: Math.max(bat, bowl) + 0.35 * Math.min(bat, bowl),
  };
}

// Best XI: at most 4 overseas, a keeper, and at least 5 bowling options where the squad allows.
export function pickXI(players, maxOverseas = 4) {
  const pool = [...players].sort((a, b) => b.value - a.value);
  const xi = [];
  const os = () => xi.filter((p) => p.overseas).length;
  const add = (p) => { if (p && !xi.includes(p) && xi.length < 11 && (!p.overseas || os() < maxOverseas)) xi.push(p); };
  add(pool.find((p) => p.role === "keeper"));
  for (const p of pool) add(p);
  // Swap the weakest non-bowling batter for the best spare bowler until there are 5 options.
  const spare = () => pool.filter((p) => !xi.includes(p) && p.bowl >= BOWL_OPTION && (!p.overseas || os() < maxOverseas));
  for (let guard = 0; guard < 5 && xi.filter((p) => p.bowl >= BOWL_OPTION).length < 5; guard++) {
    const inP = spare()[0];
    const outs = xi.filter((p) => p.bowl < BOWL_OPTION && p.role !== "keeper").sort((a, b) => a.bat - b.bat);
    if (!inP || !outs.length) break;
    xi.splice(xi.indexOf(outs[0]), 1, inP);
  }
  return xi;
}

export function dominance(squad, ratings = {}, maxOverseas = 4) {
  const all = squad.map((p) => ratePlayer(p, ratings));
  const xi = pickXI(all, maxOverseas);
  const bench = all.filter((p) => !xi.includes(p)).sort((a, b) => b.value - a.value);

  const bats = [...xi].sort((a, b) => b.bat - a.bat).slice(0, 7);
  const topSr = (k) => mean(bats.map((p) => p[k]).filter((x) => x != null).sort((a, b) => b - a).slice(0, 3));
  const batting = 0.7 * mean(bats.map((p) => p.bat)) + 0.15 * srScore(topSr("sr_pp") || 125) + 0.15 * srScore(topSr("sr_death") || 125);

  const bowls = [...xi].sort((a, b) => b.bowl - a.bowl).slice(0, 5);
  const bestEcon = (k) => mean(bowls.map((p) => p[k]).filter((x) => x != null).sort((a, b) => a - b).slice(0, 3));
  const bowling = 0.7 * mean(bowls.map((p) => p.bowl)) + 0.15 * econScore(bestEcon("econ_pp") || 9) + 0.15 * econScore(bestEcon("econ_death") || 10);

  const options = xi.filter((p) => p.bowl >= BOWL_OPTION);
  const ars = xi.filter((p) => p.bat >= ALLROUNDER && p.bowl >= ALLROUNDER).length;
  const pace = options.filter((p) => p.type === "pace").length, spin = options.filter((p) => p.type === "spin").length;
  const balance = (xi.some((p) => p.role === "keeper") ? 20 : 0) + Math.min(ars, 2) * 10
    + Math.min(pace, 3) / 3 * 20 + Math.min(spin, 2) / 2 * 20 + (options.length >= 6 ? 20 : options.length === 5 ? 12 : options.length * 2);

  const osBest = all.filter((p) => p.overseas).map((p) => Math.min(100, p.value / 1.2)).sort((a, b) => b - a);
  const overseas = mean([0, 1, 2, 3].map((i) => osBest[i] ?? 20));
  const benchScore = mean([0, 1, 2, 3, 4, 5, 6].map((i) => (bench[i] ? Math.min(100, bench[i].value / 1.2) : 15)));

  const parts = { batting, bowling, balance, overseas, bench: benchScore };
  for (const k of PARTS) parts[k] = Math.round(clamp(parts[k]));
  const score = Math.round(PARTS.reduce((a, k) => a + WEIGHTS[k] * parts[k], 0));
  return { score, parts, xi: xi.map((p) => p.name),
           xiPlayers: xi.map(({ name, bat, bowl, type }) => ({ name, bat, bowl, type })), guessed: all.filter((p) => p.guessed).length,
           pace, spin, allrounders: ars, options: options.length };
}
