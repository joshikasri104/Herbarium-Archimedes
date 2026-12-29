import { SynthAudio } from './audio/synthAudio.ts';
import { InputController } from './input/controller.ts';
import { CHAMBERS } from './levels/index.ts';
import { renderSimulation } from './render/renderer.ts';
import { FIXED_DT, MAX_FRAME_DT } from './sim/constants.ts';
import { drainEvents, stepSimulation } from './sim/engine.ts';
import { buildChamberState } from './sim/levelEngine.ts';
import { getCarriedParcel } from './sim/parcels.ts';
import type { SimulationState } from './sim/types.ts';

type ScreenMode = 'title' | 'playing' | 'paused' | 'complete';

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
let lastHudKey = '';

const input = new InputController({
  onRestart: () => {
    if (mode === 'playing' || mode === 'paused' || mode === 'complete') {
      loadChamber(currentChamberIdx, 'playing');
    }
  },
  onPause: () => {
    if (mode === 'playing') {
      mode = 'paused';
      syncUI(true);
    } else if (mode === 'paused') {
      mode = 'playing';
      syncUI(true);
    }
  },
  onMute: () => {
    audio.toggleMute();
    syncUI(true);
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

function loadChamber(idx: number, nextMode: ScreenMode): void {
  currentChamberIdx = Math.max(0, Math.min(CHAMBERS.length - 1, idx));
  sim = buildChamberState(CHAMBERS[currentChamberIdx], currentChamberIdx, CHAMBERS.length);
  mode = nextMode;
  accumulator = 0;
  syncUI(true);
}

function formatTime(sec: number): string {
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

function buildHudSignature(): string {
  const carried = getCarriedParcel(sim);
  const purityPct = carried ? Math.round(carried.purity * 100) : -1;
  const contam = Math.round(sim.player.contamination);
  const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
  const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
  const toast = sim.toastTimer > 0 ? sim.toastText : '';
  return [
    mode,
    currentChamberIdx,
    delivered,
    required,
    carried?.volume ?? 0,
    purityPct,
    contam,
    sim.windLabel,
    Math.floor(sim.stats.elapsedSec),
    sim.archOpen ? 1 : 0,
    audio.muted ? 1 : 0,
    toast,
  ].join('|');
}

function syncUI(force = false): void {
  const sig = buildHudSignature();
  if (!force && sig === lastHudKey) return;
  lastHudKey = sig;

  const carried = getCarriedParcel(sim);
  const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
  const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
  const showSpores = sim.emitters.length > 0 || sim.player.contamination > 2;
  const showToast = mode === 'playing' && sim.toastTimer > 0 && sim.toastText;

  const chamberPills = CHAMBERS.map(
    (c, idx) =>
      `<button class="chamber-pill ${idx === currentChamberIdx ? 'active' : ''}" data-chamber="${idx}" title="${c.title}">${c.roman}</button>`,
  ).join('');

  let overlayHtml = '';
  if (mode === 'title') {
    overlayHtml = `
      <div class="overlay">
        <div class="modal-card">
          <div class="modal-eyebrow">Botanical Glass Conservatory</div>
          <h1 class="modal-title">Herbarium Archimedes</h1>
          <p class="modal-subtitle">
            Guide a pressed-flora courier across crumbling limestone tiles, raise buoyant flora bridges
            by water displacement, and guard delicate water parcels against drifting spores.
          </p>
          <div class="btn-row">
            <button class="primary-btn" id="btn-start">Enter Conservatory</button>
          </div>
          <div class="chamber-select-row">
            ${chamberPills}
          </div>
        </div>
      </div>
    `;
  } else if (mode === 'paused') {
    overlayHtml = `
      <div class="overlay">
        <div class="modal-card">
          <div class="modal-eyebrow">Conservatory Paused</div>
          <h2 class="modal-title">Chamber ${sim.chamber.roman} — ${sim.chamber.title}</h2>
          <p class="modal-subtitle">${sim.chamber.subtitle}</p>
          <div class="btn-row">
            <button class="primary-btn" id="btn-resume">Resume</button>
            <button class="ghost-btn" id="btn-restart-modal">Restart Chamber</button>
            <button class="ghost-btn" id="btn-title">Title Screen</button>
          </div>
          <div class="chamber-select-row">
            ${chamberPills}
          </div>
        </div>
      </div>
    `;
  } else if (mode === 'complete') {
    const isFinal = sim.gameComplete;
    const madePar = sim.stats.elapsedSec <= sim.stats.parTimeSec;
    overlayHtml = `
      <div class="overlay">
        <div class="modal-card">
          <div class="modal-eyebrow">${isFinal ? 'Grand Dome Bloomed' : `Chamber ${sim.chamber.roman} Complete`}</div>
          <h2 class="modal-title">${isFinal ? 'Herbarium Restored' : sim.chamber.title}</h2>
          <p class="modal-subtitle">
            ${isFinal
              ? 'Every pressed specimen across all five conservatory wings flourishes under sunlit glass.'
              : `${sim.presses[0]?.specimen ?? 'Specimen'} hydrated and preserved. ${madePar ? 'Completed within Par Time!' : 'Advance to the next conservatory wing.'}`}
          </p>
          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-value">${formatTime(sim.stats.elapsedSec)}</div>
              <div class="stat-label">Time (Par ${formatTime(sim.stats.parTimeSec)})</div>
            </div>
            <div class="stat-box">
              <div class="stat-value">${sim.stats.parcelsPure}</div>
              <div class="stat-label">Pure Delivered</div>
            </div>
            <div class="stat-box">
              <div class="stat-value">${sim.stats.falls}</div>
              <div class="stat-label">Falls</div>
            </div>
          </div>
          <div class="btn-row">
            ${isFinal
              ? `<button class="primary-btn" id="btn-replay">Play Again</button>`
              : `<button class="primary-btn" id="btn-next">Next Chamber →</button>`}
            <button class="ghost-btn" id="btn-restart-modal">Replay Chamber</button>
          </div>
        </div>
      </div>
    `;
  }

  uiLayer.innerHTML = `
    <div class="hud-top ${mode === 'title' ? 'hidden' : ''}">
      <div class="hud-card chamber-badge">
        <span class="chamber-label">Chamber ${sim.chamber.roman} of V</span>
        <span class="chamber-title">${sim.chamber.title}</span>
      </div>
      <div class="hud-card hud-metrics">
        <div class="metric" title="Water delivered to Herbarium Press">
          <span class="metric-dot"></span>
          <span>Press <strong>${delivered}/${required}</strong></span>
        </div>
        <div class="metric" title="Carried water parcel">
          <span>Parcel <strong>${carried ? `Vol ${carried.volume} (${Math.round(carried.purity * 100)}%)` : 'Empty'}</strong></span>
        </div>
        ${showSpores ? `
          <div class="metric" title="Spore contamination level">
            <span class="metric-dot spore"></span>
            <div class="meter-track"><div class="meter-fill spore" style="width:${Math.round(sim.player.contamination)}%"></div></div>
          </div>
          <div class="metric" title="Current conservatory draft">
            <span class="metric-dot wind"></span>
            <span>${sim.windLabel}</span>
          </div>
        ` : ''}
        <div class="metric">
          <span>${formatTime(sim.stats.elapsedSec)}</span>
        </div>
      </div>
      <div class="hud-actions">
        ${chamberPills}
        <button class="icon-btn" id="btn-mute" title="Toggle Audio (M)">${audio.muted ? '🔇' : '🔊'}</button>
        <button class="icon-btn" id="btn-restart" title="Restart Chamber (R)">↻</button>
        <button class="icon-btn" id="btn-pause" title="Pause (P)">❚❚</button>
      </div>
    </div>

    ${showToast ? `<div class="toast">${sim.toastText}</div>` : ''}

    <div class="hud-bottom ${mode !== 'playing' ? 'hidden' : ''}">
      <div class="hud-card key-hints">
        <span><span class="keycap">WASD</span>Move</span>
        <span><span class="keycap">E</span>Draw / Pour / Valve</span>
        <span><span class="keycap">Q</span>Toss Water</span>
        <span><span class="keycap">R</span>Restart</span>
      </div>
      <div class="hud-card key-hints">
        <span>${sim.archOpen ? '✦ Exit Arch Unsealed — Step into NEXT' : sim.chamber.subtitle}</span>
      </div>
    </div>

    ${overlayHtml}
  `;

  bindUIEvents();
}

function bindUIEvents(): void {
  document.getElementById('btn-start')?.addEventListener('click', () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  });
  document.getElementById('btn-resume')?.addEventListener('click', () => {
    audio.unlock();
    mode = 'playing';
    syncUI(true);
  });
  document.getElementById('btn-restart')?.addEventListener('click', () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  });
  document.getElementById('btn-restart-modal')?.addEventListener('click', () => {
    audio.unlock();
    loadChamber(currentChamberIdx, 'playing');
  });
  document.getElementById('btn-pause')?.addEventListener('click', () => {
    mode = mode === 'paused' ? 'playing' : 'paused';
    syncUI(true);
  });
  document.getElementById('btn-mute')?.addEventListener('click', () => {
    audio.toggleMute();
    syncUI(true);
  });
  document.getElementById('btn-title')?.addEventListener('click', () => {
    mode = 'title';
    syncUI(true);
  });
  document.getElementById('btn-next')?.addEventListener('click', () => {
    audio.unlock();
    loadChamber(currentChamberIdx + 1, 'playing');
  });
  document.getElementById('btn-replay')?.addEventListener('click', () => {
    audio.unlock();
    loadChamber(0, 'playing');
  });
  document.querySelectorAll<HTMLButtonElement>('[data-chamber]').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.unlock();
      const idx = Number(btn.dataset.chamber);
      if (!Number.isNaN(idx)) loadChamber(idx, 'playing');
    });
  });
}

function frame(now: number): void {
  const dt = Math.min(MAX_FRAME_DT, (now - lastTime) / 1000);
  lastTime = now;
  animTime += dt;

  if (mode === 'playing') {
    accumulator += dt;
    while (accumulator >= FIXED_DT) {
      const stateInput = input.poll();
      stepSimulation(sim, stateInput);
      const events = drainEvents(sim);
      audio.handleEvents(events);
      if (sim.chamberComplete && mode === 'playing') {
        mode = 'complete';
        syncUI(true);
      }
      accumulator -= FIXED_DT;
    }
  } else if (mode === 'complete') {
    // Keep animating Grand Dome bloom petals while overlay is open.
    sim.bloomProgress = Math.min(1, sim.bloomProgress + dt * 0.6);
  }

  renderSimulation(ctx, sim, cssWidth, cssHeight, animTime);
  syncUI(false);
  requestAnimationFrame(frame);
}

syncUI(true);
requestAnimationFrame(frame);
