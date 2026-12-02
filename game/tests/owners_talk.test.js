import { describe, expect, it } from "vitest";
import { EVENTS, LINES, line } from "../src/ai/lines.js";
import { bidMood, createRelations, opinion, updateRelations, worstEnemy } from "../src/ai/relations.js";
import { PERSONALITIES } from "../src/ai/owners.js";
import { runAuction } from "../src/engine/runner.js";
import { miniSetup } from "../src/engine/setups.js";
import { mulberry32 } from "../src/engine/random.js";

describe("line bank", () => {
  it("has lines for every owner and every event, using only known slots", () => {
    for (const kind of Object.keys(PERSONALITIES).filter((k) => k !== "autopilot")) {
      for (const ev of EVENTS) {
        expect(LINES[kind][ev]?.length, `${kind}.${ev}`).toBeGreaterThanOrEqual(4);
        for (const l of LINES[kind][ev]) expect(l.match(/\{(\w+)\}/g) ?? []).toSatisfy((m) => m.every((x) => ["{player}", "{price}", "{team}", "{fair}"].includes(x)));
      }
    }
  });

  it("fills the slots and does not repeat a line straight away", () => {
    const rng = mulberry32(3);
    const got = [...Array(6)].map(() => line("showman", "bid", { player: "A", price: "₹1 cr" }, rng));
    expect(got.every((l) => !l.includes("{"))).toBe(true);
    for (let i = 1; i < got.length; i++) expect(got[i]).not.toBe(got[i - 1]);
  });
});

describe("relationships", () => {
  const owners = { A: { kind: "showman" }, B: { kind: "grudge" }, C: { kind: "oldfox" } };
  const lot = (bids, leader, price, fair = 100) => ({ bids: bids.map((team) => ({ team })), leader, currentBid: price, player: { fair } });

  it("starts at zero and drops between teams that fight over a player", () => {
    const rel = createRelations(["A", "B", "C"]);
    expect(opinion(rel, "A", "B")).toBe(0);
    updateRelations(rel, owners, lot(["A", "C", "A"], "A", 150), true);
    expect(opinion(rel, "C", "A")).toBeLessThan(0);
    expect(opinion(rel, "A", "C")).toBeLessThan(0);
    expect(opinion(rel, "C", "A")).toBeLessThan(opinion(rel, "A", "C")); // losing hurts more
  });

  it("makes the Grudge-holder hold it twice as hard and never cool off", () => {
    const rel = createRelations(["A", "B", "C"]);
    updateRelations(rel, owners, lot(["B", "A"], "A", 200), true);
    updateRelations(rel, owners, lot(["C", "A"], "C", 100), true); // B not involved: others cool, B doesn't
    expect(opinion(rel, "B", "A")).toBe(-24);
    expect(worstEnemy(rel, "B")).toBe("A");
  });

  it("switches to taunts below -30", () => {
    const rel = createRelations(["A", "B"]);
    rel.A.B = -40;
    expect(bidMood(rel, "A", "B")).toBe("taunt");
    expect(bidMood(rel, "B", "A")).toBe("bid");
  });

  it("builds up during a full auction", () => {
    const teams = { squad_max: 25, squad_min: 18, overseas_max: 8, teams: ["CSK", "DC", "GT", "KKR"].map((short) => ({ short, team: short, purse_cr: 20, slots_left: 4, overseas_slots_left: 2, retained: [] })) };
    const pool = [...Array(30)].map((_, i) => ({ player: `P${i}`, role: ["batter", "bowler", "allrounder", "keeper"][i % 4], overseas: i % 5 === 0, base_lakh: 50, fair_value_lakh: 100 + 20 * (i % 7) }));
    const { state } = runAuction(miniSetup(teams, pool), { seed: 5 });
    const all = Object.values(state.relations).flatMap((r) => Object.values(r));
    expect(all.some((v) => v < 0)).toBe(true);
  });
});
