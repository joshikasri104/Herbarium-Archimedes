import { SynthAudio } from './audio/synthAudio.ts';
import { InputController } from './input/controller.ts';
import { CHAMBERS } from './levels/index.ts';
import { renderSimulation } from './render/renderer.ts';
import { FIXED_DT, MAX_FRAME_DT } from './sim/constants.ts';
import { drainEvents, stepSimulation } from './sim/engine.ts';
import { buildChamberState } from './sim/levelEngine.ts';
import type { SimulationState } from './sim/types.ts';
import type { ScreenMode } from './ui/hud.ts';
import { UiManager } from './ui/uiManager.ts';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const uiLayer = document.getElementById('ui-layer') as HTMLDivElement;
const ctx = canvas.getContext('2d')!;

const audio = new SynthAudio();
let mode: ScreenMode = 'title';
let currentChamberIdx = 0;
let sim: SimulationState = buildChamberState(CHAMBERS[0], 0, CHAMBERS.length);

let cssWidth = window.innerWidth;
let cssHeight = window.innerHeight;
let lastTime = performance.now();
let accumulator = 0;
let animTime = 0;

function loadChamber(idx: number, nextMode: ScreenMode): void {
  currentChamberIdx = Math.max(0, Math.min(CHAMBERS.length - 1, idx));
  sim = buildChamberState(CHAMBERS[currentChamberIdx], currentChamberIdx, CHAMBERS.length);
  mode = nextMode;
  accumulator = 0;
  ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
}

const ui = new UiManager(uiLayer, CHAMBERS, {
  onStart: () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  },
  onResume: () => {
    audio.unlock();
    mode = 'playing';
    ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
  },
  onRestart: () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  },
  onPauseToggle: () => {
    mode = mode === 'paused' ? 'playing' : 'paused';
    ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
  },
  onMuteToggle: () => {
    audio.toggleMute();
    ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
  },
  onTitle: () => {
    mode = 'title';
    ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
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
    audio.unlock();
    loadChamber(idx, 'playing');
  },
});

const input = new InputController({
  onRestart: () => {
    if (mode === 'playing' || mode === 'paused' || mode === 'complete') {
      loadChamber(currentChamberIdx, 'playing');
    }
  },
  onPause: () => {
    if (mode === 'playing' || mode === 'paused') {
      mode = mode === 'playing' ? 'paused' : 'playing';
      ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
    }
  },
  onMute: () => {
    audio.toggleMute();
    ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
  },
  onSelectChamber: (idx) => {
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
}

window.addEventListener('resize', resize);
resize();

function frame(now: number): void {
  const dt = Math.min(MAX_FRAME_DT, (now - lastTime) / 1000);
  lastTime = now;
  animTime += dt;

  if (mode === 'playing') {
    accumulator += dt;
    while (accumulator >= FIXED_DT) {
      stepSimulation(sim, input.poll());
      audio.handleEvents(drainEvents(sim));
      if (sim.chamberComplete && mode === 'playing') {
        mode = 'complete';
        ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
      }
      accumulator -= FIXED_DT;
    }
  } else if (mode === 'complete') {
    sim.bloomProgress = Math.min(1, sim.bloomProgress + dt * 0.6);
  }

  renderSimulation(ctx, sim, cssWidth, cssHeight, animTime);
  ui.sync(sim, mode, currentChamberIdx, audio.muted);
  requestAnimationFrame(frame);
}

ui.sync(sim, mode, currentChamberIdx, audio.muted, true);
requestAnimationFrame(frame);
