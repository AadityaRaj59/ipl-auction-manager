// Level 1 AI owners: rule-based bidders with fictional personalities (never real franchise owners).
// Walk-away price per lot:
//   max_bid = fair_value x need_multiplier x personality_multiplier x random(0.9, 1.1)
//   capped at what the team can afford while keeping money for its minimum squad.
import { limit, maxAffordable, nextBid, overseasCount, canBid } from "../engine/rules.js";
import { uniform } from "../engine/random.js";
import { planItemFor, planMultiplier } from "./plan.js";
import { updateRelations } from "./relations.js";
import { bluffBid, dealBlocks, tendencyMultiplier } from "./mind.js";

export const PERSONALITIES = {
  showman:   { name: "The Showman",       style: "Loud, star-obsessed" },
  moneyball: { name: "The Moneyball Nerd", style: "Calm, data-driven" },
  grudge:    { name: "The Grudge-holder", style: "Proud, petty" },
  panicker:  { name: "The Panicker",      style: "Nervous" },
  youth:     { name: "The Youth Scout",   style: "Patient" },
  oldfox:    { name: "The Old Fox",       style: "Quiet, cunning" },
};
PERSONALITIES.learner = { name: "The Machine", style: "Self-taught over thousands of practice auctions" };
const ORDER = Object.keys(PERSONALITIES);
// Plays the human's team when they choose "Sim to the end": follows the plan, no personality.
PERSONALITIES.autopilot = { name: "Autopilot (you)", style: "Follows your shopping list" };

// Give the 9 AI teams personalities (each of the 6 used at least once).
export function assignOwners(teams, humanTeamId, rng) {
  const humans = new Set([].concat(humanTeamId ?? []));   // one human, or several on one device
  const ai = teams.filter((t) => !humans.has(t.id));
  const kinds = [...ORDER, ...ORDER].slice(0, ai.length);
  for (let i = kinds.length - 1; i > 0; i--) {           // seeded shuffle
    const j = Math.floor(rng() * (i + 1));
    [kinds[i], kinds[j]] = [kinds[j], kinds[i]];
  }
  return Object.fromEntries(ai.map((t, i) => [t.id, { teamId: t.id, kind: kinds[i], grudgeAgainst: null }]));
}

// How badly the team needs this player's role (1 = neutral).
export function needMultiplier(team, player, rules) {
  const squad = team.squad;
  const slotsLeft = limit(team, rules, "squadMax") - squad.length;
  if (slotsLeft <= 0) return 0;
  if (player.overseas && overseasCount(team) >= limit(team, rules, "overseasMax")) return 0;
  const has = (role) => squad.filter((p) => p.role === role).length;
  let m = 1;
  if (player.role === "keeper" && has("keeper") === 0) m *= 1.4;
  if (player.role === "bowler" && has("bowler") < 5) m *= 1.15;
  if (player.role === "allrounder" && has("allrounder") < 3) m *= 1.1;
  const belowMin = limit(team, rules, "squadMin") - squad.length;
  if (belowMin > 0 && belowMin >= slotsLeft - 1) m *= 1.2;   // must fill the squad
  if (team.plan) {
    // A team with a plan follows it instead of the generic role rules above.
    m = planMultiplier(team, player);
    if (belowMin > 0 && belowMin >= slotsLeft - 1) m = Math.max(m, 1.2);
  }
  return m;
}

export function personalityMultiplier(owner, player, ctx) {
  switch (owner.kind) {
    case "showman":   return ctx.isMarquee ? 1.4 : 1.0;
    case "moneyball": return 1.0;
    case "grudge":    return 1.05;   // + up to 1.25 total against his target while it leads: rivalryMultiplier
    case "panicker":  return ctx.slotsLeft <= 3 || ctx.purseShare < 0.15 ? 1.35 : 0.95;
    case "youth":     return player.capped === false || player.fair <= 100 ? 1.3 : 0.75;
    case "oldfox":    return ctx.accelerated || ctx.lateInAuction ? 1.2 : 0.85;
    default:          return 1.0;
  }
}

// Money pressure: a team with lots of purse per open slot (vs the quality left in the pool)
// pays more; a squeezed team pays less. The Moneyball Nerd ignores it and never exceeds fair value.
export function wealthMultiplier(state, team, owner) {
  if (owner.kind === "moneyball") return 1;
  const slotsLeft = Math.max(1, limit(team, state.rules, "squadMax") - team.squad.length);
  // Compare with the players who will actually be bought: the best N left, N = open slots in the room.
  // (A big pool full of base-price players must not make every owner feel rich.)
  state._fairCache ??= {};
  const key = `${state.queue.length}`;
  if (state._fairCache.key !== key) {
    const open = state.teams.reduce((a, t) => a + Math.max(0, limit(t, state.rules, "squadMax") - t.squad.length), 0);
    const left = [state.lot.player, ...state.queue].map((p) => p.fair).sort((a, b) => b - a).slice(0, Math.max(1, open));
    state._fairCache = { key, avg: left.reduce((a, b) => a + b, 0) / left.length };
  }
  const ratio = team.purse / slotsLeft / Math.max(state._fairCache.avg, 1);
  return Math.min(2.0, Math.max(0.8, Math.sqrt(ratio)));
}

// Checked live on every bid (the walk-away above is fixed per lot): owners go a little further
// when the team leading is one they dislike. The Grudge-holder goes much further against his target.
export function rivalryMultiplier(state, owner, leader) {
  if (!leader || owner.kind === "moneyball") return 1;
  if (owner.kind === "grudge") return leader === owner.grudgeAgainst ? 1.25 / 1.05 : 1;
  const v = state.relations?.[owner.teamId]?.[leader] ?? 0;
  return v < -30 ? 1 + Math.min(0.1, (-v - 30) / 500) : 1;
}

