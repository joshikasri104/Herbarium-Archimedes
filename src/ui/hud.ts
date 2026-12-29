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

interface ObjectiveItem {
  done: boolean;
  highlight: boolean;
  label: string;
}

function buildObjectives(sim: SimulationState): ObjectiveItem[] {
  const items: ObjectiveItem[] = [];

  for (const screw of sim.screws) {
    items.push({
      done: screw.aligned,
      highlight: !screw.aligned,
      label: screw.aligned
        ? `${screw.label ?? 'Helix'} aligned`
        : `Align ${screw.label ?? 'Archimedes Helix'}`,
    });
  }

  for (const basin of sim.basins) {
    items.push({
      done: basin.aligned,
      highlight: !basin.aligned && sim.screws.every((s) => s.aligned),
      label: basin.aligned
        ? 'Floating bridge aligned'
        : `Lift bridge (${basin.waterHeight.toFixed(1)}/${basin.requiredHeight.toFixed(1)})`,
    });
  }

  const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
  const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
  const needsPure = sim.presses.some((p) => p.minPurity > 0);
  items.push({
    done: sim.presses.every((p) => p.complete),
    highlight: !sim.archOpen && sim.basins.every((b) => b.aligned) && sim.screws.every((s) => s.aligned),
    label: `Hydrate press ${delivered}/${required}${needsPure ? ' (pure)' : ''}`,
  });

  items.push({
    done: sim.chamberComplete,
    highlight: sim.archOpen && !sim.chamberComplete,
    label: sim.archOpen ? 'Enter Exit Arch (NEXT)' : 'Unseal Brass Exit Arch',
  });

  return items;
}

export function renderTopHud(
  sim: SimulationState,
  mode: ScreenMode,
  chamberPills: string,
  muted: boolean,
): string {
  const carried = getCarriedParcel(sim);
  const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
  const required = Math.max(1, sim.presses.reduce((a, p) => a + p.requiredVolume, 0));
  const waterPct = Math.min(100, Math.round((delivered / required) * 100));
  const showSpores = sim.emitters.length > 0 || Boolean(sim.chamber.sporeWave) || sim.player.contamination > 2;

  const purityPct = carried ? Math.round(carried.purity * 100) : 0;
  const purityClass = !carried ? 'empty' : purityPct >= 70 ? 'pure' : purityPct >= 40 ? 'cloudy' : 'toxic';

  const waveRem = getSporeWaveRemainingSec(sim);
  const waveDur = Math.max(1, sim.sporeWaveDurationTicks / 60);
  const wavePct = Math.min(100, Math.round(((waveDur - waveRem) / waveDur) * 100));

  const levelPips = Array.from(
    { length: sim.totalChambers },
    (_, i) =>
      `<span class="hud-pip ${i < sim.chamberIndex ? 'done' : i === sim.chamberIndex ? 'current' : ''}"></span>`,
  ).join('');

  const overPar = sim.stats.elapsedSec > sim.stats.parTimeSec;

  return `
    <div class="hud-top ${mode === 'title' ? 'hidden' : ''}">
      <div class="hud-card chamber-badge">
        <div class="chamber-top-row">
          <span class="chamber-label">Chamber ${sim.chamber.roman} / V</span>
          <span class="hud-pips" aria-label="Level ${sim.chamberIndex + 1} of ${sim.totalChambers}">${levelPips}</span>
        </div>
        <span class="chamber-title">${sim.chamber.title}</span>
        <span class="chamber-time ${overPar ? 'over-par' : ''}">
          ${formatTime(sim.stats.elapsedSec)} <span class="par-dim">/ Par ${formatTime(sim.stats.parTimeSec)}</span>
        </span>
      </div>

      <div class="hud-card hud-metrics">
        <div class="metric-group" title="Water progress toward Herbarium Press">
          <div class="metric-head">
            <span class="metric-dot"></span>
            <span>WATER</span>
            <strong>${delivered}/${required}</strong>
          </div>
          <div class="meter-track wide"><div class="meter-fill ${delivered >= required ? 'complete' : ''}" style="width:${waterPct}%"></div></div>
        </div>

        <div class="parcel-chip ${purityClass}" title="Currently carried water flask">
          <span class="parcel-swatch"></span>
          <span>${carried ? `Vol ${carried.volume} · ${purityPct}%` : 'Hands Empty'}</span>
        </div>

        ${showSpores ? `
          <div class="metric-group" title="Spore-drift contamination exposure">
            <div class="metric-head">
              <span class="metric-dot spore"></span>
              <span>${sim.player.inCloche ? 'CLOCHE SAFE' : sim.player.inSpore ? 'EXPOSED' : 'AIR'}</span>
              <strong>${Math.round(sim.player.contamination)}%</strong>
            </div>
            <div class="meter-track"><div class="meter-fill spore" style="width:${Math.round(sim.player.contamination)}%"></div></div>
          </div>
          ${sim.chamber.sporeWave ? `
            <div class="wave-panel ${sim.sporeWavePhase}" title="Periodic contamination wave timer">
              <div class="wave-label-row">
                <span>${sim.sporeWavePhase.toUpperCase()}</span>
                <span>${Math.ceil(waveRem)}s</span>
              </div>
              <div class="wave-track"><div class="wave-fill" style="width:${wavePct}%"></div></div>
            </div>
          ` : ''}
          <div class="metric wind-chip" title="Current conservatory draft">
            <span class="metric-dot wind"></span>
            <span>${sim.windLabel}</span>
          </div>
        ` : ''}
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
  const objectives = buildObjectives(sim);
  const objHtml = objectives
    .map(
      (o) =>
        `<span class="obj-item ${o.done ? 'done' : o.highlight ? 'next' : ''}">` +
        `<span class="obj-mark">${o.done ? '✓' : '○'}</span>${o.label}</span>`,
    )
    .join('');

  return `
    <div class="hud-bottom ${mode !== 'playing' ? 'hidden' : ''}">
      <div class="hud-card key-hints">
        <span><span class="keycap">WASD</span>Move</span>
        <span><span class="keycap">Space</span>Jump</span>
        <span><span class="keycap">E</span>Interact</span>
        <span><span class="keycap">Q</span>Toss</span>
        <span><span class="keycap">R</span>Restart</span>
      </div>
      <div class="hud-card objective-strip" aria-label="Chamber objectives">
        <span class="obj-title">Objectives</span>
        <div class="obj-list">${objHtml}</div>
      </div>
    </div>
  `;
}
