// Auction room demo: you vs 9 AI owners, on the real engine.
import { PHASE, createAuction, nextPlayer, placeBid, tick, summary } from "../engine/auction.js";
import { nextBid, limit, overseasCount } from "../engine/rules.js";
import { megaSetup, miniSetup } from "../engine/setups.js";
import { mulberry32 } from "../engine/random.js";
import { PERSONALITIES, assignOwners, planAiBid, updateGrudges } from "../ai/owners.js";
import { line } from "../ai/lines.js";
import { itemLabel, makePlan, openNeeds, planItemFor } from "../ai/plan.js";
import { buildStage } from "./stage.js";

{
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (l) => (l == null ? "—" : l >= 100 ? `₹${(l / 100).toFixed(2).replace(/\.?0+$/, "")} cr` : `₹${Math.round(l)} L`);
  const ROLE = { batter: "Batter", bowler: "Bowler", allrounder: "All-rounder", keeper: "Wicketkeeper" };
  const band = (l) => [200, 150, 100, 75, 50, 30].find((b) => l >= b) ?? 30;

  let teamsJson = null, values = [], mode = "mini";
  let s = null, owners = null, rng = null, human = null;
  let stage = null, lotNo = 0;
  let now = 0, plan = null, speed = 1, passed = false, simAll = false, pauseUntil = 0, timer = null;

  async function load() {
    try {
      const [t, v] = await Promise.all([fetch("./data/teams_2027.json"), fetch("./data/player_values.json")]);
      teamsJson = await t.json();
      values = await v.json();
      $("loadNote").textContent = `${values.length} released players in the provisional pool. Base prices are estimates until the official list.`;
      renderTeams();
      // Arrived from the cover with a franchise picked (play.html#kkr): take that seat in the 2027 mini auction.
      const pick = location.hash.slice(1).toUpperCase();
      if (teamsJson.teams.some((t) => t.short === pick)) start(pick);
    } catch (e) {
      $("loadNote").textContent = "Could not load the player data.";
    }
  }

  // What-if mega pool: every retained player (fair value = current salary) + the released players.
  function megaValues() {
    const kept = teamsJson.teams.flatMap((t) => t.retained.map((p) => ({
      player: p.player, role: p.role || "allrounder", overseas: p.nationality !== "India",
      base_lakh: band(p.salary_lakh), fair_value_lakh: Math.max(band(p.salary_lakh), p.salary_lakh),
      confidence: "from salary", reasons: [`current salary ${money(p.salary_lakh)}`],
    })));
    return [...kept, ...values];
  }

  function renderTeams() {
    $("teams").innerHTML = teamsJson.teams.map((t) => {
      const purse = mode === "mini" ? Math.round(t.purse_cr * 100) : 13000;
      const slots = mode === "mini" ? t.slots_left : 25;
      const os = mode === "mini" ? t.overseas_slots_left : 8;
      const plan = mode === "mini" ? t.plan : makePlan([], 25, 8);
      const chips = plan.map((i) => `<li class="${i.must ? "must" : ""}">${esc(itemLabel(i))}${i.must ? (i.must === i.count ? " · must" : ` · ${i.must} must`) : ""}</li>`).join("");
      return `<button class="team" data-id="${esc(t.short)}"><b>${esc(t.short)}</b><span class="full">${esc(t.team)}</span>
        <span class="money">${money(purse)}</span><span>${slots} slots · ${os} overseas</span>
        <span class="lbl">Shopping list</span><ul class="plan">${chips}</ul></button>`;
    }).join("");
  }

  document.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.mode;
    document.querySelectorAll(".mode").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
    renderTeams();
  }));
  $("teams").addEventListener("click", (e) => { const b = e.target.closest(".team"); if (b) start(b.dataset.id); });

  function start(teamId) {
    const seed = (Date.now() % 100000) + 1;
    rng = mulberry32(seed);
    const setup = mode === "mini" ? miniSetup(teamsJson, values) : megaSetup(megaValues());
    s = createAuction(setup);
    s.teams.forEach((t) => (t.startPurse = t.purse));
    human = teamId;
    owners = assignOwners(s.teams, human, rng);
    const names = Object.fromEntries(Object.entries(PERSONALITIES).map(([k, v]) => [k, v.name.replace(/^The /, "")]));
    stage = buildStage($("stage"), s.teams, owners, human, names);
    lotNo = 0;
    now = 0; plan = null; speed = 1; passed = false; simAll = false; pauseUntil = 0;
    $("feed").innerHTML = "";
    say(null, `${mode === "mini" ? "Mini auction 2027" : "What-if mega auction"}. You are ${teamName(human)}. ${s.queue.length} players. Good luck.`);
    nextPlayer(s, now);
    show("room");
    renderLot();
    clearInterval(timer);
    timer = setInterval(loop, 100);
  }

  const teamName = (id) => s.teams.find((t) => t.id === id)?.name ?? id;
  const me = () => s.teams.find((t) => t.id === human);

  function show(id) {
    ["pick", "room", "results"].forEach((x) => ($(x).hidden = x !== id));
    window.scrollTo({ top: 0 });
  }

  function say(teamId, text) {
    if (!text) return;
    const li = document.createElement("li");
    if (!teamId) li.className = "sys";
    const o = owners?.[teamId];
    if (teamId) { const b = document.createElement("b"); b.textContent = `${teamId} · ${o ? PERSONALITIES[o.kind].name : "You"}`; li.append(b); }
    li.append(document.createTextNode(text));
    $("feed").prepend(li);
    while ($("feed").children.length > 40) $("feed").lastChild.remove();
  }

  function loop() {
    if (!s) return;
    const realNow = performance.now();
    if (realNow < pauseUntil) return;
    if (s.phase === PHASE.SOLD || s.phase === PHASE.UNSOLD) {
      $("stamp").className = "stamp";
      updateGrudges(s, owners);
      passed = false; speed = simAll ? 400 : 1; plan = null;
      nextPlayer(s, now);
      if (s.phase === PHASE.RESULTS) return finish();
      if (s.round === "accelerated" && !s._accSaid) {
        s._accSaid = true; say(null, "Accelerated round: unsold players come back, faster.");
      }
      renderLot();
      return;
    }
    const steps = simAll ? 50 : 1;
    for (let i = 0; i < steps && (s.phase === PHASE.PLAYER_UP || s.phase === PHASE.BIDDING); i++) step(simAll ? 2000 : 100 * speed);
    renderLive();
  }

  function step(dt) {
    const lot = s.lot;
    const key = `${lot.player.id}:${lot.bids.length}`;
    if (!plan || plan.key !== key) {
      plan = planAiBid(s, owners, now, rng);
      if (plan) plan.key = key;
      else plan = { key, none: true };
    }
    const target = now + dt;
    if (!plan.none && plan.at <= target && plan.at <= lot.deadline) {
      now = plan.at;
      const r = placeBid(s, plan.teamId, now);
      if (r.ok && !simAll) stage.bid(plan.teamId, money(lot.currentBid));
      if (r.ok && !simAll && rng() < 0.35) say(plan.teamId, line(owners[plan.teamId].kind, "bid", { player: lot.player.name, price: money(lot.currentBid), team: lot.bids.at(-2)?.team ?? "" }, rng));
      plan = null;
      return;
    }
    now = target;
    tick(s, now);
    if (s.phase === PHASE.SOLD || s.phase === PHASE.UNSOLD) hammerFell();
  }

  function hammerFell() {
    const lot = s.lot;
    const st = $("stamp");
    if (!simAll) stage.hammer(s.phase === PHASE.SOLD, lot.leader === human ? "you" : lot.leader, money(lot.currentBid));
    if (s.phase === PHASE.SOLD) {
      st.textContent = "SOLD!"; st.className = "stamp on";
      const w = lot.leader;
      if (!simAll) {
        if (w === human) say(null, `You signed ${lot.player.name} for ${money(lot.currentBid)}.`);
        else say(w, line(owners[w].kind, "win", { player: lot.player.name, price: money(lot.currentBid) }, rng));
        const under = [...lot.bids].reverse().find((b) => b.team !== w)?.team;
        if (under && under !== human && rng() < 0.5) say(under, line(owners[under].kind, "lose", { price: money(lot.currentBid), team: w }, rng));
      }
    } else {
      st.textContent = "UNSOLD"; st.className = "stamp on unsold";
    }
    renderLive();
    pauseUntil = performance.now() + (simAll ? 0 : 1300);
  }

  function renderLot() {
    const p = s.lot.player;
    stage.lot(++lotNo, p.name);
    $("setName").textContent = s.round === "accelerated" ? "Accelerated round" : p.set || "";
    $("lotCount").textContent = `${s.sold.length} sold · ${s.queue.length} to come`;
    $("pName").textContent = p.name;
    $("pMeta").textContent = `${ROLE[p.role] ?? p.role}${p.overseas ? " · Overseas" : " · India"}`;
    $("pBase").textContent = money(p.base);
    $("pFair").textContent = money(p.fair);
    $("pConf").textContent = p.confidence ?? "—";
    const rs = p.reasons || [];
    $("pWhy").innerHTML = (rs[0]?.startsWith("base price") ? rs.slice(1, 4) : rs.slice(0, 3)).map((r) => `<li>${esc(r)}</li>`).join("") || "<li>No model reasons for this player.</li>";
    $("bidMsg").textContent = "";
    const fits = s.teams.filter((t) => t.id !== human && planItemFor(t, p) && planItemFor(t, p).role !== "any").map((t) => t.id);
    const mine = planItemFor(me(), p);
    $("pFit").innerHTML = (mine && mine.role !== "any" ? `<span class="fitMe">On your list: ${esc(itemLabel(mine, 1))}</span> ` : "")
      + (fits.length ? `Also on the lists of ${fits.map(esc).join(", ")}` : "Not on any rival's list");
    renderLive();
  }

  function renderLive() {
    const lot = s.lot;
    if (!lot) return;
    $("curBid").textContent = lot.currentBid == null ? `Opens ${money(lot.player.base)}` : money(lot.currentBid);
    const lead = $("leader");
    lead.textContent = lot.leader ? (lot.leader === human ? "You lead" : lot.leader) : "";
    lead.className = lot.leader === human ? "leader me" : "leader";
    const left = Math.max(0, lot.deadline - now) / lot.timer;
    const bar = $("timerBar");
    bar.style.width = `${(lot.closed ? 0 : left) * 100}%`;
    bar.classList.toggle("low", left < 0.3);
    if (!lot.closed && !simAll) stage.countdown(left, lot.leader);
    const nb = nextBid(lot);
    const b = $("bidBtn");
    b.textContent = `Bid ${money(nb)}`;
    b.disabled = lot.closed || lot.leader === human || simAll;
    $("passBtn").disabled = lot.closed || simAll;
    const t = me();
    $("youName").textContent = `You · ${t.name}`;
    $("youPurse").textContent = money(t.purse);
    $("youSlots").textContent = limit(t, s.rules, "squadMax") - t.squad.length;
    $("youOs").textContent = limit(t, s.rules, "overseasMax") - overseasCount(t);
    $("youPlan").innerHTML = openNeeds(t).map((i) => `<li class="${i.left === 0 ? "done" : i.mustLeft ? "must" : ""}">
      ${i.left === 0 ? "✓ " : ""}${esc(itemLabel(i))} <span>${i.count - i.left}/${i.count}${i.mustLeft ? " · must" : ""}</span></li>`).join("");
    $("youBuys").innerHTML = t.bought.map((p) => `<li>${esc(p.name)} · ${money(p.price)}</li>`).join("") || "<li>No buys yet</li>";
    const max = Math.max(...s.teams.map((x) => x.startPurse));
    $("purses").innerHTML = s.teams.map((x) => `<div class="row${x.id === human ? " me" : ""}"><b>${esc(x.id)}</b>
      <span class="bar"><i style="width:${(100 * x.purse / max).toFixed(1)}%"></i></span>
      <span class="num">${money(x.purse)}</span><span class="num slots">${limit(x, s.rules, "squadMax") - x.squad.length} slots</span></div>`).join("");
  }

  $("bidBtn").addEventListener("click", () => {
    if (!s?.lot) return;
    const r = placeBid(s, human, now);
    if (r.ok) stage.bid(human, money(s.lot.currentBid));
    $("bidMsg").textContent = r.ok ? "" : `Can't bid: ${r.problems[0]}.`;
    plan = null;
    renderLive();
  });
  $("passBtn").addEventListener("click", () => { passed = true; speed = 6; $("bidMsg").textContent = "Passed. Fast-forwarding this lot."; });
  $("simBtn").addEventListener("click", () => {
    owners[human] = { teamId: human, kind: "autopilot", grudgeAgainst: null };
    simAll = true; speed = 400; $("bidMsg").textContent = "Simulating the rest of the auction…"; });
  $("againBtn").addEventListener("click", () => { clearInterval(timer); s = null; show("pick"); });

  function planScore(team) {
    const n = openNeeds(team);
    const total = n.reduce((a, i) => a + i.count, 0), done = n.reduce((a, i) => a + i.count - i.left, 0);
    const musts = n.reduce((a, i) => a + i.mustLeft, 0);
    return `${done}/${total}${musts ? ` · ${musts} must missed` : ""}`;
  }

  function finish() {
    clearInterval(timer);
    const sum = summary(s);
    const sold = s.sold;
    const value = [...sold].sort((a, b) => (b.fair - b.price) - (a.fair - a.price))[0];
    const over = [...sold].sort((a, b) => (b.price - b.fair) - (a.price - a.fair))[0];
    const top = [...sold].sort((a, b) => b.price - a.price)[0];
    const big = [...sum].sort((a, b) => b.spent - a.spent)[0];
    const awards = [
      ["Most expensive", top && `${top.name} to ${top.team} for ${money(top.price)}`],
      ["Best value buy", value && `${value.name} to ${value.team}: ${money(value.price)} vs fair ${money(value.fair)}`],
      ["Biggest overpay", over && `${over.name} to ${over.team}: ${money(over.price)} vs fair ${money(over.fair)}`],
      ["Biggest spender", big && `${big.id} spent ${money(big.spent)}`],
    ];
    $("awards").innerHTML = awards.filter((a) => a[1]).map(([h, t]) => `<div class="panel award"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("");
    $("resNote").textContent = `${sold.length} players sold. Squad strength scores and season simulation come in a later build.`;
    $("resTable").tBodies[0].innerHTML = sum.map((t) => {
      const team = s.teams.find((x) => x.id === t.id);
      const best = [...team.bought].sort((a, b) => (b.fair - b.price) - (a.fair - a.price))[0];
      const o = owners[t.id];
      return `<tr class="${t.id === human ? "me" : ""}"><td><b>${esc(t.id)}</b></td><td>${o ? esc(PERSONALITIES[o.kind].name) : "You"}</td>
        <td class="n">${team.bought.length}</td><td class="n">${t.squad}</td><td class="n">${money(t.spent)}</td><td class="n">${money(t.purseLeft)}</td>
        <td>${best ? `${esc(best.name)} (${money(best.price)})` : "—"}</td><td class="n">${planScore(team)}</td></tr>`;
    }).join("");
    show("results");
  }

  load();
}
