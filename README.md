[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/juliocafefs/kebun-teralis/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/juliocafefs/kebun-teralis/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

# Kebun Teralis — a tiny tropical trellis garden

An original gardening game that plays offline in a desktop browser from
static files. You keep a small hillside garden in the tropics for one full
turn of the seasons — 24 days across the rains, the turning season and the
dry months — planting, watering and harvesting your way to the harvest
target of **600 coins** before the last sunset.

Every crop pays on its own schedule. Spinach is ready in two days and
keeps the purse alive; a pumpkin takes a week of watering and pays for
the whole bed. Soil moisture is the memory of the garden: it carries from
day to day, the rains refill it for free, the dry season drinks it, and a
crop only grows on days its roots are wet. Each season also crowns one
crop with a market bonus, so what is wise to plant in the rains is a
different answer in the dry months.

## Play

Open `game/index.html` in desktop Chrome (or serve `game/` with any
static file server). The game makes no network request; everything it
loads lives under `game/`.

- **Mouse** — click a bed to walk there and use the tool in hand; click
  the panels to pick a tool, a seed, buy seeds or sell the harvest
- **WASD / arrow keys** — walk the gardener; **Space** uses the tool on
  the bed underfoot
- **1–4** — tools: plant, watering can, harvest basket, clear weeds
- **B** buys a seed of the selected crop, **J** sells the whole basket,
  **Enter** ends the day and sleeps
- Weeds steal growth and caterpillars eat ripe crops: clear them fast
- Watch the season calendar at the top — it says what the market rewards

The day ends with a short summary of what was earned, what ripened and
what tomorrow's sky will do. After day 24 the season closes with the full
harvest tally.

## How a day flows

Daylight lasts just under a minute. While the sun is up, watered crops
grow in front of you — a sprout at breakfast can be a young plant by the
time you put the can down. At night the soil pays its rent: moisture
drains slowly in the rains and fast in the dry season, weeds creep into
untended beds, and a caterpillar left sitting on a crop for two nights
eats it. Prices are rolled fresh every morning, so a basket sold today
is a different bargain tomorrow; the almanac in the corner keeps the
forecast and the season's market bonus in view.

## Layout

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  the vendored make.fun library.
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged.
- `game/` — the game itself: `index.html` plus ES modules under `src/`,
  one job each — the garden's soil and seasons, the crops and how they
  are drawn at every stage, the gardener, the tools, particles, the HUD
  and calendar, rendering, sound, input and the screenshot scenes.

## Screenshots

The shots in `screenshots/` are real renders of this game's own code in a
browser, staged through the game's own `?shot=` scenes (see
`game/src/shots.js`): a busy morning with the watering can in hand, the
title, a rainy-season garden under a downpour, and the season's closing
harvest summary.

Built for the make.fun bounty "Make the best gardening game"
(best-gardening-game-20261201-2200) as @nahdya-yp1.
