// Owner relationships (workflow 6.4 memory): a score from -100 to +100 that every team holds about
// every other team. Updated after every contested lot; it picks friendlier or nastier lines and
// nudges how hard an owner bids against a team it dislikes.
const clamp = (x) => Math.max(-100, Math.min(100, x));

export function createRelations(teamIds) {
  return Object.fromEntries(teamIds.map((a) => [a, Object.fromEntries(teamIds.filter((b) => b !== a).map((b) => [b, 0]))]));
}

export const opinion = (rel, a, b) => rel?.[a]?.[b] ?? 0;

// Change a's opinion of b. The Grudge-holder feels every slight twice as hard and forgives slowly.
function shift(rel, owners, a, b, d) {
  if (!rel[a] || rel[a][b] == null) return;
  const grudge = owners?.[a]?.kind === "grudge";
  rel[a][b] = clamp(rel[a][b] + (d < 0 && grudge ? 2 * d : d));
}

// After a lot closes. lot = { bids:[{team, amount}], leader, currentBid, player:{fair} }, sold = bool.
export function updateRelations(rel, owners, lot, sold) {
  const bidders = [...new Set(lot.bids.map((b) => b.team))];
  if (bidders.length < 2 || !sold) {
    decay(rel, owners);
    return [];
  }
  const winner = lot.leader;
  const heat = Math.min(2, lot.currentBid / Math.max(lot.player.fair, 1));   // pricier fights sting more
  const events = [];
  for (const t of bidders) {
    if (t === winner) continue;
    shift(rel, owners, t, winner, -Math.round(6 * heat));        // lost the player to them
    shift(rel, owners, winner, t, -Math.round(3 * heat));        // they pushed my price up
    events.push({ loser: t, winner });
  }
  // Teams that never met on this lot slowly cool off towards neutral.
  decay(rel, owners, new Set(bidders));
  return events;
}

function decay(rel, owners, skip = new Set()) {
  for (const a of Object.keys(rel)) {
    if (skip.has(a)) continue;
    const slow = owners?.[a]?.kind === "grudge";
    for (const b of Object.keys(rel[a])) {
      const v = rel[a][b];
      // Cool off by a quarter point per lot: a big fight is still felt 50-100 lots later.
      if (v !== 0 && !slow) rel[a][b] = Math.abs(v) <= 0.25 ? 0 : v > 0 ? v - 0.25 : v + 0.25;
    }
  }
}

// The team this owner dislikes most (or null if nobody is below -15).
export function worstEnemy(rel, a) {
  const row = rel?.[a];
  if (!row) return null;
  const [b, v] = Object.entries(row).sort((x, y) => x[1] - y[1])[0] ?? [];
  return v <= -15 ? b : null;
}

// Which kind of line fits when owner `a` bids against the current leader `b`.
export function bidMood(rel, a, b) {
  const v = opinion(rel, a, b);
  return v <= -30 ? "taunt" : "bid";
}
