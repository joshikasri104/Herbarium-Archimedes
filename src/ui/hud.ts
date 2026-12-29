import { getCarriedParcel } from '../sim/parcels.ts';
import { getSporeWaveRemainingSec } from '../sim/spores.ts';
import type { ChamberDef, SimulationState } from '../sim/types.ts';

export type ScreenMode = 'title' | 'playing' | 'paused' | 'complete';

export function formatTime(sec: number): string {
  const whole = Math.floor(sec);
  const mins = Math.floor(whole / 60);
  const rem = whole % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function renderChamberPills(chambers: ChamberDef[], activeIdx: number): string {
  return chambers
    .map(
      (c, idx) =>
        `<button class="chamber-pill ${idx === activeIdx ? 'active' : ''}" data-chamber="${idx}" title="${c.title}">${c.roman}</button>`,
    )
    .join('');
}

export function renderTopHud(
  sim: SimulationState,
  mode: ScreenMode,
  chamberPills: string,
  muted: boolean,
): string {
  const carried = getCarriedParcel(sim);
  const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
  const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
  const showSpores = sim.emitters.length > 0 || sim.player.contamination > 2;

  return `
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
          ${sim.chamber.sporeWave ? `
            <div class="metric wave-badge ${sim.sporeWavePhase}" title="Periodic contamination wave timer">
              <span>${sim.sporeWavePhase.toUpperCase()} ${Math.ceil(getSporeWaveRemainingSec(sim))}s</span>
            </div>
          ` : ''}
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
        <button class="icon-btn" id="btn-mute" title="Toggle Audio (M)">${muted ? '🔇' : '🔊'}</button>
        <button class="icon-btn" id="btn-restart" title="Restart Chamber (R)">↻</button>
        <button class="icon-btn" id="btn-pause" title="Pause (P)">❚❚</button>
      </div>
    </div>
  `;
}

export function renderToast(sim: SimulationState, mode: ScreenMode): string {
  if (mode !== 'playing' || sim.toastTimer <= 0 || !sim.toastText) return '';
  return `<div class="toast">${sim.toastText}</div>`;
}

export function renderBottomHud(sim: SimulationState, mode: ScreenMode): string {
  return `
    <div class="hud-bottom ${mode !== 'playing' ? 'hidden' : ''}">
      <div class="hud-card key-hints">
        <span><span class="keycap">WASD</span>Move</span>
        <span><span class="keycap">Space</span>Jump</span>
        <span><span class="keycap">E</span>Interact</span>
        <span><span class="keycap">Q</span>Toss Water</span>
        <span><span class="keycap">R</span>Restart</span>
      </div>
      <div class="hud-card key-hints">
        <span>${sim.archOpen ? '✦ Exit Arch Unsealed — Step into NEXT' : sim.chamber.subtitle}</span>
      </div>
    </div>
  `;
}
