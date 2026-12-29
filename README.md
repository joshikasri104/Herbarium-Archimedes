# Herbarium Archimedes

A sunlit Victorian **botanical glass conservatory** puzzle game built around **pressed-flora Archimedes buoyancy & water-lifting helices**, discrete **water parcel transportation**, **exact 2.000-second crumbling limestone tiles**, and a **periodic spore-drift contamination system**.

Guide your botanical explorer across four core conservatory chambers — plus the **Grand Dome Synthesis** finale — to hydrate preserved botanical specimens and restore the Herbarium under glass.

---

## Key Features

- **Botanical Glass Conservatory Environment:** Single-screen responsive HTML5 Canvas 2D atrium featuring vaulted wrought-iron glass domes, offscreen-cached dome backdrop, prismatic skylight glints, caustic sun shafts, drifting pollen motes, hanging fern baskets, creeping ivy, overhead riveted upper cisterns, copper supply pipes, aqueduct water channels, and meshing brass escapement gears.
- **Pressed-Flora Archimedes Core Mechanic:** Rotate 4-state (`0°`, `90°`, `180°`, `270°`) botanical-mechanical helix rotors (`E` / Click) to align intake scoops with lower channels and discharge spouts with upper cisterns. Aligned rotors visibly spiral water parcels upward, pressurize starved upper cisterns, and lift floating pressed-flora raft bridges flush with elevated stone terraces ($\Delta h = V / A$, load-responsive submergence & spring-damped bobbing).
- **Water Parcel Transportation & Aqueduct Channels:** Crafted Victorian glass ampoule/flask containers (`Vol 1` light & `Vol 2` heavy) with sloshing meniscus animation and purity-tinted liquid. Parcels flow continuously through designated botanical channels, hold visibly at misaligned Archimedes gates (never disappearing or clipping), and can be tossed (`Q` / `F` / `Shift`) across gaps with a dotted parabolic aim preview in Chamber II.
- **Unstable Floor Tiles & Exact 2.000-Second Crumbling Timer:** Deterministic integer-tick state machine (`120` fixed ticks at `60 Hz` = `2.000 s` exact) with progressive branching cracks, shake jitter, amber → crimson-orange pulses, radial countdown ring, tumbling stone shard debris, non-walkable collapsed gaps, clean checkpoint recovery with progress arc, and `5.0 s` golden root-mend regeneration on chokepoints. Brass-riveted **`2+`** tiles react exclusively to heavy water parcels.
- **Spore-Drift Contamination System:** Periodic conservatory wave cycle (`CLEAN → WARNING → ACTIVE → CLEARING`) with pulsing contamination zones, wind draft ribbons, telegraphing spore emitters, floating bioluminescent plumes, safe **Glass Cloche** shelters, **Charcoal Filter Basins** (`purity → 100%`), and **Water-Flush Valves**.
- **Animated Botanical Explorer & Unified Controls:** Smooth left/right/up/down movement, dedicated jumping (`Space`) with input buffering & coyote time, squash-and-stretch, stepping boots, leaf cloak, blinking direction-tracking eyes, landing dust puffs, multi-point (`9`-probe) circle collision detection, and debounced keyboard + mouse mechanism interaction (`[E / Click]` prompts & shockwave feedback bursts).
- **Complete Menu, HUD, Audio & Progression:** Botanical sci-fi Main Menu (**Play Game**, **Level Selection** with live canvas preview, **Instructions**, **Sound Settings**, **Exit Standby**), persistent `localStorage` progress & best times, procedural Web Audio conservatory music & foley SFX with independent Master / Music / SFX volume sliders, auto-pause on tab hide, and Grand Dome victory statistics.

---

## Chambers Overview

