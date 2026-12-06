/**
 * G0689: Herbarium Archimedes
 * Project Foundation — 2D HTML5 Canvas & 8-Level Puzzle Architecture
 */

'use strict';

(function () {
  /** Core logical canvas and project configuration */
  const GAME_CONFIG = Object.freeze({
    title: 'G0689: Herbarium Archimedes',
    subtitle: 'Botanical & Archimedean Puzzle Collection',
    logicalWidth: 1280,
    logicalHeight: 720,
    totalLevels: 8,
    maxDeltaSeconds: 0.05,
    palette: Object.freeze({
      background: '#101a15',
      backgroundAlt: '#16241d',
      gridLine: 'rgba(123, 154, 132, 0.09)',
      brass: '#c89f54',
      brassSoft: 'rgba(200, 159, 84, 0.28)',
      sage: '#6b9b78',
      sageSoft: 'rgba(107, 155, 120, 0.22)',
      parchment: '#efe8d8',
      mutedText: '#9fb3a5',
      slotBg: 'rgba(11, 18, 15, 0.75)'
    })
  });

  /**
   * Blueprint manifest for the 8-level puzzle structure.
   * Individual puzzle mechanics and level geometry will be populated per stage.
   */
  const LEVEL_BLUEPRINTS = Object.freeze([
    { id: 1, code: 'I',   title: 'Seed Scale',         specimen: 'Ginkgo biloba',        grid: { cols: 5, rows: 5 } },
    { id: 2, code: 'II',  title: 'Spiral Phyllotaxis', specimen: 'Helianthus annuus',    grid: { cols: 6, rows: 5 } },
    { id: 3, code: 'III', title: 'Siphon Root',        specimen: 'Nymphaea alba',        grid: { cols: 6, rows: 6 } },
    { id: 4, code: 'IV',  title: 'Archimedean Screw',  specimen: 'Vitis vinifera',       grid: { cols: 7, rows: 6 } },
    { id: 5, code: 'V',   title: 'Canopy Fulcrum',     specimen: 'Quercus robur',        grid: { cols: 7, rows: 6 } },
    { id: 6, code: 'VI',  title: 'Buoyant Spore',      specimen: 'Dryopteris filix-mas', grid: { cols: 8, rows: 6 } },
    { id: 7, code: 'VII', title: 'Solar Astrolabe',    specimen: 'Passiflora caerulea',  grid: { cols: 8, rows: 7 } },
    { id: 8, code: 'VIII',title: 'The Grand Herbarium',specimen: 'Archimedes Specimen',  grid: { cols: 9, rows: 7 } }
  ]);

  /** Central runtime state */
  const gameState = {
    initialized: false,
    phase: 'BOOT',
    canvas: null,
    ctx: null,
    container: null,
    dpr: 1,
    activeLevelIndex: 0,
    levels: [],
    elapsedTime: 0,
    lastTimestamp: 0,
    animationFrameId: null,
    pointer: {
      x: 0,
      y: 0,
      inside: false
    },
    levelSlotBounds: []
  };

  /**
   * Build mutable level state records from the 8-level blueprint manifest.
   * @returns {Array<Object>}
   */
  function createInitialLevels() {
    return LEVEL_BLUEPRINTS.map(function (blueprint, index) {
      return {
        id: blueprint.id,
        code: blueprint.code,
        title: blueprint.title,
        specimen: blueprint.specimen,
        grid: { cols: blueprint.grid.cols, rows: blueprint.grid.rows },
        unlocked: index === 0,
        completed: false,
        bestMoves: null
      };
    });
  }

  /**
   * Synchronize the canvas backing store with devicePixelRatio while
   * preserving the 1280x720 logical coordinate system.
   */
  function configureCanvasResolution() {
    if (!gameState.canvas || !gameState.ctx) {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    gameState.dpr = dpr;

    gameState.canvas.width = Math.round(GAME_CONFIG.logicalWidth * dpr);
    gameState.canvas.height = Math.round(GAME_CONFIG.logicalHeight * dpr);

    gameState.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /**
   * Map client pointer coordinates into logical 1280x720 canvas space.
   * @param {PointerEvent} event
   */
  function updatePointerPosition(event) {
    if (!gameState.canvas) {
      return;
    }

    const rect = gameState.canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    gameState.pointer.x = ((event.clientX - rect.left) / rect.width) * GAME_CONFIG.logicalWidth;
    gameState.pointer.y = ((event.clientY - rect.top) / rect.height) * GAME_CONFIG.logicalHeight;
    gameState.pointer.inside = true;
  }

  /**
   * Prepare the selected level slot (0 to 7) in the 8-level progression.
   * @param {number} levelIndex
   * @returns {boolean}
   */
  function selectLevelSlot(levelIndex) {
    if (
      typeof levelIndex !== 'number' ||
      levelIndex < 0 ||
      levelIndex >= gameState.levels.length
    ) {
      return false;
    }

    gameState.activeLevelIndex = levelIndex;
    return true;
  }

  /**
   * Register input and viewport listeners for the game foundation.
   */
  function bindEvents() {
    window.addEventListener('resize', configureCanvasResolution);

    if (gameState.canvas) {
      gameState.canvas.addEventListener('pointermove', updatePointerPosition);

      gameState.canvas.addEventListener('pointerleave', function () {
        gameState.pointer.inside = false;
      });

      gameState.canvas.addEventListener('pointerdown', function (event) {
        updatePointerPosition(event);
        handleCanvasClick(gameState.pointer.x, gameState.pointer.y);
      });
    }

    window.addEventListener('keydown', function (event) {
      if (event.key >= '1' && event.key <= String(GAME_CONFIG.totalLevels)) {
        selectLevelSlot(Number(event.key) - 1);
      } else if (event.key === 'ArrowRight') {
        selectLevelSlot((gameState.activeLevelIndex + 1) % gameState.levels.length);
      } else if (event.key === 'ArrowLeft') {
        selectLevelSlot(
          (gameState.activeLevelIndex - 1 + gameState.levels.length) % gameState.levels.length
        );
      }
    });
  }

  /**
   * Handle pointer clicks on the 8-level preview strip.
   * @param {number} x
   * @param {number} y
   */
  function handleCanvasClick(x, y) {
    for (let i = 0; i < gameState.levelSlotBounds.length; i += 1) {
      const box = gameState.levelSlotBounds[i];
      if (x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) {
        selectLevelSlot(i);
        break;
      }
    }
  }

  /**
   * Update foundation simulation state.
   * @param {number} dt - Clamped delta time in seconds
   */
  function update(dt) {
    gameState.elapsedTime += dt;
  }

  /**
   * Draw the archival blueprint background grid and brass border.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderBackdrop(ctx) {
    const w = GAME_CONFIG.logicalWidth;
    const h = GAME_CONFIG.logicalHeight;
    const palette = GAME_CONFIG.palette;

    const grad = ctx.createRadialGradient(w * 0.5, h * 0.42, 40, w * 0.5, h * 0.5, w * 0.65);
    grad.addColorStop(0, palette.backgroundAlt);
    grad.addColorStop(1, palette.background);

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle botanical drafting grid
    const step = 40;
    ctx.strokeStyle = palette.gridLine;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = step; x < w; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = step; y < h; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();

    // Inner archival border
    ctx.strokeStyle = palette.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);
  }

  /**
   * Draw an Archimedean geometric emblem in the center of the canvas.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   */
  function renderEmblem(ctx, cx, cy) {
    const palette = GAME_CONFIG.palette;
    const angle = gameState.elapsedTime * 0.25;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer brass rings
    ctx.strokeStyle = palette.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 108, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.rotate(angle);
    ctx.setLineDash([8, 10]);
    ctx.strokeStyle = palette.brass;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Stylized botanical leaf geometry
    ctx.fillStyle = palette.sageSoft;
    ctx.strokeStyle = palette.sage;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.quadraticCurveTo(38, -14, 0, 56);
    ctx.quadraticCurveTo(-38, -14, 0, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central stem
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(0, 50);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Draw a rounded rectangle path safely across all Canvas 2D implementations.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} width
   * @param {number} height
   * @param {number} radius
   */
  function traceRoundedRect(ctx, x, y, width, height, radius) {
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(x, y, width, height, radius);
      return;
    }

    const r = Math.min(radius, width / 2, height / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + r);
    ctx.lineTo(x + width, y + height - r);
    ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    ctx.lineTo(x + r, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /**
   * Draw the 8-level puzzle foundation strip at the bottom of the canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderLevelStrip(ctx) {
    const w = GAME_CONFIG.logicalWidth;
    const palette = GAME_CONFIG.palette;
    const levels = gameState.levels;

    const cardWidth = 132;
    const cardHeight = 86;
    const gap = 12;
    const totalWidth = levels.length * cardWidth + (levels.length - 1) * gap;
    const startX = (w - totalWidth) / 2;
    const startY = 564;

    gameState.levelSlotBounds = [];

    for (let i = 0; i < levels.length; i += 1) {
      const level = levels[i];
      const x = startX + i * (cardWidth + gap);
      const y = startY;
      const isSelected = i === gameState.activeLevelIndex;

      gameState.levelSlotBounds.push({ x: x, y: y, w: cardWidth, h: cardHeight });

      ctx.fillStyle = isSelected ? 'rgba(107, 155, 120, 0.16)' : palette.slotBg;
      ctx.strokeStyle = isSelected ? palette.brass : 'rgba(123, 154, 132, 0.3)';
      ctx.lineWidth = isSelected ? 2 : 1;

      ctx.beginPath();
      traceRoundedRect(ctx, x, y, cardWidth, cardHeight, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isSelected ? palette.brass : palette.mutedText;
      ctx.font = 'bold 14px Georgia, serif';
      ctx.fillText('LEVEL ' + level.code, x + cardWidth / 2, y + 26);

      ctx.fillStyle = palette.parchment;
      ctx.font = '13px Georgia, serif';
      ctx.fillText(level.title, x + cardWidth / 2, y + 49);

      ctx.fillStyle = palette.mutedText;
      ctx.font = '11px monospace';
      ctx.fillText(level.grid.cols + 'x' + level.grid.rows + ' Grid', x + cardWidth / 2, y + 70);
    }
  }

  /**
   * Render the full 2D canvas frame.
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    const w = GAME_CONFIG.logicalWidth;
    const palette = GAME_CONFIG.palette;
    const activeLevel = gameState.levels[gameState.activeLevelIndex];

    ctx.clearRect(0, 0, w, GAME_CONFIG.logicalHeight);
    renderBackdrop(ctx);

    // Header badge
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.brass;
    ctx.font = 'bold 13px monospace';
    ctx.fillText('PROJECT FOUNDATION  |  1280 x 720  |  8-LEVEL PUZZLE READY', w / 2, 72);

    // Main title
    ctx.fillStyle = palette.parchment;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(GAME_CONFIG.title, w / 2, 126);

    ctx.fillStyle = palette.mutedText;
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(GAME_CONFIG.subtitle, w / 2, 160);

    // Center botanical emblem
    renderEmblem(ctx, w / 2, 305);

    // Active level preview readout
    if (activeLevel) {
      ctx.fillStyle = palette.parchment;
      ctx.font = '20px Georgia, serif';
      ctx.fillText(
        'Selected Stage ' + activeLevel.code + ': ' + activeLevel.title,
        w / 2,
        462
      );

      ctx.fillStyle = palette.sage;
      ctx.font = 'italic 15px Georgia, serif';
      ctx.fillText(
        'Specimen: ' + activeLevel.specimen + '  •  Blueprint Grid: ' +
          activeLevel.grid.cols + ' × ' + activeLevel.grid.rows,
        w / 2,
        490
      );
    }

    ctx.fillStyle = palette.mutedText;
    ctx.font = '13px monospace';
    ctx.fillText('Click a stage card below or press keys 1–8 to inspect level slots', w / 2, 534);

    renderLevelStrip(ctx);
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
   * Basic game initialization entry point.
   * Validates DOM elements, initializes the 8-level manifest, configures canvas,
   * binds events, and starts the render loop.
   * @returns {boolean}
   */
  function initGame() {
    if (gameState.initialized) {
      return true;
    }

    const container = document.getElementById('game-container');
    const canvas = document.getElementById('game-canvas');

    if (!container || !(canvas instanceof HTMLCanvasElement)) {
      return false;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return false;
    }

    gameState.container = container;
    gameState.canvas = canvas;
    gameState.ctx = ctx;
    gameState.levels = createInitialLevels();
    gameState.phase = 'READY';
    gameState.initialized = true;

    configureCanvasResolution();
    bindEvents();
    render(ctx);

    gameState.animationFrameId = window.requestAnimationFrame(gameLoop);
    return true;
  }

  // Expose minimal read-only foundation API for inspection or future modules
  window.HerbariumArchimedes = Object.freeze({
    initGame: initGame,
    selectLevelSlot: selectLevelSlot,
    getConfig: function () {
      return GAME_CONFIG;
    },
    getStateSnapshot: function () {
      return {
        initialized: gameState.initialized,
        phase: gameState.phase,
        activeLevelIndex: gameState.activeLevelIndex,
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
