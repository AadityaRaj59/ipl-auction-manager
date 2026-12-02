// Tiny synthesized sounds (Web Audio, no files): bid blip, countdown tick, gavel thud.
let ctx = null, muted = false;
try { muted = localStorage.getItem("pp-muted") === "1"; } catch { /* storage blocked */ }

function tone(freq, dur, type = "sine", vol = 0.15, slide = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
  } catch { /* audio unavailable */ }
}

export const sound = {
  bid: () => tone(660, 0.08, "triangle", 0.12),
  tick: () => tone(1000, 0.05, "square", 0.05),
  sold: () => { tone(140, 0.35, "sine", 0.35, -90); setTimeout(() => tone(90, 0.25, "triangle", 0.2, -40), 40); },
  unsold: () => tone(220, 0.3, "sine", 0.12, -120),
  get muted() { return muted; },
  toggle() { muted = !muted; try { localStorage.setItem("pp-muted", muted ? "1" : "0"); } catch { /* ignore */ } return muted; },
};
