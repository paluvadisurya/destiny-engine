<div align="center">

# Destiny Engine

### Leave the impossible choice to pure, unbiased chance.

A futuristic decision maker for the moments you are genuinely stuck. Name your
options, roll them one by one or by the thousand, and let cryptographic entropy
crown a winner. No seed. No bias. No opinions. Just destiny.

Built with React, TypeScript, Vite, Tailwind, HugeIcons, and the Outfit
typeface. Dressed in a dope.security inspired skin: a near black void, a single
iris violet accent, glassmorphic panels, and an airport departure board for a
soul.

<img src="docs/screenshots/desktop-result.png" alt="Destiny Engine result screen with the winner revealed and confetti" width="900" />

</div>

## The idea

Some choices are too small to agonize over and too even to call. Coffee or tea.
Ship it or sleep on it. Cook, order, or go out. Destiny Engine is the ritual for
exactly those moments. You hand the decision to the universe, and the universe,
in this case, is your CPU's hardware random number generator.

Every single draw comes from the platform CSPRNG through
`crypto.getRandomValues`. There is no seed you can rig, no `Math.random`
anywhere in the code, and no thumb on the scale. Each option maps to exactly the
same slice of randomness.

## Roll your way

Destiny Engine does not force a workflow on you. It is built to be flexible.

- **One by one.** Tap `Roll once` and watch a single draw land. Tap again. And
  again. The running tally builds live, the leader updates in real time, and the
  reactor spotlight flicks to whatever fate just picked.
- **In bulk.** Fire a batch of 10, 100, 1000, or any number you type, up to one
  hundred thousand at a time. The entropy stream floods, the bars surge, and a
  leader emerges from the noise.
- **No limit by default.** Roll as long as you like. There is no cap until you
  ask for one. When you feel it, hit `Lock in the leader` to freeze the verdict.
- **Set a target when you want closure.** Choose 50, 500, or a custom number and
  Destiny Engine counts toward it, fills a progress bar, and crowns a winner
  automatically the moment you arrive. Tied at the finish line? Destiny casts one
  more draw to break it.

Everything you do is saved in your browser the instant it happens, so you can
close the tab mid-session and pick up exactly where you left off.

## What you see

| One by one, live | Setup |
| --- | --- |
| ![Live one by one rolling](docs/screenshots/desktop-live.png) | ![Setup screen](docs/screenshots/desktop-setup.png) |

- **The reactor.** Your options orbit a tilted three dimensional plane, wired to
  a glowing core by spokes whose weight tracks each option's share. A slot
  machine spotlight decelerates and locks onto the pick.
- **The entropy stream.** A live terminal feed printing every draw, raw value
  and all, so you can literally watch the randomness happen.
- **Live metrics.** Rolls cast, the leader's share, the margin over the runner
  up, a chi-square fairness score, the entropy balance (mean draw, ideal 0.500),
  lead changes, and the longest streak.
- **Ranked distribution.** Animated bars with each option's deviation from a
  perfectly even split.
- **The destiny ledger.** Your last eight verdicts, reloadable with one tap.

## On your phone

The whole experience reflows to a single, thumb friendly column.

<div align="center">
<img src="docs/screenshots/mobile-result.png" alt="Destiny Engine on mobile" width="320" />
</div>

## How the randomness actually works

To choose fairly among N options we use rejection sampling. A raw 32 bit integer
is drawn, and the rare values in the ragged tail of the range, the ones that
would otherwise skew a modulo, are thrown away and redrawn. The result is a
provably unbiased choice where every option maps to exactly the same number of
underlying integers. The same draw, normalised to the zero to one range, is what
you see streaming by as the entropy reading.

The whole core lives in [`src/lib/random.ts`](src/lib/random.ts) and the
accumulating session logic in
[`src/hooks/useDestinyEngine.ts`](src/hooks/useDestinyEngine.ts).

## Privacy

There is no backend and no account. Every option, roll, target, and ledger entry
lives only in your browser's local storage. Nothing is ever sent to a server, so
nothing can leak. Clearing it is a single button, and it is yours alone.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
```

```bash
npm run build    # type-check and produce an optimized bundle in dist/
npm run preview  # serve the production build
```

Requires Node 18 or newer. Developed on Node 24.

### Regenerating the screenshots

```bash
npm run dev          # in one terminal
node scripts/shots.mjs   # writes docs/screenshots/*.png
```

## Tech stack

- **React 18 + TypeScript** on **Vite**
- **Tailwind CSS** with shadcn/ui primitives
- **Framer Motion** for the animation
- **HugeIcons** for iconography
- **canvas-confetti** for the celebration
- **Outfit**, **Playfair Display**, and **Space Mono** for type
- **Vercel Analytics** for privacy friendly traffic insight
- Hosted on **Vercel**

## Project structure

```
src/
  lib/
    random.ts        CSPRNG draws, rejection sampling, the accumulating session
    palette.ts       a stable violet swatch per option
    sound.ts         Web Audio cue synth (tick, lock, win)
    utils.ts         cn() and formatting helpers
  hooks/
    useDestinyEngine.ts   options, rolls, targets, persistence, the lifecycle
  components/
    ui/              shadcn primitives
    Icon.tsx         HugeIcons wrapper
    Reactor.tsx      the orbital graph and slot machine spotlight
    RollControls.tsx roll once, roll by batch
    TargetControl.tsx optional limit
    Progress.tsx     live progress toward a target
    LiveFeed.tsx     the entropy stream
    DistributionBars.tsx, StatGrid.tsx, WinnerBanner.tsx
    ControlDeck.tsx, Arena.tsx, HistoryLedger.tsx
    ErrorBoundary.tsx
  App.tsx            shell, layout, confetti and sound on the reveal
```

---

<div align="center">

Made for the love of programming.

</div>
