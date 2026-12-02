// The comic auction stage: an auctioneer at the podium and the ten franchise owners in their seats.
// All characters are fictional. The engine drives it through bid(), hammer() and tick().
const INK = "#141414";

// Look of each fictional owner personality (and you).
const LOOKS = {
  showman:   { suit: "#FF6B2C", tie: "#FFD23F", hair: "#1E1E2E", skin: "#F1C29A", hat: "none", extra: "shades", brows: "up", mouth: "grin" },
  moneyball: { suit: "#3A5BA0", tie: "#5CC8F0", hair: "#5A3A22", skin: "#E9B98F", hat: "none", extra: "glasses", brows: "flat", mouth: "flat", prop: "tablet" },
  grudge:    { suit: "#7A2E2E", tie: "#141414", hair: "#2B2B2B", skin: "#D9A07A", hat: "cap", extra: "beard", brows: "angry", mouth: "frown" },
  panicker:  { suit: "#6BA368", tie: "#FFD23F", hair: "#C9792B", skin: "#F6D2B0", hat: "none", extra: "sweat", brows: "worried", mouth: "o" },
  youth:     { suit: "#2E9E57", tie: "#FFFFFF", hair: "#141414", skin: "#C98E62", hat: "backcap", extra: "none", brows: "flat", mouth: "smile" },
  oldfox:    { suit: "#2C2C44", tie: "#B79BEA", hair: "#DDDDDD", skin: "#F0C8A8", hat: "top", extra: "monocle", brows: "flat", mouth: "smirk", prop: "catalog" },
  learner:   { suit: "#8A97A8", tie: "#5CC8F0", hair: "#141414", skin: "#D7A982", hat: "none", extra: "glasses", brows: "flat", mouth: "flat", prop: "tablet" },
  autopilot: { suit: "#1E56D9", tie: "#FFD23F", hair: "#1E1E2E", skin: "#E3B08A", hat: "none", extra: "none", brows: "up", mouth: "smile" },
  you:       { suit: "#1E56D9", tie: "#FFD23F", hair: "#1E1E2E", skin: "#E3B08A", hat: "none", extra: "none", brows: "up", mouth: "smile" },
};

function face(L) {
  const brow = {
    up: "M38 30 Q43 26 47 29 M53 29 Q57 26 62 30",
    flat: "M38 30 L47 30 M53 30 L62 30",
    angry: "M38 27 L47 31 M53 31 L62 27",
    worried: "M38 31 L47 27 M53 27 L62 31",
  }[L.brows];
  const mouth = {
    grin: `<path d="M41 47 Q50 56 59 47 Z" fill="#fff" stroke="${INK}" stroke-width="2.2"/>`,
    smile: `<path d="M43 47 Q50 52 57 47" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    flat: `<path d="M44 48 L56 48" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    frown: `<path d="M43 50 Q50 45 57 50" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="50" cy="49" rx="3.5" ry="4.5" fill="${INK}"/>`,
    smirk: `<path d="M44 48 Q52 50 57 45" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`,
  }[L.mouth];
  const eyes = L.extra === "shades"
    ? `<path d="M36 33 H64 V38 Q64 42 58 42 H54 Q51 42 50 37 Q49 42 46 42 H42 Q36 42 36 38 Z" fill="${INK}"/>`
    : `<circle cx="43" cy="36" r="2.6" fill="${INK}"/><circle cx="57" cy="36" r="2.6" fill="${INK}"/>`;
  const extra = {
    glasses: `<g fill="none" stroke="${INK}" stroke-width="2"><rect x="37" y="32" width="11" height="8" rx="2"/><rect x="52" y="32" width="11" height="8" rx="2"/><path d="M48 35 H52"/></g>`,
    monocle: `<circle cx="57" cy="36" r="6" fill="none" stroke="#C9A227" stroke-width="2.2"/><path d="M62 40 Q66 52 62 62" stroke="#C9A227" stroke-width="1.4" fill="none"/>`,
    beard: `<path d="M34 40 Q36 60 50 62 Q64 60 66 40 Q62 50 50 52 Q38 50 34 40 Z" fill="${L.hair}" stroke="${INK}" stroke-width="2"/>`,
    sweat: `<path d="M67 26 Q70 32 67 35 Q64 32 67 26 Z" fill="#5CC8F0" stroke="${INK}" stroke-width="1.5"/><path d="M31 32 Q33 36 31 38 Q29 36 31 32 Z" fill="#5CC8F0" stroke="${INK}" stroke-width="1.2"/>`,
  }[L.extra] || "";
  const hat = {
    top: `<rect x="35" y="0" width="30" height="20" fill="${INK}"/><rect x="30" y="18" width="40" height="5" rx="2" fill="${INK}"/><rect x="35" y="14" width="30" height="4" fill="#B79BEA"/>`,
    cap: `<path d="M31 24 Q34 10 52 11 Q68 12 70 24 Z" fill="#6E6B4A" stroke="${INK}" stroke-width="2.2"/><path d="M60 22 Q72 20 76 25 L66 26 Z" fill="#5A5838" stroke="${INK}" stroke-width="2"/>`,
    backcap: `<path d="M32 24 Q34 10 50 10 Q66 10 68 24 Z" fill="#FF6B2C" stroke="${INK}" stroke-width="2.2"/><path d="M30 22 L20 24 L31 26 Z" fill="#FF6B2C" stroke="${INK}" stroke-width="2"/>`,
  }[L.hat] || `<path d="M31 30 Q28 12 44 9 Q56 4 66 14 Q72 22 69 30 Q64 18 50 18 Q38 18 31 30 Z" fill="${L.hair}" stroke="${INK}" stroke-width="2.2"/>`;
  return `<circle cx="50" cy="38" r="19" fill="${L.skin}" stroke="${INK}" stroke-width="2.6"/>${hat}
    <path d="${brow}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>${eyes}${extra}${mouth}`;
}

