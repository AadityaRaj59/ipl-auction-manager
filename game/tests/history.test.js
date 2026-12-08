import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { historySetup, realBuys } from "../src/engine/setups.js";
import { runAuction } from "../src/engine/runner.js";
import { cleanCode, makeCode } from "../src/net/room.js";

const history = JSON.parse(readFileSync(new URL("../public/data/history.json", import.meta.url))).auctions;

describe("history replay", () => {
  it("has the last three real auctions, each with ten franchises", () => {
    expect(history.map((a) => a.season)).toEqual([2024, 2025, 2026]);
    for (const a of history) expect(a.teams).toHaveLength(10);
  });

  it("gives each team its real slots, overseas slots and a purse covering what it really spent", () => {
    const a = history[2], h = historySetup(a);
    expect(h.pool).toHaveLength(a.players.length);
    for (const t of h.teams) {
      const real = realBuys(a, t.id);
      expect(t.squadMax).toBe(real.length);
      expect(t.overseasMax).toBe(real.filter((p) => p.overseas).length);
      expect(t.purse).toBeGreaterThanOrEqual(t.realSpent);
    }
    // The AI remembers the market; the scout shows the model's out-of-sample price.
    const green = h.pool.find((p) => p.name === "Cameron Green");
    expect(green.realPrice).toBeGreaterThan(green.scout);
    expect(green.fair).toBeLessThan(green.realPrice);
  });

  it("runs to the end inside every team's real limits", () => {
    const h = historySetup(history[0]);
    const { state: s } = runAuction(h, { seed: 3 });
    for (const t of s.teams) {
      expect(t.squad.length).toBeLessThanOrEqual(t.squadMax);
      expect(t.squad.filter((p) => p.overseas).length).toBeLessThanOrEqual(t.overseasMax);
      expect(t.purse).toBeGreaterThanOrEqual(0);
    }
    expect(s.sold.length).toBeGreaterThan(30);
  });
});

describe("private room codes", () => {
  it("are five unambiguous characters and survive sloppy typing", () => {
    const c = makeCode();
    expect(c).toMatch(/^[A-HJKMNP-Z2-9]{5}$/);
    expect(cleanCode(` ${c.toLowerCase()}-x `)).toBe(c);
  });
});
