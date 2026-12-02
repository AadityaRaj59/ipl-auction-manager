import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CAP_LAKH, absorbAuction, aiRetain, bestXI, nextAuction, newCareer, playLeague, retentionProblems, updateForm } from "../src/career/career.js";
import { quickSetup } from "../src/engine/setups.js";
import { runAuction } from "../src/engine/runner.js";
import { prepareProbs } from "../src/sim/match.js";
import { mulberry32 } from "../src/engine/random.js";

const read = (f) => JSON.parse(readFileSync(new URL(`../public/data/${f}`, import.meta.url)));
const teams = read("teams_2027.json"), values = read("player_values.json"), ratings = read("player_ratings.json").players;
const P = prepareProbs(read("sim_probs.json"));

function careerAfterAuction() {
  const { state } = runAuction(quickSetup(teams, values), { seed: 4 });
  return newCareer(state, ratings, "MI");
}

describe("career mode", () => {
  it("plays a full season with a table, a champion and player stats", () => {
    const c = careerAfterAuction();
    const xis = Object.fromEntries(c.teams.map((t) => [t.id, bestXI(t)]));
    const r = playLeague(c, xis, P, mulberry32(1));
    expect(r.table).toHaveLength(10);
    expect(Object.values(r.pts).reduce((a, b) => a + b, 0)).toBe(90 * 2);
    expect(r.table).toContain(r.champion);
    expect(r.mine.length).toBeGreaterThanOrEqual(18);
    expect(r.orangeCap[0].runs).toBeGreaterThan(200);
  });

  it("moves ratings with form but keeps them in 1-99", () => {
    const c = careerAfterAuction();
    const xis = Object.fromEntries(c.teams.map((t) => [t.id, bestXI(t)]));
    const before = c.teams.flatMap((t) => t.squad.map((p) => p.bat));
    updateForm(c, playLeague(c, xis, P, mulberry32(2)).stats, mulberry32(3));
    const after = c.teams.flatMap((t) => t.squad.map((p) => p.bat));
    expect(after.some((x, i) => x !== before[i])).toBe(true);
    expect(after.every((x) => x >= 1 && x <= 99)).toBe(true);
  });

  it("enforces retention limits", () => {
    const c = careerAfterAuction();
    const mi = c.teams.find((t) => t.id === "MI");
    expect(retentionProblems(mi, mi.squad.slice(0, 7).map((p) => p.name))).toContain("at most 6 retentions");
    expect(retentionProblems(mi, mi.squad.slice(0, 2).map((p) => p.name))).toEqual([]);
    expect(aiRetain(mi).length).toBeLessThanOrEqual(5);
  });

  it("builds the next auction from retentions and plays it to the end", () => {
    const c = careerAfterAuction();
    const mi = c.teams.find((t) => t.id === "MI");
    const keep = mi.squad.slice(0, 3).map((p) => p.name);
    const setup = nextAuction(c, keep);
    expect(c.season).toBe(2028);
    const t = setup.teams.find((x) => x.id === "MI");
    expect(t.squad.map((p) => p.name)).toEqual(keep);
    expect(t.purse).toBe(CAP_LAKH - mi.squad.slice(0, 3).reduce((a, p) => a + p.price, 0));
    expect(setup.pool.length).toBeGreaterThan(100);
    const { state } = runAuction(setup, { seed: 8 });
    absorbAuction(c, state);
    expect(c.teams.every((x) => x.squad.length >= 11)).toBe(true);
  });
});
