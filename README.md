[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ysqzcy/makefun-word-game-01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/ysqzcy/makefun-word-game-01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Word Bridge

Build a bridge of words from **START** to **TARGET**. Every word you play must start
with the **last two letters** of the word before it — so each answer chooses the next
word's opening. Chain your way to the target in 6 words or fewer, inside 90 seconds.

## How to play

1. Each round gives you a **START** word and a **TARGET** word.
2. Type a word that **starts with the last two letters** of the word before it.
   That is the whole trick — and the whole game.
3. Chain words until you play the **TARGET** word itself, before your 6 bridge slots
   or your 90 seconds run out.
4. Five rounds make a game. Longer words and rare letters (J, Q, X, Z) score more;
   reaching the target adds +50 plus a time bonus.

**Controls:** type a word, press **Enter** or **Play word**. **Esc** clears the box.
**Hint** reveals one word that fits next (−15 points).

## The twist

Most word games ask for *a* word. Word Bridge asks for the *next* word — every
answer locks in the first two letters of the one after it, so you are always
planning one word ahead, steering the chain toward the target. Every round is
built by searching the game's wordbook, so a bridge always exists; the puzzle is
finding it before the clock does.

## Play it

No install, no network. Serve `game/` with any static server and open
`game/index.html` in desktop Chrome:

```
node serve.ts
# open http://localhost:8080
```

`?seed=N` fixes the rounds; `?shot=start|play|end&seed=1` stages the three
screenshot scenes. `main.ts` (Node 22, standard library only) hands the game in:
it copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json`.

<sub>Entered on [make.fun](https://make.fun/?ref=ypybss09&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
