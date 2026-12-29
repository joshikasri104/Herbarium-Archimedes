import { getChamberMeta } from '../levels/index.ts';
import { formatTime, type ScreenMode } from './hud.ts';
import type { ProgressMap } from './progress.ts';
import type { ChamberDef, SimulationState } from '../sim/types.ts';

export type MenuView = 'home' | 'levels' | 'instructions' | 'sound' | 'exit';

export interface OverlayRenderState {
  sim: SimulationState;
  mode: ScreenMode;
  menuView: MenuView;
  chambers: ChamberDef[];
  selectedChamberIdx: number;
  chamberPills: string;
  progress: ProgressMap;
  muted: boolean;
  musicEnabled: boolean;
  volume: number;
  musicVolume: number;
  sfxVolume: number;
}

const BOTANICAL_EMBLEM_SVG = `
  <svg class="menu-emblem" viewBox="0 0 80 40" width="76" height="38" aria-hidden="true">
    <path d="M40 36 L40 6" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M40 28 C28 28, 22 20, 14 14 C26 14, 34 18, 40 28 Z" fill="currentColor" opacity="0.72"/>
    <path d="M40 28 C52 28, 58 20, 66 14 C54 14, 46 18, 40 28 Z" fill="currentColor" opacity="0.72"/>
    <path d="M40 18 C32 17, 27 11, 24 6 C32 7, 37 11, 40 18 Z" fill="currentColor" opacity="0.9"/>
    <path d="M40 18 C48 17, 53 11, 56 6 C48 7, 43 11, 40 18 Z" fill="currentColor" opacity="0.9"/>
    <circle cx="40" cy="5" r="2.8" fill="currentColor"/>
  </svg>
`;

