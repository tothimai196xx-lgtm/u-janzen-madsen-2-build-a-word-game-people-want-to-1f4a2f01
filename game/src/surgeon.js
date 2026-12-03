// The pure word-surgery rules: no DOM, no timers, no randomness here.
// A cut removes exactly one letter from a word. It is legal only when the
// letters left behind spell a word in the bank.
import { LETTER_VALUES } from './config.js';
import { PATIENTS, WORD_SET } from './wordbank.js';

/** True when `word` is in the bank (case-insensitive). */
export function isWord(word) {
  return WORD_SET.has(String(word).toUpperCase());
}

/** The word left after removing the letter at `index`, or null for a bad index. */
export function cutWord(word, index) {
  if (index < 0 || index >= word.length) return null;
  return word.slice(0, index) + word.slice(index + 1);
}

/** Scrabble-style value of one letter. */
export function letterValue(letter) {
  return LETTER_VALUES[letter.toUpperCase()] ?? 1;
}

/**
 * Judge one attempted cut. Returns an object the renderer can quote verbatim:
 * { ok, removed, result, points, reason } — `reason` always says WHY, so the
 * player learns from every move, right or wrong.
 */
export function judgeCut(word, index, streak) {
  const removed = word[index];
  const result = cutWord(word, index);
  if (result === null) {
    return { ok: false, removed: '', result: word, points: 0, reason: 'No letter there to cut.' };
  }
  if (result.length < 2) {
    return {
      ok: false, removed, result, points: 0,
      reason: `Cutting ${removed} would leave "${result}" — a single letter is not a word.`,
    };
  }
  if (!isWord(result)) {
    return {
      ok: false, removed, result, points: 0,
      reason: `Cutting ${removed} leaves "${result}" — not an English word. Pick another letter.`,
    };
  }
  const multiplier = Math.min(1 + Math.floor(streak / 3), 3);
  const points = (letterValue(removed) + result.length) * multiplier;
  return {
    ok: true, removed, result, points,
    reason: `Cut ${removed} (+${letterValue(removed)} letter, +${result.length} length${multiplier > 1 ? `, streak x${multiplier}` : ''}) = +${points} pts. "${word}" is now "${result}".`,
  };
}

/** Every legal cut of `word`: [{ index, removed, result }] — used for hints. */
export function findValidCuts(word) {
  const cuts = [];
  for (let index = 0; index < word.length; index += 1) {
    const result = cutWord(word, index);
    if (result.length >= 2 && isWord(result)) cuts.push({ index, removed: word[index], result });
  }
  return cuts;
}

/** True when the patient is saved: the word has shrunk to its core length. */
export function patientSaved(word, patient) {
  return word.length <= patient.coreLength;
}

/**
 * Check a whole chain end to end (used by the screenshot autopilot and tests):
 * each step removes one letter and every word is in the bank.
 */
export function chainIsLegal(chain) {
  for (let step = 1; step < chain.length; step += 1) {
    const before = chain[step - 1];
    const after = chain[step];
    if (after.length !== before.length - 1 || !isWord(after)) return false;
    let removed = 0;
    let j = 0;
    for (let i = 0; i < before.length; i += 1) {
      if (j < after.length && before[i] === after[j]) j += 1;
      else removed += 1;
    }
    if (removed !== 1) return false;
  }
  return true;
}

/** The patients for one run, in order, picked by seed (rotates the roster). */
export function pickPatients(seed, count) {
  const startAt = ((seed % PATIENTS.length) + PATIENTS.length) % PATIENTS.length;
  const picked = [];
  for (let i = 0; i < count; i += 1) picked.push(PATIENTS[(startAt + i) % PATIENTS.length]);
  return picked;
}
