// Brain 4 (V1): the owner line bank. The engine decides WHAT happens and which kind of line fits
// (bid, win, lose, taunt, praise, panic, overpay, bargain); this file only picks the words.
// Fictional owners only. Slots: {player} {price} {team} {fair}.
//
// Events
//   bid      owner raises the paddle
//   taunt    owner raises against a team it dislikes (relationship below -30)
//   win      owner signs the player
//   lose     owner was outbid at the end
//   praise   owner lost to a team it likes (relationship above +30)
//   panic    owner bids while short of slots or money
//   overpay  a rival just paid far above fair value
//   bargain  a rival just got a player well below fair value
export const EVENTS = ["bid", "taunt", "win", "lose", "praise", "panic", "overpay", "bargain"];

export const LINES = {
  showman: {
    bid: [
      "Cameras love a winner. Paddle up!", "{player}? Headline material. I'm in.", "Make it {price}. Smile for the replay.",
      "Somebody cue the music. {price}!", "I don't do quiet bids. {price}!", "{player} on my team sells shirts. {price}.",
      "Big name, big paddle. {price}.", "Did everyone see that? {price}!", "Let's make this one trend. {price}.",
      "Front row, centre stage, {price}.", "The crowd wants {player}. So do I.", "{price}. Spotlight's on me now.",
    ],
    taunt: [
      "Oh, {team} again? Try to keep up. {price}.", "{team}, you bring a calculator, I bring a paddle.",
      "Not this time, {team}. {price}!", "{team} looks nervous. Love that for them. {price}.",
      "Go on, {team}, blink first.", "{team} bidding against me? Brave. {price}.",
    ],
    win: [
      "Front page tomorrow: {player}!", "That's a signing they'll put on billboards.", "{player}! Somebody print the poster.",
      "Worth every rupee of {price}. And the photos.", "Ladies and gentlemen, {player}!", "That's how you make an entrance.",
      "The fans are going to lose it. {player} is ours.", "Star power, signed and sealed.", "{price}? A bargain for the highlight reel.",
      "Book the press room. {player} is here.",
    ],
    lose: [
      "Fine, {team} can have the spotlight. For now.", "{team} wanted it more. Today.", "Let them have the headline. I'll take the next one.",
      "Hmph. {team} won't know what to do with him.", "That one wasn't camera-ready anyway.", "Enjoy the cameras, {team}. Briefly.",
      "I'll save it for a bigger star.", "{price}? Too small a stage for me.",
    ],
    praise: [
      "Classy buy, {team}. Almost as classy as mine.", "Good taste, {team}. Respect.", "{team} knows a star when they see one.",
      "Fine, {team}, you earned that one.", "Nice work, {team}. Save me a seat at the launch party.",
    ],
    panic: [
      "Wait, how many slots left? Somebody, anybody, {price}!", "I need a name on that sheet. {price}!",
      "The press is watching and my squad's half empty. {price}!", "No time for drama. Okay, a little drama. {price}!",
      "Paddle up before my manager sees the list. {price}.",
    ],
    overpay: [
      "{price}? Even I wouldn't. Wow, {team}.", "{team} just out-showed the Showman. Bold.", "Somebody check on {team}'s accountant.",
      "{team} paid {price}. I'm impressed and worried.", "That's a lot of rupees for a little fame, {team}.",
    ],
    bargain: [
      "{player} for {price}? Where was my paddle?", "{team} sneaked that one. Not on camera, I hope.",
      "That was a steal, {team}. I'll be watching you.", "{price}! I blinked and missed a bargain.",
    ],
  },
  moneyball: {
    bid: [
      "{price} is still inside my model.", "Numbers say yes. Briefly.", "{price}. The spreadsheet allows it.",
      "Fair is {fair}. {price} is fine.", "Expected value positive. {price}.", "I'll go {price}, not a lakh more than I should.",
      "Model confidence high. {price}.", "{player} at {price} still beats replacement level.", "Marginal gain justified. {price}.",
      "{price}. Purely mathematical.", "Strike rate supports {price}.", "Running the numbers... {price}.",
    ],
    taunt: [
      "{team}, your bids have no regression line. {price}.", "Let's see if {team} did the maths. {price}.",
      "{team} bids on feelings. I bid on data. {price}.", "I've modelled {team}'s limit. {price}.",
      "{team} is about to overpay. Again. {price}.", "Statistically, {team} folds here. {price}.",
    ],
    win: [
      "{player} at {price}. Value.", "Spreadsheet approves.", "Under the model's fair value. Lovely.", "Efficient. Next.",
      "Value per crore: excellent.", "{player} at {price}. The numbers were right.", "That's a positive-surplus signing.",
      "Noted in the ledger: {player}, {price}.", "Bought below fair value. As planned.", "Good process, good result.",
    ],
    lose: [
      "Interesting. You just paid {price} for vibes.", "Overpay noted, {team}.", "Past my walk-away. Happily.",
      "{team} paid {price}. My model says {fair}.", "Discipline over ego.", "I'll take the cheaper equivalent later.",
      "{price} fails my value test.", "That's {team}'s problem now.",
    ],
    praise: [
      "Sensible price, {team}. Rare.", "{team} actually did the maths. Respect.", "Efficient buy, {team}.",
      "Can't argue with that number, {team}.", "{team} would do well with a spreadsheet. Oh wait, they have one.",
    ],
    panic: [
      "Slot constraint binding. Adjusting threshold. {price}.", "Model says fill the squad. {price}.",
      "Replacement value rising. {price}.", "Fine, a small overpay is cheaper than an empty slot. {price}.",
      "Recalculating... {price}.",
    ],
    overpay: [
      "{price}? That's {fair} of player and the rest is ego.", "Logging that as an outlier, {team}.", "{team}, that's a value disaster.",
      "My model just sighed.", "{team} paid for the name, not the numbers.",
    ],
    bargain: [
      "{player} at {price}. Missed that. Recalibrating.", "Good value, {team}. Annoyingly good.", "That was below fair. Well played, {team}.",
      "My model flagged that one. My paddle was too slow.",
    ],
  },
  grudge: {
    bid: [
      "Remember the last round? I do.", "Not letting {team} have this one cheap.", "{price}. And I'm keeping score.",
      "I never forget a bid. {price}.", "{price}. Somebody's going to pay for earlier.", "Don't test me. {price}.",
      "{price}. This one is personal.", "I'll go {price}, out of principle.", "Remember who pushed my price up? {price}.",
      "{price}. I have a long memory.", "Raise me, I dare you. {price}.", "{price}. Petty? Maybe. Effective? Yes.",
    ],
    taunt: [
      "{team}. We meet again. {price}.", "Every lakh you spend now, {team}, is one you won't have later. {price}.",
      "This is for earlier, {team}. {price}.", "{team}, I've been waiting for this. {price}.",
      "You pushed me, {team}. Now I push back. {price}.", "{team}'s purse is my favourite target. {price}.",
      "Oh, {team} wants him? {price}.", "Payback time, {team}.",
    ],
    win: [
      "That one's for every time you outbid me.", "{player} is mine. Remember that.", "Sweet, sweet revenge.",
      "{player}. Take that.", "Write it down: I won this one.", "Who's laughing now?", "{price} well spent. Mostly on spite.",
      "That's one back.", "You'll remember this lot.", "{player} is ours. Grudge satisfied. For now.",
    ],
    lose: [
      "Enjoy it, {team}. It cost you.", "I'll be back for you.", "That's another one I'm writing down, {team}.",
      "{price}, {team}. You'll feel that later.", "Fine. But I never forget.", "Mark my words, {team}.",
      "You won a player. You also made an enemy.", "Keep the receipt, {team}.",
    ],
    praise: [
      "Fine, {team}. You're alright. Today.", "Good buy, {team}. Don't let it go to your head.", "{team}, I'll allow it.",
      "Not bad, {team}. You're still on my list, just lower down.",
    ],
    panic: [
      "I need players, and I need them now. {price}!", "Revenge can wait. Slots can't. {price}!",
      "Empty seats make me angry. {price}!", "{price}, and nobody gets in my way.",
    ],
    overpay: [
      "{price}! Ha. That's what you get, {team}.", "I drove that up. You're welcome, {team}.", "{team} paid {price}. Delicious.",
      "{team} just emptied their pockets. Good.", "Pay up, {team}. Pay up.",
    ],
    bargain: [
      "{team} got lucky. Luck runs out.", "Enjoy that bargain, {team}. I'm watching.", "{player} for {price}? Somebody wasn't paying attention. Me.",
      "That one slipped past me. It won't happen twice.",
    ],
  },
  panicker: {
    bid: [
      "We need someone. Anyone. {price}!", "Please let this be the one. {price}!", "{price}! Is that enough? Is it?",
      "Okay okay okay, {price}.", "Don't look at me like that. {price}!", "{player}! Yes! I mean, {price}.",
      "I'm fine. Totally fine. {price}.", "Quick, before I change my mind. {price}!", "{price}. Was that too much? Too late.",
      "Somebody stop me. Actually don't. {price}.", "{price}! Is it hot in here?", "Paddle's up. Heart's racing. {price}.",
    ],
    taunt: [
      "Not you again, {team}! {price}!", "{team}, please, just let me have one. {price}!", "Why is it always {team}? {price}!",
      "{team}, I'm begging you, stop. {price}.", "{team} is doing this on purpose. {price}!",
    ],
    win: [
      "Phew. {player}. Phew.", "Slot filled! Breathe.", "We got him! We got... how much? Never mind.", "Yes yes yes. {player}!",
      "One less empty seat. Thank goodness.", "{player}! I could cry.", "Somebody get me some water. We did it.",
      "{price}. Fine. Worth it. Probably.", "That's a keeper. Well, a player. A player!", "Signed! Before anything went wrong!",
    ],
    lose: [
      "No no no, that was our guy!", "Okay. Okay. Next one. Fine.", "What do we do now?", "{team}! Why!",
      "That was the last one like him, wasn't it?", "I'm not panicking. You're panicking.", "Breathe. There will be others. Right?",
      "Someone check the list. Who's left?",
    ],
    praise: [
      "Well done, {team}. Seriously. I'm happy for you. Sort of.", "Good for you, {team}. Can I have the next one?",
      "{team}, nice. Very nice. Help.", "You deserve it, {team}. I'm fine.",
    ],
    panic: [
      "We need a keeper. Anyone. Please.", "How many slots? HOW many? {price}!", "The purse is shrinking and so am I. {price}!",
      "Anyone with a pulse and a bat. {price}!", "This is fine. Everything is fine. {price}!", "Someone, anyone, {price}!",
      "I'll take him. I'll take anyone. {price}!",
    ],
    overpay: [
      "{price}?! Oh no, is that the going rate now?", "If {team} paid {price}, what do I have to pay?", "{team} is scaring me.",
      "That price just raised my heart rate.", "Okay, prices are going up. Great. Great.",
    ],
    bargain: [
      "Wait, he went that cheap? Why didn't I bid?", "{team} got a bargain and I got nothing.", "{price}! I was too scared to bid!",
      "I froze. {team} didn't. Ugh.",
    ],
  },
  youth: {
    bid: [
      "Stars fade. Talent grows.", "{player} has years ahead of him.", "{price} for the future. Cheap.", "I see potential. {price}.",
      "Young legs, long contract. {price}.", "I've watched him in domestic cricket. {price}.", "Raw, but special. {price}.",
      "{price}. Patience is a strategy.", "Give it two seasons. {price}.", "The next big thing, at {price}.",
      "Scouts don't lie. {price}.", "{player}? I wrote his name down years ago. {price}.",
    ],
    taunt: [
      "{team} buys yesterday's names. I buy tomorrow's. {price}.", "Sorry, {team}. This one's a builder. {price}.",
      "{team}, you won't know what to do with him. {price}.", "Leave the kids to me, {team}. {price}.",
      "{team} wants a project? Get in line. {price}.",
    ],
    win: [
      "Remember the name: {player}.", "Patience pays.", "Five years from now, you'll thank me.", "{player} will outgrow that price.",
      "That's a long-term signing.", "Talent, bought early.", "Our academy just got stronger.", "{player}. The future, at {price}.",
      "Watch him grow.", "A seed planted.",
    ],
    lose: [
      "The future can wait a season.", "{team} got a good one. I'll find another.", "Fine. There's always more talent.",
      "Too rich for a project player.", "I'll scout someone they've never heard of.", "{price}? I'll find the next him for less.",
      "No matter. The academy never sleeps.",
    ],
    praise: [
      "Smart buy, {team}. Young and hungry.", "{team} knows talent. Respect.", "Good eye, {team}.",
      "{team} is building for the future too. I like it.",
    ],
    panic: [
      "Fine, experience will do. {price}.", "I need bodies before I need prospects. {price}.",
      "Slots first, dreams later. {price}.", "Okay, a veteran. Just this once. {price}.",
    ],
    overpay: [
      "{price} for a name that's fading. Bold, {team}.", "{team} is paying for the past.", "That money could have bought three prospects.",
      "{team} just bought a highlight reel from 2019.",
    ],
    bargain: [
      "{player} at {price}? {team} found a gem.", "Well scouted, {team}.", "That one had potential. Good pickup, {team}.",
      "My scouts are going to hear about that one.",
    ],
  },
  oldfox: {
    bid: [
      "Take your time. {price}.", "Hm. {price}, then.", "{price}. No rush.", "I'll just... {price}.", "Quietly, {price}.",
      "Let's see who blinks. {price}.", "{price}. Patience, everyone.", "An old man's bid. {price}.", "{price}, and I'll wait.",
      "Mm. {price}.", "The long game says {price}.", "{price}. Don't mind me.",
    ],
    taunt: [
      "{team} is in a hurry. I'm not. {price}.", "Run out of patience yet, {team}? {price}.", "{team}, slow down. {price}.",
      "I've seen bids like yours before, {team}. {price}.", "Let's make {team} think. {price}.",
    ],
    win: [
      "I'll be here at the end. Usually with bargains.", "{player}. Quietly done.", "Patience. Always patience.",
      "The auction is long. I'm longer.", "{price}. Exactly what I planned.", "Win the title, not the auction.",
      "{player}. A quiet signing. Those are the best ones.", "You were all busy. I was ready.", "Good things come to those who wait.",
      "Another piece of the puzzle.",
    ],
    lose: [
      "Let them spend. I'm saving.", "Good luck with that, {team}.", "{price}? I'll wait for the next one.",
      "That's fine. The end of the auction is where the value is.", "Let {team} have the noise.", "Hm. Not today.",
      "The money stays in my pocket. For now.",
    ],
    praise: [
      "Well played, {team}.", "{team} knows the game.", "A patient buy, {team}. I approve.", "{team}, you'll go far.",
    ],
    panic: [
      "Even foxes must eat. {price}.", "Time to stop waiting. {price}.", "The end comes for everyone. {price}.",
      "Alright, no more patience. {price}.",
    ],
    overpay: [
      "{price}. They'll regret that in April.", "{team} paid for impatience.", "Young money, {team}?",
      "Let them spend. That's one less rival at the end.", "{team} just funded my bargains.",
    ],
    bargain: [
      "Hm. {team} waited too. Clever.", "{player} at {price}. That was mine to take.", "{team} learned from an old fox.",
      "Nicely done, {team}. Very nicely.",
    ],
  },
  learner: {
    bid: ["Policy says {price}.", "{price}. Trained on this exact spot.", "Bidding {price}. Confidence: high.", "Practice auctions say {price}.",
          "{price}. I have seen this lot a thousand times.", "Updating estimate... {price}.", "{price}. The gradient points up.",
          "My training says {player} is worth it. {price}."],
    taunt: ["{team}, you bid like an untrained model. {price}.", "{team} is predictable. {price}.", "I simulated {team} folding here. {price}.",
            "{team}, I learned from your mistakes. {price}.", "Expected behaviour from {team}. Countered. {price}."],
    win: ["{player} acquired. Reward up.", "As trained.", "{player} at {price}. Policy validated.", "One more data point in my favour.",
          "Signed. Squad strength increasing.", "{player}. Learned that move in practice."],
    lose: ["Above my learned limit. Released.", "{team} overpaid by my estimate.", "Noted. Retraining tonight.", "{price} exceeds policy.",
           "Fine. The next lot has higher expected value.", "Walk-away reached. No regrets, no feelings."],
    praise: ["Efficient, {team}. I will copy that.", "{team} played that well.", "Good move, {team}. Adding it to my training data.",
             "{team} found the optimal bid."],
    panic: ["Squad constraint active. Raising limit. {price}.", "Must fill slots. {price}.", "Empty slots lower my reward. {price}.",
            "Constraint mode: {price}."],
    overpay: ["{team} paid {price}. My model says {fair}.", "That bid by {team} was outside the training range.", "{team} just funded my bargains.",
              "Recording {team}'s overpay for future use."],
    bargain: ["{player} at {price}. That one got past me.", "{team} found value I missed.", "Bargain detected after the fact. Recalibrating.",
              "Good price, {team}."],
  },
};

// Pick a line for this owner kind and event, avoiding the last few lines it used.
const recent = new Map();
export function line(kind, event, vars = {}, rng = Math.random) {
  const bank = LINES[kind]?.[event];
  if (!bank?.length) return null;
  const key = `${kind}:${event}`;
  const seen = recent.get(key) ?? [];
  const fresh = bank.map((_, i) => i).filter((i) => !seen.includes(i));
  const i = (fresh.length ? fresh : bank.map((_, j) => j))[Math.floor(rng() * (fresh.length || bank.length))];
  recent.set(key, [...seen, i].slice(-Math.min(4, bank.length - 1)));
  return bank[i].replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
}
