import { describe, expect, it } from "vitest";
import { PHASE, createAuction, nextPlayer, placeBid, tick } from "../src/engine/auction.js";

const P = (name, base = 50, o = {}) => ({ id: name, name, base, fair: base * 2, role: "batter", overseas: false, ...o });
const setup = (pool) => createAuction({
  teams: [{ id: "A", purse: 1000, squad: [] }, { id: "B", purse: 1000, squad: [] }],
  pool, rules: { squadMin: 1, squadMax: 3, timerMs: 10000, acceleratedTimerMs: 5000 },
});

describe("state machine", () => {
  it("SETUP -> PLAYER_UP -> BIDDING -> SOLD", () => {
    const s = setup([P("x")]);
    expect(s.phase).toBe(PHASE.SETUP);
    nextPlayer(s, 0);
    expect(s.phase).toBe(PHASE.PLAYER_UP);
    expect(placeBid(s, "A", 1000).ok).toBe(true);
    expect(s.phase).toBe(PHASE.BIDDING);
    expect(placeBid(s, "B", 2000).ok).toBe(true);
    expect(s.lot.currentBid).toBe(55);
    tick(s, 11999);
    expect(s.phase).toBe(PHASE.BIDDING);            // timer was reset by B's bid at 2000
    tick(s, 12000);
    expect(s.phase).toBe(PHASE.SOLD);
    const b = s.teams.find((t) => t.id === "B");
    expect(b.purse).toBe(945);
    expect(b.squad.map((p) => p.name)).toEqual(["x"]);
  });

  it("no bids -> UNSOLD, then offered again in the accelerated round", () => {
    const s = setup([P("x"), P("y")]);
    nextPlayer(s, 0);
    tick(s, 10000);
    expect(s.phase).toBe(PHASE.UNSOLD);
    nextPlayer(s, 10000);                              // y
    placeBid(s, "A", 10500);
    tick(s, 20500);
    expect(s.phase).toBe(PHASE.SOLD);
    nextPlayer(s, 20500);                              // queue empty -> accelerated round with x
    expect(s.round).toBe("accelerated");
    expect(s.lot.player.name).toBe("x");
    expect(s.lot.timer).toBe(5000);
    tick(s, 25500);
    nextPlayer(s, 25500);
    expect(s.phase).toBe(PHASE.RESULTS);               // unsold twice -> done
  });

  it("rejects bids after the timer runs out", () => {
    const s = setup([P("x")]);
    nextPlayer(s, 0);
    expect(placeBid(s, "A", 10001).problems).toContain("the timer has run out");
  });

  it("ends early when every team is full", () => {
    const s = setup([P("a"), P("b"), P("c"), P("d"), P("e"), P("f"), P("g")]);
    let now = 0;
    for (let i = 0; i < 6; i++) {
      nextPlayer(s, now);
      placeBid(s, i % 2 ? "B" : "A", now);
      now += 10000;
      tick(s, now);
    }
    nextPlayer(s, now);
    expect(s.phase).toBe(PHASE.RESULTS);
    expect(s.queue.map((p) => p.name)).toEqual(["g"]);
  });
});
