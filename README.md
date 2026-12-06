# Herbarium Archimedes

> **G0689 • Botanical Clockwork 2D Puzzle Game**
> Restore eight botanical glasshouse wings by traversing unstable platforms, navigating spore hazards, and rotating Archimedes water-lifting mechanisms to deliver pure water parcels into elevated cisterns.

---

## Overview

**Herbarium Archimedes** is a self-contained HTML5 Canvas 2D puzzle-platformer built cleanly with **HTML5**, **CSS3**, and **Vanilla JavaScript** — no external frameworks, bundlers, or audio assets required.

Play as a botanical conservatory explorer navigating eight progressively intricate glasshouse wings. Balance platforming agility with brass clockwork engineering: scoop pure water parcels from lower sumps, carry them along angled rotating Archimedes chambers, avoid drifting spore clouds and crumbling 2-second tiles, and awaken the Tree of Life in the Grand Herbarium finale.

---

## Key Features

- **8 Unique Playable Conservatory Levels**: Progressive difficulty from beginner tutorial mechanics up to coupled multi-stage mechanical puzzles.
- **Interactive Archimedes Screw & Wheel Physics**: Click, drag, or rotate brass wheels with real-time angle tracking, coupled gear ratios, bucket slosh physics, and ordered activation sequences.
- **Dynamic Environmental Hazards**:
  - **2-Second Unstable Floor Tiles**: Visual fracture warning tremor followed by collapse, collision removal, tumbling sandstone debris, and delayed regeneration.
  - **Spore Contamination System**: Parametric patrolling spore clouds (`patrolX`, `figure8`, `lissajous`, `orbit`), cycle warning surges (`CALM → WARNING → ACTIVE`), protective clean-air Safe Zones, and a 100% critical contamination lose state.
  - **Wing-Specific Mechanics**: Rotating sluice gates, temporary spirit bridges, slippery glacial ice ledges & ice-bound wheels, rune switches & hidden passages, and sympathetic root gear couplings.
- **Main Menu & Level Selection Atlas**: 4×2 level showcase displaying all 8 stages with bespoke procedural miniature `<canvas>` previews, difficulty badges, lock/unlock/completed status, and a Selected-Level Preview panel.
- **Upgraded Dual-Row Real-Time HUD**: Displays active level & name, countdown timer, delivered parcels, target progress bar, contamination meter, score, campaign progress, live mechanism rotation degrees/direction, and color-coded hazard warnings.
- **Procedural Web Audio Soundscape & Pause Menu**: Built-in Web Audio API synthesizer for ambient botanical music and SFX (rotation, water flow, cistern delivery, floor crumble, spore surge warning, victory, defeat) with Music & SFX volume/mute controls and full simulation pause freeze.
- **Optimized Canvas Rendering**: Offscreen static conservatory backdrop caching (`drawImage` blit), cached vignettes, particle pooling caps, and GPU-composited UI transitions.

---

## Conservatory Levels (1–8)

| Level | Title | Difficulty | Botanical Specimen | Core Mechanics & Objectives |
| :---: | :--- | :--- | :--- | :--- |
| **I** | **The First Lift** | Easy | *Ginkgo biloba* | Untimed tutorial glasshouse. Learn wheel rotation controls (`D → A`) to scoop and deliver 1 water parcel into the Upper Cistern on stable ground. |
| **II** | **Split Conservatory** | Easy to Medium | *Helianthus annuus* | Deliver 4 water parcels evenly across dual West & East lanes (`2/2` each) under a `02:00` countdown while crossing 2-second unstable tiles and initial spore cycles. |
| **III** | **Spore Garden** | Medium | *Nymphaea alba* | Dense botanical hall with patrolling spore clouds, timed rotating sluice gates, and elevated Safe Canopies protecting both delivery cisterns (`2/2` total). |
| **IV** | **The Broken Aqueduct** | Medium to Hard | *Vitis vinifera* | Repair fractured masonry spans by activating three Archimedes mechanisms in strict sequence (`I → II → III`), crossing timed spirit bridges to fill 3 cisterns (`3/3`). |
| **V** | **Frozen Herbarium** | Hard | *Quercus robur* | Navigate low-friction ice ledges, shatter ice locks off frozen Archimedes mechanisms, break cistern ice seals, and deliver 4 parcels (`2` West, `2` East) under fast spore surges. |
| **VI** | **The Hidden Greenhouse** | Hard | *Dryopteris filix-mas* | Activate glowing rune switches and explore concealed passages to unseal vault doors, unlock hidden mechanisms, ride moving platforms, and fill 3 cisterns (`4/4`). |
| **VII** | **The Ancient Root System** | Very Hard | *Passiflora caerulea* | Subterranean conservatory featuring sympathetically coupled root gears, coordinated wheel alignment locks, oscillating platforms, unstable floors, and complex `lissajous`/`orbit`/`figure8` spore paths (`4/4`). |
| **VIII** | **The Grand Herbarium** | Final Challenge | *Archimedes Specimen* | Multi-stage finale beneath the Tree of Life: fill Outer Cisterns I & IV to unlock Stage 2 Canopy Wheels II & III (`4/4`), triggering an animated greenhouse restoration sequence and Final Victory screen. |

