// Quick season simulator: a league of 10 (each team plays the others twice: 18 games), top 4 to
// playoffs (qualifier, eliminator, qualifier 2, final), repeated many times.
// Win chance comes from the dominance gap. This is the V1 stand-in; the ball-by-ball simulator
// from Cricsheet probabilities (Phase 4) will replace the match model, not the season loop.
import { mulberry32 } from "../engine/random.js";

// 10 points of dominance gap ~= 64% win chance; T20 stays noisy, so the cap is about 80%.
export const winProb = (a, b, k = 0.06) => 1 / (1 + Math.exp(-k * (a - b)));

export function simulateSeasons(scores, { seasons = 1000, seed = 7 } = {}) {
  const rng = mulberry32(seed);
  const ids = Object.keys(scores);
  const res = Object.fromEntries(ids.map((id) => [id, { titles: 0, playoffs: 0, finishSum: 0 }]));
  const play = (a, b) => (rng() < winProb(scores[a], scores[b]) ? a : b);
  for (let s = 0; s < seasons; s++) {
    const pts = Object.fromEntries(ids.map((id) => [id, 0]));
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++)
        for (let g = 0; g < 2; g++) pts[play(ids[i], ids[j])] += 2;
    const table = [...ids].sort((a, b) => pts[b] - pts[a] || rng() - 0.5);
    table.forEach((id, i) => (res[id].finishSum += i + 1));
    const [t1, t2, t3, t4] = table;
    table.slice(0, 4).forEach((id) => res[id].playoffs++);
    const q1 = play(t1, t2), q1l = q1 === t1 ? t2 : t1;
    const el = play(t3, t4);
    const q2 = play(q1l, el);
    res[play(q1, q2)].titles++;
  }
  return Object.fromEntries(ids.map((id) => [id, {
    title: res[id].titles / seasons, playoffs: res[id].playoffs / seasons, avgFinish: res[id].finishSum / seasons,
  }]));
}
