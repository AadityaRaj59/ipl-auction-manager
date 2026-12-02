// Ball-by-ball T20 match simulator (Brain 3, Phase 4).
// Each ball is drawn from sim_probs.json: the odds of W, 0, 1, 2, 3, 4, 6, wide and no-ball for this
// batter's rating band, this bowler's rating band and this phase, measured on IPL 2024-2026.

const RUNS = { W: 0, 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 6, wd: 1, nb: 1 };

export function prepareProbs(sp) {
  // Cumulative odds for fast drawing: cum[phase][batBand][bowlBand] = Float64Array
  const cum = {};
  for (const ph of sp.phases) {
    cum[ph] = sp.table[ph].map((row) => row.map((p) => {
      const c = new Float64Array(p.length);
      let s = 0;
      p.forEach((x, i) => { s += x; c[i] = s; });
      for (let i = 0; i < c.length; i++) c[i] /= s;
      return c;
    }));
  }
  return { cum, bands: sp.bands, outcomes: sp.outcomes };
}

export const bandOf = (r, bands) => { let i = 0; while (i < bands.length && r >= bands[i]) i++; return i; };
const phaseOf = (over) => (over < 6 ? "pp" : over < 15 ? "mid" : "death");

// XI ({name, bat, bowl, type}) -> batting order and bowling attack
export function lineup(xi, bands) {
  const order = [...xi].sort((a, b) => b.bat - a.bat).map((p) => ({ ...p, bb: bandOf(p.bat, bands) }));
  let attack = [...xi].sort((a, b) => b.bowl - a.bowl).slice(0, 6).map((p) => ({ ...p, wb: bandOf(p.bowl, bands) }));
  return { order, attack };
}

// Pick the bowler for this over: has overs left, didn't bowl the last one; pace up front and at the death,
// spin in the middle, best bowlers saved for the death.
function pickBowler(attack, left, last, over) {
  const ph = phaseOf(over);
  let best = -1, bestScore = -1e9;
  for (let i = 0; i < attack.length; i++) {
    if (left[i] <= 0 || i === last) continue;
    const b = attack[i];
    let s = b.bowl;
    if (ph !== "mid" && b.type === "pace") s += 8;
    if (ph === "mid" && b.type === "spin") s += 8;
    if (ph === "mid" && i < 2 && left[i] <= 2) s -= 15;   // keep two overs of the top bowlers for the death
    if (s > bestScore) { bestScore = s; best = i; }
  }
  if (best < 0) best = attack.findIndex((_, i) => left[i] > 0 && i !== last);
  if (best < 0) best = attack.findIndex((_, i) => i !== last);   // emergency: someone bowls a 5th over
  return best;
}

// `stats` (optional): name -> { runs, balls, outs, wkts, bowled, conceded }, filled in as the innings goes.
export function innings(bat, bowl, P, rng, target = Infinity, stats = null) {
  const st = (p) => (stats[p.name] ??= { runs: 0, balls: 0, outs: 0, wkts: 0, bowled: 0, conceded: 0, inns: 0 });
  if (stats) { st(bat.order[0]).inns++; st(bat.order[1]).inns++; }
  const left = bowl.attack.map(() => 4);
  let runs = 0, wkts = 0, striker = 0, non = 1, next = 2, last = -1;
  for (let over = 0; over < 20; over++) {
    const bi = pickBowler(bowl.attack, left, last, over);
    left[bi]--; last = bi;
    const wb = bowl.attack[bi].wb, ph = phaseOf(over);
    let legal = 0;
    while (legal < 6) {
      const c = P.cum[ph][bat.order[striker].bb][wb];
      const u = rng();
      let k = 0;
      while (k < c.length - 1 && u > c[k]) k++;
      const o = P.outcomes[k];
      runs += RUNS[o];
      if (stats) {
        const bw = st(bowl.attack[bi]); bw.conceded += RUNS[o];
        if (o !== "wd" && o !== "nb") { bw.bowled++; const bt = st(bat.order[striker]); bt.balls++; bt.runs += RUNS[o]; if (o === "W") { bt.outs++; bw.wkts++; } }
      }
      if (o === "wd" || o === "nb") continue;
      legal++;
      if (o === "W") {
        wkts++;
        if (wkts >= 10 || next >= bat.order.length) return { runs, wkts, balls: over * 6 + legal };
        striker = next++;
        if (stats) st(bat.order[striker]).inns++;
      } else if (RUNS[o] % 2 === 1) [striker, non] = [non, striker];
      if (runs > target) return { runs, wkts, balls: over * 6 + legal };
    }
    [striker, non] = [non, striker];
  }
  return { runs, wkts, balls: 120 };
}

// Returns the winner's key ("a" or "b") and the scores. Toss decides who bats first.
export function playMatch(A, B, P, rng, stats = null) {
  const aFirst = rng() < 0.5;
  const [first, second] = aFirst ? [A, B] : [B, A];
  const i1 = innings(first, second, P, rng, Infinity, stats);
  const i2 = innings(second, first, P, rng, i1.runs, stats);
  let firstWins = i1.runs > i2.runs;
  if (i1.runs === i2.runs) firstWins = rng() < 0.5;    // super over, as a coin flip
  const aWins = firstWins === aFirst;
  return { winner: aWins ? "a" : "b", first: i1, second: i2, aFirst };
}
