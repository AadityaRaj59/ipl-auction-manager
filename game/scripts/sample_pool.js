// A made-up player pool (fictional names) for tests and simulations until the real pool is in.
import { mulberry32 } from "../src/engine/random.js";

const ROLES = ["batter", "batter", "bowler", "bowler", "allrounder", "keeper"];
const BASES = [30, 30, 30, 30, 50, 75, 100, 150, 200];

export function samplePool(n = 200, seed = 1) {
  const rng = mulberry32(seed);
  return Array.from({ length: n }, (_, i) => {
    const base = BASES[Math.floor(rng() * BASES.length)];
    const star = rng() < 0.08;
    const fair = Math.round(base * (star ? 3 + rng() * 6 : 0.9 + rng() * 1.6));
    return { player: `Sample Player ${i + 1}`, id: `s${i + 1}`, role: ROLES[Math.floor(rng() * ROLES.length)],
             overseas: rng() < 0.3, base_lakh: base, fair_value_lakh: Math.max(base, fair), capped: rng() < 0.5 };
  });
}