| Wing | Title | Specimen | Core Focus | Par Time |
| :--- | :--- | :--- | :--- | :--- |
| **I** | **Acclimation Gallery** | *Fern Frond No. 4* | Tutorial: draw/deliver 2 water parcels, unseal Brass Arch, optional `2.0 s` preview ledge | `0:28` |
| **II** | **Crumbling Causeway** | *Silver Ginkgo Leaf* | Split North/South `2.0 s` crumbling bridges, dual-target presentation, gap tossing (`Q`) | `0:34` |
| **III** | **Archimedes Basin** | *Lotus Lamina* | Align Archimedes Helix (`s1`), lift floating raft bridge (`h = V / A`) to elevated terrace | `0:42` |
| **IV** | **Spore-Draft Crossing** | *Glass Bell Orchid* | Align Spore Helix (`s4`), cross alternating drafts via Cloches, purify water (`≥70%`) | `0:55` |
| **V** | **Grand Dome Synthesis** *(Finale)* | *Archimedes Royal Fern* | Full synthesis: Dome Helix, Flush Valve, heavy-riveted `2+` tiles, rising bridge & bloom finale | `1:15` |

---

## Controls

| Input | Action |
| :--- | :--- |
| `WASD` / `Arrow Keys` | Move explorer |
| `Space` | Jump (clears cracks & short voids; input buffered) |
| `E` / `Enter` / **Left Click** | Interact (draw/pour water, rotate Archimedes helix, purify, pull valve) |
| `Q` / `F` / `Shift` | Toss carried water flask forward |
| `R` | Retry / restart current chamber |
| `P` / `Esc` | Pause / resume (or return from sub-menus) |
| `M` | Toggle master audio mute |
| `1` – `5` | Jump to Chambers I–V (during play or pause) |

---

## Technologies

- **TypeScript 5.8** (strict mode) — compiled to ES2022 JavaScript bundles
- **Vite 6.2** — fast dev server and production bundler
- **HTML5 Canvas 2D** — DPR-scaled single-screen rendering with offscreen static dome caching
- **Web Audio API** — procedural glass-harp conservatory ambient music & foley SFX (zero external audio asset files)
- **Node.js built-in test runner (`node --test`)** — 48 deterministic simulation, collision, config, viewport, and E2E tests

---

## Project Structure