// The Machine: a walk-away rule whose weights were learned by self-play (scripts/train_bidder.js ->
// policy.json). walk-away = fair x exp(weights . features).
export const POLICY_FEATURES = ["bias", "must", "onList", "offList", "wealth", "marquee", "late", "mustFill"];
export const DEFAULT_POLICY = [0, 0.4, 0.25, -0.35, 0.5, 0, 0.1, 0.2];
export function learnedFeatures(state, team, player, ctx) {
  const item = planItemFor(team, player);
  const belowMin = limit(team, state.rules, "squadMin") - team.squad.length;
  const w = wealthMultiplier(state, team, { kind: "x" });
  return [1, item && item.mustLeft > 0 ? 1 : 0, item && item.role !== "any" ? 1 : 0, item ? 0 : 1,
          Math.log(w * w), ctx.isMarquee ? 1 : 0, ctx.lateInAuction ? 1 : 0, belowMin > 0 && belowMin >= ctx.slotsLeft - 1 ? 1 : 0];
}
export function learnedMultiplier(state, team, owner, player, ctx) {
  if (needMultiplier(team, player, state.rules) === 0) return 0;   // no slot / overseas cap reached
  const wts = state.policy ?? DEFAULT_POLICY;
  const f = learnedFeatures(state, team, player, ctx);
  return Math.exp(f.reduce((a, x, i) => a + x * (wts[i] ?? 0), 0));
}

// Walk-away price for this owner on the current lot (computed once per lot, then cached).
export function walkAway(state, owner, rng) {
  const lot = state.lot;
  lot.walkAway ??= {};
  if (lot.walkAway[owner.teamId] != null) return lot.walkAway[owner.teamId];
  const team = state.teams.find((t) => t.id === owner.teamId);
  const p = lot.player;
  const total = state.sold.length + state.queue.length + state.unsold.length + 1;
  const ctx = {
    isMarquee: p.set === "Marquee",
    leader: lot.leader,
    slotsLeft: limit(team, state.rules, "squadMax") - team.squad.length,
    purseShare: team.purse / (team.startPurse ?? team.purse),
    accelerated: state.round === "accelerated",
    lateInAuction: state.sold.length / total > 0.7,
  };
  if (owner.kind === "learner") {
    const max = Math.min(p.fair * learnedMultiplier(state, team, owner, p, ctx), p.fair * 2.5, maxAffordable(team, state.rules));
    lot.walkAway[owner.teamId] = Math.floor(max);
    return lot.walkAway[owner.teamId];
  }
  const noise = owner.kind === "moneyball" ? uniform(rng, 0.9, 1.0) : uniform(rng, 0.9, 1.1);
  let max = p.fair * needMultiplier(team, p, state.rules) * personalityMultiplier(owner, p, ctx)
    * wealthMultiplier(state, team, owner) * tendencyMultiplier(state, owner, p) * noise;
  // Hard ceiling so stacked multipliers can't run away: 2x fair value (2.5x for the Showman on a marquee lot).
  max = Math.min(max, p.fair * (owner.kind === "showman" && ctx.isMarquee ? 2.5 : 2.0));
  max = Math.min(max, maxAffordable(team, state.rules));
  lot.walkAway[owner.teamId] = Math.floor(max);
  return lot.walkAway[owner.teamId];
}

// Which AI owner (if any) wants to bid next, and when. The human is never chosen.
export function planAiBid(state, owners, now, rng) {
  const lot = state.lot;
  if (!lot || lot.closed) return null;
  const amount = nextBid(lot);
  const keen = Object.values(owners).filter((o) => {
    const team = state.teams.find((t) => t.id === o.teamId);
    return canBid(team, lot, amount, state.rules) && !dealBlocks(state, o)
      && walkAway(state, o, rng) * rivalryMultiplier(state, o, lot.leader) >= amount;
  });
  if (!keen.length) {
    const b = state.mindGames ? bluffBid(state, owners, (o) => walkAway(state, o, rng), rng) : null;
    return b ? { ...b, at: now + uniform(rng, 600, 1500) } : null;
  }
  const pick = keen[Math.floor(rng() * keen.length)];
  // Owners wait 0.5-2 s so the room feels human; the Old Fox waits longer.
  // Faster clocks (quick auction) mean faster paddles.
  const pace = Math.min(1, (state.rules.timerMs ?? 10000) / 10000);
  const wait = uniform(rng, 500, 2000) * pace * (pick.kind === "oldfox" ? 1.5 : 1);
  return { teamId: pick.teamId, at: now + wait, amount };
}

// After a lot closes: whoever outbid the Grudge-holder becomes his target, and every owner's
// relationship scores move (see relations.js).
export function updateGrudges(state, owners) {
  if (state.relations && state.lot && !state.lot._relDone) {
    state.lot._relDone = true;
    updateRelations(state.relations, owners, state.lot, state.lot.leader != null && state.lot.closed);
  }
  const bids = state.lot?.bids ?? [];
  for (const o of Object.values(owners)) {
    if (o.kind !== "grudge") continue;
    const mine = bids.map((b, i) => [b, i]).filter(([b]) => b.team === o.teamId);
    if (!mine.length) continue;
    const after = bids[mine[mine.length - 1][1] + 1];
    if (after) o.grudgeAgainst = after.team;
  }
}
