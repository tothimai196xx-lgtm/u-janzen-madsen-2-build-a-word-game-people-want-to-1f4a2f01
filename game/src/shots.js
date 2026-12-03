// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh run — no staged pixels, no fake state — so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. The autopilot follows each patient's intended chain of legal
// cuts (every step removes one letter and stays a real word).
import { cutWord, findValidCuts } from './surgeon.js';

// The intended chain for each patient: every step is one legal cut.
// NEXT maps each word to the word one good cut should reach next.
const NEXT = {
  STARTLING: 'STARLING', STARLING: 'STARING', STARING: 'STRING',
  STRING: 'STING', STING: 'SING', SING: 'SIN', SIN: 'IN',
  SPARKLING: 'SPARKING', SPARKING: 'SPARING', SPARING: 'SPRING',
  SPRING: 'SPRIG', SPRIG: 'PRIG', PRIG: 'RIG',
  PLANTERS: 'PLANTER', PLANTER: 'PLATER', PLATER: 'PLATE',
  PLATE: 'LATE', LATE: 'ATE', ATE: 'AT',
  FLOWERING: 'LOWERING', LOWERING: 'LOWRING', LOWRING: 'LOWING',
  LOWING: 'OWING', OWING: 'WING', WING: 'WIN', WIN: 'IN',
};

/** The next chain word reachable from `word` by one cut, or null. */
function nextChainWord(word) {
  return NEXT[word] ?? null;
}

/** Cut toward `target` if it is one cut away; else take the first legal cut. */
function autopilotCut(game) {
  const word = game.state.word;
  const target = nextChainWord(word);
  if (target !== null) {
    for (let i = 0; i < word.length; i += 1) {
      if (cutWord(word, i) === target) {
        game.cutAt(i);
        return true;
      }
    }
  }
  const cuts = findValidCuts(word);
  if (cuts.length === 0) return false;
  game.cutAt(cuts[0].index);
  return true;
}

/** One deliberate mistake: cut a letter whose result is not a word. */
function deliberateMistake(game) {
  const word = game.state.word;
  for (let i = 0; i < word.length; i += 1) {
    const result = cutWord(word, i);
    const cuts = findValidCuts(word);
    if (!cuts.some((c) => c.index === i)) {
      game.cutAt(i);
      return true;
    }
    void result;
  }
  return false;
}

/**
 * Set the game to the named scene (start, play or end; any other name is start).
 * The play scene makes three good cuts and one mistake, so the feedback line,
 * the history and a lost life are all visible mid-round. The end scene plays
 * the whole run through to the results screen.
 */
export function stageShot(name, game) {
  if (name !== 'play' && name !== 'end') return;
  game.startRun();
  if (name === 'play') {
    autopilotCut(game);
    autopilotCut(game);
    autopilotCut(game);
    deliberateMistake(game);
    return;
  }
  let guard = 0;
  while (game.state.screen === 'play' && guard < 60) {
    if (!autopilotCut(game)) break;
    guard += 1;
  }
}
