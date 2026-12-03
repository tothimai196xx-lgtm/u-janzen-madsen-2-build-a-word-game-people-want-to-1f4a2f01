// Drawing only: paints the surgeon's state into the DOM. Every screen is plain
// HTML so the rules, the feedback and the score stay readable at a glance —
// including when the page is shrunk to a screenshot.
import { GAME } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './game.js';
import { findValidCuts } from './surgeon.js';

function el(id) {
  return document.getElementById(id);
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function heartRow(lives) {
  let hearts = '';
  for (let i = 0; i < GAME.lives; i += 1) hearts += i < lives ? '♥' : '♡';
  return hearts;
}

export function createRenderer(game) {
  const state = game.state;

  function renderTiles() {
    const tiles = el('tiles');
    tiles.innerHTML = '';
    const word = state.word;
    for (let i = 0; i < word.length; i += 1) {
      const tile = document.createElement('button');
      tile.className = 'tile' + (state.hintLetter === i ? ' hint' : '');
      tile.type = 'button';
      tile.textContent = word[i];
      tile.setAttribute('aria-label', `Cut letter ${word[i]} at position ${i + 1}`);
      tile.addEventListener('click', () => game.cutAt(i));
      tiles.appendChild(tile);
    }
  }

  function renderHistory() {
    const list = el('history');
    list.innerHTML = '';
    const recent = state.history.slice(-6).reverse();
    if (recent.length === 0) {
      const li = document.createElement('li');
      li.className = 'muted';
      li.textContent = 'No operations yet — make your first cut.';
      list.appendChild(li);
      return;
    }
    for (const entry of recent) {
      const li = document.createElement('li');
      li.textContent = entry.ok
        ? `✓ cut ${entry.removed} → ${entry.result} (+${entry.points})`
        : `✗ cut ${entry.removed} → ${entry.result} (not a word)`;
      li.className = entry.ok ? 'good' : 'bad';
      list.appendChild(li);
    }
  }

  function renderHud() {
    el('hud-score').textContent = `Score ${state.score}`;
    el('hud-time').textContent = `⏱ ${formatTime(state.timeLeft)}`;
    el('hud-lives').textContent = `${heartRow(state.lives)} ${state.lives} ${state.lives === 1 ? 'life' : 'lives'}`;
    el('hud-patient').textContent = `Patient ${state.patientIndex + 1}/${state.patients.length}`;
    el('hud-streak').textContent = state.streak > 1 ? `🔥 Streak x${Math.min(1 + Math.floor(state.streak / 3), 3)} (${state.streak})` : 'Streak —';
    const patient = game.currentPatient();
    const cutsNeeded = patient.start.length - patient.coreLength;
    const cutsDone = patient.start.length - state.word.length;
    el('hud-progress').textContent = `Cuts ${cutsDone}/${cutsNeeded} — reach ${patient.coreLength} letters`;
    el('progress-fill').style.width = `${Math.round((cutsDone / cutsNeeded) * 100)}%`;
  }

  function renderFeedback() {
    const box = el('feedback');
    box.textContent = state.feedback.text;
    box.className = `feedback ${state.feedback.ok ? 'good' : 'bad'}`;
  }

  function renderTitle() {
    el('screen-title').hidden = false;
    el('screen-play').hidden = true;
    el('screen-over').hidden = true;
    el('title-best').textContent = state.best > 0 ? `Best score: ${state.best}` : `Word bank: ${game.wordCount} words — no network, no install.`;
    const demo = el('title-demo');
    demo.innerHTML = '';
    const chain = ['STARTLING', 'STARLING', 'STARING', 'STRING', 'STING', 'SING', 'SIN', 'IN'];
    chain.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'demo-word';
      span.textContent = word;
      demo.appendChild(span);
      if (i < chain.length - 1) {
        const arrow = document.createElement('span');
        arrow.className = 'demo-arrow';
        arrow.textContent = '→';
        demo.appendChild(arrow);
      }
    });
  }

  function renderPlay() {
    el('screen-title').hidden = true;
    el('screen-play').hidden = false;
    el('screen-over').hidden = true;
    const patient = game.currentPatient();
    el('patient-name').textContent = patient.name;
    el('patient-blurb').textContent = patient.blurb;
    el('word-length').textContent = `${state.word.length} letters — target: ${patient.coreLength}`;
    renderTiles();
    renderHud();
    renderFeedback();
    renderHistory();
    const stuck = findValidCuts(state.word).length === 0;
    el('hint-btn').disabled = stuck;
    el('abandon-btn').disabled = !stuck;
  }

  function renderOver() {
    el('screen-title').hidden = true;
    el('screen-play').hidden = true;
    el('screen-over').hidden = false;
    el('final-score').textContent = `Score ${state.score}`;
    el('final-best').textContent = `Best ${state.best}`;
    el('final-patients').textContent = `Patients saved: ${state.patientsSaved} / ${state.patients.length}`;
    el('final-cuts').textContent = `Successful cuts: ${state.cutsMade} · Best streak: ${state.bestStreak} · Longest word: ${state.longestWord}`;
    el('final-hints').textContent = `Second opinions used: ${state.hintUsed}`;
    el('final-reason').textContent = state.feedback.text;
    const list = el('final-words');
    list.innerHTML = '';
    const words = state.history.filter((h) => h.ok).map((h) => h.result);
    const shown = [...new Set(words)].slice(-10);
    if (shown.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No successful operation this run — the words beat you. Try again!';
      list.appendChild(li);
    } else {
      for (const word of shown) {
        const li = document.createElement('li');
        li.textContent = word;
        list.appendChild(li);
      }
    }
  }

  /** Paint the whole page for the current screen. */
  function renderAll() {
    if (state.screen === SCREEN_TITLE) renderTitle();
    else if (state.screen === SCREEN_PLAY) renderPlay();
    else if (state.screen === SCREEN_OVER) renderOver();
  }

  return { renderAll, renderTiles, renderHud, renderFeedback, renderHistory };
}
