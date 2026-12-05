// Word Bridge: the bridge itself. A word is a link from its first two letters to its
// last two letters, so a bridge is a chain where each word starts with the last two
// letters of the word before it. Rounds are built by searching that chain, so every
// round the game offers is solvable; the search never invents a word outside the wordbook.
import { WORDS } from './words.js';
import { MAX_BRIDGE_WORDS, MAX_BRIDGE_WORDS_TARGET, MIN_BRIDGE_WORDS, TARGET_BONUS } from './config.js';

export const WORD_SET = new Set(WORDS);
const BY_START = new Map();
for (const word of WORD_SET) {
  const key = word.slice(0, 2);
  if (!BY_START.has(key)) BY_START.set(key, []);
  BY_START.get(key).push(word);
}

export function firstTwo(word) {
  return word.slice(0, 2);
}

export function lastTwo(word) {
  return word.slice(-2);
}

/** Points for one played word: length times ten, plus a bonus for rare letters. */
export function wordPoints(word) {
  let points = word.length * 10;
  for (const letter of word) {
    if ('jqxz'.includes(letter)) points += 15;
    else if ('kvwy'.includes(letter)) points += 5;
  }
  return points;
}

/**
 * The shortest bridge from `startWord` to `targetWord`, as a list of words to play
 * (the target last), or null when no bridge fits inside the move limit. Breadth-first
 * over last-two-letter states, so the first bridge found is the shortest one.
 */
export function findBridge(startWord, targetWord, maxWords = MAX_BRIDGE_WORDS) {
  const startBigram = lastTwo(startWord);
  if (firstTwo(targetWord) === startBigram) return [targetWord];
  const queue = [{ bigram: startBigram, path: [] }];
  const seen = new Set([startBigram]);
  while (queue.length > 0) {
    const { bigram, path } = queue.shift();
    if (path.length >= maxWords - 1) continue;
    for (const word of BY_START.get(bigram) ?? []) {
      if (word === targetWord) return [...path, word];
      if (word === startWord) continue;
      const next = lastTwo(word);
      if (seen.has(next)) continue;
      seen.add(next);
      queue.push({ bigram: next, path: [...path, word] });
    }
  }
  return null;
}

/** One random word of 4 to 6 letters from the wordbook, via the seeded random. */
function pickStartWord(random) {
  const pool = WORDS.filter((w) => w.length >= 4 && w.length <= 6);
  return pool[Math.floor(random() * pool.length)];
}

/**
 * A round: a start word and a target word with a bridge of 3 to 5 words between them.
 * One breadth-first walk from the start word's last two letters records the shortest
 * path to every reachable two-letter state; any word starting from a state reached in
 * 2 to 4 words makes a fair target, so the round is solvable by construction.
 */
export function makeRound(random) {
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const start = pickStartWord(random);
    const reached = new Map([[lastTwo(start), []]]);
    const queue = [lastTwo(start)];
    while (queue.length > 0) {
      const bigram = queue.shift();
      const path = reached.get(bigram);
      if (path.length >= MAX_BRIDGE_WORDS_TARGET - 1) continue;
      for (const word of BY_START.get(bigram) ?? []) {
        if (word === start) continue;
        const next = lastTwo(word);
        if (reached.has(next)) continue;
        reached.set(next, [...path, word]);
        queue.push(next);
      }
    }
    const candidates = [];
    for (const target of WORD_SET) {
      if (target === start || target.length < 3) continue;
      const path = reached.get(firstTwo(target));
      if (!path || path.length < MIN_BRIDGE_WORDS - 1 || path.length > MAX_BRIDGE_WORDS_TARGET - 1) continue;
      if (path.includes(target)) continue;
      candidates.push({ target, bridge: [...path, target] });
    }
    if (candidates.length === 0) continue;
    const picked = candidates[Math.floor(random() * candidates.length)];
    return { start, target: picked.target, solution: picked.bridge };
  }
  // The wordbook is dense enough that the loop above always finds a round; this is
  // only a guard so a round is still offered if it ever did not.
  return { start: 'stone', target: 'never', solution: ['never'] };
}

/** A fresh game: five rounds, each with its own bridge, from one seeded random. */
export function makeGame(random) {
  const rounds = [];
  for (let index = 0; index < 5; index += 1) rounds.push(makeRound(random));
  return rounds;
}

/**
 * Check one typed word against the round in progress. Returns { ok, reason } where
 * reason is one of: too-short, not-a-word, wrong-start, already-used, or '' when ok.
 */
export function checkWord(word, bridge, used) {
  if (word.length < 3) return { ok: false, reason: 'too-short' };
  if (!WORD_SET.has(word)) return { ok: false, reason: 'not-a-word' };
  const need = bridge.length === 0 ? null : lastTwo(bridge[bridge.length - 1]);
  if (need !== null && firstTwo(word) !== need) return { ok: false, reason: 'wrong-start' };
  if (used.has(word)) return { ok: false, reason: 'already-used' };
  return { ok: true, reason: '' };
}

/** One hint: a word from the round's solution that can be played next, or null. */
export function nextHint(round, bridge, used) {
  const need = bridge.length === 0 ? lastTwo(round.start) : lastTwo(bridge[bridge.length - 1]);
  for (const word of round.solution) {
    if (firstTwo(word) === need && !used.has(word)) return word;
  }
  for (const word of BY_START.get(need) ?? []) {
    if (!used.has(word) && word !== round.start) return word;
  }
  return null;
}

export { TARGET_BONUS };
