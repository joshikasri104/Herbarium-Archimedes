/**
 * G0689: Herbarium Archimedes
 * Main Game Screen — Botanical Fantasy 2D Canvas, Top HUD & 8-Level Foundation
 */

'use strict';

(function () {
  /** Logical world dimensions centered inside the responsive canvas stage */
  const GAME_CONFIG = Object.freeze({
    title: 'Herbarium Archimedes',
    projectCode: 'G0689',
    worldWidth: 1280,
    worldHeight: 620,
    totalLevels: 8,
    initialWater: 12,
    pointsPerBloom: 25,
    maxDeltaSeconds: 0.05,
    sporeCount: 28,
    palette: Object.freeze({
      abyss: '#06120c',
      canopy: '#0f281c',
      mossDark: '#132e21',
      mossTile: '#173828',
      mossHover: '#204d37',
      mossBloomed: '#1b4b34',
      brass: '#d8ad5e',
      brassDark: '#7a5d29',
      brassSoft: 'rgba(216, 173, 94, 0.34)',
      emerald: '#6fd398',
      emeraldSoft: 'rgba(111, 211, 152, 0.22)',
      aqua: '#7de4fa',
      aquaDeep: '#1d738a',
      parchment: '#f3ecda',
      sageMuted: '#9ec0aa',
      panelBg: 'rgba(8, 22, 16, 0.82)'
    })
  });

  /** 8-level puzzle progression manifest */
  const LEVEL_BLUEPRINTS = Object.freeze([
    { id: 1, code: 'I',    title: 'Seed Scale',          specimen: 'Ginkgo biloba',        grid: { cols: 5, rows: 5 }, water: 12 },
    { id: 2, code: 'II',   title: 'Spiral Phyllotaxis',  specimen: 'Helianthus annuus',    grid: { cols: 6, rows: 5 }, water: 14 },
    { id: 3, code: 'III',  title: 'Siphon Root',         specimen: 'Nymphaea alba',        grid: { cols: 6, rows: 6 }, water: 16 },
    { id: 4, code: 'IV',   title: 'Archimedean Screw',   specimen: 'Vitis vinifera',       grid: { cols: 7, rows: 6 }, water: 18 },
    { id: 5, code: 'V',    title: 'Canopy Fulcrum',      specimen: 'Quercus robur',        grid: { cols: 7, rows: 6 }, water: 18 },
    { id: 6, code: 'VI',   title: 'Buoyant Spore',       specimen: 'Dryopteris filix-mas', grid: { cols: 8, rows: 6 }, water: 20 },
    { id: 7, code: 'VII',  title: 'Solar Astrolabe',     specimen: 'Passiflora caerulea',  grid: { cols: 8, rows: 7 }, water: 22 },
    { id: 8, code: 'VIII', title: 'The Grand Herbarium', specimen: 'Archimedes Specimen',  grid: { cols: 9, rows: 7 }, water: 24 }
  ]);

  /** Central runtime state */
  const gameState = {
    initialized: false,
    phase: 'IDLE', // 'IDLE' | 'PLAYING'
    canvas: null,
    ctx: null,
    stageEl: null,
    hud: {
      levelEl: null,
      timerEl: null,
      waterEl: null,
      scoreEl: null,
      startBtn: null,
      restartBtn: null
    },
    viewport: {
      width: 1280,
      height: 620,
      dpr: 1,
      scale: 1,
      offsetX: 0,
      offsetY: 0
    },
    levels: [],
    activeLevelIndex: 0,
    elapsedSeconds: 0,
    animationTime: 0,
    waterCount: GAME_CONFIG.initialWater,
    maxWater: GAME_CONFIG.initialWater,
    score: 0,
    tiles: [],
    ripples: [],
    spores: [],
    hoveredTile: null,
    lastTimestamp: 0,
    animationFrameId: null
  };

  /**
   * Initialize the 8-level state array from LEVEL_BLUEPRINTS.
   * @returns {Array<Object>}
   */
  function createInitialLevels() {
    return LEVEL_BLUEPRINTS.map(function (bp, index) {
      return {
        id: bp.id,
        code: bp.code,
        title: bp.title,
        specimen: bp.specimen,
        grid: { cols: bp.grid.cols, rows: bp.grid.rows },
        water: bp.water,
        unlocked: index === 0,
        completed: false
      };
    });
  }

  /**
   * Create floating bioluminescent botanical spores for atmosphere.
   * @returns {Array<Object>}
   */
  function createSpores() {
    const spores = [];
    for (let i = 0; i < GAME_CONFIG.sporeCount; i += 1) {
      spores.push({
        x: Math.random() * GAME_CONFIG.worldWidth,
        y: Math.random() * GAME_CONFIG.worldHeight,
        radius: 1.4 + Math.random() * 2.4,
        speedY: 7 + Math.random() * 14,
        swayAmp: 12 + Math.random() * 18,
        swayFreq: 0.6 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        isGold: i % 3 === 0
      });
    }
    return spores;
  }

  /**
   * Build the puzzle tile grid for the active level.
   * @param {Object} level
   * @returns {Array<Object>}
   */
  function createGridTiles(level) {
    const tiles = [];
    const cols = level.grid.cols;
    const rows = level.grid.rows;
    const centerCol = Math.floor(cols / 2);
    const centerRow = Math.floor(rows / 2);

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const isSeedCore = c === centerCol && r === centerRow;
        tiles.push({
          col: c,
          row: r,
          isSeedCore: isSeedCore,
          bloomed: isSeedCore,
          bloomProgress: isSeedCore ? 1 : 0
        });
      }
    }
    return tiles;
  }

  /**
   * Compute the pixel rectangle for the central puzzle grid in logical world coordinates.
   * @param {Object} level
   * @returns {{x: number, y: number, tileSize: number, gap: number, cols: number, rows: number, width: number, height: number}}
   */
  function getGridLayout(level) {
    const cols = level.grid.cols;
    const rows = level.grid.rows;
    const gap = 10;
    const maxBoardW = 450;
    const maxBoardH = 420;
    const tileSize = Math.floor(
      Math.min(
        (maxBoardW - gap * (cols - 1)) / cols,
        (maxBoardH - gap * (rows - 1)) / rows
      )
    );
    const width = cols * tileSize + (cols - 1) * gap;
    const height = rows * tileSize + (rows - 1) * gap;

    return {
      x: (GAME_CONFIG.worldWidth - width) / 2,
      y: (GAME_CONFIG.worldHeight - height) / 2 + 6,
      tileSize: tileSize,
      gap: gap,
      cols: cols,
      rows: rows,
      width: width,
      height: height
    };
  }

  /**
   * Format elapsed seconds into MM:SS for the HUD timer.
   * @param {number} totalSeconds
   * @returns {string}
   */
  function formatTimer(totalSeconds) {
    const whole = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
  }

  /**
   * Synchronize HUD DOM readouts and button states with current gameState.
   */
  function syncHud() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const hud = gameState.hud;

    if (hud.levelEl && level) {
      hud.levelEl.textContent = String(level.id);
    }
    if (hud.timerEl) {
      hud.timerEl.textContent = formatTimer(gameState.elapsedSeconds);
    }
    if (hud.waterEl) {
      hud.waterEl.textContent = String(gameState.waterCount);
    }
    if (hud.scoreEl) {
      hud.scoreEl.textContent = String(gameState.score);
    }
    if (hud.startBtn) {
      hud.startBtn.disabled = gameState.phase === 'PLAYING';
    }
  }

  /**
   * Reset Level 1 state and return to ready/idle state.
   */
  function resetLevelState() {
    const level = gameState.levels[gameState.activeLevelIndex];
    gameState.phase = 'IDLE';
    gameState.elapsedSeconds = 0;
    gameState.waterCount = level ? level.water : GAME_CONFIG.initialWater;
    gameState.maxWater = gameState.waterCount;
    gameState.score = 0;
    gameState.tiles = level ? createGridTiles(level) : [];
    gameState.ripples = [];
    gameState.hoveredTile = null;
    syncHud();
  }

  /**
   * Start gameplay for the active level.
   */
  function startGame() {
    if (gameState.phase === 'PLAYING') {
      return;
    }
    gameState.phase = 'PLAYING';
    syncHud();
    if (gameState.canvas && typeof gameState.canvas.focus === 'function') {
      gameState.canvas.focus();
    }
  }

  /**
   * Restart the current level to its clean initial state.
   */
  function restartGame() {
    resetLevelState();
  }

  /**
   * Resize the canvas backing buffer to match the stage element and DPR,
   * then calculate uniform scaling for the 1280x620 logical world.
   */
  function configureCanvasResolution() {
    if (!gameState.canvas || !gameState.ctx) {
      return;
    }

    const rectSource = gameState.stageEl || gameState.canvas;
    const rect = rectSource.getBoundingClientRect();
    const cssWidth = Math.max(1, rect.width || GAME_CONFIG.worldWidth);
    const cssHeight = Math.max(1, rect.height || GAME_CONFIG.worldHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    gameState.canvas.width = Math.round(cssWidth * dpr);
    gameState.canvas.height = Math.round(cssHeight * dpr);

    const scale = Math.min(
      cssWidth / GAME_CONFIG.worldWidth,
      cssHeight / GAME_CONFIG.worldHeight
    );
    const offsetX = (cssWidth - GAME_CONFIG.worldWidth * scale) / 2;
    const offsetY = (cssHeight - GAME_CONFIG.worldHeight * scale) / 2;

    gameState.viewport = {
      width: cssWidth,
      height: cssHeight,
      dpr: dpr,
      scale: scale,
      offsetX: offsetX,
      offsetY: offsetY
    };

    gameState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Convert a pointer event into logical 1280x620 world coordinates.
   * @param {PointerEvent} event
   * @returns {{x: number, y: number}|null}
   */
  function clientToWorld(event) {
    if (!gameState.canvas) {
      return null;
    }
    const rect = gameState.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return null;
    }

    const cssX = event.clientX - rect.left;
    const cssY = event.clientY - rect.top;
    const vp = gameState.viewport;

    return {
      x: (cssX - vp.offsetX) / vp.scale,
      y: (cssY - vp.offsetY) / vp.scale
    };
  }

  /**
   * Find which tile (if any) lies at the given world coordinate.
   * @param {number} wx
   * @param {number} wy
   * @returns {Object|null}
   */
  function findTileAt(wx, wy) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level) {
      return null;
    }

    const layout = getGridLayout(level);
    for (let i = 0; i < gameState.tiles.length; i += 1) {
      const tile = gameState.tiles[i];
      const tx = layout.x + tile.col * (layout.tileSize + layout.gap);
      const ty = layout.y + tile.row * (layout.tileSize + layout.gap);
      if (wx >= tx && wx <= tx + layout.tileSize && wy >= ty && wy <= ty + layout.tileSize) {
        return tile;
      }
    }
    return null;
  }

  /**
   * Irrigate an unbloomed tile when playing to preview live botanical interactivity.
   * @param {Object} tile
   */
  function activateTile(tile) {
    if (!tile || tile.bloomed || gameState.phase !== 'PLAYING' || gameState.waterCount <= 0) {
      return;
    }

    const level = gameState.levels[gameState.activeLevelIndex];
    const layout = getGridLayout(level);
    const cx = layout.x + tile.col * (layout.tileSize + layout.gap) + layout.tileSize / 2;
    const cy = layout.y + tile.row * (layout.tileSize + layout.gap) + layout.tileSize / 2;

    tile.bloomed = true;
    gameState.waterCount -= 1;
    gameState.score += GAME_CONFIG.pointsPerBloom;
    gameState.ripples.push({ x: cx, y: cy, radius: 6, alpha: 0.9 });
    syncHud();
  }

  /**
   * Attach DOM, canvas, and resize listeners.
   */
  function bindEvents() {
    window.addEventListener('resize', configureCanvasResolution);

    if (typeof window.ResizeObserver === 'function' && gameState.stageEl) {
      const observer = new window.ResizeObserver(configureCanvasResolution);
      observer.observe(gameState.stageEl);
    }

    if (gameState.hud.startBtn) {
      gameState.hud.startBtn.addEventListener('click', startGame);
    }

    if (gameState.hud.restartBtn) {
      gameState.hud.restartBtn.addEventListener('click', restartGame);
    }

    if (gameState.canvas) {
      gameState.canvas.addEventListener('pointermove', function (event) {
        const pt = clientToWorld(event);
        gameState.hoveredTile = pt ? findTileAt(pt.x, pt.y) : null;
      });

      gameState.canvas.addEventListener('pointerleave', function () {
        gameState.hoveredTile = null;
      });

      gameState.canvas.addEventListener('pointerdown', function (event) {
        const pt = clientToWorld(event);
        if (!pt) {
          return;
        }
        const tile = findTileAt(pt.x, pt.y);
        activateTile(tile);
      });
    }
  }

  /**
   * Update timer, particle drift, tile bloom animations, and water ripples.
   * @param {number} dt
   */
  function update(dt) {
    gameState.animationTime += dt;

    if (gameState.phase === 'PLAYING') {
      const prevWhole = Math.floor(gameState.elapsedSeconds);
      gameState.elapsedSeconds += dt;
      if (Math.floor(gameState.elapsedSeconds) !== prevWhole) {
        syncHud();
      }
    }

    // Drift spores gently upward
    for (let i = 0; i < gameState.spores.length; i += 1) {
      const sp = gameState.spores[i];
      sp.y -= sp.speedY * dt;
      if (sp.y < -12) {
        sp.y = GAME_CONFIG.worldHeight + 12;
        sp.x = Math.random() * GAME_CONFIG.worldWidth;
      }
    }

    // Smoothly animate bloomed tiles
    for (let i = 0; i < gameState.tiles.length; i += 1) {
      const tile = gameState.tiles[i];
      if (tile.bloomed && tile.bloomProgress < 1) {
        tile.bloomProgress = Math.min(1, tile.bloomProgress + dt * 3.5);
      }
    }

    // Expand water ripples
    for (let i = gameState.ripples.length - 1; i >= 0; i -= 1) {
      const rp = gameState.ripples[i];
      rp.radius += dt * 95;
      rp.alpha -= dt * 1.45;
      if (rp.alpha <= 0) {
        gameState.ripples.splice(i, 1);
      }
    }
  }

  /**
   * Trace a rounded rectangle path safely across all Canvas 2D engines.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} w
   * @param {number} h
   * @param {number} r
   */
  function traceRoundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, w, h, r);
      return;
    }

    const rad = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  /**
   * Render full-bleed conservatory backdrop across the entire canvas stage.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} viewW
   * @param {number} viewH
   */
  function renderFullBackdrop(ctx, viewW, viewH) {
    const pal = GAME_CONFIG.palette;
    const bgGrad = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.35,
      40,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.72
    );
    bgGrad.addColorStop(0, pal.canopy);
    bgGrad.addColorStop(0.65, '#091b13');
    bgGrad.addColorStop(1, pal.abyss);

    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Subtle slanting conservatory sunbeams
    ctx.save();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(viewW * 0.18, 0);
    ctx.lineTo(viewW * 0.34, 0);
    ctx.lineTo(viewW * 0.58, viewH);
    ctx.lineTo(viewW * 0.38, viewH);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.brass;
    ctx.beginPath();
    ctx.moveTo(viewW * 0.64, 0);
    ctx.lineTo(viewW * 0.76, 0);
    ctx.lineTo(viewW * 0.94, viewH);
    ctx.lineTo(viewW * 0.78, viewH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /**
   * Render greenhouse archway framing and drifting bioluminescent spores.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderConservatoryDecor(ctx) {
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    // Greenhouse gothic arch silhouettes
    ctx.save();
    ctx.strokeStyle = 'rgba(111, 211, 152, 0.08)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const archW = 340 + i * 260;
      const x = (w - archW) / 2;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, archW / 2, Math.PI, 0);
      ctx.moveTo(x, h * 0.42);
      ctx.lineTo(x, h - 22);
      ctx.moveTo(x + archW, h * 0.42);
      ctx.lineTo(x + archW, h - 22);
      ctx.stroke();
    }

    // Outer gilded world border
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, 18, 16, w - 36, h - 32, 14);
    ctx.stroke();

    // Floating spores
    for (let i = 0; i < gameState.spores.length; i += 1) {
      const sp = gameState.spores[i];
      const swayX = Math.sin(gameState.animationTime * sp.swayFreq + sp.phase) * sp.swayAmp;
      const px = sp.x + swayX;
      const py = sp.y;
      const pulse = 0.45 + 0.35 * Math.sin(gameState.animationTime * 2 + sp.phase);

      ctx.globalAlpha = pulse;
      ctx.fillStyle = sp.isGold ? pal.brass : pal.emerald;
      ctx.beginPath();
      ctx.arc(px, py, sp.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Render the left-hand Archimedes Hydro-Vessel displaying live water reserve.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderHydroVessel(ctx) {
    const pal = GAME_CONFIG.palette;
    const x = 68;
    const y = 92;
    const w = 240;
    const h = 436;

    ctx.save();
    // Panel frame
    ctx.fillStyle = pal.panelBg;
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.brass;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText('HYDRO-VESSEL', x + w / 2, y + 34);

    ctx.fillStyle = pal.sageMuted;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Archimedes Reservoir', x + w / 2, y + 54);

    // Glass cistern cylinder
    const tubeX = x + 78;
    const tubeY = y + 84;
    const tubeW = 84;
    const tubeH = 250;
    const fillRatio = gameState.maxWater > 0 ? gameState.waterCount / gameState.maxWater : 0;

    ctx.fillStyle = 'rgba(5, 16, 12, 0.9)';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, tubeX, tubeY, tubeW, tubeH, 24);
    ctx.fill();
    ctx.stroke();

    // Animated water column clipped inside vessel
    if (fillRatio > 0) {
      ctx.save();
      ctx.beginPath();
      traceRoundedRect(ctx, tubeX + 4, tubeY + 4, tubeW - 8, tubeH - 8, 20);
      ctx.clip();

      const waterTop = tubeY + tubeH - (tubeH - 12) * fillRatio;
      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, tubeY + tubeH);
      waterGrad.addColorStop(0, pal.aqua);
      waterGrad.addColorStop(1, pal.aquaDeep);

      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.moveTo(tubeX, tubeY + tubeH);
      for (let wx = tubeX; wx <= tubeX + tubeW; wx += 6) {
        const wave = Math.sin(wx * 0.08 + gameState.animationTime * 2.8) * 3.5;
        ctx.lineTo(wx, waterTop + wave);
      }
      ctx.lineTo(tubeX + tubeW, tubeY + tubeH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Brass graduation marks
    ctx.strokeStyle = 'rgba(216, 173, 94, 0.45)';
    ctx.lineWidth = 1;
    for (let step = 1; step <= 5; step += 1) {
      const markY = tubeY + (tubeH / 6) * step;
      ctx.beginPath();
      ctx.moveTo(tubeX + 10, markY);
      ctx.lineTo(tubeX + 26, markY);
      ctx.stroke();
    }

    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
    ctx.fillText(String(gameState.waterCount) + ' / ' + String(gameState.maxWater), x + w / 2, y + 378);

    ctx.fillStyle = pal.sageMuted;
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText('AVAILABLE WATER DROPS', x + w / 2, y + 402);

    ctx.restore();
  }

  /**
   * Render a stylized botanical sprout inside a bloomed tile.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} size
   * @param {number} progress
   * @param {boolean} isSeedCore
   */
  function renderBotanicalGlyph(ctx, cx, cy, size, progress, isSeedCore) {
    const pal = GAME_CONFIG.palette;
    const scale = 0.35 + 0.65 * progress;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    if (isSeedCore) {
      // Gilded Archimedes center core
      ctx.strokeStyle = pal.brass;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.27, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(216, 173, 94, 0.22)';
      ctx.fill();
    }

    // Twin fantasy leaves
    ctx.fillStyle = isSeedCore ? 'rgba(242, 207, 131, 0.45)' : 'rgba(111, 211, 152, 0.4)';
    ctx.strokeStyle = isSeedCore ? pal.brass : pal.emerald;
    ctx.lineWidth = 1.75;

    ctx.beginPath();
    ctx.moveTo(0, size * 0.2);
    ctx.quadraticCurveTo(-size * 0.24, -size * 0.02, -size * 0.14, -size * 0.2);
    ctx.quadraticCurveTo(0, -size * 0.12, 0, size * 0.2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, size * 0.2);
    ctx.quadraticCurveTo(size * 0.24, -size * 0.02, size * 0.14, -size * 0.2);
    ctx.quadraticCurveTo(0, -size * 0.12, 0, size * 0.2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Render the central 2D puzzle board for Level 1.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderCentralBoard(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level) {
      return;
    }

    const pal = GAME_CONFIG.palette;
    const layout = getGridLayout(level);
    const framePad = 24;

    ctx.save();

    // Stone & brass board pedestal
    ctx.fillStyle = 'rgba(8, 22, 16, 0.9)';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(
      ctx,
      layout.x - framePad,
      layout.y - framePad,
      layout.width + framePad * 2,
      layout.height + framePad * 2,
      18
    );
    ctx.fill();
    ctx.stroke();

    // Inner filigree ring
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1;
    ctx.beginPath();
    traceRoundedRect(
      ctx,
      layout.x - framePad + 7,
      layout.y - framePad + 7,
      layout.width + (framePad - 7) * 2,
      layout.height + (framePad - 7) * 2,
      13
    );
    ctx.stroke();

    // Board header banner
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(
      'Level ' + level.id + ': ' + level.title,
      GAME_CONFIG.worldWidth / 2,
      layout.y - 44
    );

    // Individual botanical puzzle tiles
    for (let i = 0; i < gameState.tiles.length; i += 1) {
      const tile = gameState.tiles[i];
      const tx = layout.x + tile.col * (layout.tileSize + layout.gap);
      const ty = layout.y + tile.row * (layout.tileSize + layout.gap);
      const isHovered =
        gameState.phase === 'PLAYING' &&
        gameState.hoveredTile === tile &&
        !tile.bloomed &&
        gameState.waterCount > 0;

      ctx.fillStyle = tile.bloomed
        ? pal.mossBloomed
        : isHovered
          ? pal.mossHover
          : pal.mossTile;

      ctx.strokeStyle = tile.isSeedCore
        ? pal.brass
        : isHovered
          ? pal.brass
          : tile.bloomed
            ? pal.emerald
            : 'rgba(111, 211, 152, 0.25)';

      ctx.lineWidth = isHovered || tile.isSeedCore ? 2 : 1.25;

      ctx.beginPath();
      traceRoundedRect(ctx, tx, ty, layout.tileSize, layout.tileSize, 10);
      ctx.fill();
      ctx.stroke();

      // Subtle carved stone bevel
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      traceRoundedRect(ctx, tx + 4, ty + 4, layout.tileSize - 8, layout.tileSize - 8, 7);
      ctx.stroke();

      if (tile.bloomed) {
        renderBotanicalGlyph(
          ctx,
          tx + layout.tileSize / 2,
          ty + layout.tileSize / 2,
          layout.tileSize,
          tile.bloomProgress,
          tile.isSeedCore
        );
      } else {
        // Subtle dormant seed dot
        ctx.fillStyle = 'rgba(158, 192, 170, 0.22)';
        ctx.beginPath();
        ctx.arc(tx + layout.tileSize / 2, ty + layout.tileSize / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Water ripple effects
    for (let i = 0; i < gameState.ripples.length; i += 1) {
      const rp = gameState.ripples[i];
      ctx.strokeStyle = pal.aqua;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  /**
   * Render the right-hand Botanical Specimen Plaque.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderSpecimenPlaque(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    const pal = GAME_CONFIG.palette;
    const x = 972;
    const y = 92;
    const w = 240;
    const h = 436;

    ctx.save();
    ctx.fillStyle = pal.panelBg;
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.brass;
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.fillText('SPECIMEN LEDGER', x + w / 2, y + 34);

    if (level) {
      ctx.fillStyle = pal.parchment;
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText('Stage ' + level.code, x + w / 2, y + 74);

      ctx.fillStyle = pal.emerald;
      ctx.font = 'italic 16px Georgia, serif';
      ctx.fillText(level.specimen, x + w / 2, y + 102);

      // Decorative botanical emblem inside plaque
      renderBotanicalGlyph(ctx, x + w / 2, y + 190, 128, 1, true);

      ctx.fillStyle = pal.sageMuted;
      ctx.font = '13px "Trebuchet MS", sans-serif';
      ctx.fillText(
        'Grid: ' + level.grid.cols + ' × ' + level.grid.rows + ' Stone Sanctuary',
        x + w / 2,
        y + 278
      );
      ctx.fillText(
        'Progress: Level ' + level.id + ' of ' + GAME_CONFIG.totalLevels,
        x + w / 2,
        y + 302
      );
    }

    // Status banner inside plaque
    ctx.fillStyle = 'rgba(15, 38, 28, 0.9)';
    ctx.strokeStyle = gameState.phase === 'PLAYING' ? pal.emerald : pal.brassSoft;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    traceRoundedRect(ctx, x + 20, y + 334, w - 40, 74, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = gameState.phase === 'PLAYING' ? pal.emerald : pal.brass;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    const statusHeading =
      gameState.phase === 'PLAYING'
        ? gameState.waterCount > 0
          ? 'CONSERVATORY ACTIVE'
          : 'RESERVOIR DEPLETED'
        : 'AWAITING COMMAND';
    ctx.fillText(statusHeading, x + w / 2, y + 362);

    ctx.fillStyle = pal.parchment;
    ctx.font = '12px Georgia, serif';
    const statusNote =
      gameState.phase === 'PLAYING'
        ? gameState.waterCount > 0
          ? 'Click tiles to nourish flora'
          : 'Press Restart to refill water'
        : 'Press Start Game to begin';
    ctx.fillText(statusNote, x + w / 2, y + 386);

    ctx.restore();
  }

  /**
   * Render a subtle idle prompt pill below the central board before Start Game is clicked.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderFooterPrompt(ctx) {
    const pal = GAME_CONFIG.palette;
    const w = GAME_CONFIG.worldWidth;
    const promptY = 564;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = gameState.phase === 'IDLE' ? pal.brass : pal.sageMuted;
    ctx.font = '13px "Trebuchet MS", sans-serif';

    const message =
      gameState.phase === 'IDLE'
        ? 'Press "Start Game" in the top bar to awaken Level 1 • Use "Restart" anytime to reset'
        : 'Level 1 Active • Tap mossy tiles to channel water and earn botanical score';

    ctx.fillText(message, w / 2, promptY);
    ctx.restore();
  }

  /**
   * Render one complete frame of the botanical fantasy main game screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    const vp = gameState.viewport;

    ctx.save();
    ctx.setTransform(vp.dpr, 0, 0, vp.dpr, 0, 0);
    ctx.clearRect(0, 0, vp.width, vp.height);

    // Paint edge-to-edge conservatory backdrop
    renderFullBackdrop(ctx, vp.width, vp.height);

    // Transform into centered 1280x620 logical world
    ctx.translate(vp.offsetX, vp.offsetY);
    ctx.scale(vp.scale, vp.scale);

    renderConservatoryDecor(ctx);
    renderHydroVessel(ctx);
    renderCentralBoard(ctx);
    renderSpecimenPlaque(ctx);
    renderFooterPrompt(ctx);

    ctx.restore();
  }

  /**
   * Main requestAnimationFrame loop.
   * @param {number} timestamp
   */
  function gameLoop(timestamp) {
    if (!gameState.lastTimestamp) {
      gameState.lastTimestamp = timestamp;
    }

    const rawDelta = (timestamp - gameState.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDelta, 0), GAME_CONFIG.maxDeltaSeconds);
    gameState.lastTimestamp = timestamp;

    update(dt);
    render(gameState.ctx);

    gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
  }

  /**
   * Initialize the main game screen, HUD bindings, canvas sizing, and render loop.
   * @returns {boolean}
   */
  function initGame() {
    if (gameState.initialized) {
      return true;
    }

    const canvas = document.getElementById('game-canvas');
    if (!(canvas instanceof HTMLCanvasElement)) {
      return false;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return false;
    }

    gameState.canvas = canvas;
    gameState.ctx = ctx;
    gameState.stageEl = document.getElementById('canvas-stage');
    gameState.hud = {
      levelEl: document.getElementById('hud-level'),
      timerEl: document.getElementById('hud-timer'),
      waterEl: document.getElementById('hud-water'),
      scoreEl: document.getElementById('hud-score'),
      startBtn: document.getElementById('btn-start'),
      restartBtn: document.getElementById('btn-restart')
    };

    gameState.levels = createInitialLevels();
    gameState.spores = createSpores();
    gameState.initialized = true;

    resetLevelState();
    configureCanvasResolution();
    bindEvents();
    render(ctx);

    gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
    return true;
  }

  // Expose read-only runtime API for testing and future level modules
  window.HerbariumArchimedes = Object.freeze({
    initGame: initGame,
    startGame: startGame,
    restartGame: restartGame,
    getStateSnapshot: function () {
      const level = gameState.levels[gameState.activeLevelIndex];
      return {
        initialized: gameState.initialized,
        phase: gameState.phase,
        level: level ? level.id : 1,
        timer: formatTimer(gameState.elapsedSeconds),
        waterCount: gameState.waterCount,
        score: gameState.score,
        totalLevels: gameState.levels.length
      };
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
})();
