// Mind games (Phase 5): learned franchise habits, backroom deals, price-driving bluffs and intel cards.
import { canBid, nextBid } from "../engine/rules.js";
import { openNeeds, itemLabel } from "./plan.js";

// ---- learned tendencies (tendencies.json from ml/src/build_tendencies.py) ----
export function tendencyMultiplier(state, owner, player) {
  if (owner.kind === "moneyball" || owner.kind === "autopilot") return 1;
  const t = state.tendencies?.[owner.teamId]?.mult;
  if (!t) return 1;
  let m = t[player.role] ?? 1;
  if (player.overseas) m *= t.overseas ?? 1;
  if (player.set === "Marquee") m *= t.star ?? 1;
  return Math.min(1.3, Math.max(0.8, m));
}

// ---- backroom deals ----
// An AI owner offers: "leave my target and I'll leave yours". It may betray the deal later.
const BETRAY = { grudge: 0.3, oldfox: 0.25, showman: 0.15, panicker: 0.15, youth: 0.1, moneyball: 0.05 };

export function offerDeal(state, owners, humanId, rng) {
  const me = state.teams.find((t) => t.id === humanId);
  const pool = [...state.queue];
  const wanted = (team) => pool.filter((p) => openNeeds(team).some((i) => i.left > 0 && (i.role === p.role || i.role === "any")
    && (i.overseas == null || i.overseas === p.overseas))).sort((a, b) => b.fair - a.fair);
  const mine = wanted(me)[0];
  if (!mine) return null;
  const ais = Object.values(owners).filter((o) => o.kind !== "autopilot");
  for (let tries = 0; tries < 10; tries++) {
    const o = ais[Math.floor(rng() * ais.length)];
    const theirs = wanted(state.teams.find((t) => t.id === o.teamId)).find((p) => p.id !== mine.id);
    if (!theirs) continue;
    return { ai: o.teamId, kind: o.kind, aiPlayer: theirs.id, aiPlayerName: theirs.name,
             humanPlayer: mine.id, humanPlayerName: mine.name, status: "offered",
             betray: rng() < (BETRAY[o.kind] ?? 0.1) };
  }
  return null;
}

// Owners honour active deals by sitting out the lot (unless they secretly planned to betray).
export function dealBlocks(state, owner) {
  const id = state.lot?.player.id;
  return (state.deals ?? []).some((d) => d.status === "active" && d.ai === owner.teamId && d.humanPlayer === id && !d.betray);
}

// Call after any bid. Returns a deal event for the chat, or null.
export function checkDeals(state, teamId, humanId) {
  const id = state.lot?.player.id;
  for (const d of state.deals ?? []) {
    if (d.status !== "active") continue;
    if (teamId === d.ai && id === d.humanPlayer) {
      d.status = "betrayed";
      if (state.relations?.[humanId]) state.relations[humanId][d.ai] = Math.max(-100, (state.relations[humanId][d.ai] ?? 0) - 40);
      return { type: "betrayed", deal: d };
    }
    if (teamId === humanId && id === d.aiPlayer) {
      d.status = "broken";
      if (state.relations?.[d.ai]) state.relations[d.ai][humanId] = Math.max(-100, (state.relations[d.ai][humanId] ?? 0) - 40);
      return { type: "broken", deal: d };
    }
  }
  return null;
}

// ---- price-driving bluffs ----
// Nobody genuinely wants the player any more, but an owner who dislikes the leader pushes the price
// up to drain their purse, and risks being stuck with the player.
export function bluffBid(state, owners, walkAwayOf, rng) {
  const lot = state.lot;
  if (!lot.leader) return null;
  const amount = nextBid(lot);
  for (const o of Object.values(owners)) {
    if (!["grudge", "showman", "oldfox"].includes(o.kind) || o.teamId === lot.leader) continue;
    lot.bluffed ??= {};
    if (lot.bluffed[o.teamId]) continue;
    const hates = o.kind === "grudge" ? o.grudgeAgainst === lot.leader : (state.relations?.[o.teamId]?.[lot.leader] ?? 0) <= -30;
    if (!hates) continue;
    const team = state.teams.find((t) => t.id === o.teamId);
    if (!canBid(team, lot, amount, state.rules) || amount > walkAwayOf(o) * 1.2) continue;
    lot.bluffed[o.teamId] = true;              // one bluff per owner per lot
    if (rng() < 0.35) return { teamId: o.teamId, amount, bluff: true };
  }
  return null;
}

// ---- intel cards ----
// Reveals the keenest rival on this lot: roughly how far they'll go, and what they still must buy.
export function intelReport(state, owners, walkAwayOf, humanId) {
  const rivals = Object.values(owners).filter((o) => o.teamId !== humanId && o.kind !== "autopilot")
    .map((o) => ({ o, max: walkAwayOf(o) })).sort((a, b) => b.max - a.max);
  const top = rivals[0];
  if (!top) return null;
  const team = state.teams.find((t) => t.id === top.o.teamId);
  const musts = openNeeds(team).filter((i) => i.mustLeft > 0).map((i) => itemLabel(i));
  const round = (x) => Math.max(0, Math.round(x / 25) * 25);
  return { team: team.id, kind: top.o.kind, max: round(top.max), keen: top.max >= (state.lot.currentBid ?? state.lot.player.base),
           musts, needs: openNeeds(team).filter((i) => i.left > 0).map((i) => itemLabel(i)) };
}