export function renderOverlay(state: OverlayRenderState): string {
  const {
    sim,
    mode,
    menuView,
    chambers,
    selectedChamberIdx,
    chamberPills,
    progress,
    muted,
    musicEnabled,
    volume,
    musicVolume,
    sfxVolume,
  } = state;

  if (mode === 'title') {
    return renderMainMenu(
      menuView,
      chambers,
      selectedChamberIdx,
      progress,
      muted,
      musicEnabled,
      volume,
      musicVolume,
      sfxVolume,
    );
  }

  if (mode === 'paused') {
    return `
      <div class="overlay">
        <div class="modal-card menu-transition">
          <div class="modal-eyebrow">Archive Suspended // Pause</div>
          <h2 class="modal-title">Chamber ${sim.chamber.roman} — ${sim.chamber.title}</h2>
          <p class="modal-subtitle">${sim.chamber.subtitle}</p>
          <div class="menu-stack compact">
            <button class="primary-btn menu-btn" id="btn-resume">Resume Experiment</button>
            <button class="ghost-btn menu-btn" id="btn-restart-modal">Retry Chamber (R)</button>
            <button class="ghost-btn menu-btn" id="btn-menu-levels">Level Selection</button>
            <button class="ghost-btn menu-btn" id="btn-title">Main Menu</button>
          </div>
          <p class="setting-desc" style="margin-top: 12px;">
            Falls this run: <strong>${sim.stats.falls}</strong> · Parcels lost: <strong>${sim.stats.parcelsLost}</strong>
          </p>
          <div class="chamber-select-row">
            ${chamberPills}
          </div>
        </div>
      </div>
    `;
  }

  if (mode === 'complete') {
    const isFinal = sim.gameComplete;
    const isTutorial = sim.chamberIndex === 0;
    const madePar = sim.stats.elapsedSec <= sim.stats.parTimeSec;
    const badges = [
      madePar ? `<span class="level-tag">★ Par Mastered</span>` : '',
      sim.stats.falls === 0 ? `<span class="level-tag">✦ Zero Falls</span>` : '',
      sim.stats.parcelsPure > 0 ? `<span class="level-tag">◆ Pure Hydration</span>` : '',
    ]
      .filter(Boolean)
      .join('');

    if (isFinal) {
      const completedCount = chambers.filter((_, i) => progress[i]?.completed).length;
      const parCount = chambers.filter((_, i) => progress[i]?.madePar).length;
      const zeroFallCount = chambers.filter((_, i) => progress[i]?.zeroFalls).length;
      const totalBestSec = chambers.reduce(
        (sum, _, i) => sum + (progress[i]?.bestTimeSec ?? 0),
        0,
      );
      const summaryPills = chambers
        .map((c, i) => {
          const rec = progress[i];
          return `
            <div class="victory-pill ${rec?.completed ? 'done' : ''}">
              <span class="vp-roman">${c.roman}</span>
              <span class="vp-status">${rec?.completed ? '✓' : '○'}</span>
              <span class="vp-time">${rec?.bestTimeSec ? formatTime(rec.bestTimeSec) : '—'}</span>
            </div>
          `;
        })
        .join('');

      return `
        <div class="overlay victory-overlay">
          <div class="modal-card wide victory-card menu-transition">
            <div class="menu-corner tl"></div>
            <div class="menu-corner tr"></div>
            <div class="menu-corner bl"></div>
            <div class="menu-corner br"></div>
            <div class="modal-eyebrow">Conservatory Archive Complete // Grand Dome Bloomed</div>
            ${BOTANICAL_EMBLEM_SVG}
            <h2 class="modal-title hero-title">Herbarium Restored</h2>
            <p class="modal-subtitle">
              Every pressed specimen across the sunlit glass conservatory flourishes once again.
              You mastered water parcel transport, Archimedes displacement, crumbling causeways, and spore containment.
            </p>
            ${badges ? `<div class="btn-row" style="margin: -8px 0 14px;">${badges}</div>` : ''}
            <div class="stats-grid four-stats">
              <div class="stat-box">
                <div class="stat-value">${completedCount}/${chambers.length}</div>
                <div class="stat-label">Wings Restored</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${formatTime(totalBestSec || sim.stats.elapsedSec)}</div>
                <div class="stat-label">Total Best Time</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${parCount}/${chambers.length}</div>
                <div class="stat-label">Par Badges ★</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${zeroFallCount}/${chambers.length}</div>
                <div class="stat-label">Zero-Fall Runs ✦</div>
              </div>
            </div>
            <div class="victory-summary-row">${summaryPills}</div>
            <div class="stats-grid" style="margin-top: 12px; margin-bottom: 18px;">
              <div class="stat-box">
                <div class="stat-value">${formatTime(sim.stats.elapsedSec)}</div>
                <div class="stat-label">Finale Time</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${sim.stats.parcelsPure}</div>
                <div class="stat-label">Pure Delivered</div>
              </div>
              <div class="stat-box">
                <div class="stat-value">${sim.stats.falls}</div>
                <div class="stat-label">Finale Falls</div>
              </div>
            </div>
            <div class="btn-row">
              <button class="primary-btn" id="btn-replay">Play Again (I)</button>
              <button class="ghost-btn" id="btn-restart-modal">Replay Grand Dome</button>
              <button class="ghost-btn" id="btn-menu-levels">Level Selection</button>
              <button class="ghost-btn" id="btn-title">Main Menu</button>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="overlay">
        <div class="modal-card menu-transition">
          <div class="modal-eyebrow">${isTutorial ? 'Tutorial Complete // Specimen Preserved' : `Chamber ${sim.chamber.roman} Complete`}</div>
          <h2 class="modal-title">${sim.chamber.title}</h2>
          <p class="modal-subtitle">
            ${isTutorial
              ? `${sim.presses[0]?.specimen ?? 'Fern Frond No. 4'} is fully hydrated and archived under glass. You mastered water drawing, parcel delivery, and unsealing the Brass Arch!`
              : `${sim.presses[0]?.specimen ?? 'Specimen'} hydrated and preserved. ${madePar ? 'Completed within Par Time!' : 'Advance to the next conservatory wing.'}`}
          </p>
          ${badges ? `<div class="btn-row" style="margin: -8px 0 16px;">${badges}</div>` : ''}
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
            <button class="primary-btn" id="btn-next">Next Chamber →</button>
            <button class="ghost-btn" id="btn-restart-modal">${sim.stats.falls > 0 ? 'Retry for Zero Falls' : 'Replay Chamber'}</button>
            <button class="ghost-btn" id="btn-menu-levels">Level Selection</button>
            <button class="ghost-btn" id="btn-title">Main Menu</button>
          </div>
        </div>
      </div>
    `;
  }

  return '';
}

function renderMainMenu(
  view: MenuView,
  chambers: ChamberDef[],
  selectedIdx: number,
  progress: ProgressMap,
  muted: boolean,
  musicEnabled: boolean,
  volume: number,
  musicVolume: number,
  sfxVolume: number,
): string {
  if (view === 'levels') {
    const coreChambers = chambers.slice(0, 4);
    const finaleChamber = chambers[4];
    const completedCount = chambers.filter((_, i) => progress[i]?.completed).length;
    const progressPct = Math.round((completedCount / Math.max(1, chambers.length)) * 100);

    const renderCard = (c: ChamberDef, idx: number, wide = false): string => {
      const rec = progress[idx];
      const done = Boolean(rec?.completed);
      const pips = Array.from(
        { length: 5 },
        (_, p) => `<span class="diff-pip ${p <= idx ? 'filled' : ''}"></span>`,
      ).join('');
      const tag = getChamberMeta(idx).tag;
      const stars = [
        done ? '<span class="star on" title="Completed">✓</span>' : '',
        rec?.madePar ? '<span class="star gold" title="Par Mastered">★</span>' : '',
        rec?.zeroFalls ? '<span class="star mint" title="Zero Falls">✦</span>' : '',
      ].join('');

      return `
        <button class="level-card ${wide ? 'finale-card' : ''} ${idx === selectedIdx ? 'selected' : ''} ${done ? 'completed' : ''}" data-select-level="${idx}">
          <div class="level-card-head">
            <span class="level-roman">${wide ? 'Final Wing · Chamber ' : 'Chamber '}${c.roman}</span>
            <span class="level-status ${done ? 'done' : ''}">${done ? '✓ COMPLETED' : '○ AVAILABLE'}</span>
          </div>
          <div class="level-name-row">
            <span class="level-name">${c.title}</span>
            <span class="level-tag">${tag}</span>
          </div>
          <div class="level-meta">
            <span class="diff-row" aria-label="Difficulty ${idx + 1} of 5">${pips}</span>
            <span class="level-stars">${stars}</span>
            <span class="level-par">${done && rec?.bestTimeSec !== null ? `Best ${formatTime(rec.bestTimeSec)}` : `Par ${formatTime(c.parTimeSec)}`}</span>
          </div>
        </button>
      `;
    };

    const cards = coreChambers.map((c, idx) => renderCard(c, idx, false)).join('');
    const finaleHtml = finaleChamber ? renderCard(finaleChamber, 4, true) : '';
    const selected = chambers[selectedIdx] ?? chambers[0];

    return `
      <div class="overlay menu-overlay">
        <div class="modal-card wide menu-transition">
          <div class="modal-eyebrow">Conservatory Wing Index // Progress ${completedCount}/${chambers.length}</div>
          <h2 class="menu-section-title">Level Selection</h2>
          <div class="overall-progress">
            <div class="overall-progress-fill" style="width:${progressPct}%"></div>
          </div>
          <div class="level-grid four-grid">
            ${cards}
          </div>
          ${finaleHtml}
          <p class="level-brief"><strong>Chamber ${selected.roman}:</strong> ${selected.subtitle}</p>
          <div class="btn-row">
            <button class="ghost-btn" id="btn-menu-back">← Back</button>
            <button class="ghost-btn" id="btn-level-prev" title="Previous Chamber">‹ Prev</button>
            <button class="primary-btn" id="btn-start">Play Chamber ${selected.roman}</button>
            <button class="ghost-btn" id="btn-level-next" title="Next Chamber">Next ›</button>
          </div>
        </div>
      </div>
    `;
  }

  if (view === 'instructions') {
    return `
      <div class="overlay menu-overlay">
        <div class="modal-card wide menu-transition">
          <div class="modal-eyebrow">Field Manual // Protocol Specimen Brief</div>
          <h2 class="menu-section-title">Instructions</h2>
          <div class="manual-grid">
            <div class="manual-card">
              <div class="manual-heading">Pressed-Flora Archimedes Helix</div>
              <p>Rotate botanical rotor mechanisms with <strong>E</strong> (90° per turn) until the arrow aligns with the golden rim chevron. Aligned rotors lift water parcels upward to upper cisterns and floating raft basins.</p>
            </div>
            <div class="manual-card">
              <div class="manual-heading">Water Parcel Transport</div>
              <p>Draw light (Vol 1) or heavy (Vol 2) parcels from spring cisterns. Heavier water slows your stride and lifts basins faster. Toss parcels over gaps with <strong>Q</strong>.</p>
            </div>
            <div class="manual-card">
              <div class="manual-heading">2.0s Crumbling Tiles</div>
              <p>Cracked limestone gives way strictly <strong>2.00 seconds</strong> after contact. Brass-riveted <strong>2+</strong> tiles crack only under heavy parcels.</p>
            </div>
            <div class="manual-card">
              <div class="manual-heading">Spore-Drift Containment</div>
              <p>Cross drafts between protective <strong>Glass Cloches</strong>. Purify contaminated water at charcoal <strong>Filter Basins</strong> or pull <strong>Flush Valves</strong>.</p>
            </div>
          </div>
          <div class="controls-strip">
            <span><span class="keycap">WASD / Arrows</span>Move</span>
            <span><span class="keycap">Space</span>Jump</span>
            <span><span class="keycap">E / Enter</span>Interact</span>
            <span><span class="keycap">Q / Shift</span>Toss Water</span>
            <span><span class="keycap">R</span>Restart</span>
            <span><span class="keycap">P / Esc</span>Pause</span>
            <span><span class="keycap">M</span>Mute</span>
          </div>
          <div class="btn-row">
            <button class="ghost-btn" id="btn-menu-back">← Back</button>
          </div>
        </div>
      </div>
    `;
  }

  if (view === 'sound') {
    const pct = Math.round(volume * 100);
    const musicPct = Math.round(musicVolume * 100);
    const sfxPct = Math.round(sfxVolume * 100);
    return `
      <div class="overlay menu-overlay">
        <div class="modal-card menu-transition">
          <div class="modal-eyebrow">Acoustic Array // Glasshouse Synthesis</div>
          <h2 class="menu-section-title">Sound Settings</h2>
          <div class="settings-panel">
            <div class="setting-row">
              <div>
                <div class="setting-label">Master Audio</div>
                <div class="setting-desc">Toggle all conservatory music &amp; sound effects</div>
              </div>
              <button class="toggle-btn ${muted ? 'off' : 'on'}" id="btn-sound-toggle">
                ${muted ? 'MUTED' : 'ENABLED'}
              </button>
            </div>
            <div class="setting-row">
              <div>
                <div class="setting-label">Ambient Music</div>
                <div class="setting-desc">Gentle glass-harp &amp; sunlit conservatory pad</div>
              </div>
              <button class="toggle-btn ${!musicEnabled || muted ? 'off' : 'on'}" id="btn-music-toggle">
                ${musicEnabled ? 'ON' : 'OFF'}
              </button>
            </div>
            <div class="setting-row column">
              <div class="setting-label-row">
                <span class="setting-label">Master Volume</span>
                <span class="setting-value" id="volume-readout">${muted ? '0%' : `${pct}%`}</span>
              </div>
              <input
                type="range"
                id="slider-volume"
                class="brass-slider"
                min="0"
                max="100"
                step="1"
                value="${pct}"
                aria-label="Master Volume"
              />
            </div>
            <div class="setting-row column">
              <div class="setting-label-row">
                <span class="setting-label">Music Volume</span>
                <span class="setting-value" id="music-volume-readout">${musicPct}%</span>
              </div>
              <input
                type="range"
                id="slider-music-volume"
                class="brass-slider"
                min="0"
                max="100"
                step="1"
                value="${musicPct}"
                aria-label="Music Volume"
              />
            </div>
            <div class="setting-row column">
              <div class="setting-label-row">
                <span class="setting-label">SFX Volume</span>
                <span class="setting-value" id="sfx-volume-readout">${sfxPct}%</span>
              </div>
              <input
                type="range"
                id="slider-sfx-volume"
                class="brass-slider"
                min="0"
                max="100"
                step="1"
                value="${sfxPct}"
                aria-label="SFX Volume"
              />
            </div>
            <div class="setting-row">
              <span class="setting-desc">Test conservatory resonance</span>
              <button class="ghost-btn" id="btn-sound-test">♪ Preview Chime</button>
            </div>
          </div>
          <div class="btn-row">
            <button class="ghost-btn" id="btn-menu-back">← Back</button>
          </div>
        </div>
      </div>
    `;
  }

  if (view === 'exit') {
    return `
      <div class="overlay menu-overlay dimmed">
        <div class="modal-card menu-transition">
          <div class="modal-eyebrow">Archive Sealed // Standby Mode</div>
          <h2 class="menu-section-title">Conservatory Closed</h2>
          <p class="modal-subtitle">
            All glasshouse louvers and water manifolds are resting safely in standby.
            You may close this browser tab or re-enter the menu below.
          </p>
          <div class="btn-row">
            <button class="primary-btn" id="btn-menu-back">Return to Main Menu</button>
          </div>
        </div>
      </div>
    `;
  }

  // Default Home Main Menu view.
  const selected = chambers[selectedIdx] ?? chambers[0];
  return `
    <div class="overlay menu-overlay">
      <div class="modal-card menu-home menu-transition">
        <div class="menu-corner tl"></div>
        <div class="menu-corner tr"></div>
        <div class="menu-corner bl"></div>
        <div class="menu-corner br"></div>
        <div class="modal-eyebrow">Archive Unit IV // Botanical Science Conservatory</div>
        ${BOTANICAL_EMBLEM_SVG}
        <h1 class="modal-title hero-title">Herbarium Archimedes</h1>
        <div class="brass-divider"><span>SPECIMEN PROTOCOL · V.I–V.V</span></div>
        <p class="modal-subtitle">
          Guide a pressed-flora courier across crumbling limestone tiles, elevate floating bridges
          through Archimedes displacement, and shield pure water from drifting spores.
        </p>
        <div class="menu-stack">
          <button class="primary-btn menu-btn" id="btn-start">
            Play Game <span class="btn-sub">Chamber ${selected.roman}</span>
          </button>
          <button class="ghost-btn menu-btn" id="btn-menu-levels">Level Selection</button>
          <button class="ghost-btn menu-btn" id="btn-menu-instructions">Instructions</button>
          <button class="ghost-btn menu-btn" id="btn-menu-sound">Sound Settings</button>
          <button class="ghost-btn menu-btn exit-btn" id="btn-menu-exit">Exit Conservatory</button>
        </div>
      </div>
    </div>
  `;
}