---

## Game Controls

| Input | Context | Action |
| :--- | :--- | :--- |
| **`A` / `D`** or **`←` / `→`** | Exploration | Move explorer Left / Right |
| **`Space` / `W` / `↑`** | Exploration | Jump (variable jump height + coyote/buffer support) |
| **Click / Drag Wheel** | Gameplay | Select and directly rotate an unlocked Archimedes wheel |
| **`A` / `D`** or **`←` / `→`** | Wheel Selected | Rotate selected Archimedes wheel Counter-Clockwise / Clockwise |
| **`P`** | Gameplay / Paused | Pause or Resume game (freezes all timers, physics, and animations) |
| **`R`** | Gameplay / Paused / End | Restart current level immediately |
| **`Esc`** | Gameplay / Menus | Deselect wheel → Pause/Resume game → Back from Level Select |

---

## Gameplay Screenshots

> Capture gameplay screenshots locally in your browser (`1280×720`) and save them to `screenshots/` using the paths below:

- **Main Menu**: `screenshots/main-menu.png` — Atmospheric conservatory crest, campaign progress readout, Play & Level Selection navigation.
- **Level Selection Atlas**: `screenshots/level-select.png` — 8-level miniature diorama grid, difficulty badges, lock states, and Selected-Level Preview panel.
- **Active Gameplay & Dual-Row HUD**: `screenshots/gameplay-hud.png` — Rotating Archimedes wheel lifting crystalline water parcels with live angle, contamination meter, and hazard telemetry.
- **Pause & Audio Settings Menu**: `screenshots/pause-menu.png` — Suspended simulation state with independent Music and Sound SFX volume sliders & mute toggles.
- **Grand Herbarium Victory**: `screenshots/grand-victory.png` — Level 8 Tree of Life restoration blooms and Victory summary modal.

---

## Project Folder Structure

```text
Herbarium Archimedes/
├── index.html      # Single-screen semantic layout, HUD bar, stage overlays & canvas
├── style.css       # Responsive 16:9 styling, difficulty badges, HUD & modal animations
├── script.js       # Game loop, physics, 8-level engine, Canvas VFX, Web Audio & state
└── README.md       # Project documentation, level guide, controls & setup instructions
```

---

## Installation & Running Instructions

**Herbarium Archimedes** requires zero dependencies or build steps:

### Option 1: Open Directly
1. Clone or download this repository.
2. Open `index.html` directly in any modern desktop or mobile browser (Chrome, Edge, Firefox, Safari).

### Option 2: Run via Local HTTP Server (Recommended)
Run any static file server from the project root:

```bash
# Using Node.js
npx --yes serve .

# Or using Python 3
python -m http.server 4173
```

Then open `http://localhost:4173` (or the printed local URL) in your browser.

---

## Technology Stack

- **HTML5**: Semantic document shell, dual-row HUD bar, menu/pause/victory/game-over overlays, and accessible controls.
- **CSS3**: Fluid 16:9 responsive viewport (`aspect-ratio`, `clamp()`), CSS Grid, custom botanical brass theme variables, and GPU-composited `@keyframes` transitions.
- **JavaScript (ES6+)**: Modular IIFE runtime architecture with deterministic fixed-step clamping, multi-level state machine, collision resolution, and read-only `window.HerbariumArchimedes` inspection API.
- **HTML5 2D Canvas API**: Multi-layered conservatory rendering pipeline, offscreen backdrop caching, particle effects, and miniature level preview renderer.
- **Web Audio API**: Real-time procedural oscillator synthesis for ambient conservatory music and interactive gameplay SFX.

---

## Credits & License

- **Design & Engineering**: *G0689: Herbarium Archimedes* — 8-Level Botanical Puzzle Project.
- **License**: Released under the [MIT License](https://opensource.org/licenses/MIT). You are free to use, modify, and distribute this project with attribution.
