import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { megaSetup, miniSetup } from "../src/engine/setups.js";
import { runAuction } from "../src/engine/runner.js";
import { samplePool } from "../scripts/sample_pool.js";

const teams2027 = JSON.parse(readFileSync(new URL("../public/data/teams_2027.json", import.meta.url)));

describe("full auctions with Level 1 AI owners", () => {
  it("a mega auction plays from start to results without breaking any rule", () => {
    const { state, summary } = runAuction(megaSetup(samplePool(260, 1)), { seed: 3 });
    expect(state.phase).toBe("RESULTS");
    for (const t of summary) {
      expect(t.purseLeft).toBeGreaterThanOrEqual(0);
      expect(t.squad).toBeLessThanOrEqual(25);
      expect(t.overseas).toBeLessThanOrEqual(8);
      expect(t.squad).toBeGreaterThanOrEqual(18);
    }
  });

  it("a mini auction starts from the real 2027 retentions and purses", () => {
    const setup = miniSetup(teams2027, samplePool(120, 2));
    const lsg = setup.teams.find((t) => t.id === "LSG");
    expect(lsg.purse).toBe(4745);
    expect(lsg.squadMax - lsg.squad.length).toBe(7);
    const { state, summary } = runAuction(setup, { seed: 5 });
    expect(state.phase).toBe("RESULTS");
    for (const t of summary) {
      const team = state.teams.find((x) => x.id === t.id);
      expect(t.purseLeft).toBeGreaterThanOrEqual(0);
      expect(t.squad).toBeLessThanOrEqual(team.squadMax);
      expect(t.overseas).toBeLessThanOrEqual(team.overseasMax);
    }
  });

  it("is reproducible with the same seed", () => {
    const a = runAuction(megaSetup(samplePool(200, 9)), { seed: 11 }).state.sold.map((p) => p.price);
    const b = runAuction(megaSetup(samplePool(200, 9)), { seed: 11 }).state.sold.map((p) => p.price);
    expect(a).toEqual(b);
  });
});
