import { describe, expect, it } from "vitest";
import { dominance, pickXI, ratePlayer } from "../src/sim/strength.js";
import { simulateSeasons, winProb } from "../src/sim/season.js";

const P = (name, role, bat, bowl, extra = {}) => ({ name, role, overseas: false, bat, bowl, ...extra });
const table = (list) => Object.fromEntries(list.map((p) => [p.name, { bat: p.bat, bowl: p.bowl, bowl_type: p.type ?? null }]));
const squadOf = (list) => list.map(({ name, role, overseas }) => ({ name, role, overseas }));

function balanced(prefix = "", boost = 0) {
  return [
    P(`${prefix}K`, "keeper", 70 + boost, 5),
    ...[1, 2, 3, 4].map((i) => P(`${prefix}B${i}`, "batter", 65 + boost, 5)),
    ...[1, 2].map((i) => P(`${prefix}A${i}`, "allrounder", 50 + boost, 50 + boost, { type: i === 1 ? "pace" : "spin" })),
    ...[1, 2, 3].map((i) => P(`${prefix}F${i}`, "bowler", 10, 65 + boost, { type: "pace" })),
    P(`${prefix}S1`, "bowler", 10, 62 + boost, { type: "spin" }),
    ...[1, 2, 3, 4, 5, 6].map((i) => P(`${prefix}X${i}`, i % 2 ? "batter" : "bowler", i % 2 ? 40 : 10, i % 2 ? 5 : 40)),
  ];
}

describe("best XI", () => {
  it("never picks more than 4 overseas players", () => {
    const list = [...Array(8)].map((_, i) => P(`O${i}`, "batter", 90, 5, { overseas: true }))
      .concat([...Array(8)].map((_, i) => P(`I${i}`, "bowler", 10, 50)));
    const xi = pickXI(list.map((p) => ratePlayer(p, table(list))).map((p, i) => ({ ...p, overseas: list[i].overseas })));
    expect(xi.filter((p) => p.overseas).length).toBeLessThanOrEqual(4);
    expect(xi).toHaveLength(11);
  });

  it("always includes a keeper when the squad has one", () => {
    const list = balanced();
    const r = dominance(squadOf(list), table(list));
    expect(r.xi).toContain("K");
  });
});

describe("dominance score", () => {
  it("is between 0 and 100 and has five parts", () => {
    const list = balanced();
    const r = dominance(squadOf(list), table(list));
    expect(r.score).toBeGreaterThan(0);
    expect(r.score).toBeLessThanOrEqual(100);
    expect(Object.keys(r.parts)).toEqual(["batting", "bowling", "balance", "overseas", "bench"]);
  });

  it("rates a stronger version of the same squad higher", () => {
    const weak = balanced("w", 0), strong = balanced("s", 15);
    const all = table([...weak, ...strong]);
    expect(dominance(squadOf(strong), all).score).toBeGreaterThan(dominance(squadOf(weak), all).score);
  });

  it("punishes a squad with no keeper and no spin", () => {
    const good = balanced();
    const bad = good.map((p) => (p.role === "keeper" ? { ...p, role: "batter" } : p.type === "spin" ? { ...p, type: "pace" } : p));
    expect(dominance(squadOf(bad), table(bad)).parts.balance).toBeLessThan(dominance(squadOf(good), table(good)).parts.balance);
  });

  it("guesses a rating for players it has never seen", () => {
    const r = dominance([{ name: "Nobody", role: "bowler", overseas: false }], {});
    expect(r.guessed).toBe(1);
  });
});

describe("season simulator", () => {
  it("gives the stronger team the better title odds, and odds sum to 1", () => {
    const scores = { A: 70, B: 60, C: 55, D: 50, E: 50, F: 48, G: 45, H: 44, I: 42, J: 40 };
    const r = simulateSeasons(scores, { seasons: 2000 });
    const total = Object.values(r).reduce((a, x) => a + x.title, 0);
    expect(total).toBeCloseTo(1, 5);
    expect(r.A.title).toBeGreaterThan(r.J.title);
    expect(r.A.playoffs).toBeGreaterThan(0.5);
  });

  it("keeps a single match close to a coin flip for equal teams", () => {
    expect(winProb(50, 50)).toBeCloseTo(0.5);
    expect(winProb(60, 50)).toBeGreaterThan(0.6);
    expect(winProb(60, 50)).toBeLessThan(0.7);
  });
});

import { readFileSync } from "node:fs";
import { innings, lineup, playMatch, prepareProbs } from "../src/sim/match.js";
import { mulberry32 } from "../src/engine/random.js";

describe("ball-by-ball match", () => {
  const sp = JSON.parse(readFileSync(new URL("../public/data/sim_probs.json", import.meta.url)));
  const P = prepareProbs(sp);
  const xi = (bat, bowl) => [...Array(11)].map((_, i) => ({ name: `p${i}`, bat: i < 7 ? bat : 15, bowl: i >= 5 ? bowl : 10, type: i % 2 ? "pace" : "spin" }));

  it("keeps innings inside the rules and near real T20 scores", () => {
    const rng = mulberry32(2), A = lineup(xi(55, 50), P.bands), B = lineup(xi(55, 50), P.bands);
    let total = 0;
    for (let i = 0; i < 300; i++) {
      const r = innings(A, B, P, rng);
      expect(r.wkts).toBeLessThanOrEqual(10);
      expect(r.balls).toBeLessThanOrEqual(120);
      total += r.runs;
    }
    expect(total / 300).toBeGreaterThan(140);
    expect(total / 300).toBeLessThan(220);
  });

  it("lets the stronger team win more often", () => {
    const rng = mulberry32(4), S = lineup(xi(80, 75), P.bands), W = lineup(xi(35, 35), P.bands);
    let wins = 0;
    for (let i = 0; i < 400; i++) if (playMatch(S, W, P, rng).winner === "a") wins++;
    expect(wins / 400).toBeGreaterThan(0.6);
  });

  it("stops the chase once the target is passed", () => {
    const rng = mulberry32(5), A = lineup(xi(60, 50), P.bands);
    const r = innings(A, A, P, rng, 20);
    expect(r.runs).toBeLessThan(30);
  });
});
