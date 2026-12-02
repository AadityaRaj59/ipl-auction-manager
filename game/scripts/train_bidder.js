// Train "The Machine": search for the walk-away weights that build the strongest squad, by self-play
// against the six personality owners on the real 2027 mini auction. Cross-entropy method (no GPU).
// Reward = dominance score of the learner's final squad - 25 x share of purse left unspent.
//   node scripts/train_bidder.js [iterations] [samples]
import { readFileSync, writeFileSync } from "node:fs";
import { miniSetup } from "../src/engine/setups.js";
import { PHASE, createAuction, hammer, nextPlayer, placeBid } from "../src/engine/auction.js";
import { mulberry32 } from "../src/engine/random.js";
import { DEFAULT_POLICY, POLICY_FEATURES, assignOwners, planAiBid, updateGrudges } from "../src/ai/owners.js";
import { createRelations } from "../src/ai/relations.js";
import { dominance } from "../src/sim/strength.js";

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url)));
const teamsJson = read("teams_2027.json"), values = read("player_values.json"), ratings = read("player_ratings.json").players;
const tendencies = read("tendencies.json").teams;
const ITER = +(process.argv[2] || 30), SAMPLES = +(process.argv[3] || 32), SEEDS = 12;

function play(policy, seed, seatIdx) {
  const rng = mulberry32(seed);
  const s = createAuction(miniSetup(teamsJson, values));
  s.teams.forEach((t) => (t.startPurse = t.purse));
  const owners = assignOwners(s.teams, null, rng);
  const seat = s.teams[seatIdx % s.teams.length].id;
  owners[seat].kind = "learner";
  Object.assign(s, { relations: createRelations(s.teams.map((t) => t.id)), tendencies, policy, mindGames: false });
  let now = 0;
  nextPlayer(s, now);
  while (s.phase !== PHASE.RESULTS) {
    if (s.phase === PHASE.SOLD || s.phase === PHASE.UNSOLD) { updateGrudges(s, owners); nextPlayer(s, now); continue; }
    const plan = planAiBid(s, owners, now, rng);
    if (plan && plan.at <= s.lot.deadline) { now = plan.at; placeBid(s, plan.teamId, now); } else { now = s.lot.deadline; hammer(s); }
  }
  const scores = Object.fromEntries(s.teams.map((t) => [t.id, dominance(t.squad, ratings).score]));
  const me = s.teams.find((t) => t.id === seat);
  const rank = 1 + Object.values(scores).filter((v) => v > scores[seat]).length;
  // Strength gained over the retained squad: what the auction itself added.
  const gain = scores[seat] - dominance(me.squad.filter((p) => p.retained), ratings).score;
  return { reward: gain - 25 * (me.purse / me.startPurse), gain, rank, left: me.purse / me.startPurse };
}

const evaluate = (policy, seeds) => {
  const r = seeds.map((sd, i) => play(policy, sd, sd + i));
  const avg = (k) => r.reduce((a, x) => a + x[k], 0) / r.length;
  return { reward: avg("reward"), gain: avg("gain"), rank: avg("rank"), left: avg("left") };
};

const rng = mulberry32(42);
const gauss = () => Math.sqrt(-2 * Math.log(rng() + 1e-12)) * Math.cos(2 * Math.PI * rng());
let mu = [...DEFAULT_POLICY], sigma = mu.map(() => 0.3);
const history = [];
const t0 = Date.now();
for (let it = 0; it < ITER; it++) {
  const seeds = [...Array(SEEDS)].map((_, i) => 1000 * it + 17 * i + 1);
  const cands = [...Array(SAMPLES)].map(() => mu.map((m, i) => (i === 0 ? m + 0.5 * sigma[i] * gauss() : m + sigma[i] * gauss())));
  const scored = cands.map((c) => ({ c, ...evaluate(c, seeds) })).sort((a, b) => b.reward - a.reward);
  const elite = scored.slice(0, Math.max(3, Math.floor(SAMPLES / 4)));
  mu = mu.map((_, i) => elite.reduce((a, e) => a + e.c[i], 0) / elite.length);
  sigma = sigma.map((_, i) => Math.max(0.03, Math.sqrt(elite.reduce((a, e) => a + (e.c[i] - mu[i]) ** 2, 0) / elite.length)));
  history.push({ iter: it + 1, best_reward: +scored[0].reward.toFixed(2), elite_reward: +(elite.reduce((a, e) => a + e.reward, 0) / elite.length).toFixed(2) });
  console.log(`iter ${it + 1}: best reward ${scored[0].reward.toFixed(2)}, elite mean ${history.at(-1).elite_reward}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}

// Held-out check: the learned weights vs the starting weights on fresh auctions.
const test = [...Array(100)].map((_, i) => 90000 + 31 * i);
const before = evaluate(DEFAULT_POLICY, test), after = evaluate(mu, test);
const out = { features: POLICY_FEATURES, weights: mu.map((x) => +x.toFixed(3)), history,
  held_out: { auctions: test.length, start: before, learned: after },
  method: "Cross-entropy method, self-play vs the six personality owners on the 2027 mini auction" };
writeFileSync(new URL("../public/data/policy.json", import.meta.url), JSON.stringify(out, null, 1));
console.log("weights", out.weights);
console.log("held-out start  ", before);
console.log("held-out learned", after);
