// Drive a whole auction headlessly: AI owners bid on a simulated clock. Used by the simulator,
// the tests and (later) the browser game loop. `human` is an optional callback (state, now) -> bool
// that returns true if the human bids now.
import { PHASE, createAuction, hammer, nextPlayer, placeBid, summary } from "./auction.js";
import { mulberry32 } from "./random.js";
import { assignOwners, planAiBid, updateGrudges } from "../ai/owners.js";
import { createRelations } from "../ai/relations.js";

export function runAuction(setup, { seed = 7, humanTeamId = null, human = null, maxSteps = 1e6 } = {}) {
  const rng = mulberry32(seed);
  const s = createAuction(setup);
  s.teams.forEach((t) => (t.startPurse = t.purse));
  const owners = assignOwners(s.teams, humanTeamId, rng);
  s.relations = createRelations(s.teams.map((t) => t.id));
  let now = 0;
  let steps = 0;
  nextPlayer(s, now);
  while (s.phase !== PHASE.RESULTS) {
    if (++steps > maxSteps) throw new Error("auction did not finish");
    if (s.phase === PHASE.SOLD || s.phase === PHASE.UNSOLD) {
      updateGrudges(s, owners);
      nextPlayer(s, now);
      continue;
    }
    if (human && human(s, now)) { placeBid(s, humanTeamId, now); continue; }
    const plan = planAiBid(s, owners, now, rng);
    if (plan && plan.at <= s.lot.deadline) {
      now = plan.at;
      placeBid(s, plan.teamId, now);
    } else {
      now = s.lot.deadline;
      hammer(s);
    }
  }
  return { state: s, owners, summary: summary(s) };
}
