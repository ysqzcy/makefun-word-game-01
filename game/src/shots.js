// Word Bridge: the screenshot scenes behind ?shot=start|play|end. Each one drives the
// real game forward from a fresh game for a fixed number of moves, steered by the round's
// own solution bridge, so the frame is what a short game really looks like and the same
// seed always gives the same frame. No input is faked: the shots call the same playWord
// the keyboard does.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, game) {
  game.newGame();
  if (name !== 'play' && name !== 'end') {
    return { screen: SCREEN_TITLE };
  }
  game.startRound();
  if (name === 'play') {
    // Play the first two words of the solution, then leave a third typed in the box.
    const solution = game.currentRound().solution;
    game.playWord(solution[0]);
    game.playWord(solution[1]);
    game.setTyped(solution[2].slice(0, 3));
    game.setTimeLeft(47);
    return { screen: SCREEN_PLAY };
  }
  // Play every round to its end with the solution bridge: playing the target word
  // already advances to the next round, so no extra step is needed between rounds.
  for (let round = 0; round < 5; round += 1) {
    for (const word of game.currentRound().solution) game.playWord(word);
  }
  game.setTimeLeft(0);
  game.finishGame();
  return { screen: SCREEN_OVER };
}
