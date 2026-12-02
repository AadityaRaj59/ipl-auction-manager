// Check the ball-by-ball simulator against real IPL seasons: node scripts/check_sim.js
// Squads = each team's 11 most-used players that season, rated only on the 3 seasons before it.
import { readFileSync } from "node:fs";
import { prepareProbs, lineup, innings } from "../src/sim/match.js";
import { simulateSeasonsBallByBall } from "../src/sim/season.js";
import { mulberry32 } from "../src/engine/random.js";

const sp = JSON.parse(readFileSync(new URL("../public/data/sim_probs.json", import.meta.url)));
const checks = JSON.parse(readFileSync(new URL("../../ml/models/sim_check_seasons.json", import.meta.url)));
const P = prepareProbs(sp);

const rank = (xs) => { const s = [...xs].map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const r = Array(xs.length);
  for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const spearman = (a, b) => { const ra = rank(a), rb = rank(b), n = a.length, m = (n - 1) / 2;
  let num = 0, da = 0, db = 0; for (let i = 0; i < n; i++) { num += (ra[i] - m) * (rb[i] - m); da += (ra[i] - m) ** 2; db += (rb[i] - m) ** 2; } return num / Math.sqrt(da * db); };

const out = { seasons: [] };
for (const c of checks) {
  const lineups = Object.fromEntries(Object.entries(c.teams).map(([t, xi]) => [t, lineup(xi.map((p) => ({ ...p, type: null })), P.bands)]));
  const t0 = Date.now();
  const res = simulateSeasonsBallByBall(lineups, P, { seasons: 1000, seed: c.season });
  const ms = Date.now() - t0;
  const teams = Object.keys(c.teams);
  const sim = teams.map((t) => res[t].avgPoints), real = teams.map((t) => c.actual_points[t]);
  const rho = spearman(sim, real);
  // Scoring level: average first-innings total
  const rng = mulberry32(1); let tot = 0, n = 0;
  for (const a of teams) for (const b of teams) if (a !== b) { tot += innings(lineups[a], lineups[b], P, rng).runs; n++; }
  console.log(`\n${c.season}: rank correlation simulated vs real points = ${rho.toFixed(2)}  (1,000 seasons in ${(ms / 1000).toFixed(1)} s; avg innings ${(tot / n).toFixed(0)} runs)`);
  teams.sort((a, b) => res[b].avgPoints - res[a].avgPoints).forEach((t) =>
    console.log(`  ${t.padEnd(28)} sim pts/18 ${res[t].avgPoints.toFixed(1).padStart(5)}  real pts/14 ${String(c.actual_points[t]).padStart(4)}  title ${(100 * res[t].title).toFixed(0).padStart(3)}%`));
  out.seasons.push({ season: c.season, spearman: +rho.toFixed(3), avg_innings: +(tot / n).toFixed(1) });
}
console.log("\n" + JSON.stringify(out));