```text
Herbarium Archimedes/
├── index.html                        # Entry HTML shell
├── package.json                      # Scripts & devDependencies
├── tsconfig.json                     # Strict TypeScript config
├── vite.config.ts                    # Vite build/server config
├── README.md                         # Project documentation
├── src/
│   ├── main.ts                       # Lean bootstrap, loop, state transitions & viewport cache
│   ├── style.css                     # Conservatory glass UI, menus, HUD & responsive styles
│   ├── audio/
│   │   └── synthAudio.ts             # Procedural music & SFX buses, mute & localStorage persistence
│   ├── input/
│   │   └── controller.ts             # Keyboard + mouse hover/click targeting controller
│   ├── levels/
│   │   ├── index.ts                  # Barrel export & safe chamber lookup
│   │   ├── metadata.ts               # Centralized tags, specimen labels & finale flags
│   │   ├── validator.ts              # Declarative chamber configuration integrity validator
│   │   ├── chamber01_gallery.ts      # Chamber I — Acclimation Gallery
│   │   ├── chamber02_causeway.ts     # Chamber II — Crumbling Causeway
│   │   ├── chamber03_basin.ts        # Chamber III — Archimedes Basin
│   │   ├── chamber04_spores.ts       # Chamber IV — Spore-Draft Crossing
│   │   └── chamber05_dome.ts         # Chamber V — Grand Dome Synthesis
│   ├── sim/                          # Pure deterministic simulation (zero DOM/Canvas imports)
│   │   ├── constants.ts              # Fixed 60 Hz rate, exact 120-tick crumble & physics tuning
│   │   ├── types.ts                  # Shared schemas for tiles, parcels, screws, spores & UI state
│   │   ├── archimedesScrew.ts        # 4-state rotating helix & upward water-lifting logic
│   │   ├── buoyancy.ts               # Archimedes displacement (Δh = V / A) & raft spring physics
│   │   ├── channels.ts               # Aqueduct channel network & held-parcel gating
│   │   ├── collision.ts              # Multi-point circle collision, toss ray-clamp & safe pop-out
│   │   ├── engine.ts                 # Fixed-timestep simulation loop & fall/recovery handling
│   │   ├── interaction.ts            # Unified proximity/mouse target resolution & debounce
│   │   ├── levelEngine.ts            # ASCII layout parser & chamber runtime initializer
│   │   ├── parcels.ts                # Water parcel draw, carry, toss, purify, deliver & respawn
│   │   ├── spores.ts                 # Periodic wave timer, wind schedule, plumes & zone exposure
│   │   └── tiles.ts                  # Exact 2.000 s crumbling state machine & regeneration
│   ├── render/
│   │   ├── palette.ts                # High-contrast botanical conservatory palette
│   │   ├── viewport.ts               # Single-screen responsive layout calculator
│   │   ├── conservatoryBg.ts         # Offscreen-cached glass dome, flora, cisterns & water channels
│   │   ├── tileRenderer.ts           # 2.5D tiles, caustic water, cracks & radial 2.0 s ring
│   │   ├── channelRenderer.ts        # Brass botanical aqueduct troughs & flow chevrons
│   │   ├── archimedesRenderer.ts     # Rotating helix rotor, dial ticks, target chevron & lifted orbs
│   │   ├── entityRenderer.ts         # Explorer animation, glass flasks, cisterns, presses & rafts
│   │   ├── interactionRenderer.ts    # Focus reticles, [E / Click] pills & shockwave bursts
│   │   ├── sporeRenderer.ts          # Contamination zones, warning badges & swirling plumes
│   │   ├── tutorialRenderer.ts       # Chamber I–V visual guides, integrity pips & finale accents
│   │   └── renderer.ts               # Layered frame compositor
│   └── ui/
│       ├── hud.ts                    # Level pips, water bar, flask purity, wave timer & objectives
│       ├── overlays.ts               # Main menu, level select, manual, audio, pause & victory views
│       ├── progress.ts               # localStorage completion, best times & badge tracker
│       └── uiManager.ts              # Signature-diffed DOM rendering & event wiring
└── tests/
    ├── buoyancy.test.ts              # Displacement & buoyant submergence tests
    ├── chambers.test.ts              # Dimensions, progression & BFS reachability across all 5 wings
    ├── channels.test.ts              # Held-parcel safety, elevation lift & pruning immunity
    ├── collision.test.ts             # Walls, pedestals, toss ray-clamp & safe adjacent pop-out
    ├── e2e.test.ts                   # Full simulated playthroughs for Chambers I–V
    ├── interaction.test.ts           # Proximity, mouse click, cooldown debounce & range guard
    ├── levelsConfig.test.ts          # Structural config & metadata validation
    ├── player.test.ts                # Movement, jump arc, interact pulse & multi-point collision
    ├── progress.test.ts              # Completion persistence & badge upgrade logic
    ├── screw.test.ts                 # Archimedes rotation, alignment & cistern starvation
    ├── spores.test.ts                # Exposure, cloche decay, wave cycle & flush-valve defense
    ├── tiles.test.ts                 # Exact 2.000 s collapse, debris, recovery & regeneration
    └── viewport.test.ts              # Zero-clipping checks across 6 desktop/tablet/mobile sizes
```

---

## Setup & Verification

### Prerequisites
- **Node.js** `v20+` (verified on `v26.14.0`; `node --test` runs TypeScript tests natively in Node 22.6+/26)
- **npm** `v10+` (verified on `11.21.3`)

### Install & Run
On Windows PowerShell (if script execution policy blocks `npm.ps1`), use `npm.cmd`:

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Start local development server
npm.cmd run dev

# 3. Type-check TypeScript strictly
npm.cmd run typecheck

# 4. Run full automated unit, collision, config & E2E test suite
npm.cmd test

# 5. Build production bundle (dist/)
npm.cmd run build

# 6. Preview the production build locally
npm.cmd run preview
```

### Verification Summary
- **TypeScript (`npm.cmd run typecheck`):** `0` errors (`strict`, `noUnusedLocals`, `noUnusedParameters`)
- **Automated Tests (`npm.cmd test`):** `48 / 48` passed across `13` test files (Chambers I–IV + Finale V E2E playthroughs, BFS reachability, exact `2.000 s` crumbling timer, Archimedes math & alignment, channel safety, spore waves, collision fixes, controls, interaction debounce, progress persistence, and responsive viewport checks)
- **Production Build (`npm.cmd run build`):** Clean build in `dist/` with zero warnings or errors
