// The run state for WORD SURGEON: screens, score, lives, timer, streak and the
// history of every cut. No drawing here — render.js paints this state.
import { GAME } from './config.js';
import { findValidCuts, judgeCut, patientSaved, pickPatients } from './surgeon.js';
import { WORD_COUNT } from './wordbank.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export function createSurgeonGame(seed) {
  const patients = pickPatients(seed, GAME.patientsPerRun);
  const state = {
    screen: SCREEN_TITLE,
    seed,
    patients,
    patientIndex: 0,
    word: patients[0].start,
    score: 0,
    lives: GAME.lives,
    timeLeft: GAME.timeSeconds,
    streak: 0,
    bestStreak: 0,
    cutsMade: 0,
    patientsSaved: 0,
    longestWord: patients[0].start,
    hintLetter: -1,
    hintUsed: 0,
    // The last move, for the feedback line: { ok, text, points }.
    feedback: { ok: true, text: 'Pick a letter tile to cut. The word left behind must still be a real word.', points: 0 },
    history: [],
    best: 0,
  };

  function currentPatient() {
    return state.patients[state.patientIndex];
  }

  function startRun() {
    state.screen = SCREEN_PLAY;
    state.score = 0;
    state.lives = GAME.lives;
    state.timeLeft = GAME.timeSeconds;
    state.streak = 0;
    state.bestStreak = 0;
    state.cutsMade = 0;
    state.patientsSaved = 0;
    state.patientIndex = 0;
    state.word = patients[0].start;
    state.longestWord = patients[0].start;
    state.hintLetter = -1;
    state.hintUsed = 0;
    state.history = [];
    state.feedback = { ok: true, text: `Operating on ${patients[0].start} — cut one letter so it stays a real word.`, points: 0 };
  }

  function nextPatient() {
    state.patientsSaved += 1;
    state.score += GAME.patientBonus;
    state.streak = 0;
    if (state.patientIndex + 1 >= patients.length) {
      endRun(`All ${patients.length} patients saved!`);
      return;
    }
    state.patientIndex += 1;
    state.word = patients[state.patientIndex].start;
    state.hintLetter = -1;
    state.feedback = {
      ok: true,
      text: `Patient saved! +${GAME.patientBonus} bonus. Next: ${state.word} — cut it to ${patients[state.patientIndex].coreLength} letters.`,
      points: GAME.patientBonus,
    };
  }

  function endRun(reason) {
    state.screen = SCREEN_OVER;
    if (state.score > state.best) state.best = state.score;
    state.feedback = { ok: state.patientsSaved > 0, text: reason, points: 0 };
  }

  /** Cut the letter at `index` of the current word. Returns the verdict. */
  function cutAt(index) {
    if (state.screen !== SCREEN_PLAY) return state.feedback;
    if (index < 0 || index >= state.word.length) return state.feedback;
    const verdict = judgeCut(state.word, index, state.streak);
    if (!verdict.ok) {
      state.lives -= 1;
      state.streak = 0;
      state.hintLetter = -1;
      state.history.push({ word: state.word, removed: verdict.removed, result: verdict.result, ok: false, points: 0 });
      state.feedback = { ok: false, text: `✗ ${verdict.reason} One life lost — ${state.lives} left.`, points: 0 };
      if (state.lives <= 0) endRun('Out of lives — the ward closes. The word survived you.');
      return verdict;
    }
    state.word = verdict.result;
    state.score += verdict.points;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.cutsMade += 1;
    state.hintLetter = -1;
    state.history.push({ word: verdict.result, removed: verdict.removed, result: verdict.result, ok: true, points: verdict.points });
    state.feedback = { ok: true, text: `✓ ${verdict.reason}`, points: verdict.points };
    if (patientSaved(state.word, currentPatient())) nextPatient();
    return verdict;
  }

  /** Second opinion: highlight one legal cut. Costs points, never a life. */
  function useHint() {
    if (state.screen !== SCREEN_PLAY) return null;
    const cuts = findValidCuts(state.word);
    if (cuts.length === 0) {
      state.feedback = { ok: false, text: '✗ No legal cut exists from this word — that should never happen. Restart the patient.', points: 0 };
      return null;
    }
    const cut = cuts[0];
    state.score = Math.max(0, state.score - GAME.hintCost);
    state.hintUsed += 1;
    state.hintLetter = cut.index;
    state.feedback = {
      ok: true,
      text: `💡 Second opinion (−${GAME.hintCost} pts): cutting "${cut.removed}" leaves "${cut.result}". Click it — or find a better cut yourself.`,
      points: -GAME.hintCost,
    };
    return cut;
  }

  /** No legal cut left: abandon this patient for one life and move on. */
  function abandonPatient() {
    if (state.screen !== SCREEN_PLAY) return false;
    if (findValidCuts(state.word).length > 0) return false;
    state.lives -= 1;
    state.streak = 0;
    state.hintLetter = -1;
    state.feedback = { ok: false, text: `✗ No legal cut left from "${state.word}" — patient abandoned, one life lost.`, points: 0 };
    if (state.lives <= 0) {
      endRun('Out of lives — the ward closes. The word survived you.');
      return true;
    }
    if (state.patientIndex + 1 >= patients.length) {
      endRun(`Out of patients — ${state.patientsSaved} of ${patients.length} saved.`);
      return true;
    }
    state.patientIndex += 1;
    state.word = patients[state.patientIndex].start;
    return true;
  }

  /** One second of clock. Returns true when time ran out. */
  function tick() {
    if (state.screen !== SCREEN_PLAY) return false;
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endRun(`Time up! ${state.patientsSaved} of ${patients.length} patients saved.`);
      return true;
    }
    return false;
  }

  return {
    state, startRun, cutAt, useHint, abandonPatient, tick, endRun, currentPatient,
    wordCount: WORD_COUNT,
  };
}
