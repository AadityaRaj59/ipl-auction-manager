// Auction room demo: you vs 9 AI owners, on the real engine.
import { PHASE, createAuction, nextPlayer, placeBid, tick, summary } from "../engine/auction.js";
import { nextBid, limit, overseasCount } from "../engine/rules.js";
import { historySetup, megaSetup, miniSetup, quickSetup, realBuys } from "../engine/setups.js";
import { sound } from "./sound.js";
import { hostRoom, joinRoom } from "../net/room.js";
import { mulberry32 } from "../engine/random.js";
import { PERSONALITIES, assignOwners, planAiBid, updateGrudges } from "../ai/owners.js";
import { line } from "../ai/lines.js";
import { bidMood, createRelations, opinion } from "../ai/relations.js";
import { checkDeals, intelReport, offerDeal } from "../ai/mind.js";
import { walkAway } from "../ai/owners.js";
import { itemLabel, makePlan, openNeeds, planItemFor } from "../ai/plan.js";
import { buildStage } from "./stage.js";
import { PARTS, PART_LABEL, dominance, ratePlayer } from "../sim/strength.js";
import { prepareProbs } from "../sim/match.js";
import { CAP_LAKH, MAX_RETAIN, absorbAuction, bestXI, fairValue, newCareer, nextAuction, playLeague, retentionProblems, updateForm } from "../career/career.js";
import { simulateSeasons } from "../sim/season.js";

