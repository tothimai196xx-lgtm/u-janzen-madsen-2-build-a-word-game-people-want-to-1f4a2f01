// Boot and the one loop: input is bound once, the clock ticks once a second
// while a round is running, and the renderer paints what is there.
// ?seed=N fixes the patient order. ?shot=start|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { createSurgeonGame } from './game.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createSurgeonGame(seed);
const renderer = createRenderer(game);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem('word-surgeon.best') ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem('word-surgeon.best', String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

game.state.best = readBest();

function runShot(name) {
  stageShot(name, game);
  if (game.state.score > game.state.best) {
    game.state.best = game.state.score;
  }
  let painted = 0;
  function paint() {
    renderer.renderAll();
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  createInput(game, renderer);
  renderer.renderAll();
  // The clock: one tick a second, only while a round is running. The best
  // score is saved whenever a run ends (lives out, time up, all saved).
  window.setInterval(() => {
    if (game.state.screen === 'play') {
      game.tick();
      renderer.renderAll();
    }
    if (game.state.screen === 'over' && game.state.score > readBest()) {
      saveBest(game.state.score);
      game.state.best = game.state.score;
      renderer.renderAll();
    }
  }, 1000);
}

if (shot) runShot(shot);
else runGame();