// One seated owner with a paddle in the raising arm. viewBox 0 0 100 130.
export function ownerSVG(kind, paddleNo) {
  const L = LOOKS[kind] || LOOKS.you;
  const prop = L.prop === "tablet"
    ? `<rect x="26" y="92" width="22" height="15" rx="2" fill="#2B2B2B" stroke="${INK}" stroke-width="2"/><path d="M30 103 L35 98 L39 101 L44 95" stroke="#7FD1A8" stroke-width="2" fill="none"/>`
    : L.prop === "catalog"
      ? `<path d="M24 92 L46 95 L46 110 L24 107 Z" fill="#F7F0DE" stroke="${INK}" stroke-width="2"/><path d="M28 98 H42 M28 102 H40" stroke="${INK}" stroke-width="1.4"/>`
      : "";
  return `<svg viewBox="0 0 100 130" aria-hidden="true">
    <rect x="18" y="74" width="64" height="52" rx="6" fill="#8A5A34" stroke="${INK}" stroke-width="2.6"/>
    <path d="M24 130 Q26 70 50 66 Q74 70 76 130 Z" fill="${L.suit}" stroke="${INK}" stroke-width="2.6"/>
    <path d="M44 66 L50 80 L56 66 Z" fill="#fff" stroke="${INK}" stroke-width="2"/>
    <path d="M48 70 L52 70 L53 90 L50 94 L47 90 Z" fill="${L.tie}" stroke="${INK}" stroke-width="1.6"/>
    ${prop}
    <g class="arm"><path d="M70 84 Q80 76 82 62" stroke="${L.suit}" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="82" cy="60" r="5.5" fill="${L.skin}" stroke="${INK}" stroke-width="2.2"/>
      <rect x="80.5" y="34" width="3.5" height="24" fill="#8A5A34" stroke="${INK}" stroke-width="1.4"/>
      <circle cx="82" cy="24" r="14" fill="#fff" stroke="${INK}" stroke-width="2.8"/>
      <text x="82" y="30" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="17" fill="${INK}">${paddleNo}</text></g>
    <g transform="translate(0 6)">${face(L)}</g>
  </svg>`;
}

// The auctioneer: tweed jacket, bow tie, round glasses, gavel. viewBox 0 0 240 230.
export function auctioneerSVG() {
  return `<svg viewBox="0 0 240 230" aria-hidden="true">
    <g class="rays" opacity=".55">${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return `<path d="M110 80 L${110 + Math.cos(a) * 200} ${80 + Math.sin(a) * 200} L${110 + Math.cos(a + 0.12) * 200} ${80 + Math.sin(a + 0.12) * 200} Z" fill="#FFF3B0"/>`;
    }).join("")}</g>
    <path d="M58 230 Q60 120 110 112 Q160 120 162 230 Z" fill="#8C7A3E" stroke="${INK}" stroke-width="3"/>
    <path d="M70 150 L150 150 M66 180 L154 180 M64 210 L156 210 M90 120 L86 230 M130 120 L134 230" stroke="#6E5F2C" stroke-width="2"/>
    <path d="M98 112 L110 132 L122 112 Z" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
    <path d="M98 118 L110 124 L98 130 Z M122 118 L110 124 L122 130 Z" fill="#FF6B2C" stroke="${INK}" stroke-width="2"/>
    <path d="M150 134 Q182 112 214 104" stroke="#8C7A3E" stroke-width="17" fill="none" stroke-linecap="round"/>
    <path d="M214 104 L232 98" stroke="#F0C8A8" stroke-width="8" stroke-linecap="round"/><circle cx="214" cy="104" r="8" fill="#F0C8A8" stroke="${INK}" stroke-width="2.4"/>
    <g class="gavel"><path d="M72 132 Q52 108 54 76" stroke="#8C7A3E" stroke-width="17" fill="none" stroke-linecap="round"/>
      <circle cx="54" cy="72" r="9" fill="#F0C8A8" stroke="${INK}" stroke-width="2.4"/>
      <rect x="51" y="30" width="7" height="44" rx="2" fill="#8A5A34" stroke="${INK}" stroke-width="2.2" transform="rotate(-20 54 72)"/>
      <rect x="28" y="22" width="42" height="18" rx="4" fill="#6B3E1F" stroke="${INK}" stroke-width="2.6" transform="rotate(-20 54 72)"/></g>
    <circle cx="110" cy="72" r="32" fill="#F0C8A8" stroke="${INK}" stroke-width="3"/>
    <path d="M78 66 Q70 40 88 38 Q86 28 100 32 Q108 20 118 30 Q132 24 134 38 Q150 40 142 66 Q138 50 126 46 Q110 52 94 46 Q82 50 78 66 Z" fill="#E6E6E6" stroke="${INK}" stroke-width="2.6"/>
    <g fill="none" stroke="${INK}" stroke-width="2.6"><circle cx="98" cy="72" r="9" fill="#fff"/><circle cx="122" cy="72" r="9" fill="#fff"/><path d="M107 72 H113"/></g>
    <circle cx="99" cy="73" r="2.8" fill="${INK}"/><circle cx="121" cy="73" r="2.8" fill="${INK}"/>
    <path d="M88 60 L104 58 M116 58 L132 60" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <path class="amouth" d="M98 88 Q110 102 122 88 Z" fill="#7A2020" stroke="${INK}" stroke-width="2.4"/>
    <rect x="150" y="112" width="5" height="40" fill="#555" stroke="${INK}" stroke-width="1.6"/><rect x="144" y="98" width="17" height="20" rx="8" fill="#B5B5B5" stroke="${INK}" stroke-width="2.2"/>
    <path d="M40 150 H180 L170 230 H50 Z" fill="#9A6A3C" stroke="${INK}" stroke-width="3"/>
    <rect x="34" y="142" width="152" height="14" rx="3" fill="#7A4E2A" stroke="${INK}" stroke-width="3"/>
    <rect x="72" y="172" width="76" height="34" fill="#FFD23F" stroke="${INK}" stroke-width="3"/>
    <text class="lotNo" x="110" y="198" text-anchor="middle" font-family="Bangers, Impact, sans-serif" font-size="24" fill="${INK}">LOT 1</text>
  </svg>`;
}

