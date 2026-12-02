import { describe, expect, it } from "vitest";
import { checkDeals, dealBlocks, intelReport, offerDeal, tendencyMultiplier } from "../src/ai/mind.js";
import { createRelations } from "../src/ai/relations.js";
import { miniSetup } from "../src/engine/setups.js";
import { createAuction, nextPlayer } from "../src/engine/auction.js";
import { assignOwners, walkAway } from "../src/ai/owners.js";
import { mulberry32 } from "../src/engine/random.js";

const teamsJson = { squad_max: 25, squad_min: 18, overseas_max: 8, teams: ["CSK", "DC", "GT", "KKR"].map((short) => ({ short, team: short, purse_cr: 30, slots_left: 6, overseas_slots_left: 2, retained: [] })) };
const pool = [...Array(24)].map((_, i) => ({ player: `P${i}`, id: `p${i}`, role: ["batter", "bowler", "allrounder", "keeper"][i % 4], overseas: i % 6 === 0, base_lakh: 50, fair_value_lakh: 400 - 10 * i }));

function fresh(seed = 3) {
  const rng = mulberry32(seed);
  const s = createAuction(miniSetup(teamsJson, pool));
  s.teams.forEach((t) => (t.startPurse = t.purse));
  const owners = assignOwners(s.teams, "CSK", rng);
  s.relations = createRelations(s.teams.map((t) => t.id));
  s.deals = [];
  nextPlayer(s, 0);
  return { s, owners, rng };
}

describe("learned tendencies", () => {
  it("nudges a franchise towards its habits, within limits, and never the Moneyball Nerd", () => {
    const s = { tendencies: { DC: { mult: { batter: 1.19, bowler: 0.9, overseas: 1, star: 1 } } } };
    expect(tendencyMultiplier(s, { teamId: "DC", kind: "showman" }, { role: "batter" })).toBeCloseTo(1.19);
    expect(tendencyMultiplier(s, { teamId: "DC", kind: "moneyball" }, { role: "batter" })).toBe(1);
    expect(tendencyMultiplier(s, { teamId: "XX", kind: "showman" }, { role: "batter" })).toBe(1);
  });
});

describe("backroom deals", () => {
  it("offers a swap of two different real targets", () => {
    const { s, owners, rng } = fresh();
    const d = offerDeal(s, owners, "CSK", rng);
    expect(d).not.toBeNull();
    expect(d.aiPlayer).not.toBe(d.humanPlayer);
  });

  it("keeps an honest owner out of the human's player, and punishes betrayal and broken promises", () => {
    const { s, owners } = fresh();
    const ai = Object.values(owners)[0];
    const d = { ai: ai.teamId, kind: ai.kind, aiPlayer: "p5", humanPlayer: s.lot.player.id, status: "active", betray: false };
    s.deals.push(d);
    expect(dealBlocks(s, ai)).toBe(true);
    d.betray = true;
    expect(dealBlocks(s, ai)).toBe(false);
    expect(checkDeals(s, ai.teamId, "CSK").type).toBe("betrayed");
    expect(s.relations.CSK[ai.teamId]).toBe(-40);

    const d2 = { ai: ai.teamId, kind: ai.kind, aiPlayer: s.lot.player.id, humanPlayer: "p9", status: "active", betray: false };
    s.deals = [d2];
    expect(checkDeals(s, "CSK", "CSK").type).toBe("broken");
    expect(s.relations[ai.teamId].CSK).toBe(-40);
  });
});

describe("intel cards", () => {
  it("names the keenest rival and a rounded maximum", () => {
    const { s, owners, rng } = fresh();
    const r = intelReport(s, owners, (o) => walkAway(s, o, rng), "CSK");
    expect(["DC", "GT", "KKR"]).toContain(r.team);
    expect(r.max % 25).toBe(0);
  });
});
