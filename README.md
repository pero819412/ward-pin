# WARD & PIN

The game runs offline from the static files in `game/`. No package installation,
build step, account, or network connection is needed to play.

Use Node.js 22.18 or newer to start the local preview:

```sh
node serve.ts
```

Open `http://localhost:3000` in desktop Chrome. To choose another port, run
`node serve.ts --port 3001`.

Press **Enter** to play. Hover over a card to preview it and click to play;
**1–5** play the corresponding card. **Arrow keys** or **Tab** move the card
preview, and **Enter** commits it. Press **H** for the rules, **M** to mute,
or **Esc** to return to the title. On an ending, **R** starts a rematch with
the same seed; **N** starts the next seeded night.

The four screenshot routes and their fixed seed are listed in `shots.json`.
Create the four real browser captures and run keyboard/mouse smoke checks with
`node capture.mjs` in an environment that permits Chrome and a local server.
It uses Playwright as a development tool; the playable game has no dependencies.
The table is the cover, followed by the title, victory, and defeat screens.
Each capture is a 1280×720 JPEG checked against the 256 KiB limit.

Run `node check.mjs` for deterministic rules tests, scripted win and loss paths,
preview verification, metal effects, rival priorities, and card conservation.
After capturing, `node verify-output.mjs` runs `main.ts` twice, compares every
output file byte for byte, rebuilds the dossier, and checks JPEG dimensions.

Create the competition hand-in with:

```sh
MAKEFUN_OUTPUT_DIR=out node main.ts
```

Once the captures exist, this copies `game/` and `screenshots/` and writes `dossier.json`
using the kit's unmodified `vendor/makefun-game.ts`. Without the environment
variable it writes to `/output`. The copier and dossier helper use no timestamps
or unseeded randomness. It refuses to hand in fewer than three screenshots.
The game source and its original visuals are MIT licensed; the vendored
make.fun helper retains its MIT attribution.

The example table follows the stated arithmetic: copper 9 costs three clicks
and is affordable at four clicks; pearl 6 following pearl 5 deals seven teeth.
The proposal leaves Ivo's no-affordable-card edge unspecified. He uses the
existing mandatory rake action, announced in the keyhole, with no added ability.
