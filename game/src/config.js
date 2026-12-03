// Every tuning number, colour and label for WORD SURGEON in one place.
// The game is a DOM page designed at 1280x720; the layout scales to the window.
export const FIELD = { width: 1280, height: 720 };

export const GAME = {
  lives: 3,
  timeSeconds: 150,
  patientsPerRun: 3,
  patientBonus: 50,
  hintCost: 15,
  maxStreakMultiplier: 3,
};

// Scrabble-style value of each letter, used to score the letter a cut removes.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10,
};

export const PALETTE = {
  backdrop: '#101820',
  panel: '#18242e',
  panelEdge: '#2b3d4a',
  ink: '#f2f5f0',
  muted: '#9fb0ba',
  teal: '#2fd4b8',
  amber: '#ffc53d',
  coral: '#ff6b5e',
  tile: '#22303c',
  tileEdge: '#3d5566',
  tileCut: '#ff6b5e',
  good: '#7ee787',
  bad: '#ff6b5e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
