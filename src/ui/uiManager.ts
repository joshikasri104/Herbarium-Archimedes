import { getCarriedParcel } from '../sim/parcels.ts';
import {
  renderBottomHud,
  renderChamberPills,
  renderToast,
  renderTopHud,
  type ScreenMode,
} from './hud.ts';
import { renderOverlay } from './overlays.ts';
import type { ChamberDef, SimulationState } from '../sim/types.ts';

export interface UiCallbacks {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onPauseToggle: () => void;
  onMuteToggle: () => void;
  onTitle: () => void;
  onNextChamber: () => void;
  onReplayGame: () => void;
  onSelectChamber: (index: number) => void;
}

/**
 * Manages DOM HUD and overlay rendering using a lightweight state signature diff
 * so the game loop avoids unnecessary DOM churn at 60 FPS.
 */
export class UiManager {
  private container: HTMLElement;
  private chambers: ChamberDef[];
  private callbacks: UiCallbacks;
  private lastKey = '';

  constructor(container: HTMLElement, chambers: ChamberDef[], callbacks: UiCallbacks) {
    this.container = container;
    this.chambers = chambers;
    this.callbacks = callbacks;
  }

  public sync(
    sim: SimulationState,
    mode: ScreenMode,
    chamberIndex: number,
    muted: boolean,
    force = false,
  ): void {
    const sig = this.buildSignature(sim, mode, chamberIndex, muted);
    if (!force && sig === this.lastKey) return;
    this.lastKey = sig;

    const pills = renderChamberPills(this.chambers, chamberIndex);
    this.container.innerHTML = [
      renderTopHud(sim, mode, pills, muted),
      renderToast(sim, mode),
      renderBottomHud(sim, mode),
      renderOverlay(sim, mode, pills),
    ].join('');

    this.bindEvents();
  }

  private buildSignature(
    sim: SimulationState,
    mode: ScreenMode,
    chamberIndex: number,
    muted: boolean,
  ): string {
    const carried = getCarriedParcel(sim);
    const purityPct = carried ? Math.round(carried.purity * 100) : -1;
    const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
    const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
    const toast = sim.toastTimer > 0 ? sim.toastText : '';

    return [
      mode,
      chamberIndex,
      delivered,
      required,
      carried?.volume ?? 0,
      purityPct,
      Math.round(sim.player.contamination),
      sim.windLabel,
      Math.floor(sim.stats.elapsedSec),
      sim.archOpen ? 1 : 0,
      muted ? 1 : 0,
      toast,
    ].join('|');
  }

  private bindEvents(): void {
    document.getElementById('btn-start')?.addEventListener('click', this.callbacks.onStart);
    document.getElementById('btn-resume')?.addEventListener('click', this.callbacks.onResume);
    document.getElementById('btn-restart')?.addEventListener('click', this.callbacks.onRestart);
    document.getElementById('btn-restart-modal')?.addEventListener('click', this.callbacks.onRestart);
    document.getElementById('btn-pause')?.addEventListener('click', this.callbacks.onPauseToggle);
    document.getElementById('btn-mute')?.addEventListener('click', this.callbacks.onMuteToggle);
    document.getElementById('btn-title')?.addEventListener('click', this.callbacks.onTitle);
    document.getElementById('btn-next')?.addEventListener('click', this.callbacks.onNextChamber);
    document.getElementById('btn-replay')?.addEventListener('click', this.callbacks.onReplayGame);

    this.container.querySelectorAll<HTMLButtonElement>('[data-chamber]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.chamber);
        if (!Number.isNaN(idx)) this.callbacks.onSelectChamber(idx);
      });
    });
  }
}
