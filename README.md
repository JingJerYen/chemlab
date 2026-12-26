# ChemLab

English · [繁體中文](README.zh-TW.md)

A virtual chemistry lab that runs in the browser. Students rehearse a practical on an animated bench
before they do it for real: they pick up the reagents, work the apparatus, read the instruments, answer
the questions a demonstrator would ask and do the calculation, with hints when they are stuck.

The catalog runs from first high-school practicals (flame tests, making salts, rates of reaction) through
advanced courses (redox titrations, calorimetry, electrochemistry, organic preparations) to
university lab courses (potentiometric and complexometric titrations, spectrophotometry, kinetics, synthesis
and purification).

**Live demo: https://jingjeryen.github.io/chemlab/** (in Chinese: https://jingjeryen.github.io/chemlab/?lang=zh)

## Languages

The interface and every experiment are available in English and in Traditional Chinese (Taiwan's
chemistry vocabulary). The first visit follows the browser's language; the button at the top right of the
catalog switches, and the choice is remembered. `?lang=zh` or `?lang=en` in the address forces one.

## Phones

The reagents and the tools are not a list to choose from. Bottles stand on a shelf and tools hang on a rack
beside the bench, drawn as what they are; click one and it is in your hand until you use it on a piece of
apparatus or put it back. A wide bench has the shelf and the rack at its sides, a tall one along its top and
bottom, whichever leaves the apparatus larger.

Nothing is tipped out of a stock bottle when it should be measured. A few drops or a few millilitres are
taken with the dropper, an exact volume with the pipette, a rough one with the measuring cylinder, a powder
with the spatula and a lump with the tweezers: take the tool from the rack, click the bottle to fill it, then
click the apparatus. Going straight from the bottle is refused with the reason, and so is dipping a full
dropper into a second bottle, which would contaminate the stock. Only filling a burette or topping up to a
mark is done from the bottle itself, through a funnel. A pipette is never filled out of thin air: a little
of the stock is poured into a beaker on the bench, the pipette is brought to its mark there, and then it is
carried to the flask and run in, leaning in from the side when the flask stands under a burette. On the bench, a short guide shows the moves of the current step and
which one comes next.

On a phone the bench is worked sideways and is the whole screen: nothing scrolls. The shelf is on the left,
the rack on the right, each one narrow column that scrolls up and down so that the bench keeps the width, the current step in the top bar, and the step list and the notebook slide in over the
bench when asked for. Only a question takes the right half of the screen, with number keys in the page so that
the phone's own keyboard stays away. Held upright, a phone only asks to be turned (a browser that allows it can
be sent full screen and locked sideways from there; an iPhone has to be turned by hand). Drag a bottle onto
the apparatus with a finger, or tap the bottle and then tap the apparatus.

Everything done by hand is done on the picture. The bench closes in on whatever is being worked, so that the
tap, the bulb or the knob is large enough for a finger, and goes back to the whole bench afterwards. Two
fingers (or the wheel) zoom at any time, dragging the empty bench moves the view, and a double tap on it shows
everything again. In a titration one finger can hold the tap open while another shakes the flask.

![The catalog](docs/screenshots/catalog.png)

![Reducing vanadium(V) step by step](docs/screenshots/vanadium.png)

## Installing

ChemLab can be put on a phone, a tablet or a computer and opened from its icon like any other app: full
screen, at once, and with no connection. Open https://jingjeryen.github.io/chemlab/ and press **Install**.

- **Android:** Chrome installs it with one press. Samsung Internet and Firefox have it in their menu, and
  the button shows where. The installed app always opens sideways, with no status bar.
- **iPhone or iPad:** Safari and Chrome have no install dialog, so the button shows the three steps in pictures:
  Share, *Add to Home Screen*, *Add*. Open it once from the home screen while online: the app keeps a copy of its
  own there. The screen is turned by hand; if nothing happens, the portrait lock is on.
- **From LINE, Instagram and the like:** these open links in a browser of their own that cannot install
  anything. The button says so, and leads (or copies the address) to the phone's real browser.
- **A computer:** Chrome and Edge install it with one press, or from the icon at the end of the address bar.
  For the phone there is a code to scan.

The installed app opens on the catalog. An experiment that is left in the middle, or that the phone closes to
free its memory, is offered again there: **Carry on** brings back the bench, the notes, the readings and the
score as they were. (So it does in a browser.) The back button or gesture closes an open drawer first, then goes
from the lab to the catalog, and from there out of the app.

`manifest.webmanifest` describes the app and `sw.js` keeps it on the device. A deployed site lists every one of
its files with its SHA-256 in `sw.js` (`scripts/pack.mjs` writes the list when the site is deployed). A device
keeps one complete version and always opens that, without asking the network. When the list changes, the files that
are different are downloaded and checked, and only a complete new version takes over: the catalog then says so, and
it is there the next time the app opens in any case. On a development server nothing is kept.

