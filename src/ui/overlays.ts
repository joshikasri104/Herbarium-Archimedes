import { formatTime, type ScreenMode } from './hud.ts';
import type { SimulationState } from '../sim/types.ts';

export function renderOverlay(
  sim: SimulationState,
  mode: ScreenMode,
  chamberPills: string,
): string {
  if (mode === 'title') {
    return `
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
  }

  if (mode === 'paused') {
    return `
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
  }

  if (mode === 'complete') {
    const isFinal = sim.gameComplete;
    const madePar = sim.stats.elapsedSec <= sim.stats.parTimeSec;
    return `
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

  return '';
}
