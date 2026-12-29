import { getCarriedParcel } from '../sim/parcels.ts';
import {
  renderBottomHud,
  renderChamberPills,
  renderToast,
  renderTopHud,
  type ScreenMode,
} from './hud.ts';
import { renderOverlay, type MenuView } from './overlays.ts';
import type { ProgressMap } from './progress.ts';
import type { ChamberDef, SimulationState } from '../sim/types.ts';

export interface UiCallbacks {
  onStart: () => void;
  onResume: () => void;
  onRestart: () => void;
  onPauseToggle: () => void;
  onMuteToggle: () => void;
  onMusicToggle: () => void;
  onVolumeChange: (volume: number) => void;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  onSoundTest: () => void;
  onTitle: () => void;
  onMenuViewChange: (view: MenuView) => void;
  onPreviewChamber: (index: number) => void;
  onNextChamber: () => void;
  onReplayGame: () => void;
  onSelectChamber: (index: number) => void;
}

export interface UiRenderParams {
  sim: SimulationState;
  mode: ScreenMode;
  menuView: MenuView;
  chamberIndex: number;
  progress: ProgressMap;
  muted: boolean;
  musicEnabled: boolean;
  volume: number;
  musicVolume: number;
  sfxVolume: number;
  force?: boolean;
}

/**
 * Manages DOM HUD, multi-view main menu, and modal overlays using a lightweight
 * state signature diff so the game loop avoids unnecessary DOM churn at 60 FPS.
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

  public sync(params: UiRenderParams): void {
    const {
      sim,
      mode,
      menuView,
      chamberIndex,
      progress,
      muted,
      musicEnabled,
      volume,
      musicVolume,
      sfxVolume,
      force = false,
    } = params;
    const sig = this.buildSignature(
      sim,
      mode,
      menuView,
      chamberIndex,
      progress,
      muted,
      musicEnabled,
      volume,
      musicVolume,
      sfxVolume,
    );
    if (!force && sig === this.lastKey) return;
    this.lastKey = sig;

    const pills = renderChamberPills(this.chambers, chamberIndex);
    this.container.innerHTML = [
      renderTopHud(sim, mode, pills, muted),
      renderToast(sim, mode),
      renderBottomHud(sim, mode),
      renderOverlay({
        sim,
        mode,
        menuView,
        chambers: this.chambers,
        selectedChamberIdx: chamberIndex,
        chamberPills: pills,
        progress,
        muted,
        musicEnabled,
        volume,
        musicVolume,
        sfxVolume,
      }),
    ].join('');

    this.bindEvents();
  }

  private buildSignature(
    sim: SimulationState,
    mode: ScreenMode,
    menuView: MenuView,
    chamberIndex: number,
    progress: ProgressMap,
    muted: boolean,
    musicEnabled: boolean,
    volume: number,
    musicVolume: number,
    sfxVolume: number,
  ): string {
    const carried = getCarriedParcel(sim);
    const purityPct = carried ? Math.round(carried.purity * 100) : -1;
    const delivered = sim.presses.reduce((a, p) => a + p.deliveredVolume, 0);
    const required = sim.presses.reduce((a, p) => a + p.requiredVolume, 0);
    const screwKey = sim.screws.map((s) => `${s.id}:${s.aligned ? 1 : 0}`).join(',');
    const basinKey = sim.basins.map((b) => `${b.id}:${b.waterHeight.toFixed(1)}:${b.aligned ? 1 : 0}`).join(',');
    const progKey = Object.entries(progress)
      .map(([k, v]) => `${k}:${v.completed ? 1 : 0}:${v.madePar ? 1 : 0}:${v.zeroFalls ? 1 : 0}`)
      .join(',');
    const toast = sim.toastTimer > 0 ? sim.toastText : '';

    return [
      mode,
      menuView,
      chamberIndex,
      delivered,
      required,
      screwKey,
      basinKey,
      progKey,
      carried?.volume ?? 0,
      purityPct,
      Math.round(sim.player.contamination),
      sim.player.inCloche ? 1 : 0,
      sim.player.inSpore ? 1 : 0,
      sim.windLabel,
      sim.sporeWavePhase,
      Math.ceil((sim.sporeWaveDurationTicks - sim.sporeWaveTicks) / 60),
      Math.floor(sim.stats.elapsedSec),
      sim.archOpen ? 1 : 0,
      muted ? 1 : 0,
      musicEnabled ? 1 : 0,
      Math.round(volume * 100),
      Math.round(musicVolume * 100),
      Math.round(sfxVolume * 100),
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
    document.getElementById('btn-sound-toggle')?.addEventListener('click', this.callbacks.onMuteToggle);
    document.getElementById('btn-music-toggle')?.addEventListener('click', this.callbacks.onMusicToggle);
    document.getElementById('btn-sound-test')?.addEventListener('click', this.callbacks.onSoundTest);
    document.getElementById('btn-title')?.addEventListener('click', this.callbacks.onTitle);
    document.getElementById('btn-next')?.addEventListener('click', this.callbacks.onNextChamber);
    document.getElementById('btn-replay')?.addEventListener('click', this.callbacks.onReplayGame);

    document.getElementById('btn-menu-levels')?.addEventListener('click', () => {
      this.callbacks.onMenuViewChange('levels');
    });
    document.getElementById('btn-menu-instructions')?.addEventListener('click', () => {
      this.callbacks.onMenuViewChange('instructions');
    });
    document.getElementById('btn-menu-sound')?.addEventListener('click', () => {
      this.callbacks.onMenuViewChange('sound');
    });
    document.getElementById('btn-menu-exit')?.addEventListener('click', () => {
      this.callbacks.onMenuViewChange('exit');
    });
    document.getElementById('btn-menu-back')?.addEventListener('click', () => {
      this.callbacks.onMenuViewChange('home');
    });
    document.getElementById('btn-level-prev')?.addEventListener('click', () => {
      const idx = (Number(this.container.querySelector('.level-card.selected')?.getAttribute('data-select-level') ?? 0) - 1 + this.chambers.length) % this.chambers.length;
      this.callbacks.onPreviewChamber(idx);
    });
    document.getElementById('btn-level-next')?.addEventListener('click', () => {
      const idx = (Number(this.container.querySelector('.level-card.selected')?.getAttribute('data-select-level') ?? 0) + 1) % this.chambers.length;
      this.callbacks.onPreviewChamber(idx);
    });

    const slider = document.getElementById('slider-volume') as HTMLInputElement | null;
    if (slider) {
      slider.addEventListener('input', () => {
        const val = Number(slider.value) / 100;
        const readout = document.getElementById('volume-readout');
        if (readout) readout.textContent = `${slider.value}%`;
        this.callbacks.onVolumeChange(val);
      });
    }
    const musicSlider = document.getElementById('slider-music-volume') as HTMLInputElement | null;
    if (musicSlider) {
      musicSlider.addEventListener('input', () => {
        const val = Number(musicSlider.value) / 100;
        const readout = document.getElementById('music-volume-readout');
        if (readout) readout.textContent = `${musicSlider.value}%`;
        this.callbacks.onMusicVolumeChange(val);
      });
    }
    const sfxSlider = document.getElementById('slider-sfx-volume') as HTMLInputElement | null;
    if (sfxSlider) {
      sfxSlider.addEventListener('input', () => {
        const val = Number(sfxSlider.value) / 100;
        const readout = document.getElementById('sfx-volume-readout');
        if (readout) readout.textContent = `${sfxSlider.value}%`;
        this.callbacks.onSfxVolumeChange(val);
      });
    }

    this.container.querySelectorAll<HTMLButtonElement>('[data-select-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.selectLevel);
        if (!Number.isNaN(idx)) this.callbacks.onPreviewChamber(idx);
      });
    });

    this.container.querySelectorAll<HTMLButtonElement>('[data-chamber]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.chamber);
        if (!Number.isNaN(idx)) this.callbacks.onSelectChamber(idx);
      });
    });
  }
}