`node scripts/icons.mjs` redraws the icons from `icons/icon.svg`, and `node scripts/screens.mjs` takes the
pictures that the browser's install dialog shows. A copy of the site at another address needs its own address in
the `canonical` link of `index.html` and in `icons/qr.svg`.

## The catalog

78 experiments and 1,221 steps, in three levels.

| Level | Experiments | Examples |
|---|---|---|
| High school | 25 | flame tests, alkali metals in water, making salts, reactivity series, tests for ions and gases, electrolysis, rates of reaction, chromatography, distillation, water of crystallisation |
| Advanced (AP, IB, A-level) | 29 | standard solutions, redox and back titrations, buffers and Ka, enthalpy changes, clock reactions, electrochemical cells, gas laws, transition metals, aspirin, esters, recrystallisation |
| University | 24 | potentiometric, conductometric, EDTA and Mohr titrations, spectrophotometry, gravimetry, kinetics, the Nernst equation, colligative properties, Fischer esterification, nitration, SN1, aldol, extraction, TLC and column chromatography |

By field: 26 physical, 16 analytical, 16 organic, 12 inorganic, 8 general.

## What a session looks like

1. **Pre-lab briefing.** Aim, background, hazards and the protective equipment to put on. The student
   cannot enter the lab without the right PPE.
2. **At the bench.** Each step of the procedure is carried out by hand: drag a bottle onto a flask, light
   the burner, run a burette into a flask one drop at a time, start and stop a stopwatch, weigh a crucible.
   The bench responds the way the real chemistry does: colours change, precipitates form and settle, gases
   bubble off, flames take the colour of the metal, crystals grow.
3. **Particle view.** A tab in the notebook shows what the atoms, ions and molecules are doing in the current
   step, for whoever wants to look.
4. **Hints and feedback.** Hints come in stages (a nudge, then the method, then exactly what to do) and
   cost a few marks. A wrong move is refused with an explanation of why it is wrong in a real lab. An answer to
   a question turns green or red at once, with the reason right beside it.
5. **Lab notebook.** Observations, equations, recorded data and graphs build up as the student works.
6. **Results.** A score out of 100, the key takeaways and a link to the next experiment.

Two modes: **Practice** shows every instruction; **Exam** hides the procedure so the student has to work
from memory.

## Hands-on technique

A step is not finished by clicking the right bottle. The student handles the apparatus, and how well they
handle it is graded and has consequences:

![Shaking a separating funnel on a phone: the pressure builds up until the tap is pressed](docs/screenshots/funnel.png)

| Operation | What the student controls | What goes wrong |
|---|---|---|
| Pouring a volume | the bottle or cylinder itself: press and hold to pour, drag away to tip it further | tilted right over, it splashes; far too much and the portion is thrown away |
| Adding drops | the dropper: one tap, one drop | held down, it squirts in as a stream |
| Weighing a solid | the spatula: hold it to tip, tap it for the last grains | too far from the target and the balance will not accept it |
| Pipettes, burettes, volumetric flasks | the S and E valves of the pipette filler, the bottle and the tap, with the meniscus under a magnifying glass | liquid drawn into the pipette filler; a volumetric flask filled past the mark has to be remade |
| Heating | the gas tap or hotplate dial, turned with a finger, with the temperature lagging behind | too hot and the contents spit |
| Pouring from one vessel into another | the vessel: press and hold to tip it | poured too fast, some is lost |
| Stirring | the rod: take hold of it and go round and round | too slow mixes nothing; too hard throws liquid out |
| Shaking a separating funnel | the funnel in the hand, shaken up and down, and its tap to let the gas out | never vented, the pressure blows the stopper out; shaken too hard, a gentle wash turns into an emulsion |
| Running a layer off | the stopper, then the tap: hold it to run, let go to stop | closed too late, the upper layer follows and it all goes back into the funnel; a column that runs dry has to be packed again |
| Mixing in a closed vessel | the volumetric flask, turned upside down and back ten times; the tube, shaken; the flask, swirled (the vanadium solution changes colour as far as it has been swirled) | too few turns and it is not mixed; an open flask swirled too hard splashes |
| Rinsing | the wash bottle: hold it to squirt, drag it over every part | too much water washes the product away |
| Splints, flame tests, test paper | the splint, the wire loop or the glass rod, brought to its place | taken away too soon, there is nothing to be sure of: a flame is coloured only while the loop is in it |
| Chromatography | the pencil along the ruler, the capillary on its cross | touched too long, the spot is large and runs as a smear; on the wrong cross, two samples mix |
| Setting a temperature or a volume | the knob of the bath, the handle of the piston, the collar of the burner | |
| Titrating | the tap (hold to run, tap for a drop, drag to open it further) and the flask (shake it, or press S) | a flask left standing keeps its old colour, so the endpoint is overshot before it is seen |
| Choosing a chemical | | the wrong one really goes in: the contents are contaminated, thrown away and replaced |

