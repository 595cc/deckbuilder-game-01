# LANTERNFALL — a descent in cards

[![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/595cc/deckbuilder-game-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/595cc/deckbuilder-game-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder that plays offline in a desktop browser.
You are the last lantern-keeper, descending a flooded bell tower to relight
the lamp the Hollow Keeper put out.

## Play

Open `game/index.html` in Chrome, or serve it:

```sh
node serve.ts   # http://localhost:8080
```

## The run

- **Nine landings** on a branching tower chart: fights, elites, lantern
  rests, a tide trader, strange water, and the Hollow Keeper at the bottom.
- **26 cards** — attacks, skills and powers with upgrades — plus 8 relics
  and 4 potions. Win cards after every fight, reforge at rests, cut dead
  weight at the trader.
- **Intents you can read**: every enemy declares its next move (damage,
  block, hex) above its head before it strikes. Block the toll, or end it
  first.
- Statuses that combine: Vulnerable, Weak, Brine, Strength, Thorns.
- Seeded runs: type a seed word on the title screen to replay a descent.
- Keyboard: `1`–`9` play cards, `E` ends the turn, `Esc` cancels targeting.

## Layout

- `game/` — the static game (no build step, no network requests)
  - `game/src/cards.js` — every card, relic and potion
  - `game/src/enemies.js` — the drowned things and their intent patterns
  - `game/src/combat.js` — turn-based combat engine
  - `game/src/map.js` — tower chart generation
  - `game/src/art.js` — original vector art drawn in code
  - `game/src/main.js` — screens and game flow
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)
- `screenshots/` — real renders of the game (`?shot=combat|map|reward|boss`)

Entered in the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
MIT licensed.
