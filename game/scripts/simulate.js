// Headless auction: node scripts/simulate.js [mega|mini] [seed]
import { readFileSync, existsSync } from "node:fs";
import { megaSetup, miniSetup } from "../src/engine/setups.js";
import { runAuction } from "../src/engine/runner.js";
import { PERSONALITIES } from "../src/ai/owners.js";
import { samplePool } from "./sample_pool.js";

const mode = process.argv[2] || "mini";
const seed = Number(process.argv[3] || 7);
const valuesPath = new URL("../public/data/player_values.json", import.meta.url);
const values = existsSync(valuesPath) ? JSON.parse(readFileSync(valuesPath)) : samplePool(mode === "mega" ? 260 : 120, seed);
const setup = mode === "mega"
  ? megaSetup(values)
  : miniSetup(JSON.parse(readFileSync(new URL("../public/data/teams_2027.json", import.meta.url))), values);

const { state, owners, summary } = runAuction(setup, { seed });
const cr = (l) => `₹${(l / 100).toFixed(2)} cr`;
console.log(`${mode} auction, seed ${seed}: ${state.sold.length} sold, ${state.log.filter((e) => e.type === "unsold").length} unsold events`);
console.log("\nTop buys:");
[...state.sold].sort((a, b) => b.price - a.price).slice(0, 8)
  .forEach((p) => console.log(`  ${p.name.padEnd(22)} ${p.team.padEnd(5)} ${cr(p.price).padStart(12)}  (fair ${cr(p.fair)})`));
console.log("\nTeams:");
for (const t of summary) {
  const o = owners[t.id];
  console.log(`  ${t.id.padEnd(5)} ${(o ? PERSONALITIES[o.kind].name : "You").padEnd(20)} squad ${String(t.squad).padStart(2)}`
    + `  overseas ${t.overseas}  spent ${cr(t.spent).padStart(11)}  left ${cr(t.purseLeft).padStart(11)}`
    + (t.belowMinimum ? "  BELOW MINIMUM" : ""));
}

// Squad strength after the auction (Brain 3): dominance score + 1,000 quick seasons.
const ratingsPath = new URL("../public/data/player_ratings.json", import.meta.url);
if (existsSync(ratingsPath)) {
  const { dominance } = await import("../src/sim/strength.js");
  const { simulateSeasons } = await import("../src/sim/season.js");
  const ratings = JSON.parse(readFileSync(ratingsPath)).players;
  const dom = Object.fromEntries(state.teams.map((t) => [t.id, dominance(t.squad, ratings)]));
  const odds = simulateSeasons(Object.fromEntries(Object.entries(dom).map(([k, v]) => [k, v.score])));
  console.log("\nSquad strength (bat / bowl / balance / overseas / bench) and title odds:");
  for (const [id, d] of Object.entries(dom).sort((a, b) => b[1].score - a[1].score)) {
    const p = d.parts;
    console.log(`  ${id.padEnd(5)} ${String(d.score).padStart(3)}   ${[p.batting, p.bowling, p.balance, p.overseas, p.bench].map((x) => String(x).padStart(3)).join(" ")}`
      + `   title ${(100 * odds[id].title).toFixed(1).padStart(5)}%  playoffs ${(100 * odds[id].playoffs).toFixed(0).padStart(3)}%`
      + `  pace ${d.pace} spin ${d.spin}${d.guessed ? `  (${d.guessed} unrated)` : ""}`);
  }
}
