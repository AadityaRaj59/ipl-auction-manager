import { describe, expect, it } from "vitest";
import { makePlan, openNeeds, planItemFor, planMultiplier, itemLabel } from "../src/ai/plan.js";

const sq = (roles) => roles.map((role, i) => ({ name: `r${i}`, role, overseas: false }));

describe("team plans", () => {
  it("a team with no keeper must buy one", () => {
    const plan = makePlan(sq(["batter", "batter", "batter", "batter", "bowler", "bowler", "bowler", "bowler", "bowler", "bowler", "allrounder", "allrounder"]), 4, 1);
    const k = plan.find((i) => i.role === "keeper");
    expect(k.must).toBeGreaterThan(0);
    expect(plan.reduce((a, i) => a + i.count, 0)).toBe(4);
    expect(plan.filter((i) => i.overseas).reduce((a, i) => a + i.count, 0)).toBe(1);
  });

  it("an empty mega-auction squad plans all 25 slots with 8 overseas", () => {
    const plan = makePlan([], 25, 8);
    expect(plan.reduce((a, i) => a + i.count, 0)).toBe(25);
    expect(plan.filter((i) => i.overseas).reduce((a, i) => a + i.count, 0)).toBe(8);
  });

  it("buying a player ticks off the matching need", () => {
    const team = { plan: [{ role: "batter", overseas: true, count: 2, must: 1 }, { role: "bowler", overseas: false, count: 1, must: 0 }], bought: [] };
    const os = { role: "batter", overseas: true };
    expect(planItemFor(team, os).role).toBe("batter");
    expect(planMultiplier(team, os)).toBe(1.5);                 // a must
    team.bought.push(os);
    expect(openNeeds(team)[0].left).toBe(1);
    expect(planMultiplier(team, os)).toBe(1.3);                 // still wanted, no longer a must
    team.bought.push(os);
    expect(planMultiplier(team, os)).toBe(0.7);                 // plan filled: off-plan now
    expect(planMultiplier(team, { role: "batter", overseas: false })).toBe(0.7);
  });

  it("labels read naturally", () => {
    expect(itemLabel({ role: "batter", overseas: true, count: 2 })).toBe("2 overseas batters");
    expect(itemLabel({ role: "keeper", overseas: false, count: 1 })).toBe("1 Indian wicketkeeper");
  });
});
