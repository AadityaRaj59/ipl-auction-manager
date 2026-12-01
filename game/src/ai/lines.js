// Owner chat lines. The engine decides WHAT happens; this only picks the words.
// Fictional owners only. {player} {price} {team} are filled in.
export const LINES = {
  showman: {
    bid: ["Cameras love a winner. Paddle up!", "{player}? Headline material. I'm in.", "Make it {price}. Smile for the replay."],
    win: ["Front page tomorrow: {player}!", "That's a signing they'll put on billboards."],
    lose: ["Fine, {team} can have the spotlight. For now."],
  },
  moneyball: {
    bid: ["{price} is still inside my model.", "Numbers say yes. Briefly."],
    win: ["{player} at {price}. Value.", "Spreadsheet approves."],
    lose: ["Interesting. You just paid {price} for vibes.", "Overpay noted, {team}."],
  },
  grudge: {
    bid: ["Remember the last round? I do.", "Not letting {team} have this one cheap."],
    win: ["That one's for every time you outbid me.", "{player} is mine. Remember that."],
    lose: ["Enjoy it, {team}. It cost you.", "I'll be back for you."],
  },
  panicker: {
    bid: ["We need someone. Anyone. {price}!", "Please let this be the one. {price}!"],
    win: ["Phew. {player}. Phew.", "Slot filled! Breathe."],
    lose: ["No no no, that was our guy!", "Okay. Okay. Next one. Fine."],
  },
  youth: {
    bid: ["Stars fade. Talent grows.", "{player} has years ahead of him."],
    win: ["Remember the name: {player}.", "Patience pays."],
    lose: ["The future can wait a season."],
  },
  oldfox: {
    bid: ["Take your time. {price}.", "Hm. {price}, then."],
    win: ["I'll be here at the end. Usually with bargains.", "{player}. Quietly done."],
    lose: ["Let them spend. I'm saving."],
  },
};

export function line(kind, event, vars, rng = Math.random) {
  const bank = LINES[kind]?.[event];
  if (!bank) return null;
  return bank[Math.floor(rng() * bank.length)].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
