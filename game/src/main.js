// Word Bridge: boot and the one loop. The game moves between three screens: title,
// play and game over. A round is a 90-second race to bridge from its start word to its
// target word; five rounds make a game. ?seed=N fixes the rounds. ?shot=start|play|end
// (with &seed=N) stages that scene instead of running the loop, paints it twice and
// sets window.__shotReady for a screenshot.
import { BEST_KEY, ROUNDS_PER_GAME, ROUND_SECONDS, TARGET_BONUS, HINT_COST, MAX_BRIDGE_WORDS } from './config.js';
import { createRandom } from './random.js';
import { checkWord, makeGame, nextHint, wordPoints } from './bridge.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const root = document.getElementById('app');
const box = document.getElementById('word-box');
const renderer = createRenderer(root);
const random = createRandom(seed);
const rounds = makeGame(random);

const state = {
  rounds,
  roundIndex: 0,
  bridge: [],
  used: new Set(),
  score: 0,
  best: readBest(),
  timeLeft: ROUND_SECONDS,
  message: '',
  messageTone: '',
  hint: '',
  typed: '',
  roundResults: [],
  roundPoints: 0,
};

let screen = SCREEN_TITLE;
let lastTick = performance.now();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function currentRound() {
  return state.rounds[state.roundIndex];
}

function setMessage(text, tone = '') {
  state.message = text;
  state.messageTone = tone;
}

/** Play one typed word on the bridge; returns true when it was accepted. */
function playWord(raw) {
  const word = raw.toLowerCase().replace(/[^a-z]/g, '');
  const checked = checkWord(word, state.bridge, state.used);
  if (!checked.ok) {
    setMessage(renderer.reasonText(checked.reason), 'bad');
    return false;
  }
  state.bridge.push(word);
  state.used.add(word);
  const points = wordPoints(word);
  state.score += points;
  state.roundPoints += points;
  state.hint = '';
  if (word === currentRound().target) {
    const timeBonus = Math.ceil(state.timeLeft) * 2;
    state.score += TARGET_BONUS + timeBonus;
    state.roundResults.push({ round: state.roundIndex + 1, target: currentRound().target, won: true, points: state.roundPoints + TARGET_BONUS + timeBonus });
    setMessage(`Bridge complete! “${word}” reached the target — +${TARGET_BONUS} target bonus, +${timeBonus} time bonus.`, 'good');
    endRound(true);
    return true;
  }
  if (state.bridge.length >= MAX_BRIDGE_WORDS) {
    state.roundResults.push({ round: state.roundIndex + 1, target: currentRound().target, won: false, points: state.roundPoints });
    setMessage(`Out of bridge slots — the target was “${currentRound().target}”.`, 'bad');
    endRound(false);
    return true;
  }
  setMessage(`“${word}” links the bridge — +${points}. Now find a word starting with “${word.slice(-2).toUpperCase()}”.`, 'good');
  return true;
}

function endRound(won) {
  void won;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
  if (state.roundIndex + 1 >= ROUNDS_PER_GAME) {
    finishGame();
  } else {
    state.roundIndex += 1;
    state.bridge = [];
    state.used = new Set();
    state.timeLeft = ROUND_SECONDS;
    state.hint = '';
    state.roundPoints = 0;
    setMessage(`Round ${state.roundIndex + 1}: bridge from “${currentRound().start}” to “${currentRound().target}”.`, '');
  }
}

function nextRound() {
  endRound(false);
}

function finishGame() {
  screen = SCREEN_OVER;
  if (state.score > state.best) {
    state.best = state.score;
    saveBest(state.best);
  }
}

function startRound() {
  screen = SCREEN_PLAY;
  state.timeLeft = ROUND_SECONDS;
}

function newGame() {
  state.roundIndex = 0;
  state.bridge = [];
  state.used = new Set();
  state.score = 0;
  state.timeLeft = ROUND_SECONDS;
  state.message = '';
  state.messageTone = '';
  state.hint = '';
  state.typed = '';
  state.roundResults = [];
  state.roundPoints = 0;
  screen = SCREEN_TITLE;
}

const game = {
  currentRound,
  playWord,
  nextRound,
  finishGame,
  startRound,
  newGame,
  setTyped(value) {
    state.typed = value;
    box.value = value;
  },
  setTimeLeft(value) {
    state.timeLeft = value;
  },
};

function showHint() {
  if (screen !== SCREEN_PLAY) return;
  const hint = nextHint(currentRound(), state.bridge, state.used);
  if (hint === null) {
    setMessage('No hint left for this bridge — the target may be out of reach.', 'bad');
    return;
  }
  state.score = Math.max(0, state.score - HINT_COST);
  state.hint = hint;
  setMessage(`Hint costs ${HINT_COST} points.`, '');
}

const input = createInput(box, () => {
  if (screen !== SCREEN_PLAY) return;
  if (playWord(input.read())) input.clear();
  input.focus();
}, showHint);

document.getElementById('start-btn').addEventListener('click', () => {
  startRound();
  input.focus();
});
document.getElementById('again-btn').addEventListener('click', () => {
  newGame();
  startRound();
  input.focus();
});
document.getElementById('play-btn').addEventListener('click', () => {
  if (screen !== SCREEN_PLAY) return;
  if (playWord(input.read())) input.clear();
  input.focus();
});
document.getElementById('hint-btn').addEventListener('click', showHint);
document.getElementById('how-btn').addEventListener('click', () => {
  document.getElementById('howto').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

function runShot(name) {
  const scene = stageShot(name, game);
  screen = scene.screen;
  let painted = 0;
  function paint() {
    renderer.draw(state, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  function frame(now) {
    const elapsed = Math.min(0.25, (now - lastTick) / 1000);
    lastTick = now;
    if (screen === SCREEN_PLAY) {
      state.timeLeft -= elapsed;
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.roundResults.push({ round: state.roundIndex + 1, target: currentRound().target, won: false, points: state.roundPoints });
        setMessage(`Time ran out — the target was “${currentRound().target}”.`, 'bad');
        endRound(false);
      }
    }
    renderer.draw(state, screen);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
