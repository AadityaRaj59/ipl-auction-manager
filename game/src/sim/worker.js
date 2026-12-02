// Runs the ball-by-ball season simulator off the main thread so the screen never freezes.
import { lineup, prepareProbs } from "./match.js";
import { simulateSeasonsBallByBall } from "./season.js";

self.onmessage = (e) => {
  const { xis, sp, seasons, seed } = e.data;
  const P = prepareProbs(sp);
  const lineups = Object.fromEntries(Object.entries(xis).map(([id, xi]) => [id, lineup(xi, P.bands)]));
  const res = simulateSeasonsBallByBall(lineups, P, { seasons, seed, onProgress: (f) => self.postMessage({ progress: f }) });
  self.postMessage({ done: true, res });
};
