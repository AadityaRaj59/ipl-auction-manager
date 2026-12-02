// Auction rules, simplified from the IPL player regulations (see README "What is simplified").
// All money is in LAKH (1 crore = 100 lakh). Pure functions: no timers, no DOM.

export const DEFAULT_RULES = Object.freeze({
  squadMin: 18,
  squadMax: 25,
  overseasMax: 8,
  minBaseLakh: 30,        // cheapest base price; used to reserve money for empty slots
  timerMs: 10000,         // countdown, reset on every bid
  acceleratedTimerMs: 6000,
});

// A team can carry its own limits (e.g. mini auction slots as officially reported).
export const limit = (team, rules, key) => team[key] ?? rules[key];

// Bid increments grow with the price.
export function increment(currentLakh) {
  if (currentLakh < 100) return 5;
  if (currentLakh < 200) return 10;
  if (currentLakh < 500) return 20;
  return 25;
}

// The next legal bid: the base price if nobody has bid yet, else current + increment.
export function nextBid(lot) {
  return lot.currentBid == null ? lot.player.base : lot.currentBid + increment(lot.currentBid);
}

// Money a team must keep back to still reach the minimum squad size after buying this player.
export function reserveFor(team, rules) {
  const stillNeeded = Math.max(0, limit(team, rules, "squadMin") - (team.squad.length + 1));
  return stillNeeded * rules.minBaseLakh;
}

// The most a team can bid right now without breaking the purse rule.
export function maxAffordable(team, rules) {
  return team.purse - reserveFor(team, rules);
}

export function overseasCount(team) {
  return team.squad.filter((p) => p.overseas).length;
}

// Every reason a bid is illegal; an empty list means the bid is allowed.
export function bidProblems(team, lot, amount, rules) {
  const problems = [];
  if (!lot || lot.closed) problems.push("no player is up for bidding");
  if (lot && lot.leader === team.id) problems.push("a team cannot raise its own bid");
  if (team.squad.length >= limit(team, rules, "squadMax")) problems.push("squad is full");
  if (lot && lot.player.overseas && overseasCount(team) >= limit(team, rules, "overseasMax")) problems.push("overseas cap reached");
  if (lot && amount !== nextBid(lot)) problems.push(`bid must be exactly ${lot ? nextBid(lot) : "?"} lakh`);
  if (amount > team.purse) problems.push("not enough purse");
  else if (amount > maxAffordable(team, rules)) problems.push("must keep money for the minimum squad");
  return problems;
}

export const canBid = (team, lot, amount, rules) => bidProblems(team, lot, amount, rules).length === 0;

export function teamIsDone(team, rules) {
  return team.squad.length >= limit(team, rules, "squadMax") || team.purse < rules.minBaseLakh;
}