Each operation is rated in the results. The hand button in the top bar switches to **guided** steps, where
one click does the operation.

What was really measured carries through the experiment. Weigh 2.44 g instead of 2.7 g and the balance, the
moles and the concentration all follow. Leave a pipette above its mark and the endpoint of the titration
comes later. Splash alkali out of a calorimeter, or pour it slowly, and the highest temperature is lower.
The results screen puts the student's result next to what it should have been and says which operations
moved it. This is done for all the titrations, the calorimetry experiments and the standard solution.

Sound follows the bench: liquid running and glugging, drops, splashes, a flame, boiling, fizzing, the
squeaky pop of hydrogen, and the bang when potassium meets water.

## Run it locally

No build step. It is a static site made of ES modules.

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:5173. Any static file server pointed at the repository root works too.

## Checks

```bash
npm test
```

This regenerates the experiment index, type-checks the code (`tsc --checkJs`), validates every
experiment file (references, state keys, colours, answers that can actually be computed), checks that
every chemical equation in the catalog is balanced for atoms and charge, and checks that every piece of
text has a Chinese translation.

The browser tests use Playwright (install it separately if you do not have it). `npm run e2e` runs all of them.

```bash
node scripts/playthrough.mjs
```

plays every experiment from start to finish in a headless browser and fails if a step cannot be completed,
a perfect run does not score 100, or anything is logged to the console.

```bash
node scripts/interact.mjs
```

drives the interface with real mouse gestures (drag from the shelf, click to arm, hold the burette tap,
type an answer, zoom), and with the keyboard.

```bash
node scripts/touch.mjs
```

plays a titration on an emulated phone with real touch events: taps, a finger drag and press-and-hold.

```bash
node scripts/skills.mjs
```

performs the hands-on operations with real mouse and touch input on a desktop and a phone, including each
way of getting them wrong.

```bash
node scripts/resume.mjs
```

plays every experiment with hands that are slightly off and, at the start of every step, sets up a second bench
from what was saved: everything on it, in the notebook and in the marks has to be as it was.

```bash
node scripts/app.mjs
```

works on packed copies of the site, as they are deployed: opening with a dead connection and with none, going over
to a newer version, turning down half a deploy, the way in on each kind of phone, being closed in the middle of an
experiment, the way back, and screens with a notch.

`interact.mjs`, `skills.mjs` and `app.mjs` run several parts side by side; name a part
(`node scripts/skills.mjs stirring`) to run only that.

Put `CHEMLAB_LANG=zh` in front of `scripts/playthrough.mjs`, `scripts/validate.mjs` or `scripts/shot.mjs`
to run them in Chinese.

## Adding an experiment

An experiment is one declarative file in `experiments/<level>/<id>.js`: the apparatus on the bench, the
reagents on the shelf, and a list of steps with the visible effects of each. The engine handles drawing,
animation, gestures, hints, scoring and the notebook.

Read [docs/AUTHORING.md](docs/AUTHORING.md) for the full reference, then copy one of the reference
experiments named there. After adding a file run `npm run index`.

Every piece of text is written as `tr('English', '中文')`. [docs/TRANSLATING.md](docs/TRANSLATING.md) has
the rules, a glossary and a tool that does the wrapping.

## Layout

```
index.html            entry page
css/app.css           all styling (light and dark themes)
src/main.js           router and boot
src/lang.js           language choice and tr()
src/registry.js       loads the experiment catalog
src/define.js         helper used by experiment files
src/types.d.ts        the experiment schema
src/engine/           bench renderer, apparatus, particle view, step runner, hands-on technique, chemistry helpers, sound
src/ui/               catalog screen, lab screen, graphs, icons, installing, what is stored on the device
sw.js                 keeps the installed app on the device
experiments/          the catalog: hs/ (high school), adv/ (advanced), uni/ (university)
scripts/              dev server, index generator, validator, packing for a deploy, browser tests
docs/AUTHORING.md     how to write an experiment
docs/TRANSLATING.md   how to translate one, with the glossary
```

## Deploying

The site is static, so any static host works. The included workflow
(`.github/workflows/pages.yml`) runs the checks on every push to `main`, collects the site files, lists them in
`sw.js` with `node scripts/pack.mjs <folder>`, and publishes them to the `gh-pages` branch, which GitHub Pages
serves (Settings > Pages > Deploy from a branch > `gh-pages`). Without the packing step the site works, but an
installed app needs a connection.

## A note on safety

ChemLab is a rehearsal tool. It does not replace a risk assessment, a teacher's or demonstrator's
instructions, or the safety data sheets for the chemicals you will actually use.

## Licence

MIT. See [LICENSE](LICENSE).
