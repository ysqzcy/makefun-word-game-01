// Word Bridge: everything the player sees. Plain DOM, no canvas: the words, the
// bridge and the feedback are text, so they stay readable at a glance in a screenshot.
// The how-to-play panel is part of the page on every screen, never a hidden menu.
import { MAX_BRIDGE_WORDS, ROUNDS_PER_GAME } from './config.js';
import { firstTwo, lastTwo } from './bridge.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const REASONS = {
  'too-short': 'Too short — a bridge word needs at least 3 letters.',
  'not-a-word': 'Not in the wordbook — try another word.',
  'wrong-start': 'It must start with the two letters the bridge needs.',
  'already-used': 'Already on the bridge — each word is used once.',
};

function letterTiles(word, highlight) {
  return [...word].map((letter, index) => {
    const hot = highlight !== null && (index === 0 || index === 1);
    return `<span class="tile${hot ? ' tile-hot' : ''}">${letter}</span>`;
  }).join('');
}

function bridgeHtml(round, bridge) {
  const slots = [];
  slots.push(`<div class="bridge-word bridge-start"><span class="bridge-label">START</span>${letterTiles(round.start, null)}<span class="bridge-tail">${lastTwo(round.start)}</span></div>`);
  for (const word of bridge) {
    slots.push(`<div class="bridge-word">${letterTiles(word, 0)}<span class="bridge-tail">${lastTwo(word)}</span></div>`);
  }
  for (let index = bridge.length; index < MAX_BRIDGE_WORDS; index += 1) {
    slots.push('<div class="bridge-word bridge-empty"><span class="bridge-label">· · ·</span></div>');
  }
  slots.push(`<div class="bridge-word bridge-target"><span class="bridge-label">TARGET</span>${letterTiles(round.target, null)}</div>`);
  return slots.join('<div class="bridge-link">⇢</div>');
}

export function createRenderer(root) {
  const el = {
    round: root.querySelector('#round'),
    score: root.querySelector('#score'),
    best: root.querySelector('#best'),
    timer: root.querySelector('#timer'),
    need: root.querySelector('#need'),
    bridge: root.querySelector('#bridge'),
    message: root.querySelector('#message'),
    title: root.querySelector('#title-screen'),
    over: root.querySelector('#over-screen'),
    board: root.querySelector('#board'),
    overScore: root.querySelector('#over-score'),
    overBest: root.querySelector('#over-best'),
    roundResults: root.querySelector('#round-results'),
    hint: root.querySelector('#hint'),
  };

  function draw(state, screen) {
    const round = state.rounds[state.roundIndex];
    el.round.textContent = `Round ${state.roundIndex + 1} of ${ROUNDS_PER_GAME}`;
    el.score.textContent = `Score ${state.score}`;
    el.best.textContent = `Best ${state.best}`;
    el.timer.textContent = `TIME ${Math.max(0, Math.ceil(state.timeLeft))}s`;
    el.timer.classList.toggle('timer-low', state.timeLeft <= 15 && screen === SCREEN_PLAY);
    if (round) {
      const need = state.bridge.length === 0 ? lastTwo(round.start) : lastTwo(state.bridge[state.bridge.length - 1]);
      el.need.innerHTML = `Next word must start with <b>“${need.toUpperCase()}”</b> · ${MAX_BRIDGE_WORDS - state.bridge.length} slots left`;
      el.bridge.innerHTML = bridgeHtml(round, state.bridge);
    }
    el.message.textContent = state.message;
    el.message.className = `message${state.messageTone ? ` message-${state.messageTone}` : ''}`;
    el.hint.textContent = state.hint ? `Hint: “${state.hint}” (−15)` : '';
    el.title.classList.toggle('hidden', screen !== SCREEN_TITLE);
    el.over.classList.toggle('hidden', screen !== SCREEN_OVER);
    if (screen === SCREEN_OVER) {
      el.overScore.textContent = `${state.score}`;
      el.overBest.textContent = state.best;
      el.roundResults.innerHTML = state.roundResults.map((result) => (
        `<li><span>Round ${result.round}</span><span>${result.won ? '✓ reached ' + result.target : '✗ missed ' + result.target}</span><span>${result.points} pts</span></li>`
      )).join('');
    }
  }

  return { draw, reasonText: (reason) => REASONS[reason] ?? '' };
}

export { firstTwo };
