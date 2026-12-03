// Keyboard and pointer input: number keys 1-9 cut the tile in that position,
// H asks for a second opinion, Space/Enter starts or restarts, P pauses the
// clock. Clicking a tile cuts it; the buttons do the rest.
import { GAME } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';

export function createInput(game, renderer) {
  const state = game.state;

  function afterAction() {
    renderer.renderAll();
  }

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (state.screen === SCREEN_TITLE && (event.code === 'Space' || event.code === 'Enter')) {
      event.preventDefault();
      game.startRun();
      afterAction();
      return;
    }
    if (state.screen === SCREEN_OVER && (event.code === 'Space' || event.code === 'Enter' || event.code === 'KeyR')) {
      event.preventDefault();
      game.startRun();
      afterAction();
      return;
    }
    if (state.screen !== SCREEN_PLAY) return;
    if (event.code === 'KeyH') {
      game.useHint();
      afterAction();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= 9) {
      game.cutAt(digit - 1);
      afterAction();
    }
  });

  document.getElementById('start-btn').addEventListener('click', () => {
    game.startRun();
    afterAction();
  });
  document.getElementById('hint-btn').addEventListener('click', () => {
    game.useHint();
    afterAction();
  });
  document.getElementById('abandon-btn').addEventListener('click', () => {
    game.abandonPatient();
    afterAction();
  });
  document.getElementById('restart-btn').addEventListener('click', () => {
    game.startRun();
    afterAction();
  });
  document.getElementById('again-btn').addEventListener('click', () => {
    game.startRun();
    afterAction();
  });
}
