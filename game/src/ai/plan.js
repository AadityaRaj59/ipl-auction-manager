// Team plans: the shopping list each franchise takes into the auction
// ("2 overseas batters, 3 Indian bowlers, 1 wicketkeeper (must)").
// Mini auctions read the plan from teams_<year>.json (built in ml/src/build_season.py);
// mega auctions build one here from the same template.
export const TEMPLATE = { keeper: 2, batter: 7, allrounder: 7, bowler: 9 };
const CORE = { keeper: 1, batter: 4, allrounder: 2, bowler: 6 };
const OS_PREF = ["batter", "bowler", "allrounder", "keeper"];
const NAMES = { keeper: "wicketkeeper", batter: "batter", allrounder: "all-rounder", bowler: "bowler", any: "best available" };

export function makePlan(squad, slots, osSlots) {
  const size = squad.length + slots;
  const have = {};
  squad.forEach((p) => (have[p.role] = (have[p.role] || 0) + 1));
  let units = [];
  for (const [role, n] of Object.entries(TEMPLATE)) {
    const target = Math.round((n * size) / 25);
    for (let k = 0; k < Math.max(0, target - (have[role] || 0)); k++) {
      const must = (have[role] || 0) + k < CORE[role];
      units.push({ role, must, key: [must ? 0 : 1, k / Math.max(target, 1)] });
    }
  }
  units.sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1]);
  units = units.slice(0, slots);
  let os = osSlots;
  [...units].sort((a, b) => a.key[0] - b.key[0] || OS_PREF.indexOf(a.role) - OS_PREF.indexOf(b.role))
    .forEach((u) => { u.overseas = os > 0; if (os > 0) os--; });
  while (units.length < slots) { units.push({ role: "any", must: false, overseas: os > 0 }); if (os > 0) os--; }
  const items = {};
  for (const u of units) {
    const k = `${u.role}|${u.overseas}`;
    items[k] ??= { role: u.role, overseas: u.overseas, count: 0, must: 0 };
    items[k].count++;
    items[k].must += u.must ? 1 : 0;
  }
  return Object.values(items).sort((a, b) => b.must - a.must || (a.role === "any") - (b.role === "any")
    || OS_PREF.indexOf(a.role) - OS_PREF.indexOf(b.role));
}

const matches = (item, p) => (item.role === p.role || item.role === "any") && (item.role === "any" || item.overseas === !!p.overseas);

// The plan minus what the team has already bought at this auction.
export function openNeeds(team) {
  const items = (team.plan || []).map((i) => ({ ...i, left: i.count }));
  for (const p of team.bought || []) {
    const exact = items.find((i) => i.left > 0 && i.role !== "any" && matches(i, p));
    const spare = items.find((i) => i.left > 0 && i.role === "any");
    const hit = exact || spare;
    if (hit) hit.left--;
  }
  items.forEach((i) => (i.mustLeft = Math.max(0, i.must - (i.count - i.left))));
  return items;
}

// Which open plan item this player would fill (exact role first, then a spare slot).
export function planItemFor(team, player) {
  const needs = openNeeds(team).filter((i) => i.left > 0);
  return needs.find((i) => i.role !== "any" && matches(i, player)) || needs.find((i) => i.role === "any") || null;
}

// Owners bid harder for players on their plan and softer for players off it.
export function planMultiplier(team, player) {
  if (!team.plan) return 1;
  const item = planItemFor(team, player);
  if (!item) return 0.7;
  if (item.role === "any") return 1.0;
  return item.mustLeft > 0 ? 1.5 : 1.3;
}

export function itemLabel(i, count = i.count) {
  const plural = count > 1 && i.role !== "any" ? "s" : "";
  return `${count} ${i.overseas ? "overseas" : "Indian"} ${NAMES[i.role]}${plural}`;
}
