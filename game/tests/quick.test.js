import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { quickSetup } from "../src/engine/setups.js";
import { runAuction } from "../src/engine/runner.js";

const teams = JSON.parse(readFileSync(new URL("../public/data/teams_2027.json", import.meta.url)));
const values = JSON.parse(readFileSync(new URL("../public/data/player_values.json", import.meta.url)));

describe("quick auction", () => {
  it("uses 30 real players from every role with a faster clock", () => {
    const q = quickSetup(teams, values);
    expect(q.pool).toHaveLength(30);
    for (const r of ["batter", "keeper", "allrounder", "bowler"]) expect(q.pool.some((p) => p.role === r)).toBe(true);
    expect(q.rules.timerMs).toBeLessThan(10000);
  });

  it("plays to the end", () => {
    const { state } = runAuction(quickSetup(teams, values), { seed: 9 });
    expect(state.phase).toBe("RESULTS");
    expect(state.sold.length).toBeGreaterThan(10);
  });
});
