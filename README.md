# Herbarium Archimedes

A botanical glass conservatory puzzle game driven by pressed-flora buoyancy (Archimedes' principle), water parcel transportation, unstable limestone floor tiles with an exact **2.000-second** crumbling timer, and a dynamic spore-drift contamination system across five progressive conservatory chambers.

## Features
- **Pressed-Flora Archimedes Buoyancy:** Pour water parcels into recessed displacement basins to raise the water level ($\Delta h = V / A$) and lift floating pressed-flora raft bridges flush with elevated stone terraces. Load mass dynamically shifts raft submergence with spring-damped bobbing.
- **Botanical Glass Conservatory:** Angled 2.5D limestone pavers, vaulted glass-and-iron roof arches, caustic sun shafts, drifting pollen motes, brass sight-glass pressure gauges, and glass cloche shelter domes.
- **Water Parcel Transportation:** Draw light (`Vol 1`) and heavy (`Vol 2`) parcels from regenerating spring cisterns, toss them across crumbling gaps (`Q`/`F`/`Shift`), purify spoiled water at charcoal filter basins, and hydrate target Herbarium Presses.
- **Exact 2.0-Second Crumbling Timer:** Integer-tick simulation (`120` ticks at `60 Hz` = `2.000 s` exact) with progressive hairline cracks, jitter, escalating ceramic audio ticks, radial countdown rings, and brass-riveted heavy-sensitive (`2+`) tiles in Chamber V.
- **Spore-Drift Contamination System:** Predictable conservatory airflow drafts with translucent wind ribbons, telegraphing mossy spore pods, drifting contamination plumes, glass-cloche shelter pockets, charcoal filtration, and water-flush valves.
- **5 Progressive Chambers:**
  1. **I — Acclimation Gallery:** Water parcel draw/delivery & preview 2.0 s ledge
  2. **II — Crumbling Causeway:** 8 unstable limestone tiles & parcel tossing
  3. **III — Archimedes Basin:** Displacement raft lifting to elevated terrace
  4. **IV — Spore-Draft Crossing:** Wind drafts, spore plumes, cloche shelters, pure water (`>=70%`)
  5. **V — Grand Dome Synthesis:** Full synthesis with flush valve, heavy-sensitive tiles, rising bridge, and Grand Dome bloom finale

## Controls
- `WASD` / `Arrow Keys`: Move
- `E` / `Space` / `Enter`: Draw parcel, pour into press/basin, purify at filter, or pull flush valve
- `Q` / `F` / `Shift`: Toss carried water parcel forward
- `R`: Restart current chamber
- `P` / `Esc`: Pause
- `M`: Mute/unmute procedural Web Audio
- `1`–`5`: Jump directly to Chambers I–V

## Scripts
```powershell
npm.cmd run dev        # Start local Vite dev server
npm.cmd run typecheck  # Strict TypeScript check
npm.cmd test           # Run deterministic simulation & reachability unit tests
npm.cmd run build      # Typecheck + production bundle
```

## Architecture
- `index.html` — Entry HTML shell referencing `src/style.css` and `src/main.ts`
- `src/style.css` — Conservatory glass HUD, modal overlays, and responsive styling
- `src/main.ts` — Lean application bootstrap connecting loop, renderer, audio, input, and UI
- `src/sim/` — Pure deterministic game logic (zero DOM/Canvas imports)
  - `collision.ts` — Walkability, elevation sampling, footing checks, and toss ray-clamping
  - `tiles.ts` — Exact `2.000 s` crumbling tile FSM & regeneration
  - `buoyancy.ts` — Archimedes water displacement & buoyant raft dynamics
  - `parcels.ts` — Water parcel lifecycle, tossing, delivery & cistern replenishment
  - `spores.ts` — Wind schedules, emitters, plume advection & contamination
  - `engine.ts` / `levelEngine.ts` — Fixed-timestep simulation loop & chamber state builder
- `src/levels/` — Data-driven ASCII configurations for Chambers I–V
- `src/render/` — DPR-scaled HTML5 Canvas 2D conservatory, tile, entity, and spore renderers
- `src/input/` — Keyboard controller (`controller.ts`) with focus/blur handling
- `src/audio/` — Procedural Web Audio foley synthesizer (`synthAudio.ts`)
- `src/ui/` — Modular DOM UI components (`hud.ts`, `overlays.ts`, `uiManager.ts`)
- `tests/` — Automated Node test suite covering crumbling timers, Archimedes math, spores, collision, and BFS chamber reachability
