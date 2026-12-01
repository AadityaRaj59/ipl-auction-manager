import { describe, expect, it } from "vitest";
import { DEFAULT_RULES, bidProblems, canBid, increment, maxAffordable, nextBid, reserveFor } from "../src/engine/rules.js";

const R = DEFAULT_RULES;
const squadOf = (n, overseas = 0) =>
  Array.from({ length: n }, (_, i) => ({ name: `p${i}`, overseas: i < overseas, role: "batter", price: 30 }));
const team = (o = {}) => ({ id: "A", purse: 1000, squad: [], ...o });
const lot = (o = {}) => ({ player: { name: "X", base: 50, overseas: false }, currentBid: null, leader: null, closed: false, ...o });

describe("bid increments", () => {
  it("grow with the price", () => {
    expect(increment(50)).toBe(5);
    expect(increment(150)).toBe(10);
    expect(increment(300)).toBe(20);
    expect(increment(1500)).toBe(25);
  });
  it("first bid is the base price, then current + increment", () => {
    expect(nextBid(lot())).toBe(50);
    expect(nextBid(lot({ currentBid: 95 }))).toBe(100);
    expect(nextBid(lot({ currentBid: 100 }))).toBe(110);
    expect(nextBid(lot({ currentBid: 480 }))).toBe(500);
    expect(nextBid(lot({ currentBid: 500 }))).toBe(525);
  });
});

describe("purse rule", () => {
  it("a team with 2 empty slots to the minimum and ₹1 crore left cannot bid ₹80 lakh", () => {
    const t = team({ purse: 100, squad: squadOf(R.squadMin - 2) });
    expect(reserveFor(t, R)).toBe(R.minBaseLakh);      // still needs 1 more after this buy
    expect(maxAffordable(t, R)).toBe(70);
    expect(bidProblems(t, lot({ currentBid: 75 }), 80, R)).toContain("must keep money for the minimum squad");
    expect(canBid(t, lot({ currentBid: 65 }), 70, R)).toBe(true);
  });
  it("cannot bid more than the purse", () => {
    const t = team({ purse: 40, squad: squadOf(R.squadMin) });
    expect(bidProblems(t, lot(), 50, R)).toContain("not enough purse");
  });
  it("needs no reserve once the minimum squad is reached", () => {
    expect(reserveFor(team({ squad: squadOf(R.squadMin) }), R)).toBe(0);
  });
});

describe("squad and overseas limits", () => {
  it("a full squad cannot bid", () => {
    expect(bidProblems(team({ squad: squadOf(R.squadMax) }), lot(), 50, R)).toContain("squad is full");
  });
  it("overseas cap blocks overseas players only", () => {
    const t = team({ squad: squadOf(10, R.overseasMax) });
    const os = lot({ player: { name: "O", base: 50, overseas: true } });
    expect(bidProblems(t, os, 50, R)).toContain("overseas cap reached");
    expect(canBid(t, lot(), 50, R)).toBe(true);
  });
  it("per-team limits override the defaults (mini auction slots)", () => {
    const t = team({ squad: squadOf(20), squadMax: 20 });
    expect(bidProblems(t, lot(), 50, R)).toContain("squad is full");
  });
});

describe("bidding etiquette", () => {
  it("a team cannot raise its own bid", () => {
    expect(bidProblems(team(), lot({ currentBid: 50, leader: "A" }), 55, R)).toContain("a team cannot raise its own bid");
  });
  it("bids must be exactly the next increment", () => {
    expect(bidProblems(team(), lot({ currentBid: 50, leader: "B" }), 60, R)[0]).toMatch(/exactly 55/);
  });
});