export function buildStage(el, teams, owners, humanId, names, others = []) {
  const isHuman = (id) => id === humanId || others.includes(id);
  const paddle = (i) => [7, 15, 23, 31, 43, 58, 77, 88, 102, 119][i % 10];
  el.innerHTML = `
    <div class="podium"><span class="caption small tagA">Auctioneer</span>${auctioneerSVG()}
      <div class="bubble" id="aBubble">Welcome to the 2027 auction!</div>
      <div class="burst bang" id="aBang">BANG!</div></div>
    <div class="seats">${teams.map((t, i) => {
      const o = owners[t.id];
      const kind = isHuman(t.id) ? "you" : o?.kind;
      return `<div class="seat${isHuman(t.id) ? " me" : ""}" data-id="${t.id}">
        <div class="burst bid">BID!</div>${ownerSVG(kind, paddle(i))}
        <span class="ntag"><b>${t.id}</b>${t.id === humanId ? (others.length ? "Player 1" : "You") : isHuman(t.id) ? `Player ${others.indexOf(t.id) + 2}` : names[kind] ?? ""}</span></div>`;
    }).join("")}</div>`;
  const seat = (id) => el.querySelector(`.seat[data-id="${id}"]`);
  const bubble = el.querySelector("#aBubble");
  const timers = new Map();
  let lastLine = "";
  const sayA = (t) => { if (t !== lastLine) { bubble.textContent = t; lastLine = t; bubble.classList.remove("pop"); void bubble.offsetWidth; bubble.classList.add("pop"); } };
  return {
    lot(n, name) { el.querySelector(".lotNo").textContent = `LOT ${n}`; sayA(`Lot ${n}: ${name}! Who'll start me off?`); el.querySelectorAll(".seat").forEach((s) => s.classList.remove("lead", "up")); },
    bid(id, priceText) {
      const s = seat(id);
      if (!s) return;
      el.querySelectorAll(".seat.lead").forEach((x) => x.classList.remove("lead"));
      s.classList.add("up", "lead");
      const b = s.querySelector(".burst");
      b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
      clearTimeout(timers.get(id));
      timers.set(id, setTimeout(() => s.classList.remove("up"), 1400));
      sayA(`${priceText} from ${id}! Do I hear more?`);
    },
    countdown(left, leader) {
      if (!leader) return;
      if (left < 0.3) sayA("Going twice…!");
      else if (left < 0.6) sayA("Going once…");
    },
    hammer(sold, id, priceText) {
      el.classList.remove("slam"); void el.offsetWidth; el.classList.add("slam");
      if (sold) {
        sayA(`SOLD to ${id} for ${priceText}!`);
        const w = seat(id === "you" ? humanId : id);
        if (w) { w.classList.remove("won"); void w.offsetWidth; w.classList.add("won"); }
      }
      else sayA("No bids? Unsold!");
      const bang = el.querySelector("#aBang");
      bang.textContent = sold ? "BANG!" : "THUD.";
      bang.classList.remove("on"); void bang.offsetWidth; bang.classList.add("on");
    },
  };
}
