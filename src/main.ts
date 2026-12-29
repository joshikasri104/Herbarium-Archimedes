import { SynthAudio } from './audio/synthAudio.ts';
import { InputController } from './input/controller.ts';
import { CHAMBERS } from './levels/index.ts';
import { renderSimulation } from './render/renderer.ts';
import { computeViewport, type RenderViewport } from './render/viewport.ts';
import { FIXED_DT, MAX_FRAME_DT } from './sim/constants.ts';
import { drainEvents, stepSimulation } from './sim/engine.ts';
import { findTargetAtWorldPoint } from './sim/interaction.ts';
import { buildChamberState } from './sim/levelEngine.ts';
import type { SimulationState } from './sim/types.ts';
import type { ScreenMode } from './ui/hud.ts';
import type { MenuView } from './ui/overlays.ts';
import { loadProgress, recordChamberCompletion, type ProgressMap } from './ui/progress.ts';
import { UiManager } from './ui/uiManager.ts';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const uiLayer = document.getElementById('ui-layer') as HTMLDivElement;
const ctx = canvas.getContext('2d')!;

const audio = new SynthAudio();
let mode: ScreenMode = 'title';
let menuView: MenuView = 'home';
let currentChamberIdx = 0;
let progress: ProgressMap = loadProgress();
let sim: SimulationState = buildChamberState(CHAMBERS[0], 0, CHAMBERS.length);

let cssWidth = window.innerWidth;
let cssHeight = window.innerHeight;
let cachedViewport: RenderViewport = computeViewport(cssWidth, cssHeight, sim.chamber.cols, sim.chamber.rows);
let lastTime = performance.now();
let accumulator = 0;
let animTime = 0;

function syncUI(force = false): void {
  ui.sync({
    sim,
    mode,
    menuView,
    chamberIndex: currentChamberIdx,
    progress,
    muted: audio.muted,
    musicEnabled: audio.musicEnabled,
    volume: audio.volume,
    musicVolume: audio.musicVolume,
    sfxVolume: audio.sfxVolume,
    force,
  });
}

function setMode(nextMode: ScreenMode, nextMenuView?: MenuView): void {
  mode = nextMode;
  if (nextMenuView !== undefined) {
    menuView = nextMenuView;
  }
  if (nextMode !== 'playing') {
    sim.hoveredTarget = null;
    canvas.style.cursor = 'default';
  }
  if (nextMode === 'playing') {
    // Prevent delta-time spike immediately after resuming from pause/tab switch.
    lastTime = performance.now();
    accumulator = 0;
  }
  syncUI(true);
}

function loadChamber(idx: number, nextMode: ScreenMode): void {
  currentChamberIdx = Math.max(0, Math.min(CHAMBERS.length - 1, idx));
  sim = buildChamberState(CHAMBERS[currentChamberIdx], currentChamberIdx, CHAMBERS.length);
  cachedViewport = computeViewport(cssWidth, cssHeight, sim.chamber.cols, sim.chamber.rows);
  accumulator = 0;
  lastTime = performance.now();
  setMode(nextMode, nextMode === 'playing' ? 'home' : menuView);
}

const ui = new UiManager(uiLayer, CHAMBERS, {
  onStart: () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  },
  onResume: () => {
    audio.unlock();
    setMode('playing');
  },
  onRestart: () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  },
  onPauseToggle: () => {
    if (mode === 'playing') setMode('paused');
    else if (mode === 'paused') setMode('playing');
  },
  onMuteToggle: () => {
    audio.unlock();
    audio.toggleMute();
    syncUI(true);
  },
  onMusicToggle: () => {
    audio.unlock();
    audio.toggleMusic();
    syncUI(true);
  },
  onVolumeChange: (vol) => {
    audio.unlock();
    audio.setVolume(vol);
  },
  onMusicVolumeChange: (vol) => {
    audio.unlock();
    audio.setMusicVolume(vol);
  },
  onSfxVolumeChange: (vol) => {
    audio.unlock();
    audio.setSfxVolume(vol);
  },
  onSoundTest: () => {
    audio.playPreview();
  },
  onTitle: () => {
    setMode('title', 'home');
  },
  onMenuViewChange: (view) => {
    audio.unlock();
    setMode('title', view);
  },
  onPreviewChamber: (idx) => {
    audio.unlock();
    // Previews the chosen chamber on the live conservatory canvas while staying in menu.
    loadChamber(idx, 'title');
    setMode('title', 'levels');
  },
  onNextChamber: () => {
    audio.unlock();
    loadChamber(currentChamberIdx + 1, 'playing');
  },
  onReplayGame: () => {
    audio.unlock();
    loadChamber(0, 'playing');
  },
  onSelectChamber: (idx) => {
    if (mode === 'title') return; // Menu requires clicking Play Game / Play Chamber.
    audio.unlock();
    loadChamber(idx, 'playing');
  },
});

function screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
  return {
    x: (clientX - cachedViewport.offsetX) / cachedViewport.tileSize,
    y: (clientY - cachedViewport.offsetY) / cachedViewport.tileSize,
  };
}

const input = new InputController({
  canvas,
  screenToWorld,
  onRestart: () => {
    if (mode === 'playing' || mode === 'paused' || mode === 'complete') {
      loadChamber(currentChamberIdx, 'playing');
    }
  },
  onPause: () => {
    if (mode === 'title' && menuView !== 'home') {
      setMode('title', 'home');
      return;
    }
    if (mode === 'playing') setMode('paused');
    else if (mode === 'paused') setMode('playing');
  },
  onMute: () => {
    audio.toggleMute();
    syncUI(true);
  },
  onSelectChamber: (idx) => {
    // Only allow number shortcuts during active play; on the main menu the player must click Play Game.
    if (mode !== 'playing' && mode !== 'paused') return;
    if (idx >= 0 && idx < CHAMBERS.length) {
      loadChamber(idx, 'playing');
    }
  },
  onUnlockAudio: () => audio.unlock(),
});

function resize(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  cssWidth = window.innerWidth;
  cssHeight = window.innerHeight;
  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = true;
  cachedViewport = computeViewport(cssWidth, cssHeight, sim.chamber.cols, sim.chamber.rows);
}

window.addEventListener('resize', resize);
// Auto-pause cleanly when player switches tabs so crumbling tiles/spores never punish away time.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'playing') {
    setMode('paused');
  }
});
window.addEventListener('beforeunload', () => {
  audio.dispose();
  input.dispose();
});
resize();

function frame(now: number): void {
  const dt = Math.min(MAX_FRAME_DT, (now - lastTime) / 1000);
  lastTime = now;
  animTime += dt;

  if (mode === 'playing') {
    const hoverWorld = input.getHoverWorld();
    sim.hoveredTarget = hoverWorld
      ? findTargetAtWorldPoint(sim, hoverWorld.x, hoverWorld.y)
      : null;
    canvas.style.cursor = sim.hoveredTarget?.available ? 'pointer' : 'default';

    accumulator += dt;
    while (accumulator >= FIXED_DT) {
      stepSimulation(sim, input.poll());
      audio.handleEvents(drainEvents(sim));
      if (sim.chamberComplete && mode === 'playing') {
        progress = recordChamberCompletion(
          progress,
          currentChamberIdx,
          sim.stats.elapsedSec,
          sim.stats.parTimeSec,
          sim.stats.falls,
        );
        mode = 'complete';
        canvas.style.cursor = 'default';
        syncUI(true);
      }
      accumulator -= FIXED_DT;
    }
  } else {
    sim.hoveredTarget = null;
    canvas.style.cursor = 'default';
    // Drain queued key taps so menu presses never carry into the first frame of gameplay.
    input.poll();
    if (mode === 'complete') {
      sim.bloomProgress = Math.min(1, sim.bloomProgress + dt * 0.6);
    }
  }

  renderSimulation(ctx, sim, cssWidth, cssHeight, animTime, cachedViewport);
  syncUI(false);
  requestAnimationFrame(frame);
}

syncUI(true);
requestAnimationFrame(frame);