{
  const $ = (id) => document.getElementById(id);
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (l) => (l == null ? "—" : l >= 100 ? `₹${(l / 100).toFixed(2).replace(/\.?0+$/, "")} cr` : `₹${Math.round(l)} L`);
  const ROLE = { batter: "Batter", bowler: "Bowler", allrounder: "All-rounder", keeper: "Wicketkeeper" };
  const band = (l) => [200, 150, 100, 75, 50, 30].find((b) => l >= b) ?? 30;

  let history = null, histIdx = 0;
  let teamsJson = null, values = [], ratings = {}, simProbs = null, tendencies = {}, policy = null, intelLeft = 3, simWorker = null, mode = "mini";
  let s = null, owners = null, rng = null, human = null, humans = [], players = 1, picking = [];
  let stage = null, lotNo = 0, lastDom = null, career = null, careerSetup = null;
  let now = 0, plan = null, speed = 1, passed = false, simAll = false, pauseUntil = 0, timer = null;

  async function load() {
    try {
      const [t, v] = await Promise.all([fetch("./data/teams_2027.json"), fetch("./data/player_values.json")]);
      teamsJson = await t.json();
      values = await v.json();
      // Ratings are optional: without them the results screen guesses from roles.
      tendencies = await fetch("./data/tendencies.json").then((r) => (r.ok ? r.json() : { teams: {} })).then((j) => j.teams).catch(() => ({}));
      policy = await fetch("./data/policy.json").then((r) => (r.ok ? r.json() : null)).then((j) => j?.weights ?? null).catch(() => null);
      simProbs = await fetch("./data/sim_probs.json").then((r) => (r.ok ? r.json() : null)).catch(() => null);
      history = await fetch("./data/history.json").then((r) => (r.ok ? r.json() : null)).then((j) => j?.auctions ?? null).catch(() => null);
      if (history) {
        histIdx = history.length - 1;
        $("histYear").innerHTML = history.map((a, i) => `<option value="${i}">${esc(a.label)}</option>`).join("");
        $("histYear").value = histIdx;
      } else document.querySelector('.mode[data-mode="history"]')?.setAttribute("disabled", "");
      ratings = await fetch("./data/player_ratings.json").then((r) => (r.ok ? r.json() : { players: {} })).then((j) => j.players).catch(() => ({}));
      const os = values.filter((v) => v.overseas).length;
      $("loadNote").textContent = values.some((v) => v.source === "official")
        ? `${values.length} players on BCCI's official 2027 shortlist (${values.length - os} Indian, ${os} overseas) with their official base prices. Fair values from the AI Scout model.`
        : `${values.length} real players in the provisional pool. Base prices are estimates until BCCI publishes the official list.`;
      renderTeams();
      showResume();
      // Arrived from the cover with a franchise picked (play.html#kkr): take that seat in the 2027 mini auction.
      // The cover's 3D preview can also pick the auction type (play.html?mode=quick#kkr).
      const qm = new URLSearchParams(location.search).get("mode");
      if (["mini", "quick", "mega", "history", "career"].includes(qm)) document.querySelector(`.mode[data-mode="${qm}"]`)?.click();
      // play.html#online: straight to the private room controls.
      if (location.hash === "#online") { $("hostBtn").scrollIntoView({ block: "center" }); $("hostBtn").focus(); $("hostBtn").classList.add("hot"); }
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

  const histAuction = () => history?.[histIdx];
  function renderTeams() {
    $("histPick").hidden = mode !== "history";
    if (mode === "history" && histAuction()) {
      const a = histAuction();
      $("teams").innerHTML = a.teams.map((t) => {
        const real = realBuys(a, t.id).slice(0, 3).map((p) => `${p.name} ${money(p.price)}`).join(", ");
        return `<button class="team" data-id="${esc(t.id)}"><b>${esc(t.id)}</b><span class="full">${esc(t.name)}</span>
          <span class="money">${money(t.purse_lakh)}</span><span>${t.slots} slots · ${t.overseas_slots} overseas</span>
          <span class="lbl">What they really bought</span><span class="habit">${esc(real)}${t.slots > 3 ? ` and ${t.slots - 3} more` : ""} (spent ${money(t.spent_lakh)})</span></button>`;
      }).join("");
      return;
    }
    $("teams").innerHTML = teamsJson.teams.map((t) => {
      const real = mode !== "mega";   // mini, quick and career all start from the real 2027 squads
      const purse = real ? Math.round(t.purse_cr * 100) : 13000;
      const slots = real ? t.slots_left : 25;
      const os = real ? t.overseas_slots_left : 8;
      const plan = real ? t.plan : makePlan([], 25, 8);
      const chips = plan.map((i) => `<li class="${i.must ? "must" : ""}">${esc(itemLabel(i))}${i.must ? (i.must === i.count ? " · must" : ` · ${i.must} must`) : ""}</li>`).join("");
      return `<button class="team" data-id="${esc(t.short)}"><b>${esc(t.short)}</b><span class="full">${esc(t.team)}</span>
        <span class="money">${money(purse)}</span><span>${slots} slots · ${os} overseas</span>
        <span class="lbl">Shopping list</span><ul class="plan">${chips}</ul>
        ${tendencies[t.short]?.known_for?.length ? `<span class="habit">Auction habit: ${esc(tendencies[t.short].known_for[0])}</span>` : ""}</button>`;
    }).join("");
  }

  document.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => {
    mode = b.dataset.mode;
    document.querySelectorAll(".mode").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
    renderTeams();
  }));
  $("histYear")?.addEventListener("change", (e) => { histIdx = +e.target.value; renderTeams(); });
  // Pass-and-play: 2-4 friends on one device each pick a franchise, then share the screen.
  document.querySelectorAll(".pcount").forEach((b) => b.addEventListener("click", () => {
    players = +b.dataset.n; picking = [];
    document.querySelectorAll(".pcount").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", x === b); });
    document.querySelectorAll(".team").forEach((x) => x.classList.remove("picked"));
    $("pickHint").textContent = players > 1 ? `Player 1, pick your franchise (then pass the device).` : "";
  }));
  $("teams").addEventListener("click", (e) => {
    const b = e.target.closest(".team");
    if (!b) return;
    if (room && !s) {
      if (onlineTeams().includes(b.dataset.id)) return;
      hostTeam = b.dataset.id;
      document.querySelectorAll(".team").forEach((x) => x.classList.toggle("picked", x.dataset.id === hostTeam));
      return renderLobby();
    }
    if (players === 1) return start(b.dataset.id);
    if (picking.includes(b.dataset.id)) return;
    picking.push(b.dataset.id); b.classList.add("picked");
    if (picking.length < players) $("pickHint").textContent = `Player ${picking.length + 1}, pick your franchise.`;
    else { $("pickHint").textContent = ""; start(picking[0], picking.slice(1)); picking = []; }
  });

  const MODE_NAME = { mini: "Mini auction 2027", quick: "Quick auction", mega: "What-if mega auction", career: "Career auction", history: "History replay" };

  function start(teamId, friends = []) {
    const seed = (Date.now() % 100000) + 1;
    rng = mulberry32(seed);
    const setup = careerSetup ?? (mode === "mini" || mode === "career" ? miniSetup(teamsJson, values) : mode === "quick" ? quickSetup(teamsJson, values)
      : mode === "history" ? historySetup(histAuction()) : megaSetup(megaValues()));
    const manager = mode === "career" && !careerSetup;
    if (!careerSetup) { career = null; if (manager) mode = "mini"; }   // a fresh auction starts a fresh career
    else mode = "career";
    careerSetup = null;
    s = createAuction(setup);
    s.teams.forEach((t) => (t.startPurse = t.purse));
    human = teamId; humans = [teamId, ...friends];
    owners = assignOwners(s.teams, humans, rng);
    s.relations = createRelations(s.teams.map((t) => t.id));
    s.tendencies = tendencies; s.policy = policy; s.mindGames = true; s.deals = [];
    intelLeft = mode === "quick" ? 2 : 3;
    const names = Object.fromEntries(Object.entries(PERSONALITIES).map(([k, v]) => [k, v.name.replace(/^The /, "")]));
    stage = buildStage($("stage"), s.teams, owners, human, names, friends);
    renderFriendButtons();
    lotNo = 0;
    now = 0; plan = null; speed = 1; passed = false; simAll = false; pauseUntil = 0;
    $("feed").innerHTML = "";
    if (manager) say(null, "Manager mode. Win the 2027 auction first; then pick your XI, play the season, retain and go again.");
    if (mode === "history") say(null, `${histAuction().label}. Every team has what it really spent and as many slots as it really filled. The AI owners remember the real market. Can you build a better squad than the real ${teamName(teamId)}?`);
    if (mode === "career") say(null, `Season ${career.season} auction. Squads start from their retentions; every team has the ₹130 cr cap minus what it kept.`);
    say(null, friends.length ? `${MODE_NAME[mode]}. ${room ? "Online room" : "Pass and play"}: ${humans.map((h, i) => `Player ${i + 1} is ${h}`).join(", ")}. ${s.queue.length} players.`
      : `${MODE_NAME[mode]}. You are ${teamName(human)}. ${s.queue.length} players. Good luck.`);
    nextPlayer(s, now);
    show("room");
    const deal = friends.length ? null : offerDeal(s, owners, human, rng);
    if (deal) { s.deals.push(deal); }
    renderDeal();
    renderLot();
    clearInterval(timer);
    timer = setInterval(loop, 100);
  }

  const teamName = (id) => s.teams.find((t) => t.id === id)?.name ?? id;
  const me = () => s.teams.find((t) => t.id === human);

  function show(id) {
    ["pick", "room", "results", "season", "retain", "guest"].forEach((x) => ($(x).hidden = x !== id));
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
      if (s.phase === PHASE.RESULTS) { clearSave(); return finish(); }
      if (!simAll) save();
      if (s.round === "accelerated" && !s._accSaid) {
        s._accSaid = true; say(null, "Accelerated round: unsold players come back, faster.");
      }
      renderLot();
      return;
    }
    const steps = simAll ? 50 : 1;
    for (let i = 0; i < steps && (s.phase === PHASE.PLAYER_UP || s.phase === PHASE.BIDDING); i++) step(simAll ? 2000 : 100 * speed);
    renderLive();
    if (room && ++pushTick % 3 === 0) pushRoom();
  }
  let pushTick = 0;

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
      if (r.ok && !simAll) { stage.bid(plan.teamId, money(lot.currentBid)); sound.bid(); }
      if (r.ok) {
        const ev = checkDeals(s, plan.teamId, human);
        if (ev && !simAll) { say(plan.teamId, `Deal? What deal? ${lot.player.name} is fair game.`); say(null, `${plan.teamId} broke your backroom deal. Your relationship with them drops.`); renderDeal(); }
      }
      if (r.ok && !simAll && plan.bluff) {
        const prev = lot.bids.at(-2)?.team ?? "";
        say(plan.teamId, line(owners[plan.teamId].kind, "taunt", { player: lot.player.name, price: money(lot.currentBid), fair: money(lot.player.fair), team: prev === human ? "you" : prev }, rng));
      } else if (r.ok && !simAll && rng() < 0.35) {
        const id = plan.teamId, t = s.teams.find((x) => x.id === id);
        const prev = lot.bids.at(-2)?.team ?? "";
        const short = limit(t, s.rules, "squadMax") - t.squad.length <= 2 || t.purse / t.startPurse < 0.12;
        const ev = short ? "panic" : prev ? bidMood(s.relations, id, prev) : "bid";
        say(id, line(owners[id].kind, ev, { player: lot.player.name, price: money(lot.currentBid), fair: money(lot.player.fair), team: prev === human ? "you" : prev }, rng));
      }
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
    if (!simAll) {
      stage.hammer(s.phase === PHASE.SOLD, lot.leader === human ? "you" : lot.leader, money(lot.currentBid));
      (s.phase === PHASE.SOLD ? sound.sold : sound.unsold)();
    }
    if (s.phase === PHASE.SOLD) {
      st.textContent = "SOLD!"; st.className = "stamp on";
      const w = lot.leader;
      if (!simAll) {
        if (w === human) say(null, `You signed ${lot.player.name} for ${money(lot.currentBid)}.`);
        else say(w, line(owners[w].kind, "win", { player: lot.player.name, price: money(lot.currentBid), fair: money(lot.player.fair) }, rng));
        const vars = { player: lot.player.name, price: money(lot.currentBid), fair: money(lot.player.fair), team: w === human ? "you" : w };
        const under = [...lot.bids].reverse().find((b) => b.team !== w)?.team;
        if (under && under !== human && rng() < 0.5) say(under, line(owners[under].kind, opinion(s.relations, under, w) > 30 ? "praise" : "lose", vars, rng));
        // A bystander comments on a wild overpay or a steal.
        const ratio = lot.currentBid / Math.max(lot.player.fair, 1);
        const watchers = Object.keys(owners).filter((id) => id !== w && id !== under && owners[id].kind !== "autopilot");
        if ((ratio > 1.6 || ratio < 0.7) && watchers.length && rng() < 0.6) {
          const who = watchers[Math.floor(rng() * watchers.length)];
          say(who, line(owners[who].kind, ratio > 1.6 ? "overpay" : "bargain", vars, rng));
        }
      }
    } else {
      st.textContent = "UNSOLD"; st.className = "stamp on unsold";
    }
    if (lot.player.realTeam && !simAll) say(null, `For real: ${lot.player.name} went to ${lot.player.realTeam} for ${money(lot.player.realPrice)}.`);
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
    $("pFair").textContent = money(p.scout ?? p.fair);
    $("pConf").textContent = p.confidence ?? "—";
    const rs = p.reasons || [];
    $("pWhy").innerHTML = (rs[0]?.startsWith("base price") ? rs.slice(1, 4) : rs.slice(0, 3)).map((r) => `<li>${esc(r)}</li>`).join("") || "<li>No model reasons for this player.</li>";
    $("bidMsg").textContent = "";
    const fits = s.teams.filter((t) => t.id !== human && planItemFor(t, p) && planItemFor(t, p).role !== "any").map((t) => t.id);
    const mine = planItemFor(me(), p);
    const promised = (s.deals ?? []).find((d) => d.status === "active" && d.aiPlayer === p.id);
    $("intelBtn").textContent = `Intel (${intelLeft})`; $("intelBtn").disabled = intelLeft <= 0;
    $("pFit").innerHTML = (promised ? `<span class="warn">You promised ${esc(promised.ai)} you'd leave this player.</span> ` : "")
      + (mine && mine.role !== "any" ? `<span class="fitMe">On your list: ${esc(itemLabel(mine, 1))}</span> ` : "")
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
    if (!lot.closed && !simAll) {
      stage.countdown(left, lot.leader);
      const tickNo = Math.ceil(left * 10);   // tick on the last three tenths of the clock
      if (left < 0.3 && tickNo !== lot._tick) { lot._tick = tickNo; sound.tick(); }
    }
    const nb = nextBid(lot);
    const b = $("bidBtn");
    b.textContent = humans.length > 1 ? `${human} bid ${money(nb)}` : `Bid ${money(nb)}`;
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
    document.querySelectorAll("[data-friend]").forEach((b) => {
      const id = b.dataset.friend;
      b.textContent = `${id} bid ${money(nb)}`;
      b.disabled = lot.closed || lot.leader === id || simAll;
    });
    $("purses").innerHTML = s.teams.map((x) => `<div class="row${humans.includes(x.id) ? " me" : ""}"><b>${esc(x.id)}</b>
      <span class="bar"><i style="width:${(100 * x.purse / max).toFixed(1)}%"></i></span>
      <span class="num">${money(x.purse)}</span><span class="num slots">${limit(x, s.rules, "squadMax") - x.squad.length} slots</span></div>`).join("");
  }

  $("bidBtn").addEventListener("click", () => {
    if (!s?.lot) return;
    const r = placeBid(s, human, now);
    if (r.ok) {
      stage.bid(human, money(s.lot.currentBid)); sound.bid();
      const ev = checkDeals(s, human, human);
      if (ev) { say(ev.deal.ai, `We had a deal on ${s.lot.player.name}! I won't forget this.`); renderDeal(); }
    }
    $("bidMsg").textContent = r.ok ? "" : `Can't bid: ${r.problems[0]}.`;
    plan = null;
    renderLive();
  });
  // A bid for another human team: a pass-and-play button on this screen, or a friend's phone online.
  function friendBid(id) {
    if (!s?.lot) return { ok: false, problems: ["no lot"] };
    const r = placeBid(s, id, now);
    if (r.ok) { stage.bid(id, money(s.lot.currentBid)); sound.bid(); }
    $("bidMsg").textContent = r.ok ? "" : `${id} can't bid: ${r.problems[0]}.`;
    plan = null; renderLive();
    return r;
  }
  function renderFriendButtons() {
    const box = $("friendBids");
    box.innerHTML = humans.slice(1).filter((id) => !onlineTeams().includes(id)).map((id) => `<button class="btn hot" data-friend="${esc(id)}"></button>`).join("");
    box.hidden = humans.length < 2;
    $("bidBtn").dataset.label = humans.length > 1 ? human : "";
    box.querySelectorAll("[data-friend]").forEach((b) => b.addEventListener("click", () => friendBid(b.dataset.friend)));
  }

  // ---- online room (host side) ----
  let room = null, hostTeam = null;
  const onlineTeams = () => (room ? [...room.guests.values()].map((g) => g.team).filter(Boolean) : []);
  function lobbyMsg() {
    const taken = [hostTeam, ...onlineTeams()].filter(Boolean);
    return { t: "lobby", mode: mode === "history" ? histAuction()?.label : MODE_NAME[mode], teams: teamsJson.teams.map((t) => ({ id: t.short, name: t.team, taken: taken.includes(t.short) })), host: hostTeam };
  }
  const joinLink = () => `${location.origin}${location.pathname}#join=${room.code}`;
  function renderLobby() {
    if (!room) return;
    if (s) { pushRoom(); return; }     // auction running: a late or returning guest just gets the live state
    const list = [...room.guests.values()];
    $("roomInfo").innerHTML = `Private room <b class="code">${esc(room.code)}</b> · ${esc(lobbyMsg().mode)}<br>Send your friends the link, or they can open this page, tap <b>Join a room</b> and type the code.
      <span class="share"><input id="roomLink" readonly value="${esc(joinLink())}" aria-label="Join link"><button id="copyLink" class="btn">Copy link</button>${navigator.share ? '<button id="shareLink" class="btn">Share</button>' : ""}</span>`
      + `You: ${hostTeam ? `<b>${esc(hostTeam)}</b>` : "tap a franchise below"} · Friends joined: ${list.length ? list.map((g) => g.team ? `<b>${esc(g.team)}</b>` : "picking…").join(", ") : "none yet"}`;
    $("copyLink").onclick = () => { $("roomLink").select(); navigator.clipboard?.writeText(joinLink()).catch(() => document.execCommand("copy")); $("copyLink").textContent = "Copied!"; };
    if ($("shareLink")) $("shareLink").onclick = () => navigator.share({ title: "Purse & Power auction room", text: `Join my IPL auction room ${room.code}`, url: joinLink() }).catch(() => {});
    $("roomStart").disabled = !hostTeam;
    room.broadcast(() => lobbyMsg());
  }
  const netError = (e, code) => e?.type === "not-found" ? `No room ${esc(code)} found. Check the code, and ask the host to keep the game open.`
    : e?.type === "network" ? "Could not reach the online relay. Check your internet connection and try again."
    : `Something went wrong (${esc(e?.type || e?.message || "unknown")}). Try again.`;
  $("hostBtn").addEventListener("click", async () => {
    room?.close();
    room = hostRoom({
      onGuest: () => renderLobby(),
      onMessage: (id, m, guests) => {
        const g = guests.get(id);
        if (m.t === "pick" && !s) {
          const taken = [hostTeam, ...onlineTeams()];
          if (!taken.includes(m.team) && teamsJson.teams.some((t) => t.short === m.team)) g.team = m.team;
          renderLobby();
        } else if (m.t === "bid" && g?.team && s?.lot) {
          const r = friendBid(g.team);
          room.send(id, { t: "bidResult", ok: r.ok, why: r.problems?.[0] ?? "" });
        }
      },
      onError: (e) => { $("roomInfo").innerHTML = `Could not open a room. ${netError(e)}`; },
    });
    $("roomPanel").hidden = false; $("roomInfo").textContent = "Opening a room…";
    players = 1; hostTeam = null;
    try { await room.ready; renderLobby(); } catch { /* onError already showed it */ }
  });
  $("roomStart").addEventListener("click", () => {
    if (!room || !hostTeam) return;
    start(hostTeam, onlineTeams());
    room.broadcast(() => ({ t: "start" }));
  });
  // Push the live auction to every guest a few times a second.
  function pushRoom() {
    if (!room || !s?.lot) return;
    const lot = s.lot;
    const feedTop = ($("feed").firstChild?.innerText ?? "").replace(/\s*\n+\s*/g, " · ");
    room.broadcast((g) => {
      const t = s.teams.find((x) => x.id === g.team);
      return { t: "state", phase: s.phase, round: s.round, lot: { name: lot.player.name, role: lot.player.role, overseas: lot.player.overseas,
        base: lot.player.base, fair: lot.player.scout ?? lot.player.fair, reasons: (lot.player.reasons || []).slice(0, 3) },
        bid: lot.currentBid, leader: lot.leader, next: nextBid(lot), left: Math.max(0, lot.deadline - now) / lot.timer, closed: lot.closed,
        you: t ? { team: t.id, purse: t.purse, slots: limit(t, s.rules, "squadMax") - t.squad.length, os: limit(t, s.rules, "overseasMax") - overseasCount(t),
          bought: t.bought.map((b) => [b.name, b.price]) } : null, feed: feedTop, sold: s.sold.length, left_lots: s.queue.length };
    });
  }

  // ---- mind games UI ----
  function renderDeal() {
    const box = $("dealBox"), d = (s?.deals ?? [])[0];
    if (!box) return;
    box.hidden = !d;
    if (!d) return;
    const who = `${d.ai} · ${PERSONALITIES[d.kind].name}`;
    const text = {
      offered: `<b>Backroom offer from ${esc(who)}</b><p>"Leave ${esc(d.aiPlayerName)} to me and I won't bid on ${esc(d.humanPlayerName)}."</p>`,
      active: `<b>Deal with ${esc(d.ai)}</b><p>You leave ${esc(d.aiPlayerName)}; they leave ${esc(d.humanPlayerName)}. They might not keep their word.</p>`,
      declined: `<b>No deal</b><p>You turned ${esc(d.ai)} down.</p>`,
      betrayed: `<b>Betrayed!</b><p>${esc(d.ai)} bid on ${esc(d.humanPlayerName)} anyway.</p>`,
      broken: `<b>You broke the deal</b><p>${esc(d.ai)} will remember that.</p>`,
    }[d.status];
    box.innerHTML = text + (d.status === "offered" ? `<div class="controls"><button class="btn hot" id="dealYes">Shake on it</button><button class="btn" id="dealNo">Decline</button></div>` : "");
    $("dealYes")?.addEventListener("click", () => { d.status = "active"; say(d.ai, "Pleasure doing business."); renderDeal(); renderLot(); });
    $("dealNo")?.addEventListener("click", () => { d.status = "declined"; say(d.ai, line(d.kind, "lose", { team: "you", price: "", player: "" }, rng)); renderDeal(); });
  }
  $("intelBtn").addEventListener("click", () => {
    if (!s?.lot || intelLeft <= 0 || s.lot.closed) return;
    intelLeft--;
    const r = intelReport(s, owners, (o) => walkAway(s, o, rng), human);
    const msg = r ? `Scout report: ${r.team} (${PERSONALITIES[r.kind].name}) is the keenest rival here and would go to about ${money(r.max)}. `
      + (r.musts.length ? `They still must buy: ${r.musts.join(", ")}.` : `Their list: ${r.needs.slice(0, 3).join(", ") || "nearly full"}.`) : "Scout report: nobody else wants this player.";
    say(null, msg); $("bidMsg").textContent = msg;
    $("intelBtn").textContent = `Intel (${intelLeft})`; $("intelBtn").disabled = intelLeft <= 0;
  });
  $("passBtn").addEventListener("click", () => { passed = true; speed = 6; $("bidMsg").textContent = "Passed. Fast-forwarding this lot."; });
  $("simBtn").addEventListener("click", () => {
    for (const h of humans) owners[h] = { teamId: h, kind: "autopilot", grudgeAgainst: null };
    simAll = true; speed = 400; $("bidMsg").textContent = "Simulating the rest of the auction…"; });
  $("againBtn").addEventListener("click", () => { clearInterval(timer); s = null; show("pick"); showResume(); });

  // ---- save and resume (localStorage; a blocked or full storage just means no resume) ----
  const SAVE_KEY = "pp-save-v1";
  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ v: 1, at: Date.now(), mode, histIdx, human, humans, owners, lotNo, now, intelLeft, career, s: { ...s, log: [], tendencies: null } }));
    } catch { /* storage unavailable */ }
  }
  function loadSave() {
    try { const j = JSON.parse(localStorage.getItem(SAVE_KEY)); return j?.v === 1 && j.s?.phase !== PHASE.RESULTS ? j : null; } catch { return null; }
  }
  function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ } }
  function showResume() {
    const j = loadSave(), box = $("resumeBox");
    if (!box) return;
    let c = null;
    try { c = JSON.parse(localStorage.getItem(CAREER_KEY)); } catch { /* ignore */ }
    const cbox = $("careerBox");
    cbox.hidden = !c || !!j;
    if (c && !j) {
      const done = c.history.at(-1)?.season === c.season;
      $("careerText").textContent = `${c.human}, season ${c.season}: ${done ? `season played (finished ${c.history.at(-1).finish}), retentions next` : "squad ready, season next"}. ${c.history.filter((h) => h.champion === c.human).length} titles so far.`;
      $("careerBtn").onclick = () => { career = c; human = c.human; humans = [c.human]; done ? openRetentions() : openSeason(); };
    }
    box.hidden = !j;
    if (j) $("resumeText").textContent = `${MODE_NAME[j.mode] ?? j.mode} as ${j.human}: ${j.s.sold.length} sold, ${j.s.queue.length + 1} to go. Saved ${new Date(j.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}.`;
  }
  function resume() {
    const j = loadSave();
    if (!j) return;
    career = j.career ?? null;
    mode = j.mode; histIdx = j.histIdx ?? histIdx; human = j.human; humans = j.humans ?? [j.human]; owners = j.owners; lotNo = j.lotNo - 1; now = j.now; s = j.s;
    rng = mulberry32((Date.now() % 100000) + 1);
    const names = Object.fromEntries(Object.entries(PERSONALITIES).map(([k, v]) => [k, v.name.replace(/^The /, "")]));
    stage = buildStage($("stage"), s.teams, owners, human, names, humans.slice(1));
    renderFriendButtons();
    plan = null; speed = 1; passed = false; simAll = false; pauseUntil = 0;
    // Restart the current lot cleanly: nobody has bid on it yet.
    if (s.lot && !s.lot.closed) Object.assign(s.lot, { currentBid: null, leader: null, bids: [], deadline: now + s.lot.timer, walkAway: undefined });
    $("feed").innerHTML = "";
    say(null, `Welcome back. ${MODE_NAME[mode]}, you are ${teamName(human)}.`);
    intelLeft = j.intelLeft ?? 0; s.tendencies = tendencies; s.policy = policy; renderDeal();
    show("room"); renderLot();
    clearInterval(timer); timer = setInterval(loop, 100);
  }
  $("resumeBtn")?.addEventListener("click", resume);
  $("discardBtn")?.addEventListener("click", () => { clearSave(); showResume(); });
  $("careerEnd")?.addEventListener("click", () => { try { localStorage.removeItem(CAREER_KEY); } catch { /* ignore */ } showResume(); });
  const muteBtn = $("muteBtn");
  if (muteBtn) {
    const label = () => (muteBtn.textContent = sound.muted ? "Sound off" : "Sound on");
    label();
    muteBtn.addEventListener("click", () => { sound.toggle(); label(); });
  }

  function planScore(team) {
    const n = openNeeds(team);
    const total = n.reduce((a, i) => a + i.count, 0), done = n.reduce((a, i) => a + i.count - i.left, 0);
    const musts = n.reduce((a, i) => a + i.mustLeft, 0);
    return `${done}/${total}${musts ? ` · ${musts} must missed` : ""}`;
  }

  // Five-axis radar as plain SVG (Chart.js can come with the UI pass).
  function radar(series) {
    const R = 80, c = 110, n = PARTS.length;
    const pt = (i, v) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [c + Math.cos(a) * R * v / 100, c + Math.sin(a) * R * v / 100]; };
    const ring = (v) => PARTS.map((_, i) => pt(i, v).join(",")).join(" ");
    const grid = [25, 50, 75, 100].map((v) => `<polygon points="${ring(v)}" class="grid"/>`).join("");
    const axes = PARTS.map((k, i) => { const [x, y] = pt(i, 100); const [lx, ly] = pt(i, 122);
      return `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" class="grid"/><text x="${lx}" y="${ly}">${PART_LABEL[k]}</text>`; }).join("");
    const shapes = series.map(([, parts, cls]) => `<polygon class="${cls}" points="${PARTS.map((k, i) => pt(i, parts[k]).join(",")).join(" ")}"/>`).join("");
    const key = series.map(([id, , cls]) => `<span class="key ${cls}">${esc(id === human ? "You" : id)}</span>`).join("");
    return `<svg viewBox="0 0 220 220" class="radarSvg" role="img" aria-label="Squad strength radar">${grid}${axes}${shapes}</svg><div class="keys">${key}</div>`;
  }

  function finish() {
    clearInterval(timer);
    const sum = summary(s);
    const sold = s.sold;
    const hist = s.mode === "history";
    const ref = (p) => (hist ? p.realPrice ?? p.fair : p.fair), refWord = hist ? "real price" : "fair";
    const value = [...sold].sort((a, b) => (ref(b) - b.price) - (ref(a) - a.price))[0];
    const over = [...sold].sort((a, b) => (b.price - ref(b)) - (a.price - ref(a)))[0];
    const top = [...sold].sort((a, b) => b.price - a.price)[0];
    const big = [...sum].sort((a, b) => b.spent - a.spent)[0];
    const awards = [
      ["Most expensive", top && `${top.name} to ${top.team} for ${money(top.price)}`],
      ["Best value buy", value && `${value.name} to ${value.team}: ${money(value.price)} vs ${refWord} ${money(ref(value))}`],
      ["Biggest overpay", over && `${over.name} to ${over.team}: ${money(over.price)} vs ${refWord} ${money(ref(over))}`],
      ["Biggest spender", big && `${big.id} spent ${money(big.spent)}`],
    ];
    // Fiercest rivalry: the pair of teams with the worst opinion of each other.
    const ids = s.teams.map((t) => t.id);
    let feud = null;
    for (const a of ids) for (const b of ids) if (a < b) {
      const v = opinion(s.relations, a, b) + opinion(s.relations, b, a);
      if (v < 0 && (!feud || v < feud[2])) feud = [a, b, v];
    }
    if (feud) awards.push(["Fiercest rivalry", `${feud[0]} vs ${feud[1]} (relationship ${Math.round(feud[2] / 2)} of -100)`]);
    // Squad strength + 1,000 quick seasons.
    const dom = Object.fromEntries(s.teams.map((t) => [t.id, dominance(t.squad, ratings, s.rules.overseasXI ?? 4)]));
    const odds = simulateSeasons(Object.fromEntries(Object.entries(dom).map(([k, v]) => [k, v.score])), { seed: lotNo + 1 });
    const ranked = [...s.teams].sort((a, b) => dom[b.id].score - dom[a.id].score);
    const fav = [...s.teams].sort((a, b) => odds[b.id].title - odds[a.id].title)[0];
    awards.unshift(
      ["Most dominant squad", `${ranked[0].id} · score ${dom[ranked[0].id].score}/100`],
      ["Title favourite", `${fav.id} · ${(100 * odds[fav.id].title).toFixed(0)}% of 1,000 simulated seasons`],
    );
    const myRank = ranked.findIndex((t) => t.id === human) + 1;
    if (hist) {
      // You vs what the real franchise bought at that auction, scored the same way.
      const realDom = dominance(realBuys(histAuction(), human), ratings, s.rules.overseasXI ?? 4);
      const diff = dom[human].score - realDom.score;
      awards.unshift(["You vs the real " + human, `Your buys score ${dom[human].score}/100, the real ${human} buys score ${realDom.score}/100. ${diff > 0 ? `You beat history by ${diff}!` : diff < 0 ? `History wins by ${-diff}.` : "Dead level with history."}`]);
    }
    $("radar").innerHTML = radar([[human, dom[human].parts, "me"], ...(ranked[0].id !== human ? [[ranked[0].id, dom[ranked[0].id].parts, "top"]] : [])])
      + `<p class="caption">Your squad ranks <b>${myRank} of 10</b> with ${dom[human].score}/100. Title chance ${(100 * odds[human].title).toFixed(1)}%, playoffs ${(100 * odds[human].playoffs).toFixed(0)}%.</p>`;
    $("awards").innerHTML = awards.filter((a) => a[1]).map(([h, t]) => `<div class="panel award"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("");
    $("resNote").textContent = `${sold.length} players sold. Squads ranked by dominance score (batting 25%, bowling 25%, balance 20%, overseas 15%, bench 15%). Title odds: quick estimate, now simulating 1,000 seasons ball by ball…`;
    const order = Object.fromEntries(ranked.map((t, i) => [t.id, i]));
    $("resTable").tBodies[0].innerHTML = [...sum].sort((a, b) => order[a.id] - order[b.id]).map((t) => {
      const team = s.teams.find((x) => x.id === t.id);
      const best = [...team.bought].sort((a, b) => (b.fair - b.price) - (a.fair - a.price))[0];
      const o = owners[t.id];
      const d = dom[t.id];
      const tip = PARTS.map((k) => `${PART_LABEL[k]} ${d.parts[k]}`).join(" · ");
      return `<tr class="${t.id === human ? "me" : ""}"><td class="n">${order[t.id] + 1}</td><td><b>${esc(t.id)}</b></td><td>${o && !humans.includes(t.id) ? esc(PERSONALITIES[o.kind].name) : humans.length > 1 ? `Player ${humans.indexOf(t.id) + 1}` : "You"}</td>
        <td class="n" title="${esc(tip)}"><b>${d.score}</b></td><td class="parts">${PARTS.map((k) => `<span title="${PART_LABEL[k]}">${d.parts[k]}</span>`).join("")}</td>
        <td class="n" data-title="${esc(t.id)}">${(100 * odds[t.id].title).toFixed(1)}%</td><td class="n" data-po="${esc(t.id)}">${(100 * odds[t.id].playoffs).toFixed(0)}%</td>
        <td class="n">${team.bought.length}</td><td class="n">${t.squad}</td><td class="n">${money(t.spent)}</td><td class="n">${money(t.purseLeft)}</td>
        <td>${best ? `${esc(best.name)} (${money(best.price)})` : "—"}</td><td class="n">${planScore(team)}</td></tr>`;
    }).join("");
    lastDom = dom;
    if (room) room.broadcast((g) => ({ t: "done", team: g.team, score: dom[g.team]?.score, rank: ranked.findIndex((t) => t.id === g.team) + 1,
      buys: s.teams.find((t) => t.id === g.team)?.bought.map((b) => [b.name, b.price]) ?? [] }));
    if (humans.length === 1 && !hist) {
      if (s.mode === "career" && career) absorbAuction(career, s);
      else career = newCareer(s, ratings, human, 2027);
      saveCareer();
    }
    $("seasonBtn").hidden = humans.length > 1 || !simProbs || hist;
    $("seasonBtn").textContent = `Play the ${career?.season ?? 2027} season`;
    pressConference(myRank, sold);
    show("results");
    ballByBall(dom, myRank);
  }

  // ---- career mode: season with your XI -> form -> retentions -> next auction ----
  const ROLE_SHORT = { batter: "BAT", bowler: "BOWL", allrounder: "AR", keeper: "WK" };
  const CAREER_KEY = "pp-career-v1";
  function saveCareer() { try { localStorage.setItem(CAREER_KEY, JSON.stringify(career)); } catch { /* storage unavailable */ } }
  const myTeam = () => career.teams.find((t) => t.id === career.human);

  function openSeason() {
    if (!simProbs || !career) return;
    const squad = [...myTeam().squad].sort((a, b) => Math.max(b.bat, b.bowl) - Math.max(a.bat, a.bowl));
    const picked = new Set(bestXI(myTeam()).map((p) => p.name));
    $("seasonHead").textContent = `Season ${career.season}`;
    const draw = () => {
      const xi = squad.filter((p) => picked.has(p.name));
      const os = xi.filter((p) => p.overseas).length, wk = xi.filter((p) => p.role === "keeper").length;
      const bowlers = xi.filter((p) => p.bowl >= 35).length;
      $("xiList").innerHTML = squad.map((p) => `<label class="xiRow${picked.has(p.name) ? " on" : ""}">
        <input type="checkbox" data-n="${esc(p.name)}" ${picked.has(p.name) ? "checked" : ""}>
        <b>${esc(p.name)}</b><span>${ROLE_SHORT[p.role] ?? ""}${p.overseas ? " · OS" : ""}</span><span class="n">Bat ${p.bat}</span><span class="n">Bowl ${p.bowl}</span></label>`).join("");
      $("xiInfo").innerHTML = `<b>${xi.length}/11</b> picked · ${os}/4 overseas · ${wk ? "keeper ✓" : "<span class='warn'>no keeper</span>"} · ${bowlers} bowling options${bowlers < 5 ? " <span class='warn'>need 5</span>" : ""}`;
      $("playSeason").disabled = !(xi.length === 11 && os <= 4);
      $("xiList").querySelectorAll("input").forEach((c) => c.addEventListener("change", () => { if (c.checked) picked.add(c.dataset.n); else picked.delete(c.dataset.n); draw(); }));
    };
    $("seasonOut").innerHTML = ""; $("xiPanel").hidden = false;
    $("playSeason").onclick = () => playSeasonNow(squad.filter((p) => picked.has(p.name)));
    draw();
    show("season");
  }

  function playSeasonNow(myXi) {
    const P = prepareProbs(simProbs);
    const R = mulberry32((Date.now() % 100000) + 1);
    const xis = Object.fromEntries(career.teams.map((t) => [t.id, t.id === career.human ? myXi : bestXI(t)]));
    const r = playLeague(career, xis, P, R);
    const changes = updateForm(career, r.stats, R);
    const pos = r.table.indexOf(career.human) + 1;
    career.history.push({ season: career.season, champion: r.champion, finish: pos, points: r.pts[career.human] });
    saveCareer();
    const sc = (x) => `${x.runs}/${x.wkts}`;
    const mv = changes.map((c) => ({ ...c, d: (c.bat[1] - c.bat[0]) + (c.bowl[1] - c.bowl[0]) })).sort((a, b) => b.d - a.d);
    const arrow = (a, b) => (b > a ? `<span class="up">▲${b - a}</span>` : b < a ? `<span class="down">▼${a - b}</span>` : "");
    const cap = (list, k) => list.map((x) => `${esc(x.name)} ${x[k]}`).join(", ");
    $("xiPanel").hidden = true;
    $("seasonOut").innerHTML = `<div class="panel"><h3>${r.champion === career.human ? `Champions ${career.season}! 🏆` : pos <= 4 ? `Finished ${pos}, made the playoffs` : `Finished ${pos} of 10`}</h3>
      <p class="caption">${esc(r.champion)} won the ${career.season} title. Orange cap: ${cap(r.orangeCap, "runs")}. Purple cap: ${cap(r.purpleCap, "wkts")}.</p>
      <div class="seasonGrid"><div><table class="tbl"><thead><tr><th>#</th><th>Team</th><th>Pts</th></tr></thead><tbody>${r.table.map((id, i) => `<tr class="${id === career.human ? "me" : ""}"><td class="n">${i + 1}</td><td>${esc(id)}</td><td class="n">${r.pts[id]}</td></tr>`).join("")}</tbody></table></div>
      <div><span class="lbl">Your matches</span><ol class="games">${r.mine.map((m) => `<li class="${m.won ? "w" : "l"}">${m.label ? `<b>${esc(m.label)}</b> ` : ""}vs ${esc(m.opp)}: ${m.won ? "won" : "lost"} by ${m.margin} <span class="muted">(${sc(m.first)} and ${sc(m.second)})</span></li>`).join("")}</ol></div></div>
      <span class="lbl">Form: how your players' ratings moved</span>
      <ul class="formList">${mv.filter((c) => c.d !== 0).slice(0, 6).concat(mv.filter((c) => c.d !== 0).slice(-4)).filter((c, i, a) => a.indexOf(c) === i)
        .map((c) => `<li><b>${esc(c.name)}</b> bat ${c.bat[1]} ${arrow(...c.bat)} · bowl ${c.bowl[1]} ${arrow(...c.bowl)}</li>`).join("")}</ul>
      <span class="lbl">Career so far</span><ol class="games">${career.history.map((h) => `<li>${h.season}: finished ${h.finish}${h.champion === career.human ? " · champions" : ` · ${esc(h.champion)} won`}</li>`).join("")}</ol>
      <div class="controls"><button id="toRetain" class="btn hot">Retentions for ${career.season + 1}</button></div></div>`;
    $("toRetain").addEventListener("click", openRetentions);
    $("seasonOut").scrollIntoView({ behavior: "smooth" });
  }

  function openRetentions() {
    const team = myTeam();
    const keep = new Set();
    const squad = [...team.squad].sort((a, b) => fairValue(b) - fairValue(a));
    $("retainHead").textContent = `Retentions for ${career.season + 1}`;
    const draw = () => {
      const kept = squad.filter((p) => keep.has(p.name));
      const cost = kept.reduce((a, p) => a + p.price, 0);
      const probs = retentionProblems(team, [...keep]);
      $("retainList").innerHTML = squad.map((p) => `<label class="xiRow retainRow${keep.has(p.name) ? " on" : ""}">
        <input type="checkbox" data-n="${esc(p.name)}" ${keep.has(p.name) ? "checked" : ""}>
        <b>${esc(p.name)}</b><span>${ROLE_SHORT[p.role] ?? ""}${p.overseas ? " · OS" : ""} · ${p.bat}/${p.bowl}</span><span class="n">Salary ${money(p.price)}</span><span class="n">Worth ${money(fairValue(p))}</span></label>`).join("");
      $("retainInfo").innerHTML = `<b>${kept.length}/${MAX_RETAIN}</b> kept · costs ${money(cost)} · auction purse ${money(CAP_LAKH - cost)}`
        + (probs.length ? ` · <span class="warn">${esc(probs.join("; "))}</span>` : "");
      $("goAuction").disabled = probs.length > 0;
      $("goAuction").textContent = `Go to the ${career.season + 1} auction`;
      $("retainList").querySelectorAll("input").forEach((c) => c.addEventListener("change", () => { if (c.checked) keep.add(c.dataset.n); else keep.delete(c.dataset.n); draw(); }));
    };
    $("goAuction").onclick = () => {
      careerSetup = nextAuction(career, [...keep]);
      saveCareer();
      start(career.human);
    };
    draw();
    show("retain");
  }
  $("seasonBtn").addEventListener("click", openSeason);
  $("backResults").addEventListener("click", () => show("results"));

  // ---- press conference + relationships (Phase 5) ----
  function pressConference(myRank, sold) {
    const box = $("press");
    if (!box) return;
    const mine = sold.filter((p) => p.team === human).sort((a, b) => b.price - a.price)[0];
    // How each owner feels about YOU.
    const rels = Object.keys(s.relations).filter((id) => id !== human).map((id) => [id, s.relations[id][human] ?? 0]).sort((a, b) => a[1] - b[1]);
    const rival = rels[0]?.[1] < 0 ? rels[0][0] : null;
    let mood = Math.max(10, Math.min(90, 50 + (5 - myRank) * 4));
    const qs = [
      mine ? { q: `You paid ${money(mine.price)} for ${mine.name}. Worth it?`, a: [
        ["Every rupee. Watch him.", 6, null, 0], ["Ask me in May.", 0, null, 0],
        ["Maybe we got carried away.", -6, null, 0]] }
        : { q: "You didn't buy anyone big. Was that the plan?", a: [["Yes. The squad was already strong.", 3, null, 0], ["We were outbid. It happens.", -3, null, 0]] },
      rival ? { q: `${rival} kept bidding against you. Any message for them?`, a: [
        ["Respect. They fought hard.", 0, rival, 20], ["They'll regret it.", 5, rival, -15], ["No comment.", 0, null, 0]] } : null,
      { q: `Your squad ranks ${myRank} of 10. Is the title on?`, a: [
        ["We're the team to beat.", myRank <= 3 ? 8 : -6, null, 0], ["Playoffs first.", 3, null, 0],
        ["We're building for the future.", myRank <= 3 ? -6 : 5, null, 0]] },
    ].filter(Boolean);
    const relList = () => rels.map(([id]) => {
      const v = Math.round(s.relations[id][human] ?? 0);
      const word = v <= -50 ? "enemy" : v <= -15 ? "rival" : v >= 30 ? "friend" : "neutral";
      return `<li><b>${esc(id)}</b> <span class="relbar"><i style="left:${50 + v / 2}%"></i></span> ${v} · ${word}</li>`;
    }).join("");
    let i = 0;
    const draw = () => {
      const q = qs[i];
      box.innerHTML = `<h3>Press conference</h3><p class="caption">Fan mood <b>${mood}</b>/100</p>`
        + (q ? `<p><b>${esc(q.q)}</b></p><div class="controls">${q.a.map((a, k) => `<button class="btn" data-a="${k}">${esc(a[0])}</button>`).join("")}</div>`
             : `<p>That's a wrap. The fans are ${mood >= 65 ? "buzzing" : mood >= 45 ? "hopeful" : "worried"}.</p>`)
        + `<span class="lbl">How the other owners feel about you</span><ul class="rels">${relList()}</ul>`;
      box.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => {
        const [, fan, who, rel] = q.a[+b.dataset.a];
        mood = Math.max(0, Math.min(100, mood + fan));
        if (who) { for (const [a, c] of [[human, who], [who, human]]) if (s.relations[a]) s.relations[a][c] = Math.max(-100, Math.min(100, (s.relations[a][c] ?? 0) + rel)); }
        i++; draw();
      }));
    };
    draw();
  }

  // Replace the quick odds with 1,000 seasons played ball by ball (Web Worker; fewer seasons on phones).
  function ballByBall(dom, myRank) {
    if (!simProbs || typeof Worker === "undefined") { $("resNote").textContent = $("resNote").textContent.replace(/ now simulating.*$/, ""); return; }
    simWorker?.terminate();
    const seasons = matchMedia("(max-width: 600px)").matches ? 400 : 1000;
    simWorker = new Worker(new URL("../sim/worker.js", import.meta.url), { type: "module" });
    const xis = Object.fromEntries(Object.entries(dom).map(([id, d]) => [id, d.xiPlayers]));
    const base = $("resNote").textContent.replace(/ Title odds:.*$/, "");
    simWorker.onmessage = (e) => {
      if (e.data.progress) { $("resNote").textContent = `${base} Simulating ${seasons.toLocaleString("en-IN")} seasons ball by ball… ${Math.round(100 * e.data.progress)}%`; return; }
      const res = e.data.res;
      for (const [id, r] of Object.entries(res)) {
        const t = document.querySelector(`[data-title="${id}"]`), p = document.querySelector(`[data-po="${id}"]`);
        if (t) t.textContent = `${(100 * r.title).toFixed(1)}%`;
        if (p) p.textContent = `${(100 * r.playoffs).toFixed(0)}%`;
      }
      const fav = Object.entries(res).sort((a, b) => b[1].title - a[1].title)[0];
      const favCard = [...document.querySelectorAll("#awards .award")].find((x) => x.querySelector("h3")?.textContent === "Title favourite");
      if (favCard) favCard.querySelector("p").textContent = `${fav[0]} · ${(100 * fav[1].title).toFixed(0)}% of ${seasons.toLocaleString("en-IN")} simulated seasons`;
      const cap = document.querySelector("#radar .caption");
      if (cap) cap.innerHTML = `Your squad ranks <b>${myRank} of 10</b> with ${dom[human].score}/100. Title chance ${(100 * res[human].title).toFixed(1)}%, playoffs ${(100 * res[human].playoffs).toFixed(0)}%.`;
      $("resNote").textContent = `${base} Title and playoff odds from ${seasons.toLocaleString("en-IN")} seasons simulated ball by ball (18 league games each, top 4, IPL-style playoffs).`;
      simWorker.terminate(); simWorker = null;
    };
    simWorker.onerror = () => { $("resNote").textContent = `${base} Title odds are the quick estimate (the ball-by-ball simulator could not start).`; };
    simWorker.postMessage({ xis, sp: simProbs, seasons, seed: lotNo + 1 });
  }

  // ---- online room (guest side): a phone-sized controller ----
  // The layout is built once and then only its text changes, so the bid button never moves under a thumb.
  let guest = null, myGuestTeam = null, guestCode = "", guestBuilt = false;
  function guestShow(html) { guestBuilt = false; $("guestView").innerHTML = html; }
  function guestLobby(m) {
    guestShow(`<h2>Room ${esc(guestCode)}</h2><p class="caption">${esc(m.mode ?? "")}${m.host ? ` · host is ${esc(m.host)}` : ""}</p>
      <p>${myGuestTeam ? `You are <b>${esc(myGuestTeam)}</b>. Waiting for the host to start…` : "Pick your franchise:"}</p>
      <div class="guestTeams">${m.teams.map((t) => `<button class="btn${t.id === myGuestTeam ? " hot" : ""}" data-t="${esc(t.id)}" title="${esc(t.name)}" ${t.taken && t.id !== myGuestTeam ? "disabled" : ""}>${esc(t.id)}</button>`).join("")}</div>
      <p class="muted"><button id="gLeave" class="btn ghost">Leave room</button></p>`);
    $("guestView").querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { myGuestTeam = b.dataset.t; guest.send({ t: "pick", team: myGuestTeam }); }));
    $("gLeave").onclick = leaveRoom;
  }
  function guestState(m) {
    if (!guestBuilt) {
      $("guestView").innerHTML = `<div class="panel gLot"><span class="caption small" id="gRound"></span><h2 id="gName"></h2><p id="gMeta"></p>
        <p class="big"><span id="gPrice"></span> <span id="gLeader" class="leader"></span></p>
        <div class="timer"><i id="gTimer"></i></div>
        <button id="gBid" class="btn hot gBig"></button><p class="msg" id="gMsg" aria-live="polite"></p></div>
        <div class="panel"><b id="gTeamName"></b> · <span id="gPurse"></span><p class="muted" id="gBought"></p><p class="muted" id="gFeed"></p></div>
        <p class="muted"><button id="gLeave" class="btn ghost">Leave room</button></p>`;
      $("gBid").addEventListener("click", () => { guest.send({ t: "bid" }); $("gMsg").textContent = "Bid sent…"; });
      $("gLeave").onclick = leaveRoom;
      guestBuilt = true;
    }
    const y = m.you, mine = m.leader && m.leader === y?.team;
    $("gRound").textContent = m.round === "accelerated" ? "Accelerated round" : `${m.sold} sold · ${m.left_lots} to come`;
    if ($("gName").textContent !== m.lot.name) $("gMsg").textContent = "";
    $("gName").textContent = m.lot.name;
    $("gMeta").textContent = `${ROLE[m.lot.role] ?? m.lot.role} · ${m.lot.overseas ? "Overseas" : "India"} · base ${money(m.lot.base)} · AI Scout ${money(m.lot.fair)}`;
    $("gPrice").textContent = m.bid == null ? `Opens ${money(m.lot.base)}` : money(m.bid);
    $("gLeader").textContent = m.leader ? (mine ? "You lead" : m.leader) : "";
    $("gLeader").classList.toggle("me", !!mine);
    $("gTimer").style.width = `${(m.closed ? 0 : m.left) * 100}%`;
    const b = $("gBid");
    b.disabled = !y || m.closed || mine;
    b.textContent = y ? (mine ? "You lead" : `${y.team} bid ${money(m.next)}`) : "Watching (no franchise)";
    $("gTeamName").textContent = y?.team ?? "Spectator";
    $("gPurse").textContent = y ? `${money(y.purse)} left · ${y.slots} slots · ${y.os} overseas slots` : "";
    $("gBought").textContent = y?.bought.length ? y.bought.map(([n, p]) => `${n} ${money(p)}`).join(", ") : y ? "No buys yet" : "";
    $("gFeed").textContent = m.feed ?? "";
  }
  function leaveRoom() {
    guest?.close(); guest = null; myGuestTeam = null;
    if (location.hash.startsWith("#join")) window.history.replaceState(null, "", location.pathname + location.search);
    show("pick");
  }
  $("joinBtn").addEventListener("click", async () => {
    const code = $("joinCode").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (code.length < 5) { $("joinCode").focus(); $("joinCode").setCustomValidity?.("Room codes have 5 characters"); $("joinCode").reportValidity?.(); return; }
    guest?.close();
    guestCode = code;
    show("guest"); guestShow(`<p>Looking for room <b>${esc(code)}</b>…</p>`);
    guest = joinRoom(code, {
      onMessage: (m) => {
        if (m.t === "lobby") guestLobby(m);
        else if (m.t === "start") guestShow(`<p>The auction is starting…</p>`);
        else if (m.t === "state") guestState(m);
        else if (m.t === "bidResult") { const el = $("gMsg"); if (el) el.textContent = m.ok ? "Your bid is in!" : `Can't bid: ${m.why}.`; }
        else if (m.t === "done") {
          guestShow(`<div class="panel"><h2>Hammer down</h2><p>${esc(m.team)} finished <b>${m.rank} of 10</b> with a squad score of <b>${m.score}</b>/100.</p>
            <p>${m.buys.map(([n, p]) => `${esc(n)} ${money(p)}`).join(", ") || "No buys."}</p><p><button id="gLeave" class="btn">Back to the start</button></p></div>`);
          $("gLeave").onclick = leaveRoom;
        }
      },
      onClose: () => { guestShow(`<p>The host closed the room.</p><p><button id="gLeave" class="btn">Back to the start</button></p>`); $("gLeave").onclick = leaveRoom; },
      onError: (e) => { guestShow(`<p>${netError(e, code)}</p><p><button id="gRetry" class="btn hot">Try again</button> <button id="gLeave" class="btn ghost">Back</button></p>`);
        $("gRetry").onclick = () => $("joinBtn").click(); $("gLeave").onclick = leaveRoom; },
    });
    try { await guest.ready; if (!guestBuilt && $("guestView").textContent.startsWith("Looking")) guestShow(`<p>Connected to room <b>${esc(code)}</b>. Waiting for the host…</p>`); } catch { /* onError showed it */ }
  });
  $("joinCode").addEventListener("input", () => $("joinCode").setCustomValidity?.(""));

  // Join link: play.html#join=ABCDE
  const jm = location.hash.match(/join=([A-Z0-9]+)/i);
  if (jm) { $("joinCode").value = jm[1]; setTimeout(() => $("joinBtn").click(), 0); }

  load();
}
