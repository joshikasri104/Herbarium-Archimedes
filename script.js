/**
 * G0689: Herbarium Archimedes
 * Main Game Screen — Botanical Fantasy Glass Conservatory (3-Layer 2D Art)
 * Preserves HUD, Start/Restart controls, and 8-Level Puzzle Architecture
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
    sporeCount: 44,
    maxParticles: 96,
    palette: Object.freeze({
      abyss: '#06120c',
      skyTop: '#0d261d',
      skyMid: '#184231',
      skyMist: '#2b6149',
      glassPane: 'rgba(155, 224, 198, 0.075)',
      glassHighlight: 'rgba(218, 248, 236, 0.13)',
      ironFrame: '#1b352a',
      ironHighlight: '#365e4c',
      stoneTop: '#2b4236',
      stoneFace: '#1a2c23',
      stoneDark: '#101d17',
      stoneEdge: '#476857',
      mossDark: '#132e21',
      mossMid: '#24583c',
      mossBright: '#479464',
      mossTile: '#173828',
      mossHover: '#204d37',
      mossBloomed: '#1b4b34',
      brass: '#d8ad5e',
      brassBright: '#f2cf83',
      brassDark: '#7a5d29',
      brassSoft: 'rgba(216, 173, 94, 0.36)',
      emerald: '#6fd398',
      emeraldSoft: 'rgba(111, 211, 152, 0.22)',
      aqua: '#7de4fa',
      aquaMid: '#37a4bd',
      aquaDeep: '#165a6e',
      parchment: '#f3ecda',
      sageMuted: '#9ec0aa',
      blossomGold: '#f2c66d',
      blossomCoral: '#e4897b',
      blossomBlue: '#89d4f5',
      panelBg: 'rgba(8, 22, 16, 0.86)'
    })
  });

  /** 8-level puzzle progression manifest */
  const LEVEL_BLUEPRINTS = Object.freeze([
    {
      id: 1,
      code: 'I',
      title: 'The First Lift',
      specimen: 'Ginkgo biloba',
      difficulty: 'Easy',
      isTutorial: true,
      grid: { cols: 5, rows: 5 },
      water: 1,
      maxParcels: 1,
      timeLimit: 0,
      cisternIds: ['cistern-funnel'],
      cisternTargets: { 'cistern-funnel': 1 },
      splitLanes: false,
      enableUnstableTiles: false,
      enableSporeHazards: false,
      hazardsSummary: 'Stable • Tutorial',
      previewDescription: 'Learn Archimedes wheel rotation in a calm sunlit glasshouse and lift one pure water parcel into the upper cistern.',
      completionMessage: 'Tutorial complete! You mastered Archimedes wheel rotation and lifted the water parcel into the upper cistern.',
      failureObjectiveMessage: 'The tutorial cistern objective was not completed.',
      previewTheme: { skyTop: '#0d2b20', skyBottom: '#1c4d39', accent: '#6fd398', motif: 'tutorial' }
    },
    {
      id: 2,
      code: 'II',
      title: 'Split Conservatory',
      specimen: 'Helianthus annuus',
      difficulty: 'Easy to Medium',
      isTutorial: false,
      grid: { cols: 6, rows: 5 },
      water: 4,
      maxParcels: 4,
      timeLimit: 120,
      cisternIds: ['cistern-funnel', 'left-siphon'],
      cisternTargets: { 'cistern-funnel': 2, 'left-siphon': 2 },
      splitLanes: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: '2s Tiles • Spores',
      previewDescription: 'Coordinate twin West & East water lanes before the timer expires while crossing 2-second unstable tiles and spore cycles.',
      completionMessage: 'Split Conservatory balanced! Both the West Siphon and East Cistern were filled in time.',
      failureObjectiveMessage: 'Failed Objective: Both West and East conservatory cisterns were not filled before time ran out.',
      previewTheme: { skyTop: '#102920', skyBottom: '#23523d', accent: '#f2cf83', motif: 'split' },
      sporeConfig: {
        calmDuration: 5.5,
        warningDuration: 2.2,
        activeDuration: 4.5,
        exposureRate: 24
      }
    },
    {
      id: 3,
      code: 'III',
      title: 'Spore Garden',
      specimen: 'Nymphaea alba',
      difficulty: 'Medium',
      isTutorial: false,
      grid: { cols: 6, rows: 6 },
      water: 2,
      maxParcels: 2,
      timeLimit: 135,
      cisternIds: ['cistern-funnel', 'left-siphon'],
      cisternTargets: { 'cistern-funnel': 1, 'left-siphon': 1 },
      splitLanes: true,
      denseGarden: true,
      extraSafePlatforms: true,
      rotatingHazards: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: 'Moving Spores • Gates',
      previewDescription: 'Weave between drifting spore clouds, rotating sluice gates, and sanctuary canopies inside a dense mist-filled conservatory.',
      completionMessage: 'Spore Garden purified! Every water parcel passed safely through rotating sluice gates and drifting spores.',
      failureObjectiveMessage: 'Failed Objective: The Spore Garden cisterns remained incomplete before the conservatory sealed.',
      previewTheme: { skyTop: '#161b2f', skyBottom: '#1f4438', accent: '#c985ff', motif: 'spores' },
      sporeConfig: {
        calmDuration: 2.0,
        warningDuration: 1.8,
        activeDuration: 7.5,
        exposureRate: 42
      }
    },
    {
      id: 4,
      code: 'IV',
      title: 'The Broken Aqueduct',
      specimen: 'Vitis vinifera',
      difficulty: 'Medium to Hard',
      isTutorial: false,
      grid: { cols: 7, rows: 6 },
      water: 3,
      maxParcels: 3,
      timeLimit: 150,
      cisternIds: ['aqueduct-west', 'cistern-funnel', 'aqueduct-east'],
      cisternTargets: { 'aqueduct-west': 1, 'cistern-funnel': 1, 'aqueduct-east': 1 },
      splitLanes: false,
      aqueductMode: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: '3-Step Order • Bridges',
      previewDescription: 'Traverse fractured masonry spans and temporary spirit bridges while activating three Archimedes mechanisms in strict order.',
      completionMessage: 'The Broken Aqueduct flows anew! All three ordered mechanisms repaired the span and filled every basin.',
      failureObjectiveMessage: 'Failed Objective: The three sequential aqueduct mechanisms and basins were not completed in time.',
      previewTheme: { skyTop: '#192229', skyBottom: '#2d4542', accent: '#e4a26b', motif: 'aqueduct' },
      sporeConfig: {
        calmDuration: 1.5,
        warningDuration: 1.4,
        activeDuration: 8.0,
        exposureRate: 50
      }
    },
    {
      id: 5,
      code: 'V',
      title: 'Frozen Herbarium',
      specimen: 'Quercus robur',
      difficulty: 'Hard',
      isTutorial: false,
      grid: { cols: 7, rows: 6 },
      water: 4,
      maxParcels: 4,
      timeLimit: 135,
      cisternIds: ['ice-west-cistern', 'ice-east-cistern'],
      cisternTargets: { 'ice-west-cistern': 2, 'ice-east-cistern': 2 },
      splitLanes: false,
      aqueductMode: false,
      frozenMode: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: 'Ice Friction • Frost Wheels',
      previewDescription: 'Master slippery glacier platforms, shatter frosted Archimedes mechanisms, and fill twin cisterns under brisk spore waves.',
      completionMessage: 'Frozen Herbarium thawed! Both ice-sealed wheels broke free and replenished the glacial cisterns.',
      failureObjectiveMessage: 'Failed Objective: The frostbound mechanisms and glacial cistern targets froze over before completion.',
      previewTheme: { skyTop: '#0d2233', skyBottom: '#1c4d66', accent: '#8be6ff', motif: 'frozen' },
      sporeConfig: {
        calmDuration: 1.1,
        warningDuration: 1.0,
        activeDuration: 8.5,
        exposureRate: 60
      }
    },
    {
      id: 6,
      code: 'VI',
      title: 'The Hidden Greenhouse',
      specimen: 'Dryopteris filix-mas',
      difficulty: 'Hard',
      isTutorial: false,
      grid: { cols: 8, rows: 6 },
      water: 4,
      maxParcels: 4,
      timeLimit: 165,
      cisternIds: ['hidden-west-cistern', 'cistern-funnel', 'hidden-east-cistern'],
      cisternTargets: { 'hidden-west-cistern': 1, 'cistern-funnel': 2, 'hidden-east-cistern': 1 },
      splitLanes: false,
      aqueductMode: false,
      frozenMode: false,
      hiddenMode: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: 'Runes • Doors • Lifts',
      previewDescription: 'Uncover concealed alcoves, trigger glowing rune switches to part vault doors, and unlock hidden Archimedes wheels.',
      completionMessage: 'The Hidden Greenhouse uncovered! Every secret vault unsealed and all three annex cisterns filled.',
      failureObjectiveMessage: 'Failed Objective: Hidden vault doors and secret cisterns remained incomplete when time expired.',
      previewTheme: { skyTop: '#0b1824', skyBottom: '#183834', accent: '#62e0b6', motif: 'hidden' },
      sporeConfig: {
        calmDuration: 1.2,
        warningDuration: 1.2,
        activeDuration: 8.5,
        exposureRate: 58
      }
    },
    {
      id: 7,
      code: 'VII',
      title: 'The Ancient Root System',
      specimen: 'Passiflora caerulea',
      difficulty: 'Very Hard',
      isTutorial: false,
      grid: { cols: 8, rows: 7 },
      water: 4,
      maxParcels: 4,
      timeLimit: 180,
      cisternIds: ['root-west-cistern', 'cistern-funnel', 'root-east-cistern'],
      cisternTargets: { 'root-west-cistern': 1, 'cistern-funnel': 2, 'root-east-cistern': 1 },
      splitLanes: false,
      aqueductMode: false,
      frozenMode: false,
      hiddenMode: false,
      rootMode: true,
      grandMode: false,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: 'Coupled Roots • Orbits',
      previewDescription: 'Descend beneath the conservatory to align sympathetically coupled root gears amid orbital and figure-8 spore streams.',
      completionMessage: 'The Ancient Root System harmonized! All coupled root gears aligned and nourished the subterranean cisterns.',
      failureObjectiveMessage: 'Failed Objective: The coupled subterranean root mechanisms were not harmonized before time ran out.',
      previewTheme: { skyTop: '#1a120c', skyBottom: '#2d2417', accent: '#d8ad5e', motif: 'roots' },
      sporeConfig: {
        calmDuration: 1.0,
        warningDuration: 1.1,
        activeDuration: 8.8,
        exposureRate: 62
      }
    },
    {
      id: 8,
      code: 'VIII',
      title: 'The Grand Herbarium',
      specimen: 'Archimedes Specimen',
      difficulty: 'Final Challenge',
      isTutorial: false,
      grid: { cols: 9, rows: 7 },
      water: 4,
      maxParcels: 4,
      timeLimit: 210,
      cisternIds: ['grand-cistern-1', 'grand-cistern-2', 'grand-cistern-3', 'grand-cistern-4'],
      cisternTargets: { 'grand-cistern-1': 1, 'grand-cistern-2': 1, 'grand-cistern-3': 1, 'grand-cistern-4': 1 },
      splitLanes: false,
      aqueductMode: false,
      frozenMode: false,
      hiddenMode: false,
      rootMode: false,
      grandMode: true,
      enableUnstableTiles: true,
      enableSporeHazards: true,
      hazardsSummary: '2-Stage • 4 Wheels',
      previewDescription: 'Harmonize all four interconnected Imperial Dome wheels across a multi-stage finale to awaken the Tree of Life.',
      completionMessage: 'Grand Herbarium restored! All four interconnected Imperial Cisterns bloom beneath the awakened Tree of Life.',
      failureObjectiveMessage: 'Failed Objective: The multi-stage Imperial Dome restoration was not finished in time.',
      previewTheme: { skyTop: '#0d2219', skyBottom: '#244b33', accent: '#f2cf83', motif: 'grand' },
      sporeConfig: {
        calmDuration: 1.0,
        warningDuration: 1.0,
        activeDuration: 9.0,
        exposureRate: 64
      }
    }
  ]);

  /** Static conservatory botanical and mechanical prop layout */
  const CONSERVATORY_PROPS = Object.freeze({
    hangingVines: [
      { x: 46,  y: 18, length: 165, sway: 5,  phase: 0.2, leaves: 7, flowerColor: '#f2c66d' },
      { x: 118, y: 18, length: 112, sway: 4,  phase: 1.4, leaves: 5, flowerColor: '#89d4f5' },
      { x: 356, y: 18, length: 92,  sway: 3,  phase: 2.3, leaves: 4, flowerColor: '#f2c66d' },
      { x: 924, y: 18, length: 96,  sway: 3,  phase: 0.9, leaves: 4, flowerColor: '#e4897b' },
      { x: 1162, y: 18, length: 118, sway: 4, phase: 2.0, leaves: 5, flowerColor: '#89d4f5' },
      { x: 1234, y: 18, length: 170, sway: 5, phase: 3.1, leaves: 7, flowerColor: '#f2c66d' }
    ],
    midgroundPlants: [
      // Left terrace cluster beside Hydro-Vessel
      { type: 'fern', x: 38,  y: 506, angle: -0.58, scale: 1.05, tone: '#2d6b47' },
      { type: 'fern', x: 52,  y: 508, angle: -0.22, scale: 0.9,  tone: '#3f875c' },
      { type: 'bush', x: 344, y: 508, scale: 0.95, flowerColor: '#f2c66d' },
      { type: 'fern', x: 382, y: 508, angle: 0.24,  scale: 0.85, tone: '#387d54' },
      // Right terrace cluster beside Specimen Ledger
      { type: 'fern', x: 896, y: 508, angle: -0.25, scale: 0.86, tone: '#387d54' },
      { type: 'bush', x: 936, y: 508, scale: 0.95, flowerColor: '#89d4f5' },
      { type: 'fern', x: 1228, y: 508, angle: 0.22, scale: 0.92, tone: '#3f875c' },
      { type: 'fern', x: 1244, y: 506, angle: 0.56, scale: 1.05, tone: '#2d6b47' }
    ],
    gears: [
      { x: 356, y: 122, radius: 28, teeth: 10, speed: 0.28,  brass: true },
      { x: 392, y: 152, radius: 18, teeth: 8,  speed: -0.44, brass: false },
      { x: 924, y: 122, radius: 28, teeth: 10, speed: -0.28, brass: true },
      { x: 888, y: 152, radius: 18, teeth: 8,  speed: 0.44,  brass: false }
    ]
  });

  /** Playable character states and physics constants */
  const PLAYER_STATES = Object.freeze({
    IDLE: 'IDLE',
    WALK: 'WALK',
    JUMP: 'JUMP'
  });

  const PLAYER_CONFIG = Object.freeze({
    width: 30,
    height: 48,
    spawnX: 284,
    spawnY: 506,
    moveSpeed: 245,
    iceMoveSpeed: 290,
    groundAccel: 1850,
    groundDecel: 2100,
    iceAccel: 560,
    iceDecel: 135,
    airAccel: 1350,
    airDecel: 450,
    gravity: 1280,
    maxFallSpeed: 680,
    jumpVelocity: -515,
    coyoteDuration: 0.09,
    jumpBufferDuration: 0.1
  });

  /**
   * Solid stone conservatory platforms with full AABB collision boundaries.
   * Normal platforms remain permanently solid and unaffected by unstable tiles.
   */
  const CONSERVATORY_PLATFORMS = Object.freeze([
    { id: 'main-terrace',    x: 18,   y: 506, width: 1244, height: 114, solid: true, visibleLedge: false },
    { id: 'ledge-left',      x: 24,   y: 452, width: 52,   height: 54,  solid: true, visibleLedge: true },
    { id: 'plat-left-gap',   x: 314,  y: 422, width: 96,   height: 18,  solid: true, visibleLedge: true },
    { id: 'plat-right-gap',  x: 870,  y: 422, width: 96,   height: 18,  solid: true, visibleLedge: true },
    { id: 'ledge-right',     x: 1204, y: 452, width: 52,   height: 54,  solid: true, visibleLedge: true }
  ]);

  const LEVEL3_SAFE_PLATFORMS = Object.freeze([
    { id: 'garden-sanctuary-w', x: 124,  y: 356, width: 96, height: 18, solid: true, visibleLedge: true, isSafePlatform: true },
    { id: 'garden-sanctuary-e', x: 1060, y: 356, width: 96, height: 18, solid: true, visibleLedge: true, isSafePlatform: true },
    { id: 'garden-canopy-w',    x: 206,  y: 268, width: 88, height: 16, solid: true, visibleLedge: true, isSafePlatform: true },
    { id: 'garden-canopy-e',    x: 986,  y: 268, width: 88, height: 16, solid: true, visibleLedge: true, isSafePlatform: true }
  ]);

  const FROZEN_EXTRA_PLATFORMS = Object.freeze([
    { id: 'ice-ledge-w',   x: 420, y: 352, width: 92,  height: 16, solid: true, visibleLedge: true, isIcy: true },
    { id: 'ice-shelf-mid', x: 528, y: 408, width: 224, height: 16, solid: true, visibleLedge: true, isIcy: true },
    { id: 'ice-ledge-e',   x: 768, y: 352, width: 92,  height: 16, solid: true, visibleLedge: true, isIcy: true }
  ]);

  const FROZEN_MECHANISM_SPECS = Object.freeze([
    {
      id: 'mech-frost-west',
      order: 1,
      label: 'West Frost Wheel',
      shortLabel: 'West Frost',
      pivotX: 306,
      pivotY: 294,
      armRadius: 92,
      armCount: 6,
      intakeX: 306,
      intakeY: 386,
      sumpSpawnX: 256,
      sumpSpawnY: 394,
      targetCpId: 'ice-west-cistern',
      frozen: true,
      iceHealth: 3
    },
    {
      id: 'mech-frost-east',
      order: 2,
      label: 'East Frost Wheel',
      shortLabel: 'East Frost',
      pivotX: 974,
      pivotY: 294,
      armRadius: 92,
      armCount: 6,
      intakeX: 974,
      intakeY: 386,
      sumpSpawnX: 924,
      sumpSpawnY: 394,
      targetCpId: 'ice-east-cistern',
      frozen: true,
      iceHealth: 3
    }
  ]);

  const ICE_OBSTACLE_SPECS = Object.freeze([
    { id: 'ice-pillar-mid',   kind: 'monolith', x: 622, y: 454, width: 36, height: 52, solid: true },
    { id: 'ice-pillar-shelf', kind: 'monolith', x: 624, y: 362, width: 32, height: 46, solid: true },
    { id: 'ice-seal-west',    kind: 'seal',     x: 218, y: 244, width: 42, height: 22, cpId: 'ice-west-cistern', solid: false },
    { id: 'ice-seal-east',    kind: 'seal',     x: 1062, y: 244, width: 42, height: 22, cpId: 'ice-east-cistern', solid: false }
  ]);

  const HIDDEN_MECHANISM_SPECS = Object.freeze([
    {
      id: 'mech-hidden-west',
      order: 1,
      label: 'Hidden West Wheel',
      shortLabel: 'West Vault',
      pivotX: 214,
      pivotY: 310,
      armRadius: 80,
      armCount: 6,
      intakeX: 214,
      intakeY: 390,
      sumpSpawnX: 168,
      sumpSpawnY: 398,
      targetCpId: 'hidden-west-cistern',
      hidden: true
    },
    {
      id: 'mech-2',
      order: 2,
      label: 'Sanctum Wheel',
      shortLabel: 'Sanctum',
      pivotX: 640,
      pivotY: 274,
      armRadius: 128,
      armCount: 6,
      intakeX: 640,
      intakeY: 406,
      sumpSpawnX: 564,
      sumpSpawnY: 416,
      targetCpId: 'cistern-funnel',
      hidden: true
    },
    {
      id: 'mech-hidden-east',
      order: 3,
      label: 'Hidden East Wheel',
      shortLabel: 'East Vault',
      pivotX: 1066,
      pivotY: 310,
      armRadius: 80,
      armCount: 6,
      intakeX: 1066,
      intakeY: 390,
      sumpSpawnX: 1020,
      sumpSpawnY: 398,
      targetCpId: 'hidden-east-cistern',
      hidden: true
    }
  ]);

  const MOVING_PLATFORM_SPECS = Object.freeze([
    { id: 'move-plat-west',   baseX: 432, baseY: 422, ampX: 48, ampY: 0,   speed: 1.35, phase: 0,       width: 92,  height: 16 },
    { id: 'move-plat-center', baseX: 640, baseY: 354, ampX: 64, ampY: -18, speed: 1.15, phase: 1.0,     width: 100, height: 16 },
    { id: 'move-plat-east',   baseX: 848, baseY: 422, ampX: 48, ampY: 0,   speed: 1.35, phase: Math.PI, width: 92,  height: 16 }
  ]);

  const HIDDEN_PASSAGE_SPECS = Object.freeze([
    { id: 'passage-west',   label: 'HIDDEN WEST ALCOVE',   x: 34,  y: 160, width: 304, height: 346, mechId: 'mech-hidden-west' },
    { id: 'passage-center', label: 'SECRET CANOPY VAULT',  x: 492, y: 144, width: 296, height: 266, mechId: 'mech-2' },
    { id: 'passage-east',   label: 'HIDDEN EAST ALCOVE',   x: 942, y: 160, width: 304, height: 346, mechId: 'mech-hidden-east' }
  ]);

  const INTERACTIVE_DOOR_SPECS = Object.freeze([
    { id: 'door-west-vault',   label: 'WEST GATE',    x: 342, y: 318, width: 18, height: 188, solid: true },
    { id: 'door-sanctum-seal', label: 'SANCTUM SEAL', x: 742, y: 204, width: 14, height: 92,  solid: false },
    { id: 'door-east-vault',   label: 'EAST GATE',    x: 924, y: 318, width: 18, height: 188, solid: true }
  ]);

  const HIDDEN_SWITCH_SPECS = Object.freeze([
    { id: 'switch-west',   label: 'WEST RUNE',   x: 424, y: 490, width: 30, height: 16, doorId: 'door-west-vault',   passageId: 'passage-west',   mechId: 'mech-hidden-west' },
    { id: 'switch-center', label: 'CANOPY RUNE', x: 640, y: 334, width: 30, height: 16, doorId: 'door-sanctum-seal', passageId: 'passage-center', mechId: 'mech-2' },
    { id: 'switch-east',   label: 'EAST RUNE',   x: 856, y: 490, width: 30, height: 16, doorId: 'door-east-vault',   passageId: 'passage-east',   mechId: 'mech-hidden-east' }
  ]);

  const SPORE_CLOUD_SPECS_HIDDEN = Object.freeze([
    { id: 'spore-hidden-low-w',  pathType: 'patrolX', centerX: 446, centerY: 468, ampX: 74,  ampY: 16, speed: 1.45, phase: 0.0,     radius: 38 },
    { id: 'spore-hidden-low-e',  pathType: 'patrolX', centerX: 834, centerY: 468, ampX: 74,  ampY: 16, speed: 1.45, phase: Math.PI, radius: 38 },
    { id: 'spore-hidden-mid',    pathType: 'figure8', centerX: 640, centerY: 368, ampX: 250, ampY: 34, speed: 1.15, phase: 0.6,     radius: 36 },
    { id: 'spore-hidden-canopy', pathType: 'figure8', centerX: 640, centerY: 226, ampX: 340, ampY: 28, speed: 1.25, phase: 2.1,     radius: 34 }
  ]);

  const ROOT_MECHANISM_SPECS = Object.freeze([
    {
      id: 'mech-root-west',
      order: 1,
      label: 'West Root Wheel',
      shortLabel: 'West Root',
      pivotX: 224,
      pivotY: 306,
      armRadius: 82,
      armCount: 6,
      intakeX: 224,
      intakeY: 388,
      sumpSpawnX: 176,
      sumpSpawnY: 396,
      targetCpId: 'root-west-cistern',
      coupledTo: 'mech-2',
      couplingRatio: 0.22
    },
    {
      id: 'mech-2',
      order: 2,
      label: 'Heartwood Wheel',
      shortLabel: 'Heartwood',
      pivotX: 640,
      pivotY: 274,
      armRadius: 128,
      armCount: 6,
      intakeX: 640,
      intakeY: 406,
      sumpSpawnX: 564,
      sumpSpawnY: 416,
      targetCpId: 'cistern-funnel',
      requiresAlignedId: 'mech-root-west',
      coupledTo: 'mech-root-east',
      couplingRatio: -0.22
    },
    {
      id: 'mech-root-east',
      order: 3,
      label: 'East Root Wheel',
      shortLabel: 'East Root',
      pivotX: 1056,
      pivotY: 306,
      armRadius: 82,
      armCount: 6,
      intakeX: 1056,
      intakeY: 388,
      sumpSpawnX: 1008,
      sumpSpawnY: 396,
      targetCpId: 'root-east-cistern',
      requiresAlignedId: 'mech-2'
    }
  ]);

  const ROOT_MOVING_PLATFORMS = Object.freeze([
    { id: 'root-plat-w',   baseX: 420, baseY: 424, ampX: 58, ampY: -12, speed: 1.45, phase: 0.2, width: 90,  height: 16 },
    { id: 'root-plat-mid', baseX: 640, baseY: 348, ampX: 78, ampY: -20, speed: 1.3,  phase: 1.4, width: 96,  height: 16 },
    { id: 'root-plat-e',   baseX: 860, baseY: 424, ampX: 58, ampY: -12, speed: 1.45, phase: 3.1, width: 90,  height: 16 }
  ]);

  const SPORE_CLOUD_SPECS_ROOT = Object.freeze([
    { id: 'spore-root-liss-1',  pathType: 'lissajous', centerX: 390, centerY: 446, ampX: 145, ampY: 42, speed: 1.35, phase: 0.0, radius: 36 },
    { id: 'spore-root-liss-2',  pathType: 'lissajous', centerX: 890, centerY: 446, ampX: 145, ampY: 42, speed: 1.35, phase: 1.8, radius: 36 },
    { id: 'spore-root-orbit-1', pathType: 'orbit',     centerX: 640, centerY: 342, ampX: 240, ampY: 64, speed: 1.15, phase: 0.5, radius: 35 },
    { id: 'spore-root-orbit-2', pathType: 'orbit',     centerX: 640, centerY: 258, ampX: 320, ampY: 48, speed: -1.2, phase: 2.3, radius: 34 },
    { id: 'spore-root-fig',     pathType: 'figure8',   centerX: 640, centerY: 454, ampX: 290, ampY: 24, speed: 1.45, phase: 1.1, radius: 34 }
  ]);

  const GRAND_MECHANISM_SPECS = Object.freeze([
    {
      id: 'mech-grand-1',
      order: 1,
      stage: 1,
      label: 'Wheel I: Outer West',
      shortLabel: 'I: Outer W',
      pivotX: 196,
      pivotY: 336,
      armRadius: 72,
      armCount: 6,
      intakeX: 196,
      intakeY: 408,
      sumpSpawnX: 152,
      sumpSpawnY: 416,
      targetCpId: 'grand-cistern-1',
      coupledTo: 'mech-grand-2',
      couplingRatio: 0.18
    },
    {
      id: 'mech-grand-2',
      order: 2,
      stage: 2,
      label: 'Wheel II: Canopy West',
      shortLabel: 'II: Canopy W',
      pivotX: 464,
      pivotY: 260,
      armRadius: 78,
      armCount: 6,
      intakeX: 464,
      intakeY: 338,
      sumpSpawnX: 416,
      sumpSpawnY: 346,
      targetCpId: 'grand-cistern-2',
      coupledTo: 'mech-grand-3',
      couplingRatio: -0.18
    },
    {
      id: 'mech-grand-3',
      order: 3,
      stage: 2,
      label: 'Wheel III: Canopy East',
      shortLabel: 'III: Canopy E',
      pivotX: 816,
      pivotY: 260,
      armRadius: 78,
      armCount: 6,
      intakeX: 816,
      intakeY: 338,
      sumpSpawnX: 768,
      sumpSpawnY: 346,
      targetCpId: 'grand-cistern-3',
      coupledTo: 'mech-grand-4',
      couplingRatio: 0.18
    },
    {
      id: 'mech-grand-4',
      order: 4,
      stage: 1,
      label: 'Wheel IV: Outer East',
      shortLabel: 'IV: Outer E',
      pivotX: 1084,
      pivotY: 336,
      armRadius: 72,
      armCount: 6,
      intakeX: 1084,
      intakeY: 408,
      sumpSpawnX: 1040,
      sumpSpawnY: 416,
      targetCpId: 'grand-cistern-4',
      coupledTo: 'mech-grand-1',
      couplingRatio: -0.15
    }
  ]);

  const GRAND_MOVING_PLATFORMS = Object.freeze([
    { id: 'grand-plat-w',   baseX: 330, baseY: 426, ampX: 46, ampY: -10, speed: 1.4,  phase: 0.0,     width: 88,  height: 15 },
    { id: 'grand-plat-mid', baseX: 640, baseY: 368, ampX: 64, ampY: -22, speed: 1.25, phase: 1.1,     width: 102, height: 15 },
    { id: 'grand-plat-e',   baseX: 950, baseY: 426, ampX: 46, ampY: -10, speed: 1.4,  phase: Math.PI, width: 88,  height: 15 }
  ]);
  /** Unstable floor tile states, timings, and placement blueprints */
  const UNSTABLE_TILE_STATES = Object.freeze({
    INTACT: 'INTACT',
    WARNING: 'WARNING',
    COLLAPSED: 'COLLAPSED'
  });

  const UNSTABLE_TILE_CONFIG = Object.freeze({
    collapseDelay: 2.0,
    regenerateDelay: 4.0,
    debrisGravity: 580
  });

  const UNSTABLE_TILE_SPECS = Object.freeze([
    { id: 'unstable-low-west',  x: 416, y: 434, width: 74, height: 16 },
    { id: 'unstable-low-east',  x: 790, y: 434, width: 74, height: 16 },
    { id: 'unstable-high-west', x: 318, y: 352, width: 88, height: 16 },
    { id: 'unstable-high-east', x: 874, y: 352, width: 88, height: 16 }
  ]);

  /** Spore contamination hazard states, timing, safe zones, and cloud paths */
  const SPORE_CYCLE_STATES = Object.freeze({
    CALM: 'CALM',
    WARNING: 'WARNING',
    ACTIVE: 'ACTIVE'
  });

  const CONTAMINATION_CONFIG = Object.freeze({
    calmDuration: 2.4,
    warningDuration: 2.0,
    activeDuration: 6.5,
    maxContamination: 100,
    exposureRate: 32,
    safePurifyRate: 12,
    openAirDecayRate: 4
  });

  const SAFE_ZONES = Object.freeze([
    { id: 'safe-west',   label: 'SAFE ZONE', x: 24,   y: 404, width: 82,  height: 102 },
    { id: 'safe-center', label: 'SAFE ZONE', x: 564,  y: 428, width: 152, height: 78 },
    { id: 'safe-east',   label: 'SAFE ZONE', x: 1174, y: 404, width: 82,  height: 102 }
  ]);

  const LEVEL3_SAFE_ZONES = Object.freeze([
    { id: 'safe-plat-w',   label: 'SAFE PLATFORM', x: 126,  y: 292, width: 92, height: 64 },
    { id: 'safe-plat-e',   label: 'SAFE PLATFORM', x: 1062, y: 292, width: 92, height: 64 },
    { id: 'safe-canopy-w', label: 'SAFE CANOPY',   x: 208,  y: 204, width: 84, height: 64 },
    { id: 'safe-canopy-e', label: 'SAFE CANOPY',   x: 988,  y: 204, width: 84, height: 64 }
  ]);

  const SPORE_CLOUD_SPECS = Object.freeze([
    { id: 'spore-west',   pathType: 'patrolX', centerX: 330, centerY: 468, ampX: 185, ampY: 14, speed: 0.95, phase: 0.0,     radius: 38 },
    { id: 'spore-east',   pathType: 'patrolX', centerX: 950, centerY: 468, ampX: 185, ampY: 14, speed: 0.95, phase: Math.PI, radius: 38 },
    { id: 'spore-canopy', pathType: 'figure8', centerX: 640, centerY: 358, ampX: 295, ampY: 36, speed: 0.72, phase: 0.4,     radius: 34 }
  ]);

  const SPORE_CLOUD_SPECS_GARDEN = Object.freeze([
    { id: 'spore-garden-low-w',  pathType: 'patrolX', centerX: 340, centerY: 466, ampX: 210, ampY: 18, speed: 1.25, phase: 0.0,     radius: 40 },
    { id: 'spore-garden-low-e',  pathType: 'patrolX', centerX: 940, centerY: 466, ampX: 210, ampY: 18, speed: 1.25, phase: Math.PI, radius: 40 },
    { id: 'spore-garden-mid-c',  pathType: 'figure8', centerX: 640, centerY: 350, ampX: 330, ampY: 42, speed: 0.98, phase: 0.5,     radius: 36 },
    { id: 'spore-garden-high-c', pathType: 'figure8', centerX: 640, centerY: 244, ampX: 390, ampY: 34, speed: 1.08, phase: 2.2,     radius: 34 }
  ]);

  const ROTATING_MECHANISM_SPECS = Object.freeze([
    { id: 'west-sluice-rotor',   label: 'W-SLUICE', x: 522,  y: 288, radius: 23, speed: 1.3,  phase: 0.0, isSluice: true,  cpId: 'left-siphon' },
    { id: 'east-sluice-rotor',   label: 'E-SLUICE', x: 758,  y: 288, radius: 23, speed: -1.4, phase: 1.2, isSluice: true,  cpId: 'cistern-funnel' },
    { id: 'west-canopy-turbine', label: 'TURBINE W', x: 250, y: 152, radius: 28, speed: 1.75, phase: 0.4, isSluice: false, cpId: null },
    { id: 'east-canopy-turbine', label: 'TURBINE E', x: 1030, y: 152, radius: 28, speed: -1.75, phase: 1.8, isSluice: false, cpId: null }
  ]);

  const AQUEDUCT_MECHANISM_SPECS = Object.freeze([
    {
      id: 'mech-1',
      order: 1,
      label: 'Mech I: West Wheel',
      shortLabel: 'I: West',
      pivotX: 238,
      pivotY: 304,
      armRadius: 84,
      armCount: 6,
      intakeX: 238,
      intakeY: 388,
      sumpSpawnX: 194,
      sumpSpawnY: 396,
      targetCpId: 'aqueduct-west'
    },
    {
      id: 'mech-2',
      order: 2,
      label: 'Mech II: Central Wheel',
      shortLabel: 'II: Center',
      pivotX: 640,
      pivotY: 274,
      armRadius: 128,
      armCount: 6,
      intakeX: 640,
      intakeY: 406,
      sumpSpawnX: 564,
      sumpSpawnY: 416,
      targetCpId: 'cistern-funnel'
    },
    {
      id: 'mech-3',
      order: 3,
      label: 'Mech III: East Wheel',
      shortLabel: 'III: East',
      pivotX: 1042,
      pivotY: 304,
      armRadius: 84,
      armCount: 6,
      intakeX: 1042,
      intakeY: 388,
      sumpSpawnX: 998,
      sumpSpawnY: 396,
      targetCpId: 'aqueduct-east'
    }
  ]);

  const TEMPORARY_BRIDGE_SPECS = Object.freeze([
    { id: 'temp-bridge-west', label: 'TEMP BRIDGE A', x: 356, y: 390, width: 112, height: 15, duration: 8.0, triggerStep: 2 },
    { id: 'temp-bridge-east', label: 'TEMP BRIDGE B', x: 812, y: 390, width: 112, height: 15, duration: 8.0, triggerStep: 3 }
  ]);

  const BROKEN_CHANNEL_SPECS = Object.freeze([
    { id: 'channel-gap-west', label: 'WEST AQUEDUCT BREACH', x1: 350, y1: 248, x2: 522, y2: 422, breachX: 430, breachY: 536, repairedAtStep: 2 },
    { id: 'channel-gap-east', label: 'EAST AQUEDUCT BREACH', x1: 794, y1: 248, x2: 960, y2: 422, breachX: 850, breachY: 536, repairedAtStep: 3 },
    { id: 'channel-gap-out',  label: 'OUTFLOW BREACH',       x1: 1140, y1: 248, x2: 1218, y2: 536, breachX: 1144, breachY: 536, repairedAtStep: 4 }
  ]);

  /** Calibration and alignment constants for the Archimedes mechanism */
  const MECHANISM_LIMITS = Object.freeze({
    minAngle: -Math.PI,
    maxAngle: Math.PI,
    keyRotateSpeed: 1.9,
    intakeAngle: Math.PI / 2,
    pourAngle: -0.35,
    alignTolerance: 0.24
  });

  /** Lifecycle states for WaterParcel game objects (Phase 9 physics-ready) */
  const PARCEL_STATES = Object.freeze({
    IDLE: 'IDLE',
    SCOOPED: 'SCOOPED',
    LIFTING: 'LIFTING',
    TRANSIT: 'TRANSIT',
    DELIVERED: 'DELIVERED'
  });

  /** High-level water delivery state for HUD & Conservatory progression */
  const DELIVERY_STATES = Object.freeze({
    WAITING: 'WAITING',
    CARRYING: 'CARRYING',
    DELIVERING: 'DELIVERING',
    DELIVERED: 'DELIVERED'
  });

  /** Physics parameters for Phase 9 water-lifting physics */
  const PARCEL_PHYSICS = Object.freeze({
    gravity: 420,
    approachSpeed: 96,
    transitDuration: 0.38,
    parcelRadius: 11,
    bucketRadius: 17,
    channelMinR: 104,
    channelMaxR: 128,
    radialGravityAccel: 520,
    radialDamping: 7.5,
    sumpSpawnX: 564,
    sumpSpawnY: 416,
    intakeX: 640,
    intakeY: 406,
    westSumpSpawnX: 558,
    westIntakeX: 606,
    eastSumpSpawnX: 722,
    eastIntakeX: 674,
    splitIntakeY: 402,
    liftThresholdY: 386
  });

  /** Solid mechanical colliders that water parcels and droplets cannot pass through */
  const MECHANISM_SOLIDS = Object.freeze([
    { id: 'central-axle',  type: 'circle', x: 640, y: 274, radius: 36 },
    { id: 'counter-gear',  type: 'circle', x: 584, y: 322, radius: 26 },
    { id: 'sump-wall-l',   type: 'rect',   x: 542, y: 412, width: 12,  height: 54 },
    { id: 'sump-wall-r',   type: 'rect',   x: 726, y: 412, width: 12,  height: 54 },
    { id: 'pedestal-dais', type: 'rect',   x: 472, y: 466, width: 336, height: 40 }
  ]);

  /**
   * Separate WaterParcel game object with independent position, velocity,
   * collision bounds, radial lifting physics, and Phase 9 metadata.
   */
  class WaterParcel {
    constructor(id, x, y, lane, mechanismId) {
      this.id = id;
      this.x = x;
      this.y = y;
      this.lane = lane || 'center'; // 'center' | 'west' | 'east'
      this.mechanismId = mechanismId || 'mech-2';
      this.vx = 0;
      this.vy = 0;
      this.radius = PARCEL_PHYSICS.parcelRadius;
      this.volume = 1;
      this.state = PARCEL_STATES.IDLE;
      this.attachedArmIndex = null;
      this.radialPos = PARCEL_PHYSICS.channelMaxR;
      this.radialVel = 0;
      this.sloshAngle = 0;
      this.targetPointId = null;
      this.transitProgress = 0;
      this.transitStart = { x: x, y: y };
      this.transitCtrl = { x: x, y: y };
      this.transitEnd = { x: x, y: y };
      this.liftHeight = 0;
      this.angularMoment = 0;
      this.phase = id * 0.9;
      this.scale = 0.2;
      this.deliveredAlpha = 1;
      this.trail = [];
    }

    /** @returns {{x: number, y: number, radius: number}} */
    getCollisionCircle() {
      return { x: this.x, y: this.y, radius: this.radius };
    }

    /** @returns {{left: number, right: number, top: number, bottom: number}} */
    getBounds() {
      return {
        left: this.x - this.radius,
        right: this.x + this.radius,
        top: this.y - this.radius,
        bottom: this.y + this.radius
      };
    }
  }

  /**
   * Separate WaterCollectionPoint game object representing an elevated
   * conservatory water cistern target.
   */
  class WaterCollectionPoint {
    constructor(config) {
      this.id = config.id;
      this.label = config.label;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius;
      this.targetCount = config.targetCount || 3;
      this.collectedCount = 0;
      this.pulse = 0;
      this.deliveryAnimTimer = 0;
      this.splashDrops = [];
      this.hovered = false;
    }

    /** @returns {{x: number, y: number, radius: number}} */
    getCollisionCircle() {
      return { x: this.x, y: this.y, radius: this.radius };
    }
  }

  /** Central runtime state */
  const gameState = {
    initialized: false,
    phase: 'IDLE', // 'IDLE' | 'PLAYING' | 'COMPLETED' | 'LOST'
    screenMode: 'MAIN_MENU', // 'MAIN_MENU' | 'LEVEL_SELECT' | 'GAMEPLAY'
    menuPreviewLevelId: 1,
    canvas: null,
    ctx: null,
    stageEl: null,
    hud: {
      levelEl: null,
      levelNameEl: null,
      levelSelectEl: null,
      levelMenuBtn: null,
      timerEl: null,
      timerLabelEl: null,
      timerPillEl: null,
      waterEl: null,
      targetEl: null,
      targetBarEl: null,
      contamEl: null,
      contamBarEl: null,
      contamPillEl: null,
      scoreEl: null,
      progressPillEl: null,
      progressBarEl: null,
      levelProgressEl: null,
      rotationPillEl: null,
      mechNameEl: null,
      mechAngleEl: null,
      mechDirEl: null,
      hazardPillEl: null,
      hazardBadgeEl: null,
      hazardTextEl: null,
      startBtn: null,
      pauseBtn: null,
      restartBtn: null
    },
    pauseEls: {
      pauseOverlay: null,
      pauseLevelSubtitle: null,
      musicSlider: null,
      musicValue: null,
      musicToggleBtn: null,
      sfxSlider: null,
      sfxValue: null,
      sfxToggleBtn: null,
      resumeBtn: null,
      restartBtn: null,
      menuBtn: null
    },
    audio: {
      ctx: null,
      musicGain: null,
      sfxGain: null,
      unlocked: false,
      musicVolume: 0.45,
      sfxVolume: 0.75,
      musicMuted: false,
      sfxMuted: false,
      musicTimerId: null,
      musicStep: 0,
      lastSfxAt: { rotate: -1, waterMove: -1, crumble: -1, sporeWarning: -1 },
      eventCounts: {
        musicNotes: 0,
        rotate: 0,
        waterMove: 0,
        waterDelivery: 0,
        crumble: 0,
        sporeWarning: 0,
        victory: 0,
        defeat: 0,
        pause: 0
      },
      lastSound: ''
    },
    hudCache: {},
    menuEls: {
      mainMenuOverlay: null,
      mainMenuProgress: null,
      mainPlayBtn: null,
      mainLevelsBtn: null,
      levelSelectOverlay: null,
      levelMenuProgress: null,
      backMainMenuBtn: null,
      levelGrid: null,
      previewCanvas: null,
      previewStatusChip: null,
      previewCodeBadge: null,
      previewDifficulty: null,
      previewTitle: null,
      previewSpecimen: null,
      previewDescription: null,
      previewTargets: null,
      previewHazards: null,
      previewTimer: null,
      previewUnlockHint: null,
      menuPlayBtn: null
    },
    resultEls: {
      victoryOverlay: null,
      victoryEyebrow: null,
      victoryTitle: null,
      victoryMessage: null,
      victoryUnlockNotice: null,
      victoryStatTime: null,
      victoryStatDelivered: null,
      victoryStatScore: null,
      victoryStatCleared: null,
      victoryNextBtn: null,
      victoryRetryBtn: null,
      victoryMenuBtn: null,
      gameoverOverlay: null,
      gameoverEyebrow: null,
      gameoverTitle: null,
      gameoverMessage: null,
      gameoverStatTime: null,
      gameoverStatDelivered: null,
      gameoverStatContam: null,
      gameoverRetryBtn: null,
      gameoverMenuBtn: null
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
    completedLevelIds: [],
    activeLevelIndex: 0,
    elapsedSeconds: 0,
    timeLimit: 0,
    animationTime: 0,
    collectedWater: 0,
    waterCount: 0,
    deliveredCount: 0,
    targetParcels: 6,
    maxWater: 6,
    levelCompleted: false,
    levelLost: false,
    loseReason: '',
    loseMessage: '',
    completionBonus: 100,
    contamination: 0,
    sporeCycleState: SPORE_CYCLE_STATES.CALM,
    sporeCycleTimer: CONTAMINATION_CONFIG.calmDuration,
    sporeTime: 0,
    sporeClouds: [],
    playerInSporeZone: false,
    playerInSafeZone: false,
    waterDeliveryState: DELIVERY_STATES.WAITING,
    deliveryTimer: 0,
    lastDeliveredLabel: '',
    nextParcelId: 1,
    waterParcels: [],
    waterCollectionPoints: [],
    unstableTiles: [],
    tileDebris: [],
    temporaryBridges: [],
    brokenChannels: [],
    iceObstacles: [],
    iceShards: [],
    movingPlatforms: [],
    hiddenPassages: [],
    interactiveDoors: [],
    hiddenSwitches: [],
    rotatingMechanisms: [],
    mechanisms: [],
    sequenceStep: 1,
    grandStage: 1,
    restorationActive: false,
    restorationProgress: 0,
    restorationBlooms: [],
    gateWaitCooldown: 0,
    liftFeedbacks: [],
    solidCollisionsResolved: 0,
    score: 0,
    tiles: [],
    ripples: [],
    dustPuffs: [],
    spores: [],
    vfx: {
      transitionAlpha: 0,
      transitionTimer: 0,
      transitionDuration: 0.42,
      transitionTitle: '',
      interactionBursts: [],
      celebrationParticles: [],
      defeatParticles: [],
      footstepTimer: 0,
      backdropCanvas: null,
      backdropCtx: null,
      backdropKey: '',
      backdropCacheHits: 0
    },
    hoveredTile: null,
    keys: {
      left: false,
      right: false,
      jumpHeld: false
    },
    player: {
      x: PLAYER_CONFIG.spawnX,
      y: PLAYER_CONFIG.spawnY,
      vx: 0,
      vy: 0,
      width: PLAYER_CONFIG.width,
      height: PLAYER_CONFIG.height,
      facing: 1,
      state: PLAYER_STATES.IDLE,
      onGround: true,
      onIce: false,
      walkCycle: 0,
      animTime: 0,
      blinkTimer: 2.4,
      isBlinking: false,
      scaleX: 1,
      scaleY: 1,
      coyoteTimer: 0,
      jumpBufferTimer: 0
    },
    mechanism: {
      id: 'mech-2',
      order: 2,
      label: 'Central Wheel',
      shortLabel: 'Central',
      pivotX: 640,
      pivotY: 274,
      armRadius: 128,
      armCount: 6,
      intakeX: 640,
      intakeY: 406,
      sumpSpawnX: 564,
      sumpSpawnY: 416,
      targetCpId: 'cistern-funnel',
      unlocked: true,
      activated: false,
      angle: 0,
      targetAngle: 0,
      angularVelocity: 0,
      selected: false,
      isDragging: false,
      dragLastPointerAngle: 0,
      parcelAvailable: true,
      intakeAligned: false,
      pourAligned: false,
      containerFill: 0.35,
      liftedCount: 0,
      hovered: false,
      arms: [],
      waterDrops: []
    },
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
        difficulty: bp.difficulty || 'Normal',
        isTutorial: Boolean(bp.isTutorial),
        grid: { cols: bp.grid.cols, rows: bp.grid.rows },
        water: bp.water,
        maxParcels: typeof bp.maxParcels === 'number' ? bp.maxParcels : 4,
        timeLimit: typeof bp.timeLimit === 'number' ? bp.timeLimit : 0,
        cisternIds: Array.isArray(bp.cisternIds) ? bp.cisternIds.slice() : ['cistern-funnel', 'left-siphon'],
        cisternTargets: bp.cisternTargets ? Object.assign({}, bp.cisternTargets) : null,
        splitLanes: Boolean(bp.splitLanes),
        aqueductMode: Boolean(bp.aqueductMode),
        frozenMode: Boolean(bp.frozenMode),
        hiddenMode: Boolean(bp.hiddenMode),
        rootMode: Boolean(bp.rootMode),
        grandMode: Boolean(bp.grandMode),
        denseGarden: Boolean(bp.denseGarden),
        extraSafePlatforms: Boolean(bp.extraSafePlatforms),
        rotatingHazards: Boolean(bp.rotatingHazards),
        enableUnstableTiles: bp.enableUnstableTiles !== false,
        enableSporeHazards: bp.enableSporeHazards !== false,
        sporeConfig: bp.sporeConfig ? Object.assign({}, bp.sporeConfig) : null,
        hazardsSummary: bp.hazardsSummary || 'Botanical Hazards',
        previewDescription: bp.previewDescription || '',
        completionMessage: bp.completionMessage || '',
        failureObjectiveMessage: bp.failureObjectiveMessage || '',
        previewTheme: bp.previewTheme ? Object.assign({}, bp.previewTheme) : null,
        unlocked: index === 0,
        completed: false
      };
    });
  }

  /**
   * Create floating bioluminescent botanical spores across background and foreground layers.
   * @returns {Array<Object>}
   */
  function createSpores() {
    const spores = [];
    for (let i = 0; i < GAME_CONFIG.sporeCount; i += 1) {
      const layer = i % 3 === 0 ? 'foreground' : 'background';
      spores.push({
        x: (i * 97 + 43) % GAME_CONFIG.worldWidth,
        y: (i * 61 + 29) % GAME_CONFIG.worldHeight,
        radius: layer === 'foreground' ? 2.1 + (i % 3) * 0.6 : 1.2 + (i % 2) * 0.6,
        speedY: layer === 'foreground' ? 11 + (i % 5) * 2.5 : 6 + (i % 4) * 2,
        swayAmp: 10 + (i % 4) * 5,
        swayFreq: 0.65 + (i % 3) * 0.3,
        phase: i * 0.75,
        isGold: i % 2 === 0,
        layer: layer
      });
    }
    return spores;
  }

  /**
   * Build the 6 connected botanical mechanical arms around the central rotating axle.
   * @returns {Array<Object>}
   */
  function createMechanismArms(armCount) {
    const count = armCount || gameState.mechanism.armCount || 6;
    const specimens = ['ginkgo', 'fern', 'lotus'];
    const arms = [];
    for (let i = 0; i < count; i += 1) {
      arms.push({
        index: i,
        specimen: specimens[i % specimens.length],
        fill: 0,
        hasParcel: false,
        bucketTilt: 0
      });
    }
    return arms;
  }

  /**
   * Create an individual Archimedes mechanism instance for Level 4 multi-wheel sequences.
   * @param {Object} spec
   * @param {boolean} unlocked
   * @returns {Object}
   */
  function createMechanismInstance(spec, unlocked) {
    return {
      id: spec.id,
      order: spec.order,
      label: spec.label,
      shortLabel: spec.shortLabel,
      pivotX: spec.pivotX,
      pivotY: spec.pivotY,
      armRadius: spec.armRadius,
      armCount: spec.armCount,
      intakeX: spec.intakeX,
      intakeY: spec.intakeY,
      sumpSpawnX: spec.sumpSpawnX,
      sumpSpawnY: spec.sumpSpawnY,
      targetCpId: spec.targetCpId,
      unlocked: Boolean(unlocked),
      activated: false,
      hidden: Boolean(spec.hidden),
      aligned: Boolean(spec.aligned),
      stage: spec.stage || 1,
      coupledTo: spec.coupledTo || null,
      couplingRatio: typeof spec.couplingRatio === 'number' ? spec.couplingRatio : 0,
      requiresAlignedId: spec.requiresAlignedId || null,
      frozen: Boolean(spec.frozen),
      iceHealth: typeof spec.iceHealth === 'number' ? spec.iceHealth : 0,
      iceMaxHealth: typeof spec.iceHealth === 'number' ? spec.iceHealth : 0,
      iceCrackProgress: 0,
      angle: 0,
      targetAngle: 0,
      angularVelocity: 0,
      selected: false,
      isDragging: false,
      dragLastPointerAngle: 0,
      parcelAvailable: true,
      intakeAligned: false,
      pourAligned: false,
      containerFill: 0.25,
      liftedCount: 0,
      hovered: false,
      arms: createMechanismArms(spec.armCount),
      waterDrops: []
    };
  }

  /**
   * Spawn crystalline ice shard particles for ice-breaking visual effects.
   * @param {number} x
   * @param {number} y
   * @param {number} count
   */
  function spawnIceShards(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
      const spd = 65 + (i % 4) * 42;
      gameState.iceShards.push({
        x: x + Math.cos(ang) * 12,
        y: y + Math.sin(ang) * 12,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        size: 4 + (i % 4) * 2.2,
        rot: ang,
        rotSpeed: (i % 2 === 0 ? 1 : -1) * (4 + (i % 3) * 2),
        alpha: 1
      });
    }
  }

  /**
   * Strike frozen ice casing on an Archimedes mechanism to crack and shatter it.
   * @param {Object} mech
   */
  function crackMechanismIce(mech) {
    if (!mech || !mech.frozen) {
      return;
    }
    mech.iceHealth = Math.max(0, mech.iceHealth - 1);
    spawnIceShards(mech.pivotX, mech.pivotY, 10);
    spawnInteractionBurst(mech.pivotX, mech.pivotY, '#9ee8ff', 8);
    if (mech.iceHealth === 0) {
      mech.frozen = false;
      spawnIceShards(mech.pivotX, mech.pivotY, 18);
      spawnInteractionBurst(mech.pivotX, mech.pivotY, '#7de4fa', 14);
      gameState.ripples.push({ x: mech.pivotX, y: mech.pivotY, radius: 18, alpha: 0.95 });
      gameState.liftFeedbacks.push({
        x: mech.pivotX,
        y: mech.pivotY - mech.armRadius - 10,
        text: 'ICE SHATTERED!',
        alpha: 1
      });
    } else {
      gameState.liftFeedbacks.push({
        x: mech.pivotX,
        y: mech.pivotY - mech.armRadius - 10,
        text: 'ICE CRACKING (' + String(mech.iceHealth) + ')',
        alpha: 1
      });
    }
  }

  /**
   * Update flying ice-breaking shard particles.
   * @param {number} dt
   */
  function updateIceShards(dt) {
    for (let i = gameState.iceShards.length - 1; i >= 0; i -= 1) {
      const sh = gameState.iceShards[i];
      sh.vy += 540 * dt;
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.rot += sh.rotSpeed * dt;
      sh.alpha -= dt * 1.1;
      if (sh.alpha <= 0 || sh.y > GAME_CONFIG.worldHeight + 30) {
        gameState.iceShards.splice(i, 1);
      }
    }
  }

  /**
   * Clamp a mechanism target angle within [-180 deg, +180 deg] mechanical limits.
   * @param {number} rad
   * @returns {number}
   */
  function clampMechanismAngle(rad) {
    return Math.max(MECHANISM_LIMITS.minAngle, Math.min(MECHANISM_LIMITS.maxAngle, rad));
  }

  /**
   * Reset all Archimedes mechanisms, sequential activation state, temporary bridges,
   * and broken water channels for the active level.
   */
  function resetMechanism() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const mech = gameState.mechanism;
    mech.id = 'mech-2';
    mech.order = 2;
    mech.label = 'Central Wheel';
    mech.shortLabel = 'Central';
    mech.pivotX = 640;
    mech.pivotY = 274;
    mech.armRadius = 128;
    mech.armCount = 6;
    mech.intakeX = PARCEL_PHYSICS.intakeX;
    mech.intakeY = PARCEL_PHYSICS.intakeY;
    mech.sumpSpawnX = PARCEL_PHYSICS.sumpSpawnX;
    mech.sumpSpawnY = PARCEL_PHYSICS.sumpSpawnY;
    mech.targetCpId = 'cistern-funnel';
    mech.unlocked = true;
    mech.activated = false;
    mech.hidden = false;
    mech.aligned = false;
    mech.stage = 1;
    mech.coupledTo = null;
    mech.couplingRatio = 0;
    mech.requiresAlignedId = null;
    mech.frozen = false;
    mech.iceHealth = 0;
    mech.iceMaxHealth = 0;
    mech.iceCrackProgress = 0;
    mech.angle = 0;
    mech.targetAngle = 0;
    mech.angularVelocity = 0;
    mech.selected = false;
    mech.isDragging = false;
    mech.hovered = false;
    mech.parcelAvailable = true;
    mech.intakeAligned = false;
    mech.pourAligned = false;
    mech.containerFill = 0.35;
    mech.liftedCount = 0;
    mech.arms = createMechanismArms(6);
    mech.waterDrops = [];

    gameState.sequenceStep = 1;
    gameState.grandStage = 1;
    gameState.restorationActive = false;
    gameState.restorationProgress = 0;
    gameState.restorationBlooms = [];
    gameState.iceShards = [];
    if (level && level.grandMode) {
      gameState.iceObstacles = [];
      gameState.temporaryBridges = [];
      gameState.brokenChannels = [];
      gameState.hiddenPassages = [];
      gameState.interactiveDoors = [];
      gameState.hiddenSwitches = [];
      gameState.mechanisms = GRAND_MECHANISM_SPECS.map(function (spec) {
        return createMechanismInstance(spec, spec.stage === 1);
      });
      gameState.movingPlatforms = GRAND_MOVING_PLATFORMS.map(function (spec) {
        return {
          id: spec.id,
          x: spec.baseX - spec.width / 2,
          y: spec.baseY,
          baseX: spec.baseX,
          baseY: spec.baseY,
          ampX: spec.ampX,
          ampY: spec.ampY,
          speed: spec.speed,
          phase: spec.phase,
          width: spec.width,
          height: spec.height,
          dx: 0,
          dy: 0,
          solid: true,
          visibleLedge: true,
          isMoving: true
        };
      });
    } else if (level && level.rootMode) {
      gameState.iceObstacles = [];
      gameState.temporaryBridges = [];
      gameState.brokenChannels = [];
      gameState.hiddenPassages = [];
      gameState.interactiveDoors = [];
      gameState.hiddenSwitches = [];
      gameState.mechanisms = ROOT_MECHANISM_SPECS.map(function (spec) {
        if (spec.id === 'mech-2') {
          mech.id = spec.id;
          mech.order = spec.order;
          mech.label = spec.label;
          mech.shortLabel = spec.shortLabel;
          mech.unlocked = true;
          mech.requiresAlignedId = spec.requiresAlignedId;
          mech.coupledTo = spec.coupledTo;
          mech.couplingRatio = spec.couplingRatio;
          mech.containerFill = 0.3;
          return mech;
        }
        return createMechanismInstance(spec, true);
      });
      gameState.movingPlatforms = ROOT_MOVING_PLATFORMS.map(function (spec) {
        return {
          id: spec.id,
          x: spec.baseX - spec.width / 2,
          y: spec.baseY,
          baseX: spec.baseX,
          baseY: spec.baseY,
          ampX: spec.ampX,
          ampY: spec.ampY,
          speed: spec.speed,
          phase: spec.phase,
          width: spec.width,
          height: spec.height,
          dx: 0,
          dy: 0,
          solid: true,
          visibleLedge: true,
          isMoving: true
        };
      });
    } else if (level && level.hiddenMode) {
      gameState.iceObstacles = [];
      gameState.temporaryBridges = [];
      gameState.brokenChannels = [];
      gameState.mechanisms = HIDDEN_MECHANISM_SPECS.map(function (spec) {
        if (spec.id === 'mech-2') {
          mech.id = spec.id;
          mech.order = spec.order;
          mech.label = spec.label;
          mech.shortLabel = spec.shortLabel;
          mech.unlocked = false;
          mech.hidden = true;
          mech.containerFill = 0.25;
          return mech;
        }
        return createMechanismInstance(spec, false);
      });
      gameState.movingPlatforms = MOVING_PLATFORM_SPECS.map(function (spec) {
        const initX = spec.baseX - spec.width / 2;
        return {
          id: spec.id,
          x: initX,
          y: spec.baseY,
          baseX: spec.baseX,
          baseY: spec.baseY,
          ampX: spec.ampX,
          ampY: spec.ampY,
          speed: spec.speed,
          phase: spec.phase,
          width: spec.width,
          height: spec.height,
          dx: 0,
          dy: 0,
          solid: true,
          visibleLedge: true,
          isMoving: true
        };
      });
      gameState.hiddenPassages = HIDDEN_PASSAGE_SPECS.map(function (spec) {
        return {
          id: spec.id,
          label: spec.label,
          x: spec.x,
          y: spec.y,
          width: spec.width,
          height: spec.height,
          mechId: spec.mechId,
          revealed: false,
          revealAlpha: 0.88
        };
      });
      gameState.interactiveDoors = INTERACTIVE_DOOR_SPECS.map(function (spec) {
        return {
          id: spec.id,
          label: spec.label,
          x: spec.x,
          y: spec.y,
          width: spec.width,
          height: spec.height,
          solid: spec.solid,
          isDoor: true,
          open: false,
          openProgress: 0
        };
      });
      gameState.hiddenSwitches = HIDDEN_SWITCH_SPECS.map(function (spec) {
        return {
          id: spec.id,
          label: spec.label,
          x: spec.x,
          y: spec.y,
          width: spec.width,
          height: spec.height,
          doorId: spec.doorId,
          passageId: spec.passageId,
          mechId: spec.mechId,
          activated: false
        };
      });
    } else if (level && level.frozenMode) {
      gameState.movingPlatforms = [];
      gameState.hiddenPassages = [];
      gameState.interactiveDoors = [];
      gameState.hiddenSwitches = [];
      gameState.mechanisms = FROZEN_MECHANISM_SPECS.map(function (spec) {
        return createMechanismInstance(spec, true);
      });
      gameState.temporaryBridges = [];
      gameState.brokenChannels = [];
      gameState.iceObstacles = ICE_OBSTACLE_SPECS.map(function (spec) {
        return {
          id: spec.id,
          kind: spec.kind,
          x: spec.x,
          y: spec.y,
          width: spec.width,
          height: spec.height,
          cpId: spec.cpId || null,
          solid: Boolean(spec.solid),
          broken: false
        };
      });
    } else if (level && level.aqueductMode) {
      gameState.movingPlatforms = [];
      gameState.hiddenPassages = [];
      gameState.interactiveDoors = [];
      gameState.hiddenSwitches = [];
      gameState.iceObstacles = [];
      gameState.mechanisms = AQUEDUCT_MECHANISM_SPECS.map(function (spec) {
        if (spec.id === 'mech-2') {
          mech.id = spec.id;
          mech.order = spec.order;
          mech.label = spec.label;
          mech.shortLabel = spec.shortLabel;
          mech.unlocked = false;
          mech.containerFill = 0.25;
          return mech;
        }
        return createMechanismInstance(spec, spec.order === 1);
      });
      gameState.temporaryBridges = TEMPORARY_BRIDGE_SPECS.map(function (spec) {
        return {
          id: spec.id,
          label: spec.label,
          x: spec.x,
          y: spec.y,
          width: spec.width,
          height: spec.height,
          duration: spec.duration,
          triggerStep: spec.triggerStep,
          state: 'DORMANT',
          collidable: false,
          timer: 0
        };
      });
      gameState.brokenChannels = BROKEN_CHANNEL_SPECS.map(function (spec) {
        return {
          id: spec.id,
          label: spec.label,
          x1: spec.x1,
          y1: spec.y1,
          x2: spec.x2,
          y2: spec.y2,
          breachX: spec.breachX,
          breachY: spec.breachY,
          repairedAtStep: spec.repairedAtStep,
          repaired: false
        };
      });
    } else {
      gameState.mechanisms = [mech];
      gameState.temporaryBridges = [];
      gameState.brokenChannels = [];
      gameState.iceObstacles = [];
      gameState.movingPlatforms = [];
      gameState.hiddenPassages = [];
      gameState.interactiveDoors = [];
      gameState.hiddenSwitches = [];
    }
  }

  /**
   * Select or deselect an Archimedes mechanism for keyboard/drag rotation,
   * enforcing sequential activation order in Level 4.
   * @param {boolean} isSelected
   * @param {string} [mechId]
   * @returns {boolean}
   */
  function selectMechanism(isSelected, mechId) {
    const list = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];

    if (!isSelected) {
      for (let i = 0; i < list.length; i += 1) {
        list[i].selected = false;
        list[i].isDragging = false;
      }
      syncLiveHudTelemetry();
      return false;
    }

    let chosen = null;
    if (mechId) {
      chosen = list.find(function (m) { return m.id === mechId; }) || null;
    } else {
      chosen = list.find(function (m) { return m.unlocked && !m.activated; }) || list[0];
    }

    if (!chosen || !chosen.unlocked) {
      if (chosen) {
        const levelNow = gameState.levels[gameState.activeLevelIndex];
        const lockedMsg = levelNow && levelNow.grandMode
          ? 'COMPLETE STAGE 1 (WHEELS I & IV) FIRST!'
          : levelNow && levelNow.hiddenMode
            ? 'ACTIVATE SWITCH TO UNLOCK!'
            : 'LOCKED — ACTIVATE MECH ' + String(gameState.sequenceStep) + ' FIRST!';
        gameState.liftFeedbacks.push({
          x: chosen.pivotX,
          y: chosen.pivotY - chosen.armRadius - 14,
          text: lockedMsg,
          alpha: 1
        });
      }
      return false;
    }

    for (let i = 0; i < list.length; i += 1) {
      const match = list[i].id === chosen.id;
      list[i].selected = match;
      if (!match) {
        list[i].isDragging = false;
      }
    }
    spawnInteractionBurst(chosen.pivotX, chosen.pivotY, '#6fd398', 9);
    syncLiveHudTelemetry();
    return true;
  }

  /**
   * Create the separate upper WaterCollectionPoint objects inside the conservatory,
   * scoped to the active level's cistern configuration.
   * @returns {Array<WaterCollectionPoint>}
   */
  function createWaterCollectionPoints() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const allowedIds = level && Array.isArray(level.cisternIds)
      ? level.cisternIds
      : ['cistern-funnel', 'left-siphon'];
    const defaultTarget = level && allowedIds.length === 1 ? level.water : 3;
    const targetsMap = level && level.cisternTargets ? level.cisternTargets : {};

    const allPoints = [
      new WaterCollectionPoint({
        id: 'root-west-cistern',
        label: 'West Root Cistern',
        x: 132,
        y: 248,
        radius: 28,
        targetCount: targetsMap['root-west-cistern'] || 1
      }),
      new WaterCollectionPoint({
        id: 'root-east-cistern',
        label: 'East Root Cistern',
        x: 1148,
        y: 248,
        radius: 28,
        targetCount: targetsMap['root-east-cistern'] || 1
      }),
      new WaterCollectionPoint({
        id: 'grand-cistern-1',
        label: 'Imperial Cistern I',
        x: 112,
        y: 286,
        radius: 26,
        targetCount: targetsMap['grand-cistern-1'] || 1
      }),
      new WaterCollectionPoint({
        id: 'grand-cistern-2',
        label: 'Imperial Cistern II',
        x: 374,
        y: 208,
        radius: 26,
        targetCount: targetsMap['grand-cistern-2'] || 1
      }),
      new WaterCollectionPoint({
        id: 'grand-cistern-3',
        label: 'Imperial Cistern III',
        x: 906,
        y: 208,
        radius: 26,
        targetCount: targetsMap['grand-cistern-3'] || 1
      }),
      new WaterCollectionPoint({
        id: 'grand-cistern-4',
        label: 'Imperial Cistern IV',
        x: 1168,
        y: 286,
        radius: 26,
        targetCount: targetsMap['grand-cistern-4'] || 1
      }),
      new WaterCollectionPoint({
        id: 'hidden-west-cistern',
        label: 'West Vault Cistern',
        x: 128,
        y: 254,
        radius: 28,
        targetCount: targetsMap['hidden-west-cistern'] || 1
      }),
      new WaterCollectionPoint({
        id: 'hidden-east-cistern',
        label: 'East Vault Cistern',
        x: 1152,
        y: 254,
        radius: 28,
        targetCount: targetsMap['hidden-east-cistern'] || 1
      }),
      new WaterCollectionPoint({
        id: 'ice-west-cistern',
        label: 'West Glacier Cistern',
        x: 218,
        y: 244,
        radius: 30,
        targetCount: targetsMap['ice-west-cistern'] || 2
      }),
      new WaterCollectionPoint({
        id: 'ice-east-cistern',
        label: 'East Glacier Cistern',
        x: 1062,
        y: 244,
        radius: 30,
        targetCount: targetsMap['ice-east-cistern'] || 2
      }),
      new WaterCollectionPoint({
        id: 'aqueduct-west',
        label: 'Target 1: West Conduit',
        x: 322,
        y: 250,
        radius: 28,
        targetCount: targetsMap['aqueduct-west'] || 1
      }),
      new WaterCollectionPoint({
        id: 'cistern-funnel',
        label: level && level.aqueductMode
          ? 'Target 2: Central Cistern'
          : allowedIds.length === 1
            ? 'Upper Cistern'
            : 'East Upper Cistern',
        x: 776,
        y: 238,
        radius: 30,
        targetCount: targetsMap['cistern-funnel'] || defaultTarget
      }),
      new WaterCollectionPoint({
        id: 'left-siphon',
        label: 'West Upper Cistern',
        x: 512,
        y: 224,
        radius: 30,
        targetCount: targetsMap['left-siphon'] || defaultTarget
      }),
      new WaterCollectionPoint({
        id: 'aqueduct-east',
        label: 'Target 3: East Reservoir',
        x: 1126,
        y: 250,
        radius: 28,
        targetCount: targetsMap['aqueduct-east'] || 1
      })
    ];

    return allPoints.filter(function (pt) {
      return allowedIds.indexOf(pt.id) !== -1;
    });
  }

  /**
   * Resolve circle-vs-circle and circle-vs-rect collisions against solid mechanical
   * structures so water parcels and droplets never pass through solid parts.
   * @param {{x: number, y: number, vx: number, vy: number, radius: number}} body
   * @returns {boolean}
   */
  function resolveSolidMechanicalCollisions(body, mechRef) {
    let collided = false;
    const r = body.radius || 3;
    const solids = mechRef && mechRef.id !== 'mech-2'
      ? [
          { id: mechRef.id + '-axle', type: 'circle', x: mechRef.pivotX, y: mechRef.pivotY, radius: 24 },
          { id: mechRef.id + '-dais', type: 'rect', x: mechRef.pivotX - 90, y: 466, width: 180, height: 40 }
        ]
      : MECHANISM_SOLIDS;

    for (let i = 0; i < solids.length; i += 1) {
      const solid = solids[i];
      if (solid.type === 'circle') {
        const dx = body.x - solid.x;
        const dy = body.y - solid.y;
        const minDist = solid.radius + r;
        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          const nx = dx / dist;
          const ny = dy / dist;
          body.x = solid.x + nx * minDist;
          body.y = solid.y + ny * minDist;

          const vn = body.vx * nx + body.vy * ny;
          if (vn < 0) {
            body.vx -= 1.35 * vn * nx;
            body.vy -= 1.35 * vn * ny;
          }
          collided = true;
        }
      } else if (solid.type === 'rect') {
        const closestX = Math.max(solid.x, Math.min(body.x, solid.x + solid.width));
        const closestY = Math.max(solid.y, Math.min(body.y, solid.y + solid.height));
        const dx = body.x - closestX;
        const dy = body.y - closestY;
        const distSq = dx * dx + dy * dy;
        if (distSq < r * r) {
          const dist = Math.sqrt(distSq);
          if (dist > 0.0001) {
            const nx = dx / dist;
            const ny = dy / dist;
            body.x = closestX + nx * r;
            body.y = closestY + ny * r;
            const vn = body.vx * nx + body.vy * ny;
            if (vn < 0) {
              body.vx -= 1.3 * vn * nx;
              body.vy -= 1.3 * vn * ny;
            }
          } else {
            body.y = solid.y - r;
            if (body.vy > 0) {
              body.vy = 0;
            }
          }
          collided = true;
        }
      }
    }

    return collided;
  }

  /**
   * Spawn a new WaterParcel object entering the lower sump intake channel.
   * @param {boolean} [instantAtIntake]
   * @returns {WaterParcel}
   */
  function spawnWaterParcel(instantAtIntake, lane, mechRef) {
    const id = gameState.nextParcelId;
    gameState.nextParcelId += 1;
    const activeLane = lane || 'center';
    const mechId = mechRef ? mechRef.id : 'mech-2';
    let startX;
    let startY;
    if (mechRef) {
      startX = instantAtIntake ? mechRef.intakeX : mechRef.sumpSpawnX;
      startY = instantAtIntake ? mechRef.intakeY : mechRef.sumpSpawnY;
    } else if (activeLane === 'west') {
      startX = instantAtIntake ? PARCEL_PHYSICS.westIntakeX : PARCEL_PHYSICS.westSumpSpawnX;
      startY = instantAtIntake ? PARCEL_PHYSICS.splitIntakeY : PARCEL_PHYSICS.sumpSpawnY;
    } else if (activeLane === 'east') {
      startX = instantAtIntake ? PARCEL_PHYSICS.eastIntakeX : PARCEL_PHYSICS.eastSumpSpawnX;
      startY = instantAtIntake ? PARCEL_PHYSICS.splitIntakeY : PARCEL_PHYSICS.sumpSpawnY;
    } else {
      startX = instantAtIntake ? PARCEL_PHYSICS.intakeX : PARCEL_PHYSICS.sumpSpawnX;
      startY = instantAtIntake ? PARCEL_PHYSICS.intakeY : PARCEL_PHYSICS.sumpSpawnY;
    }
    return new WaterParcel(id, startX, startY, activeLane, mechId);
  }

  /**
   * Circle-to-circle collision detection helper for parcels, buckets, and collection points.
   * @param {{x: number, y: number, radius: number}} a
   * @param {{x: number, y: number, radius: number}} b
   * @returns {boolean}
   */
  function circlesOverlap(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const sumR = a.radius + b.radius;
    return dx * dx + dy * dy <= sumR * sumR;
  }

  /**
   * Create the separate special unstable floor tile objects.
   * @returns {Array<Object>}
   */
  function createUnstableTiles() {
    return UNSTABLE_TILE_SPECS.map(function (spec) {
      return {
        id: spec.id,
        x: spec.x,
        y: spec.y,
        width: spec.width,
        height: spec.height,
        solid: true,
        isUnstable: true,
        collidable: true,
        state: UNSTABLE_TILE_STATES.INTACT,
        countdown: UNSTABLE_TILE_CONFIG.collapseDelay,
        regenTimer: 0,
        warningDustTimer: 0,
        regrowProgress: 1
      };
    });
  }

  /**
   * Reset all unstable floor tiles and crumble debris to intact state
   * (disabled on stable tutorial floors such as Level 1).
   */
  function resetUnstableTiles() {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && level.enableUnstableTiles === false) {
      gameState.unstableTiles = [];
      gameState.tileDebris = [];
      return;
    }
    gameState.unstableTiles = createUnstableTiles();
    gameState.tileDebris = [];
  }

  /**
   * Return static solid conservatory platforms for the active level.
   * Level 3 includes elevated safe canopy platforms.
   * @returns {Array<Object>}
   */
  function getActiveBasePlatforms() {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && level.frozenMode) {
      return CONSERVATORY_PLATFORMS.concat(FROZEN_EXTRA_PLATFORMS).map(function (plat) {
        return Object.assign({}, plat, { isIcy: true });
      });
    }
    if (level && level.extraSafePlatforms) {
      return CONSERVATORY_PLATFORMS.concat(LEVEL3_SAFE_PLATFORMS);
    }
    return CONSERVATORY_PLATFORMS.slice();
  }

  /**
   * Return active Safe Zone sanctuary regions for the current level.
   * @returns {Array<Object>}
   */
  function getActiveSafeZones() {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && level.extraSafePlatforms) {
      return SAFE_ZONES.concat(LEVEL3_SAFE_ZONES);
    }
    return SAFE_ZONES.slice();
  }

  /**
   * Return all currently solid collidable surfaces (normal platforms + intact/warning unstable tiles).
   * @returns {Array<Object>}
   */
  function getCollidablePlatforms() {
    const list = getActiveBasePlatforms();
    for (let i = 0; i < gameState.unstableTiles.length; i += 1) {
      const tile = gameState.unstableTiles[i];
      if (tile.collidable) {
        list.push(tile);
      }
    }
    for (let b = 0; b < gameState.temporaryBridges.length; b += 1) {
      const bridge = gameState.temporaryBridges[b];
      if (bridge.collidable) {
        list.push(bridge);
      }
    }
    for (let o = 0; o < gameState.iceObstacles.length; o += 1) {
      const obs = gameState.iceObstacles[o];
      if (obs.solid && !obs.broken) {
        list.push(obs);
      }
    }
    for (let mp = 0; mp < gameState.movingPlatforms.length; mp += 1) {
      list.push(gameState.movingPlatforms[mp]);
    }
    for (let dr = 0; dr < gameState.interactiveDoors.length; dr += 1) {
      const door = gameState.interactiveDoors[dr];
      if (door.solid && !door.open) {
        list.push(door);
      }
    }
    return list;
  }

  /**
   * Activate a botanical rune switch, opening its interactive door and revealing
   * its hidden passage & Archimedes mechanism.
   * @param {Object} sw
   */
  function activateHiddenSwitch(sw) {
    if (!sw || sw.activated) {
      return;
    }
    sw.activated = true;
    spawnInteractionBurst(sw.x, sw.y, '#62e0b6', 12);
    const door = gameState.interactiveDoors.find(function (d) { return d.id === sw.doorId; });
    if (door) {
      door.open = true;
      door.solid = false;
    }
    const passage = gameState.hiddenPassages.find(function (p) { return p.id === sw.passageId; });
    if (passage) {
      passage.revealed = true;
    }
    const mech = gameState.mechanisms.find(function (m) { return m.id === sw.mechId; });
    if (mech) {
      mech.hidden = false;
      mech.unlocked = true;
    }
    gameState.ripples.push({ x: sw.x, y: sw.y, radius: 14, alpha: 0.95 });
    gameState.liftFeedbacks.push({
      x: sw.x,
      y: sw.y - 20,
      text: sw.label + ' ACTIVATED!',
      alpha: 1
    });
  }

  /**
   * Update moving platforms, interactive doors, and hidden passage fade-outs (Level 6).
   * @param {number} dt
   */
  function updateHiddenGreenhouseSystems(dt) {
    const t = gameState.animationTime;
    for (let i = 0; i < gameState.movingPlatforms.length; i += 1) {
      const plat = gameState.movingPlatforms[i];
      const prevX = plat.x;
      const prevY = plat.y;
      const wave = Math.sin(t * plat.speed + plat.phase);
      const nextCenterX = plat.baseX + wave * plat.ampX;
      const nextY = plat.baseY + Math.cos(t * plat.speed + plat.phase) * plat.ampY;
      plat.x = nextCenterX - plat.width / 2;
      plat.y = nextY;
      plat.dx = plat.x - prevX;
      plat.dy = plat.y - prevY;
    }

    for (let d = 0; d < gameState.interactiveDoors.length; d += 1) {
      const door = gameState.interactiveDoors[d];
      const targetProg = door.open ? 1 : 0;
      door.openProgress += (targetProg - door.openProgress) * Math.min(1, dt * 8);
    }

    for (let p = 0; p < gameState.hiddenPassages.length; p += 1) {
      const pas = gameState.hiddenPassages[p];
      const targetAlpha = pas.revealed ? 0.1 : 0.88;
      pas.revealAlpha += (targetAlpha - pas.revealAlpha) * Math.min(1, dt * 6);
    }
  }

  /**
   * Activate a temporary bridge span for its configured duration.
   * @param {Object} bridge
   */
  function activateTemporaryBridge(bridge) {
    if (!bridge) {
      return;
    }
    bridge.state = 'ACTIVE';
    bridge.collidable = true;
    bridge.timer = bridge.duration;
  }

  /**
   * Update temporary bridge timers so they solidify temporarily and expire cleanly.
   * @param {number} dt
   */
  function updateTemporaryBridges(dt) {
    if (gameState.phase !== 'PLAYING' || gameState.levelCompleted || gameState.levelLost) {
      return;
    }
    for (let i = 0; i < gameState.temporaryBridges.length; i += 1) {
      const bridge = gameState.temporaryBridges[i];
      if (bridge.state === 'ACTIVE') {
        bridge.timer = Math.max(0, bridge.timer - dt);
        if (bridge.timer === 0) {
          bridge.state = 'EXPIRED';
          bridge.collidable = false;
        }
      }
    }
  }

  /**
   * Trigger a 2-second warning countdown when the explorer steps onto an intact unstable tile.
   * @param {Object} tile
   */
  function triggerUnstableTile(tile) {
    if (!tile || !tile.isUnstable || tile.state !== UNSTABLE_TILE_STATES.INTACT) {
      return;
    }
    tile.state = UNSTABLE_TILE_STATES.WARNING;
    tile.countdown = UNSTABLE_TILE_CONFIG.collapseDelay;
    tile.warningDustTimer = 0.05;
  }

  /**
   * Crumble an unstable tile after its 2-second countdown: remove collision and spawn debris.
   * @param {Object} tile
   */
  function collapseUnstableTile(tile) {
    tile.state = UNSTABLE_TILE_STATES.COLLAPSED;
    tile.collidable = false;
    tile.countdown = 0;
    tile.regenTimer = UNSTABLE_TILE_CONFIG.regenerateDelay;
    playSound('crumble');

    // Spawn tumbling sandstone crumble chunks
    const chunkColors = ['#7c5838', '#5e4128', '#c48341', '#46301d'];
    for (let i = 0; i < 10; i += 1) {
      const frac = (i + 0.5) / 10;
      gameState.tileDebris.push({
        x: tile.x + frac * tile.width,
        y: tile.y + (i % 2) * 7,
        vx: (frac - 0.5) * 115 + ((i % 3) - 1) * 18,
        vy: -45 - (i % 3) * 28,
        size: 5 + (i % 3) * 2.5,
        angle: i * 0.7,
        spin: (i % 2 === 0 ? 1 : -1) * (4 + (i % 4) * 1.6),
        alpha: 1,
        color: chunkColors[i % chunkColors.length]
      });
    }

    spawnDustPuffs(tile.x + tile.width * 0.3, tile.y + 6, 4);
    spawnDustPuffs(tile.x + tile.width * 0.7, tile.y + 6, 4);
    spawnInteractionBurst(tile.x + tile.width / 2, tile.y + 8, '#f4b04c', 8);
  }

  /**
   * Update all unstable floor tiles: 2s countdown, crumble, regeneration, and falling debris.
   * @param {number} dt
   */
  function updateUnstableTiles(dt) {
    const playerBounds = getPlayerBounds();

    for (let i = 0; i < gameState.unstableTiles.length; i += 1) {
      const tile = gameState.unstableTiles[i];

      if (tile.regrowProgress < 1) {
        tile.regrowProgress = Math.min(1, tile.regrowProgress + dt * 3.5);
      }

      if (tile.state === UNSTABLE_TILE_STATES.WARNING) {
        tile.countdown = Math.max(0, tile.countdown - dt);
        tile.warningDustTimer -= dt;

        // Drop warning pebbles & dust while trembling
        if (tile.warningDustTimer <= 0) {
          tile.warningDustTimer = 0.16;
          const offset = ((Math.sin(gameState.animationTime * 19 + i) + 1) * 0.5) * tile.width;
          gameState.tileDebris.push({
            x: tile.x + offset,
            y: tile.y + tile.height,
            vx: (offset - tile.width / 2) * 0.4,
            vy: 15,
            size: 2.8,
            angle: 0,
            spin: 3,
            alpha: 0.85,
            color: '#c48341'
          });
        }

        if (tile.countdown <= 0) {
          collapseUnstableTile(tile);
        }
      } else if (tile.state === UNSTABLE_TILE_STATES.COLLAPSED) {
        tile.regenTimer = Math.max(0, tile.regenTimer - dt);
        if (tile.regenTimer <= 0) {
          // Delay regeneration slightly if the explorer is mid-overlap with the tile's box
          const playerOverlaps =
            playerBounds.right > tile.x + 2 &&
            playerBounds.left < tile.x + tile.width - 2 &&
            playerBounds.bottom > tile.y + 2 &&
            playerBounds.top < tile.y + tile.height - 2;

          if (!playerOverlaps) {
            tile.state = UNSTABLE_TILE_STATES.INTACT;
            tile.collidable = true;
            tile.countdown = UNSTABLE_TILE_CONFIG.collapseDelay;
            tile.regrowProgress = 0;
          }
        }
      }
    }

    // Update tumbling debris chunks
    for (let i = gameState.tileDebris.length - 1; i >= 0; i -= 1) {
      const d = gameState.tileDebris[i];
      d.vy += UNSTABLE_TILE_CONFIG.debrisGravity * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.angle += d.spin * dt;
      d.alpha -= dt * 1.15;
      if (d.y > 530 || d.alpha <= 0) {
        gameState.tileDebris.splice(i, 1);
      }
    }
  }

  /**
   * Compute deterministic position along a spore cloud's defined path at time t.
   * @param {Object} spec
   * @param {number} t
   * @returns {{x: number, y: number}}
   */
  function getSporeCloudPosition(spec, t) {
    const theta = t * spec.speed + spec.phase;
    if (spec.pathType === 'lissajous') {
      return {
        x: spec.centerX + Math.sin(theta * 2) * spec.ampX,
        y: spec.centerY + Math.cos(theta * 3) * spec.ampY
      };
    }
    if (spec.pathType === 'orbit') {
      return {
        x: spec.centerX + Math.cos(theta) * spec.ampX,
        y: spec.centerY + Math.sin(theta) * spec.ampY
      };
    }
    if (spec.pathType === 'figure8') {
      return {
        x: spec.centerX + Math.sin(theta) * spec.ampX,
        y: spec.centerY + Math.sin(theta * 2) * spec.ampY
      };
    }
    return {
      x: spec.centerX + Math.sin(theta) * spec.ampX,
      y: spec.centerY + Math.cos(theta * 2) * spec.ampY
    };
  }

  /**
   * Create the floating spore cloud hazard objects along their defined paths.
   * @returns {Array<Object>}
   */
  function createSporeClouds() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const specs = level && (level.rootMode || level.grandMode)
      ? SPORE_CLOUD_SPECS_ROOT
      : level && level.hiddenMode
        ? SPORE_CLOUD_SPECS_HIDDEN
        : level && (level.denseGarden || level.frozenMode)
          ? SPORE_CLOUD_SPECS_GARDEN
          : SPORE_CLOUD_SPECS;
    return specs.map(function (spec) {
      const pos = getSporeCloudPosition(spec, 0);
      return {
        id: spec.id,
        spec: spec,
        x: pos.x,
        y: pos.y,
        radius: spec.radius,
        active: false,
        warning: false
      };
    });
  }

  /**
   * Reset level-specific auxiliary rotating sluice & canopy turbine mechanisms.
   */
  function resetRotatingMechanisms() {
    const level = gameState.levels[gameState.activeLevelIndex];
    gameState.gateWaitCooldown = 0;
    if (!level || !level.rotatingHazards) {
      gameState.rotatingMechanisms = [];
      return;
    }
    gameState.rotatingMechanisms = ROTATING_MECHANISM_SPECS.map(function (spec) {
      return {
        id: spec.id,
        label: spec.label,
        x: spec.x,
        y: spec.y,
        radius: spec.radius,
        speed: spec.speed,
        angle: spec.phase,
        isSluice: spec.isSluice,
        cpId: spec.cpId,
        isOpen: Math.abs(Math.cos(spec.phase)) >= 0.55,
        blockedPulse: 0
      };
    });
  }

  /**
   * Update auxiliary rotating sluice gates and canopy turbines.
   * @param {number} dt
   */
  function updateRotatingMechanisms(dt) {
    if (gameState.gateWaitCooldown > 0) {
      gameState.gateWaitCooldown = Math.max(0, gameState.gateWaitCooldown - dt);
    }
    for (let i = 0; i < gameState.rotatingMechanisms.length; i += 1) {
      const rotor = gameState.rotatingMechanisms[i];
      rotor.angle = normalizeAngle(rotor.angle + rotor.speed * dt);
      rotor.isOpen = Math.abs(Math.cos(rotor.angle)) >= 0.55;
      if (rotor.blockedPulse > 0) {
        rotor.blockedPulse = Math.max(0, rotor.blockedPulse - dt);
      }
    }
  }

  /**
   * Return the active spore hazard timing and exposure configuration for the current level.
   * @returns {{calmDuration: number, warningDuration: number, activeDuration: number, exposureRate: number}}
   */
  function getLevelSporeConfig() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const override = level && level.sporeConfig ? level.sporeConfig : null;
    return {
      calmDuration: override && override.calmDuration ? override.calmDuration : CONTAMINATION_CONFIG.calmDuration,
      warningDuration: override && override.warningDuration ? override.warningDuration : CONTAMINATION_CONFIG.warningDuration,
      activeDuration: override && override.activeDuration ? override.activeDuration : CONTAMINATION_CONFIG.activeDuration,
      exposureRate: override && override.exposureRate ? override.exposureRate : CONTAMINATION_CONFIG.exposureRate
    };
  }

  /**
   * Reset all spore clouds, contamination meter, cycle state, and lose state
   * (disabled on calm tutorial levels such as Level 1).
   */
  function resetContaminationSystem() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const sporeCfg = getLevelSporeConfig();
    gameState.contamination = 0;
    gameState.levelLost = false;
    gameState.loseReason = '';
    gameState.sporeCycleState = SPORE_CYCLE_STATES.CALM;
    gameState.sporeCycleTimer = sporeCfg.calmDuration;
    gameState.sporeTime = 0;
    gameState.playerInSporeZone = false;
    gameState.playerInSafeZone = false;
    gameState.sporeClouds = level && level.enableSporeHazards === false
      ? []
      : createSporeClouds();
  }

  /**
   * Check whether a circle overlaps an axis-aligned rectangle.
   * @param {number} cx
   * @param {number} cy
   * @param {number} r
   * @param {{left: number, right: number, top: number, bottom: number}} rect
   * @returns {boolean}
   */
  function circleIntersectsRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.left, Math.min(cx, rect.right));
    const closestY = Math.max(rect.top, Math.min(cy, rect.bottom));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  /**
   * Check whether the explorer's center/feet lie inside any Safe Zone sanctuary.
   * @returns {boolean}
   */
  function isPlayerInSafeZone() {
    const bounds = getPlayerBounds();
    const centerX = (bounds.left + bounds.right) * 0.5;
    const centerY = (bounds.top + bounds.bottom) * 0.5;
    const zones = getActiveSafeZones();

    for (let i = 0; i < zones.length; i += 1) {
      const sz = zones[i];
      if (
        centerX >= sz.x &&
        centerX <= sz.x + sz.width &&
        centerY >= sz.y &&
        centerY <= sz.y + sz.height
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Trigger the lose condition when spore contamination reaches 100%.
   */
  /**
   * Spawn a radial ring and directional sparkles on player/mechanism interaction.
   * @param {number} x
   * @param {number} y
   * @param {string} [color]
   * @param {number} [count]
   */
  function spawnInteractionBurst(x, y, color, count) {
    const vfx = gameState.vfx;
    const burstColor = color || '#7de4fa';
    const sparkCount = Math.min(16, count || 8);
    gameState.ripples.push({ x: x, y: y, radius: 8, alpha: 0.9 });
    for (let i = 0; i < sparkCount; i += 1) {
      if (vfx.interactionBursts.length >= GAME_CONFIG.maxParticles) {
        vfx.interactionBursts.shift();
      }
      const angle = (i / sparkCount) * Math.PI * 2 + (i % 2) * 0.18;
      const speed = 42 + (i % 4) * 26;
      vfx.interactionBursts.push({
        x: x,
        y: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + (i % 3) * 0.9,
        color: burstColor,
        alpha: 0.95
      });
    }
  }

  /**
   * Spawn celebratory golden petals and emerald sparkles on level victory.
   */
  function spawnVictoryCelebration() {
    const vfx = gameState.vfx;
    const colors = ['#f2cf83', '#6fd398', '#7de4fa', '#ffe8a3'];
    for (let i = 0; i < 42; i += 1) {
      if (vfx.celebrationParticles.length >= GAME_CONFIG.maxParticles) {
        vfx.celebrationParticles.shift();
      }
      const spawnX = 180 + ((i * 79) % 920);
      const angle = -Math.PI * 0.5 + ((i % 7) - 3) * 0.24;
      const speed = 95 + (i % 5) * 34;
      vfx.celebrationParticles.push({
        x: spawnX,
        y: 440 - (i % 4) * 45,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: 3.5 + (i % 3) * 1.4,
        rot: i * 0.6,
        vRot: (i % 2 === 0 ? 1 : -1) * (2.2 + (i % 3)),
        color: colors[i % colors.length],
        alpha: 1
      });
    }
  }

  /**
   * Spawn drifting crimson-violet spore haze motes on level defeat.
   */
  function spawnDefeatParticles() {
    const vfx = gameState.vfx;
    for (let i = 0; i < 28; i += 1) {
      if (vfx.defeatParticles.length >= GAME_CONFIG.maxParticles) {
        vfx.defeatParticles.shift();
      }
      vfx.defeatParticles.push({
        x: 160 + ((i * 93) % 960),
        y: 130 + ((i * 67) % 360),
        vx: ((i % 5) - 2) * 16,
        vy: 18 + (i % 4) * 10,
        radius: 3 + (i % 4) * 1.3,
        color: i % 2 === 0 ? '#ff6b7a' : '#c985ff',
        alpha: 0.85
      });
    }
  }

  /**
   * Start a smooth conservatory curtain fade transition when entering or switching levels.
   * @param {Object|null} level
   */
  function triggerLevelTransition(level) {
    const vfx = gameState.vfx;
    vfx.transitionTimer = vfx.transitionDuration;
    vfx.transitionAlpha = 1;
    vfx.transitionTitle = level ? ('Level ' + String(level.id) + ': ' + level.title) : 'Conservatory';
  }

  /**
   * Lazily initialize or resume the procedural Web Audio API sound & music engine.
   */
  function ensureAudioContext() {
    const a = gameState.audio;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioCtx === 'function' && !a.ctx) {
      try {
        a.ctx = new AudioCtx();
        a.musicGain = a.ctx.createGain();
        a.sfxGain = a.ctx.createGain();
        a.musicGain.connect(a.ctx.destination);
        a.sfxGain.connect(a.ctx.destination);
      } catch (_) {
        a.ctx = null;
      }
    }
    if (a.ctx && a.ctx.state === 'suspended' && typeof a.ctx.resume === 'function') {
      try {
        a.ctx.resume();
      } catch (_) {}
    }
    a.unlocked = true;
    startBackgroundMusic();
    syncAudioSettings();
  }

  /**
   * Schedule a brief melodic tone via Web Audio API without blocking gameplay.
   * @param {'music'|'sfx'} bus
   * @param {Object} opts
   */
  function scheduleAudioTone(bus, opts) {
    const a = gameState.audio;
    if (!a.ctx) return;
    const targetGain = bus === 'music' ? a.musicGain : a.sfxGain;
    if (!targetGain) return;

    try {
      const now = a.ctx.currentTime + (opts.delay || 0);
      const dur = opts.duration || 0.14;
      const osc = a.ctx.createOscillator();
      const env = a.ctx.createGain();
      osc.type = opts.type || 'sine';
      osc.frequency.setValueAtTime(opts.freq || 440, now);
      if (opts.endFreq) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.endFreq), now + dur);
      }
      const peak = opts.gain || 0.16;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(peak, now + Math.min(0.02, dur * 0.25));
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(env);
      env.connect(targetGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (_) {}
  }

  /**
   * Synchronize Web Audio master gain nodes & Pause Menu volume slider/button readouts.
   */
  function syncAudioSettings() {
    const a = gameState.audio;
    const p = gameState.pauseEls;

    const effMusic = a.musicMuted ? 0 : (gameState.phase === 'PAUSED' ? a.musicVolume * 0.25 : a.musicVolume);
    const effSfx = a.sfxMuted ? 0 : a.sfxVolume;

    if (a.musicGain && a.ctx) {
      try {
        a.musicGain.gain.setValueAtTime(effMusic * 0.38, a.ctx.currentTime);
      } catch (_) {
        a.musicGain.gain.value = effMusic * 0.38;
      }
    }
    if (a.sfxGain && a.ctx) {
      try {
        a.sfxGain.gain.setValueAtTime(effSfx * 0.55, a.ctx.currentTime);
      } catch (_) {
        a.sfxGain.gain.value = effSfx * 0.55;
      }
    }

    const mPct = Math.round((a.musicMuted ? 0 : a.musicVolume) * 100);
    const sPct = Math.round((a.sfxMuted ? 0 : a.sfxVolume) * 100);
    if (p.musicSlider) p.musicSlider.value = String(Math.round(a.musicVolume * 100));
    if (p.musicValue) p.musicValue.textContent = a.musicMuted ? 'Muted' : String(mPct) + '%';
    if (p.musicToggleBtn) {
      p.musicToggleBtn.textContent = a.musicMuted ? '♪ Music (Off)' : '♪ Music';
      if (p.musicToggleBtn.classList) p.musicToggleBtn.classList.toggle('is-muted', a.musicMuted);
    }
    if (p.sfxSlider) p.sfxSlider.value = String(Math.round(a.sfxVolume * 100));
    if (p.sfxValue) p.sfxValue.textContent = a.sfxMuted ? 'Muted' : String(sPct) + '%';
    if (p.sfxToggleBtn) {
      p.sfxToggleBtn.textContent = a.sfxMuted ? '✦ Sound (Off)' : '✦ Sound SFX';
      if (p.sfxToggleBtn.classList) p.sfxToggleBtn.classList.toggle('is-muted', a.sfxMuted);
    }
  }

  /**
   * Set background music volume (0..1 or 0..100).
   * @param {number} vol
   * @returns {number}
   */
  function setMusicVolume(vol) {
    const normalized = vol > 1 ? vol / 100 : vol;
    gameState.audio.musicVolume = Math.max(0, Math.min(1, Number(normalized) || 0));
    if (gameState.audio.musicVolume > 0 && gameState.audio.musicMuted) {
      gameState.audio.musicMuted = false;
    }
    syncAudioSettings();
    return gameState.audio.musicVolume;
  }

  /**
   * Set sound effect volume (0..1 or 0..100).
   * @param {number} vol
   * @returns {number}
   */
  function setSfxVolume(vol) {
    const normalized = vol > 1 ? vol / 100 : vol;
    gameState.audio.sfxVolume = Math.max(0, Math.min(1, Number(normalized) || 0));
    if (gameState.audio.sfxVolume > 0 && gameState.audio.sfxMuted) {
      gameState.audio.sfxMuted = false;
    }
    syncAudioSettings();
    return gameState.audio.sfxVolume;
  }

  /** Toggle background music mute state cleanly. */
  function toggleMusicMute() {
    gameState.audio.musicMuted = !gameState.audio.musicMuted;
    syncAudioSettings();
    return gameState.audio.musicMuted;
  }

  /** Toggle sound effects mute state cleanly. */
  function toggleSfxMute() {
    gameState.audio.sfxMuted = !gameState.audio.sfxMuted;
    syncAudioSettings();
    return gameState.audio.sfxMuted;
  }

  /**
   * Schedule one ambient glasshouse music step on the conservatory arpeggio loop.
   */
  function playBackgroundMusicStep() {
    const a = gameState.audio;
    if (a.musicMuted || a.musicVolume <= 0) {
      return;
    }
    const notes = [293.66, 349.23, 440.0, 523.25, 659.25, 440.0, 392.0, 329.63];
    const freq = notes[a.musicStep % notes.length];
    a.musicStep += 1;
    a.eventCounts.musicNotes += 1;
    scheduleAudioTone('music', { type: 'sine', freq: freq, endFreq: freq * 1.005, duration: 0.78, gain: 0.14 });
    if (a.musicStep % 4 === 1) {
      scheduleAudioTone('music', { type: 'triangle', freq: freq * 0.5, duration: 1.4, gain: 0.08 });
    }
  }

  /**
   * Start gentle background conservatory music loop once unlocked.
   */
  function startBackgroundMusic() {
    const a = gameState.audio;
    if (a.musicTimerId !== null) {
      return;
    }
    playBackgroundMusicStep();
    if (typeof window.setInterval === 'function') {
      a.musicTimerId = window.setInterval(playBackgroundMusicStep, 850);
    }
  }

  /**
   * Play a synthesized conservatory sound effect cleanly with per-type rate limiting.
   * @param {'rotate'|'waterMove'|'waterDelivery'|'crumble'|'sporeWarning'|'victory'|'defeat'|'pause'} type
   * @returns {boolean}
   */
  function playSound(type) {
    const a = gameState.audio;
    const nowSec = gameState.animationTime || 0;
    const cooldowns = { rotate: 0.095, waterMove: 0.16, crumble: 0.18, sporeWarning: 0.35 };
    if (cooldowns[type] && a.lastSfxAt[type] >= 0 && Math.abs(nowSec - a.lastSfxAt[type]) < cooldowns[type]) {
      return false;
    }
    if (cooldowns[type] !== undefined) {
      a.lastSfxAt[type] = nowSec;
    }

    a.lastSound = type;
    if (typeof a.eventCounts[type] === 'number') {
      a.eventCounts[type] += 1;
    }
    if (a.sfxMuted || a.sfxVolume <= 0 || !a.ctx) {
      return true;
    }

    if (type === 'rotate') {
      scheduleAudioTone('sfx', { type: 'triangle', freq: 245, endFreq: 145, duration: 0.05, gain: 0.12 });
    } else if (type === 'waterMove') {
      scheduleAudioTone('sfx', { type: 'sine', freq: 360, endFreq: 540, duration: 0.12, gain: 0.11 });
    } else if (type === 'waterDelivery') {
      scheduleAudioTone('sfx', { type: 'sine', freq: 587.33, duration: 0.14, gain: 0.18, delay: 0 });
      scheduleAudioTone('sfx', { type: 'sine', freq: 880.0, duration: 0.18, gain: 0.18, delay: 0.08 });
      scheduleAudioTone('sfx', { type: 'triangle', freq: 1174.66, duration: 0.24, gain: 0.14, delay: 0.16 });
    } else if (type === 'crumble') {
      scheduleAudioTone('sfx', { type: 'sawtooth', freq: 135, endFreq: 48, duration: 0.26, gain: 0.2 });
      scheduleAudioTone('sfx', { type: 'triangle', freq: 190, endFreq: 75, duration: 0.18, gain: 0.14, delay: 0.05 });
    } else if (type === 'sporeWarning') {
      scheduleAudioTone('sfx', { type: 'sine', freq: 330, endFreq: 294, duration: 0.14, gain: 0.18, delay: 0 });
      scheduleAudioTone('sfx', { type: 'sine', freq: 495, endFreq: 440, duration: 0.18, gain: 0.16, delay: 0.15 });
    } else if (type === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, idx) {
        scheduleAudioTone('sfx', { type: 'triangle', freq: f, duration: 0.26, gain: 0.18, delay: idx * 0.1 });
      });
    } else if (type === 'defeat') {
      [329.63, 293.66, 220.0].forEach(function (f, idx) {
        scheduleAudioTone('sfx', { type: 'sawtooth', freq: f, endFreq: f * 0.92, duration: 0.26, gain: 0.15, delay: idx * 0.14 });
      });
    } else if (type === 'pause') {
      const f0 = gameState.phase === 'PAUSED' ? 440 : 330;
      const f1 = gameState.phase === 'PAUSED' ? 330 : 440;
      scheduleAudioTone('sfx', { type: 'sine', freq: f0, endFreq: f1, duration: 0.12, gain: 0.12 });
    }
    return true;
  }

  /**
   * Trigger a lose condition for spore contamination, timer expiry, or failed objectives.
   * @param {'CONTAMINATION'|'TIME_UP'|'OBJECTIVE_FAILED'} [reason]
   * @param {string} [customMessage]
   */
  function triggerLoseCondition(reason, customMessage) {
    if (gameState.levelLost || gameState.levelCompleted) {
      return;
    }
    const level = gameState.levels[gameState.activeLevelIndex];
    gameState.loseReason = reason || 'CONTAMINATION';
    if (gameState.loseReason === 'CONTAMINATION') {
      gameState.contamination = CONTAMINATION_CONFIG.maxContamination;
      gameState.loseMessage = customMessage || 'Spore contamination reached 100% — shelter inside clean-air Safe Zones during surges.';
    } else if (gameState.loseReason === 'OBJECTIVE_FAILED') {
      gameState.loseMessage = customMessage || (level && level.failureObjectiveMessage) || 'Level objectives failed before completion.';
    } else {
      gameState.loseMessage = customMessage || (level && level.failureObjectiveMessage) || 'The conservatory timer expired before all cisterns were filled.';
    }
    gameState.levelLost = true;
    gameState.phase = 'LOST';
    playSound('defeat');
    spawnDefeatParticles();
    selectMechanism(false);
    syncHud();
  }

  /**
   * Update spore cloud paths, contamination cycle warnings, safe-zone shielding,
   * contamination meter accumulation/purification, and lose condition.
   * @param {number} dt
   */
  function updateContaminationSystem(dt) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && level.enableSporeHazards === false) {
      gameState.sporeCycleState = SPORE_CYCLE_STATES.CALM;
      gameState.contamination = 0;
      gameState.playerInSporeZone = false;
      gameState.playerInSafeZone = false;
      return;
    }

    gameState.sporeTime += dt;

    // Move all spore clouds smoothly along their defined parametric paths
    for (let i = 0; i < gameState.sporeClouds.length; i += 1) {
      const cloud = gameState.sporeClouds[i];
      const pos = getSporeCloudPosition(cloud.spec, gameState.sporeTime);
      cloud.x = pos.x;
      cloud.y = pos.y;
    }

    if (gameState.phase !== 'PLAYING' || gameState.levelCompleted || gameState.levelLost) {
      gameState.playerInSafeZone = isPlayerInSafeZone();
      gameState.playerInSporeZone = false;
      return;
    }

    // Advance contamination cycle state machine (CALM -> WARNING -> ACTIVE -> CALM)
    const sporeCfg = getLevelSporeConfig();
    gameState.sporeCycleTimer -= dt;
    if (gameState.sporeCycleTimer <= 0) {
      if (gameState.sporeCycleState === SPORE_CYCLE_STATES.CALM) {
        gameState.sporeCycleState = SPORE_CYCLE_STATES.WARNING;
        gameState.sporeCycleTimer = sporeCfg.warningDuration;
        playSound('sporeWarning');
      } else if (gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING) {
        gameState.sporeCycleState = SPORE_CYCLE_STATES.ACTIVE;
        gameState.sporeCycleTimer = sporeCfg.activeDuration;
      } else {
        gameState.sporeCycleState = SPORE_CYCLE_STATES.CALM;
        gameState.sporeCycleTimer = sporeCfg.calmDuration;
      }
    }

    const isWarning = gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING;
    const isActive = gameState.sporeCycleState === SPORE_CYCLE_STATES.ACTIVE;

    for (let i = 0; i < gameState.sporeClouds.length; i += 1) {
      gameState.sporeClouds[i].warning = isWarning;
      gameState.sporeClouds[i].active = isActive;
    }

    const playerBounds = getPlayerBounds();
    const inSafe = isPlayerInSafeZone();
    gameState.playerInSafeZone = inSafe;

    let touchingSpore = false;
    if (isActive && !inSafe) {
      for (let i = 0; i < gameState.sporeClouds.length; i += 1) {
        const cloud = gameState.sporeClouds[i];
        if (circleIntersectsRect(cloud.x, cloud.y, cloud.radius, playerBounds)) {
          touchingSpore = true;
          break;
        }
      }
    }
    gameState.playerInSporeZone = touchingSpore;

    const prevInt = Math.round(gameState.contamination);
    if (touchingSpore) {
      gameState.contamination = Math.min(
        CONTAMINATION_CONFIG.maxContamination,
        gameState.contamination + sporeCfg.exposureRate * dt
      );
      if (prevInt < 75 && Math.round(gameState.contamination) >= 75) {
        playSound('sporeWarning');
      }
      if (gameState.contamination >= CONTAMINATION_CONFIG.maxContamination) {
        triggerLoseCondition('CONTAMINATION');
        return;
      }
    } else if (inSafe) {
      gameState.contamination = Math.max(
        0,
        gameState.contamination - CONTAMINATION_CONFIG.safePurifyRate * dt
      );
    } else {
      gameState.contamination = Math.max(
        0,
        gameState.contamination - CONTAMINATION_CONFIG.openAirDecayRate * dt
      );
    }

    if (Math.round(gameState.contamination) !== prevInt) {
      syncHud();
    }
  }

  /**
   * Reset all water parcels, collection points, and delivery tracking.
   */
  function resetWaterSystem() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const target = level ? level.water : 6;
    gameState.collectedWater = 0;
    gameState.waterCount = 0;
    gameState.deliveredCount = 0;
    gameState.targetParcels = target;
    gameState.maxWater = target;
    gameState.levelCompleted = false;
    gameState.waterDeliveryState = DELIVERY_STATES.WAITING;
    gameState.deliveryTimer = 0;
    gameState.lastDeliveredLabel = '';
    gameState.nextParcelId = 1;
    gameState.waterCollectionPoints = createWaterCollectionPoints();
    if (level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)) {
      gameState.waterParcels = gameState.mechanisms.map(function (m) {
        return spawnWaterParcel(true, 'center', m);
      });
    } else if (level && level.splitLanes) {
      gameState.waterParcels = [spawnWaterParcel(true, 'west'), spawnWaterParcel(true, 'east')];
    } else {
      gameState.waterParcels = [spawnWaterParcel(true, 'center')];
    }
    gameState.liftFeedbacks = [];
    gameState.solidCollisionsResolved = 0;
  }

  /**
   * Check whether a logical world point lies on the central Archimedes mechanism.
   * @param {number} wx
   * @param {number} wy
   * @returns {boolean}
   */
  function findMechanismAtPoint(wx, wy) {
    const list = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];
    for (let i = 0; i < list.length; i += 1) {
      const mech = list[i];
      const dx = wx - mech.pivotX;
      const dy = wy - mech.pivotY;
      if (Math.hypot(dx, dy) <= mech.armRadius + 28) {
        return mech;
      }
    }
    const center = gameState.mechanism;
    const onAngleBadge = wx >= center.pivotX - 130 && wx <= center.pivotX + 130 && wy >= 92 && wy <= 126;
    const onContainer = wx >= 748 && wx <= 854 && wy >= 224 && wy <= 390;
    const hasLeftSiphon = gameState.waterCollectionPoints.some(function (pt) {
      return pt.id === 'left-siphon';
    });
    const onLeftSiphon = hasLeftSiphon && wx >= 476 && wx <= 544 && wy >= 196 && wy <= 284;
    if (onAngleBadge || onContainer || onLeftSiphon) {
      return center;
    }
    return null;
  }

  function isPointOnMechanism(wx, wy) {
    return Boolean(findMechanismAtPoint(wx, wy));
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
   * Map a difficulty string to a CSS tier class.
   * @param {string} difficulty
   * @returns {string}
   */
  function getDifficultyClass(difficulty) {
    const key = String(difficulty || '').toLowerCase();
    if (key === 'easy') return 'diff-easy';
    if (key === 'easy to medium') return 'diff-easy-medium';
    if (key === 'medium') return 'diff-medium';
    if (key === 'medium to hard') return 'diff-medium-hard';
    if (key === 'hard') return 'diff-hard';
    if (key === 'very hard') return 'diff-very-hard';
    return 'diff-final';
  }

  /**
   * Toggle visibility of a stage overlay element safely across real & mocked DOMs.
   * @param {HTMLElement|null} el
   * @param {boolean} visible
   */
  function setOverlayVisible(el, visible) {
    if (!el) return;
    el.hidden = !visible;
    if (el.classList && typeof el.classList.toggle === 'function') {
      el.classList.toggle('is-hidden', !visible);
    }
  }

  /**
   * Draw a miniature brass Archimedes wheel inside a level preview canvas.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} cx
   * @param {number} cy
   * @param {number} r
   * @param {string} spokeColor
   */
  function drawPreviewWheel(ctx, cx, cy, r, spokeColor) {
    ctx.strokeStyle = spokeColor;
    ctx.lineWidth = Math.max(1.2, r * 0.14);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.stroke();
    }

    ctx.fillStyle = '#0c2017';
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2.5, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }

  /**
   * Paint a unique miniature botanical diorama preview for any of the 8 conservatory levels.
   * @param {HTMLCanvasElement|null} canvasEl
   * @param {Object} level
   * @param {boolean} isLarge
   */
  function renderLevelPreviewCanvas(canvasEl, level, isLarge) {
    if (!canvasEl || typeof canvasEl.getContext !== 'function' || !level) {
      return;
    }
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    const w = canvasEl.width || (isLarge ? 380 : 176);
    const h = canvasEl.height || (isLarge ? 156 : 64);
    const theme = level.previewTheme || { skyTop: '#0d261d', skyBottom: '#1c4a37', accent: '#6fd398', motif: 'tutorial' };
    const locked = !level.unlocked;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Conservatory skylight gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, theme.skyTop);
    bg.addColorStop(1, theme.skyBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle glass dome ribs
    ctx.strokeStyle = 'rgba(218, 248, 236, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 4; i += 1) {
      const gx = (w / 5) * i;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx + (i - 2.5) * 4, h * 0.84);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.88, Math.min(w * 0.44, h * 0.82), Math.PI, Math.PI * 2);
    ctx.stroke();

    // Floor terrace
    ctx.fillStyle = theme.motif === 'frozen' ? '#1c4459' : theme.motif === 'roots' ? '#24180f' : '#142d21';
    ctx.fillRect(0, h * 0.82, w, h * 0.18);

    // Per-level bespoke diorama motif
    const m = theme.motif;
    if (m === 'tutorial') {
      drawPreviewWheel(ctx, w * 0.5, h * 0.54, h * 0.24, '#d8ad5e');
      ctx.fillStyle = 'rgba(125, 228, 250, 0.72)';
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.34, h * 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#7de4fa';
      ctx.strokeRect(w * 0.65, h * 0.26, w * 0.14, h * 0.15);
    } else if (m === 'split') {
      drawPreviewWheel(ctx, w * 0.5, h * 0.54, h * 0.22, '#d8ad5e');
      ctx.strokeStyle = '#7de4fa';
      ctx.strokeRect(w * 0.16, h * 0.28, w * 0.12, h * 0.14);
      ctx.strokeRect(w * 0.72, h * 0.28, w * 0.12, h * 0.14);
      // Unstable floor slabs
      ctx.fillStyle = '#e09d4a';
      ctx.fillRect(w * 0.3, h * 0.7, w * 0.12, 4);
      ctx.fillRect(w * 0.58, h * 0.7, w * 0.12, 4);
    } else if (m === 'spores') {
      drawPreviewWheel(ctx, w * 0.38, h * 0.56, h * 0.18, '#d8ad5e');
      drawPreviewWheel(ctx, w * 0.64, h * 0.52, h * 0.16, '#9fe2b6');
      ctx.fillStyle = 'rgba(196, 118, 255, 0.42)';
      for (let s = 0; s < 4; s += 1) {
        ctx.beginPath();
        ctx.arc(w * (0.2 + s * 0.2), h * (0.3 + (s % 2) * 0.18), h * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = '#6fd398';
      ctx.strokeRect(w * 0.45, h * 0.68, w * 0.14, h * 0.14);
    } else if (m === 'aqueduct') {
      // Stone aqueduct arches + 3 ordered wheels
      ctx.fillStyle = '#334d42';
      ctx.fillRect(w * 0.1, h * 0.68, w * 0.18, h * 0.14);
      ctx.fillRect(w * 0.41, h * 0.68, w * 0.18, h * 0.14);
      ctx.fillRect(w * 0.72, h * 0.68, w * 0.18, h * 0.14);
      ctx.strokeStyle = '#7de4fa';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(w * 0.28, h * 0.7);
      ctx.lineTo(w * 0.41, h * 0.7);
      ctx.moveTo(w * 0.59, h * 0.7);
      ctx.lineTo(w * 0.72, h * 0.7);
      ctx.stroke();
      ctx.setLineDash([]);
      drawPreviewWheel(ctx, w * 0.24, h * 0.48, h * 0.14, '#e4a26b');
      drawPreviewWheel(ctx, w * 0.5, h * 0.42, h * 0.16, '#f2cf83');
      drawPreviewWheel(ctx, w * 0.76, h * 0.48, h * 0.14, '#6fd398');
    } else if (m === 'frozen') {
      ctx.fillStyle = 'rgba(155, 232, 255, 0.28)';
      ctx.fillRect(w * 0.18, h * 0.64, w * 0.22, 5);
      ctx.fillRect(w * 0.6, h * 0.64, w * 0.22, 5);
      // Crystal spikes
      ctx.fillStyle = '#9fe7ff';
      for (let ic = 0; ic < 3; ic += 1) {
        const ix = w * (0.28 + ic * 0.22);
        ctx.beginPath();
        ctx.moveTo(ix - 5, h * 0.82);
        ctx.lineTo(ix, h * 0.58);
        ctx.lineTo(ix + 5, h * 0.82);
        ctx.closePath();
        ctx.fill();
      }
      drawPreviewWheel(ctx, w * 0.34, h * 0.46, h * 0.17, '#a8ecff');
      drawPreviewWheel(ctx, w * 0.66, h * 0.46, h * 0.17, '#a8ecff');
    } else if (m === 'hidden') {
      // Vault doors & glowing rune sigils
      ctx.fillStyle = '#18302d';
      ctx.fillRect(w * 0.16, h * 0.34, 8, h * 0.48);
      ctx.fillRect(w * 0.82, h * 0.34, 8, h * 0.48);
      ctx.fillStyle = '#62e0b6';
      ctx.beginPath();
      ctx.arc(w * 0.32, h * 0.75, 4, 0, Math.PI * 2);
      ctx.arc(w * 0.68, h * 0.75, 4, 0, Math.PI * 2);
      ctx.fill();
      drawPreviewWheel(ctx, w * 0.26, h * 0.5, h * 0.14, '#62e0b6');
      drawPreviewWheel(ctx, w * 0.5, h * 0.4, h * 0.17, '#d8ad5e');
      drawPreviewWheel(ctx, w * 0.74, h * 0.5, h * 0.14, '#62e0b6');
    } else if (m === 'roots') {
      // Twisting golden roots + coupled 3-wheel linkage
      ctx.strokeStyle = '#9e743c';
      ctx.lineWidth = isLarge ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.2);
      ctx.lineTo(w * 0.28, h * 0.68);
      ctx.lineTo(w * 0.5, h * 0.42);
      ctx.lineTo(w * 0.72, h * 0.68);
      ctx.lineTo(w * 0.92, h * 0.22);
      ctx.stroke();
      drawPreviewWheel(ctx, w * 0.24, h * 0.52, h * 0.15, '#d8ad5e');
      drawPreviewWheel(ctx, w * 0.5, h * 0.44, h * 0.2, '#f2cf83');
      drawPreviewWheel(ctx, w * 0.76, h * 0.52, h * 0.15, '#d8ad5e');
    } else {
      // Grand Herbarium: radiant Tree of Life + 4 coupled wheels
      ctx.strokeStyle = 'rgba(242, 207, 131, 0.55)';
      ctx.lineWidth = isLarge ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.82);
      ctx.lineTo(w * 0.5, h * 0.26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(111, 211, 152, 0.28)';
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.28, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
      drawPreviewWheel(ctx, w * 0.18, h * 0.56, h * 0.13, '#f2cf83');
      drawPreviewWheel(ctx, w * 0.38, h * 0.4, h * 0.14, '#7de4fa');
      drawPreviewWheel(ctx, w * 0.62, h * 0.4, h * 0.14, '#7de4fa');
      drawPreviewWheel(ctx, w * 0.82, h * 0.56, h * 0.13, '#f2cf83');
    }

    // Completed emerald glow border or Locked frosted veil
    if (locked) {
      ctx.fillStyle = 'rgba(6, 12, 10, 0.58)';
      ctx.fillRect(0, 0, w, h);
      if (isLarge) {
        const cx = w * 0.5;
        const cy = h * 0.52;
        ctx.fillStyle = 'rgba(10, 22, 16, 0.9)';
        ctx.strokeStyle = '#d8ad5e';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f2cf83';
        ctx.textAlign = 'center';
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.fillText('LOCKED', cx, cy + 4);
      }
    } else if (level.completed && isLarge) {
      ctx.fillStyle = 'rgba(111, 211, 152, 0.14)';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  /**
   * Build or update all 8 level cards inside the Level Selection grid.
   */
  function renderLevelSelectionGrid() {
    const grid = gameState.menuEls.levelGrid;
    if (!grid || typeof document.createElement !== 'function') {
      return;
    }

    grid.innerHTML = '';
    for (let i = 0; i < gameState.levels.length; i += 1) {
      const lvl = gameState.levels[i];
      const isSelected = lvl.id === gameState.menuPreviewLevelId;
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'level-card' +
        (isSelected ? ' is-selected' : '') +
        (lvl.unlocked ? ' is-unlocked' : ' is-locked') +
        (lvl.completed ? ' is-completed' : '');
      card.setAttribute('role', 'listitem');
      card.setAttribute('data-level-id', String(lvl.id));
      card.setAttribute(
        'aria-label',
        'Level ' + lvl.id + ': ' + lvl.title + ' — ' + lvl.difficulty + (lvl.unlocked ? '' : ' (Locked)')
      );

      const canvasWrap = document.createElement('div');
      canvasWrap.className = 'level-card-canvas-wrap';
      const thumb = document.createElement('canvas');
      thumb.className = 'level-card-canvas';
      thumb.width = 176;
      thumb.height = 68;
      renderLevelPreviewCanvas(thumb, lvl, false);
      canvasWrap.appendChild(thumb);

      const statusChip = document.createElement('span');
      statusChip.className = 'level-card-lock-chip' +
        (lvl.completed ? ' is-cleared' : lvl.unlocked ? ' is-open' : '');
      statusChip.textContent = lvl.completed ? '✓ Cleared' : lvl.unlocked ? 'Open' : '🔒 Locked';
      canvasWrap.appendChild(statusChip);

      const topRow = document.createElement('div');
      topRow.className = 'level-card-top-row';
      const numEl = document.createElement('span');
      numEl.className = 'level-card-num';
      numEl.textContent = 'Lv ' + lvl.id + ' • ' + lvl.code;
      const diffEl = document.createElement('span');
      diffEl.className = 'difficulty-badge ' + getDifficultyClass(lvl.difficulty);
      diffEl.textContent = lvl.difficulty;
      topRow.appendChild(numEl);
      topRow.appendChild(diffEl);

      const titleEl = document.createElement('div');
      titleEl.className = 'level-card-title';
      titleEl.textContent = lvl.title;

      const specEl = document.createElement('div');
      specEl.className = 'level-card-specimen';
      specEl.textContent = lvl.specimen;

      card.appendChild(canvasWrap);
      card.appendChild(topRow);
      card.appendChild(titleEl);
      card.appendChild(specEl);

      card.addEventListener('click', (function (targetId) {
        return function () {
          previewMenuLevel(targetId);
        };
      })(lvl.id));

      grid.appendChild(card);
    }
  }

  /**
   * Populate the Selected-Level Preview panel for gameState.menuPreviewLevelId.
   */
  function renderSelectedLevelPreview() {
    const m = gameState.menuEls;
    const lvl = gameState.levels.find(function (item) {
      return item.id === gameState.menuPreviewLevelId;
    }) || gameState.levels[0];
    if (!lvl) return;

    renderLevelPreviewCanvas(m.previewCanvas, lvl, true);

    if (m.previewStatusChip) {
      m.previewStatusChip.textContent = lvl.completed ? 'Completed' : lvl.unlocked ? 'Unlocked' : 'Locked';
      if (m.previewStatusChip.classList) {
        m.previewStatusChip.classList.toggle('is-locked', !lvl.unlocked);
        m.previewStatusChip.classList.toggle('is-completed', Boolean(lvl.completed));
        m.previewStatusChip.classList.toggle('is-unlocked', Boolean(lvl.unlocked && !lvl.completed));
      }
    }
    if (m.previewCodeBadge) {
      m.previewCodeBadge.textContent = 'Level ' + lvl.code + ' (' + lvl.id + ' / 8)';
    }
    if (m.previewDifficulty) {
      m.previewDifficulty.textContent = lvl.difficulty;
      m.previewDifficulty.className = 'difficulty-badge ' + getDifficultyClass(lvl.difficulty);
    }
    if (m.previewTitle) {
      m.previewTitle.textContent = lvl.title;
    }
    if (m.previewSpecimen) {
      m.previewSpecimen.textContent = 'Specimen: ' + lvl.specimen;
    }
    if (m.previewDescription) {
      m.previewDescription.textContent = lvl.previewDescription || '';
    }
    if (m.previewTargets) {
      const cisternCount = Array.isArray(lvl.cisternIds) ? lvl.cisternIds.length : 1;
      m.previewTargets.textContent = String(cisternCount) + (cisternCount === 1 ? ' Cistern' : ' Cisterns') +
        ' • ' + String(lvl.maxParcels) + (lvl.maxParcels === 1 ? ' Parcel' : ' Parcels');
    }
    if (m.previewHazards) {
      m.previewHazards.textContent = lvl.hazardsSummary || 'Botanical Hazards';
    }
    if (m.previewTimer) {
      m.previewTimer.textContent = lvl.timeLimit > 0 ? formatTimer(lvl.timeLimit) : 'Untimed';
    }
    if (m.previewUnlockHint) {
      m.previewUnlockHint.textContent = lvl.completed
        ? 'Conservatory mastered! Replay anytime.'
        : lvl.unlocked
          ? 'Unlocked and ready for water restoration.'
          : 'Locked: Complete Level ' + String(lvl.id - 1) + ' (' + (gameState.levels[lvl.id - 2] ? gameState.levels[lvl.id - 2].title : '') + ') to unlock.';
      if (m.previewUnlockHint.classList) {
        m.previewUnlockHint.classList.toggle('is-locked', !lvl.unlocked);
      }
    }
    if (m.menuPlayBtn) {
      m.menuPlayBtn.disabled = !lvl.unlocked;
      m.menuPlayBtn.textContent = lvl.unlocked
        ? 'Play Level ' + String(lvl.id)
        : 'Locked (Complete Lv ' + String(lvl.id - 1) + ')';
    }
  }

  /**
   * Synchronize Victory & Game Over DOM modal overlays with current game state.
   */
  function syncResultOverlays() {
    const r = gameState.resultEls;
    const level = gameState.levels[gameState.activeLevelIndex];
    const nextLvl = gameState.levels[gameState.activeLevelIndex + 1];
    const completedCount = gameState.levels.filter(function (l) { return l.completed; }).length;
    const isGameplay = gameState.screenMode === 'GAMEPLAY';

    setOverlayVisible(r.victoryOverlay, Boolean(isGameplay && gameState.levelCompleted));
    setOverlayVisible(r.gameoverOverlay, Boolean(isGameplay && gameState.levelLost));
    setOverlayVisible(gameState.pauseEls.pauseOverlay, Boolean(isGameplay && gameState.phase === 'PAUSED'));
    if (gameState.pauseEls.pauseLevelSubtitle && level) {
      gameState.pauseEls.pauseLevelSubtitle.textContent =
        'Level ' + String(level.id) + ': ' + level.title + ' — Adjust conservatory audio or resume restoration.';
    }
    syncAudioSettings();

    if (isGameplay && gameState.levelCompleted && level) {
      const isGrand = Boolean(level.grandMode);
      const isTutorial = Boolean(level.isTutorial);
      if (r.victoryEyebrow) {
        r.victoryEyebrow.textContent = isGrand
          ? 'FINAL VICTORY • ALL 8 CONSERVATORIES MASTERED'
          : isTutorial
            ? 'TUTORIAL COMPLETE • LEVEL ' + String(level.id) + ' CLEARED'
            : 'CONSERVATORY MILESTONE ACHIEVED';
      }
      if (r.victoryTitle) {
        r.victoryTitle.textContent = isGrand
          ? 'Grand Herbarium Restored!'
          : 'Level ' + String(level.id) + ' Complete: ' + level.title;
      }
      if (r.victoryMessage) {
        r.victoryMessage.textContent = level.completionMessage ||
          'All required water parcels delivered to the upper cisterns.';
      }
      if (r.victoryUnlockNotice) {
        if (nextLvl && nextLvl.unlocked) {
          r.victoryUnlockNotice.textContent = 'Next Level Unlocked: Level ' + String(nextLvl.id) + ' — ' + nextLvl.title;
          if (r.victoryUnlockNotice.classList) r.victoryUnlockNotice.classList.toggle('is-hidden', false);
        } else {
          r.victoryUnlockNotice.textContent = 'All 8 Conservatory Wings Unlocked & Restored!';
          if (r.victoryUnlockNotice.classList) r.victoryUnlockNotice.classList.toggle('is-hidden', false);
        }
      }
      if (r.victoryStatTime) r.victoryStatTime.textContent = formatTimer(gameState.elapsedSeconds);
      if (r.victoryStatDelivered) {
        r.victoryStatDelivered.textContent = String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels);
      }
      if (r.victoryStatScore) r.victoryStatScore.textContent = String(gameState.score);
      if (r.victoryStatCleared) {
        r.victoryStatCleared.textContent = String(completedCount) + ' / ' + String(gameState.levels.length);
      }
      if (r.victoryNextBtn) {
        const canAdvance = Boolean(nextLvl && nextLvl.unlocked);
        r.victoryNextBtn.hidden = !canAdvance;
        r.victoryNextBtn.disabled = !canAdvance;
        r.victoryNextBtn.textContent = canAdvance
          ? 'Next Level (' + String(nextLvl.id) + ')'
          : 'Next Level';
      }
    } else if (r.victoryNextBtn) {
      r.victoryNextBtn.disabled = true;
    }

    if (isGameplay && gameState.levelLost) {
      const isContam = gameState.loseReason === 'CONTAMINATION';
      const isObjFail = gameState.loseReason === 'OBJECTIVE_FAILED';
      if (r.gameoverEyebrow) {
        r.gameoverEyebrow.textContent = isContam
          ? 'HAZARD LIMIT REACHED'
          : isObjFail
            ? 'OBJECTIVE FAILED'
            : 'CONSERVATORY TIMER EXPIRED • OBJECTIVE FAILED';
      }
      if (r.gameoverTitle) {
        r.gameoverTitle.textContent = isContam
          ? 'Contamination Critical'
          : isObjFail
            ? 'Objective Failed'
            : "Time's Up!";
      }
      if (r.gameoverMessage) {
        r.gameoverMessage.textContent = gameState.loseMessage ||
          (isContam
            ? 'Spore levels reached 100% — shelter inside Safe Zones during surges.'
            : 'Failed to complete the conservatory targets in time.');
      }
      if (r.gameoverStatTime) {
        r.gameoverStatTime.textContent = gameState.timeLimit > 0 ? '00:00' : formatTimer(gameState.elapsedSeconds);
      }
      if (r.gameoverStatDelivered) {
        r.gameoverStatDelivered.textContent = String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels);
      }
      if (r.gameoverStatContam) {
        r.gameoverStatContam.textContent = String(Math.round(gameState.contamination)) + '%';
      }
    }
  }

  /**
   * Synchronize Main Menu & Level Selection Menu visibility and progression readouts.
   */
  function syncMenuUI() {
    const m = gameState.menuEls;
    const unlockedCount = gameState.levels.filter(function (l) { return l.unlocked; }).length;
    const completedCount = gameState.levels.filter(function (l) { return l.completed; }).length;
    const recLvl = gameState.levels.find(function (l) { return l.unlocked && !l.completed; }) ||
      gameState.levels[gameState.activeLevelIndex] ||
      gameState.levels[0];

    setOverlayVisible(m.mainMenuOverlay, gameState.screenMode === 'MAIN_MENU');
    setOverlayVisible(m.levelSelectOverlay, gameState.screenMode === 'LEVEL_SELECT');

    const summary = String(unlockedCount) + ' / ' + String(gameState.levels.length) +
      ' Unlocked • ' + String(completedCount) + ' / ' + String(gameState.levels.length) + ' Completed';
    if (m.mainMenuProgress) {
      m.mainMenuProgress.textContent = summary;
    }
    if (m.levelMenuProgress) {
      m.levelMenuProgress.textContent = summary;
    }
    if (m.mainPlayBtn && recLvl) {
      m.mainPlayBtn.textContent = recLvl.completed
        ? 'Replay Level ' + String(recLvl.id)
        : 'Play Level ' + String(recLvl.id);
    }

    renderLevelSelectionGrid();
    renderSelectedLevelPreview();
    syncResultOverlays();
  }

  /**
   * Select a level in the Level Selection Menu to inspect in the preview panel.
   * @param {number} levelId
   * @returns {boolean}
   */
  function previewMenuLevel(levelId) {
    const lvl = gameState.levels.find(function (item) {
      return item.id === Number(levelId);
    });
    if (!lvl) {
      return false;
    }
    gameState.menuPreviewLevelId = lvl.id;
    syncMenuUI();
    return true;
  }

  /**
   * Open the Main Menu overlay safely, pausing active timers/inputs cleanly.
   */
  function openMainMenu() {
    gameState.keys.left = false;
    gameState.keys.right = false;
    gameState.keys.jumpHeld = false;
    if (gameState.phase === 'PLAYING') {
      gameState.phase = 'IDLE';
    }
    gameState.screenMode = 'MAIN_MENU';
    syncHud();
  }

  /**
   * Open the Level Selection Menu overlay, optionally focusing a specific level preview.
   * @param {number=} previewId
   */
  function openLevelSelect(previewId) {
    gameState.keys.left = false;
    gameState.keys.right = false;
    gameState.keys.jumpHeld = false;
    if (gameState.phase === 'PLAYING') {
      gameState.phase = 'IDLE';
    }
    const activeLvl = gameState.levels[gameState.activeLevelIndex];
    if (typeof previewId === 'number' && previewId >= 1 && previewId <= gameState.levels.length) {
      gameState.menuPreviewLevelId = previewId;
    } else if (activeLvl) {
      gameState.menuPreviewLevelId = activeLvl.id;
    }
    gameState.screenMode = 'LEVEL_SELECT';
    syncHud();
  }

  /**
   * Launch the currently previewed level from the Level Selection Menu if unlocked.
   * @returns {boolean}
   */
  function playSelectedMenuLevel() {
    if (!selectLevel(gameState.menuPreviewLevelId)) {
      return false;
    }
    startGame();
    return true;
  }

  /**
   * Determine the highest-priority hazard warning or conservatory safety status.
   * @returns {{tier: 'safe'|'caution'|'warning'|'danger', badge: string, text: string}}
   */
  function computeHazardTelemetry() {
    if (gameState.phase === 'PAUSED') {
      return {
        tier: 'caution',
        badge: 'PAUSED',
        text: 'Game paused — timers and conservatory animations suspended'
      };
    }
    if (gameState.levelLost) {
      return {
        tier: 'danger',
        badge: gameState.loseReason === 'CONTAMINATION' ? 'CRITICAL' : 'FAILED',
        text: gameState.loseMessage || 'Level failed — press Retry to try again'
      };
    }
    if (gameState.levelCompleted) {
      return {
        tier: 'safe',
        badge: 'RESTORED',
        text: 'All conservatory targets delivered cleanly!'
      };
    }

    const contamPct = Math.round(gameState.contamination);
    const displayRemaining = gameState.timeLimit > 0
      ? Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds))
      : 0;
    let warningTileMin = null;
    for (let i = 0; i < gameState.unstableTiles.length; i += 1) {
      const tile = gameState.unstableTiles[i];
      if (tile.state === UNSTABLE_TILE_STATES.WARNING) {
        if (warningTileMin === null || tile.countdown < warningTileMin) {
          warningTileMin = tile.countdown;
        }
      }
    }

    if (contamPct >= 75) {
      return {
        tier: 'danger',
        badge: 'CRITICAL',
        text: 'CRITICAL SPORE CONTAMINATION (' + String(contamPct) + '%) — Shelter in Safe Zone!'
      };
    }
    if (gameState.phase === 'PLAYING' && gameState.playerInSporeZone && gameState.sporeCycleState === SPORE_CYCLE_STATES.ACTIVE) {
      return {
        tier: 'danger',
        badge: 'EXPOSED',
        text: 'SPORE EXPOSURE (' + String(contamPct) + '%) — Leave spore cloud or enter Safe Zone!'
      };
    }
    if (warningTileMin !== null) {
      return {
        tier: 'warning',
        badge: 'UNSTABLE',
        text: 'UNSTABLE TILE CRUMBLING — Move clear within ' + warningTileMin.toFixed(1) + 's!'
      };
    }
    if (gameState.timeLimit > 0 && gameState.phase === 'PLAYING' && displayRemaining <= 20) {
      return {
        tier: 'danger',
        badge: 'LOW TIME',
        text: 'TIME CRITICAL — Only ' + String(displayRemaining) + 's remaining to fill all cisterns!'
      };
    }
    if (gameState.playerInSafeZone) {
      return {
        tier: 'safe',
        badge: 'SAFE ZONE',
        text: gameState.sporeCycleState === SPORE_CYCLE_STATES.ACTIVE
          ? 'Clean-air sanctuary active — shielded from spore surge'
          : 'Clean-air sanctuary active — spores purifying'
      };
    }
    if (gameState.phase === 'PLAYING' && gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING) {
      const warnSec = Math.max(0.1, gameState.sporeCycleTimer).toFixed(1);
      return {
        tier: 'warning',
        badge: 'SURGE SOON',
        text: 'SPORE SURGE WARNING (' + warnSec + 's) — Move toward a Safe Zone!'
      };
    }
    if (gameState.player.onIce && gameState.phase === 'PLAYING') {
      return {
        tier: 'caution',
        badge: 'ICE FLOOR',
        text: 'SLIPPERY ICE — Extended momentum active; brake gently!'
      };
    }
    if (gameState.phase === 'PLAYING' && gameState.sporeCycleState === SPORE_CYCLE_STATES.ACTIVE) {
      const actSec = Math.max(0.1, gameState.sporeCycleTimer).toFixed(1);
      return {
        tier: 'caution',
        badge: 'SPORE SURGE',
        text: 'SPORE CLOUDS ACTIVE (' + actSec + 's) — Avoid glowing spore zones'
      };
    }
    const lvl = gameState.levels[gameState.activeLevelIndex];
    if (lvl && lvl.isTutorial) {
      return {
        tier: 'safe',
        badge: 'TUTORIAL',
        text: 'Safe glasshouse — click the central Archimedes wheel and lift water (D → A)'
      };
    }
    return {
      tier: 'safe',
      badge: 'CLEAR',
      text: 'Conservatory atmosphere stable'
    };
  }

  /**
   * Compute live rotation summary for the active or hovered Archimedes mechanism.
   * @returns {{id: string, name: string, angleDegrees: number, angleText: string, hintText: string, selected: boolean, active: boolean}}
   */
  function computeMechanismRotationTelemetry() {
    const mechList = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];
    const activeMech = mechList.find(function (m) { return m.selected; }) ||
      mechList.find(function (m) { return m.hovered; }) ||
      mechList.find(function (m) { return m.unlocked && !m.activated; }) ||
      mechList[0] ||
      gameState.mechanism;

    const deg = Math.round(((activeMech ? activeMech.angle : 0) * 180) / Math.PI);
    const angleText = (deg > 0 ? '+' : '') + String(deg) + '°';
    const name = activeMech ? (activeMech.shortLabel || activeMech.label || 'Wheel') : 'Wheel';

    let hintText = 'Click wheel to select';
    if (activeMech) {
      if (!activeMech.unlocked) {
        hintText = 'Locked — complete prerequisite';
      } else if (activeMech.frozen) {
        hintText = 'Frozen — press A/D or click to shatter ice';
      } else if (activeMech.selected) {
        if (activeMech.angularVelocity > 0.08) {
          hintText = 'Rotating CW → (D / →)';
        } else if (activeMech.angularVelocity < -0.08) {
          hintText = '← Rotating CCW (A / ←)';
        } else {
          hintText = 'Selected • A/← CCW • D/→ CW';
        }
      } else if (activeMech.activated) {
        hintText = 'Activated ✓ • Select next wheel';
      }
    }

    return {
      id: activeMech ? activeMech.id : 'mech-2',
      name: name,
      angleDegrees: deg,
      angleText: angleText,
      hintText: hintText,
      selected: Boolean(activeMech && activeMech.selected),
      active: Boolean(activeMech && activeMech.selected && activeMech.unlocked)
    };
  }

  /**
   * Set textContent on a DOM node only when it changed to keep per-frame HUD sync fast.
   * @param {string} key
   * @param {HTMLElement|null} el
   * @param {string} value
   */
  function setCachedText(key, el, value) {
    if (!el) return;
    if (gameState.hudCache[key] !== value) {
      gameState.hudCache[key] = value;
      el.textContent = value;
    }
  }

  /**
   * Update fast-changing real-time HUD readouts (timer, contamination meter, score,
   * level progress bar, mechanism rotation telemetry, and hazard warning banner).
   */
  function syncLiveHudTelemetry() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const hud = gameState.hud;

    if (level) {
      setCachedText('levelId', hud.levelEl, String(level.id));
      setCachedText('levelName', hud.levelNameEl, level.title);
    }

    const displayTime = gameState.timeLimit > 0
      ? Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds))
      : gameState.elapsedSeconds;
    if (hud.timerLabelEl) {
      setCachedText('timerLabel', hud.timerLabelEl, gameState.timeLimit > 0 ? 'Countdown' : 'Timer');
    }
    setCachedText('timerVal', hud.timerEl, formatTimer(displayTime));
    if (hud.timerPillEl && hud.timerPillEl.classList) {
      const isTimerDanger = gameState.timeLimit > 0 && gameState.phase === 'PLAYING' && displayTime <= 20;
      const isTimerWarn = gameState.timeLimit > 0 && gameState.phase === 'PLAYING' && displayTime > 20 && displayTime <= 45;
      hud.timerPillEl.classList.toggle('is-danger', isTimerDanger);
      hud.timerPillEl.classList.toggle('is-warning', isTimerWarn);
    }

    setCachedText('waterVal', hud.waterEl, String(gameState.waterCount));
    setCachedText('targetVal', hud.targetEl, String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels));
    const targetPct = gameState.targetParcels > 0
      ? Math.round(Math.min(1, gameState.deliveredCount / gameState.targetParcels) * 100)
      : 0;
    if (hud.targetBarEl) {
      const tWidth = String(targetPct) + '%';
      if (gameState.hudCache.targetWidth !== tWidth) {
        gameState.hudCache.targetWidth = tWidth;
        hud.targetBarEl.style.width = tWidth;
      }
    }

    const contamClamped = Math.min(100, Math.max(0, gameState.contamination));
    const contamPct = Math.round(contamClamped);
    setCachedText('contamVal', hud.contamEl, String(contamPct) + '%');
    if (hud.contamBarEl) {
      const cWidth = contamClamped.toFixed(1) + '%';
      if (gameState.hudCache.contamWidth !== cWidth) {
        gameState.hudCache.contamWidth = cWidth;
        hud.contamBarEl.style.width = cWidth;
      }
    }
    if (hud.contamPillEl && hud.contamPillEl.classList) {
      hud.contamPillEl.classList.toggle('is-danger', contamPct >= 75);
      hud.contamPillEl.classList.toggle('is-warning', contamPct >= 40 && contamPct < 75);
    }

    setCachedText('scoreVal', hud.scoreEl, String(gameState.score));

    // Level Progress indicator
    const clearedTotal = gameState.levels.filter(function (l) { return l.completed; }).length;
    if (level) {
      let extraStep = '';
      if (level.aqueductMode) {
        extraStep = ' • Step ' + String(Math.min(3, gameState.sequenceStep)) + '/3';
      } else if (level.grandMode) {
        extraStep = ' • Stage ' + String(Math.min(3, gameState.grandStage)) + '/2';
      }
      const progText = String(targetPct) + '% • Wing ' + String(level.id) + '/' + String(gameState.levels.length) +
        ' (' + String(clearedTotal) + '/' + String(gameState.levels.length) + ' Cleared)' + extraStep;
      setCachedText('progressText', hud.levelProgressEl, progText);
      if (hud.progressBarEl) {
        const pWidth = String(targetPct) + '%';
        if (gameState.hudCache.progressWidth !== pWidth) {
          gameState.hudCache.progressWidth = pWidth;
          hud.progressBarEl.style.width = pWidth;
        }
      }
    }

    // Mechanism rotation telemetry
    const rot = computeMechanismRotationTelemetry();
    setCachedText('mechName', hud.mechNameEl, rot.name);
    setCachedText('mechAngle', hud.mechAngleEl, rot.angleText);
    setCachedText('mechDir', hud.mechDirEl, rot.hintText);
    if (hud.rotationPillEl && hud.rotationPillEl.classList) {
      hud.rotationPillEl.classList.toggle('is-active', rot.active);
    }

    // Clear hazard warning banner
    const hz = computeHazardTelemetry();
    setCachedText('hazardBadge', hud.hazardBadgeEl, hz.badge);
    setCachedText('hazardText', hud.hazardTextEl, hz.text);
    if (hud.hazardPillEl && hud.hazardPillEl.classList) {
      hud.hazardPillEl.classList.toggle('hazard-safe', hz.tier === 'safe');
      hud.hazardPillEl.classList.toggle('hazard-caution', hz.tier === 'caution');
      hud.hazardPillEl.classList.toggle('hazard-warning', hz.tier === 'warning');
      hud.hazardPillEl.classList.toggle('hazard-danger', hz.tier === 'danger');
    }
  }

  /**
   * Synchronize HUD DOM readouts and button states with current gameState.
   */
  function syncHud() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const hud = gameState.hud;

    if (hud.levelSelectEl && level) {
      if (hud.levelSelectEl.options && hud.levelSelectEl.options.length > 0) {
        for (let i = 0; i < hud.levelSelectEl.options.length; i += 1) {
          const opt = hud.levelSelectEl.options[i];
          const lvl = gameState.levels.find(function (item) {
            return String(item.id) === String(opt.value);
          });
          if (lvl) {
            opt.disabled = !lvl.unlocked;
            opt.textContent = 'Lv ' + lvl.id + ': ' + lvl.title + (lvl.unlocked ? '' : ' (Locked)');
          }
        }
      }
      hud.levelSelectEl.value = String(level.id);
    }
    if (hud.startBtn) {
      hud.startBtn.disabled =
        gameState.phase === 'PLAYING' || gameState.phase === 'PAUSED' || gameState.levelCompleted || gameState.levelLost;
    }
    if (hud.pauseBtn) {
      const canPauseToggle = gameState.screenMode === 'GAMEPLAY' &&
        (gameState.phase === 'PLAYING' || gameState.phase === 'PAUSED') &&
        !gameState.levelCompleted &&
        !gameState.levelLost;
      hud.pauseBtn.disabled = !canPauseToggle;
      hud.pauseBtn.textContent = gameState.phase === 'PAUSED' ? 'Resume' : 'Pause';
    }
    syncLiveHudTelemetry();
    syncMenuUI();
  }

  /**
   * Pause active gameplay, freezing timers and animations and opening the Pause Menu.
   * @returns {boolean}
   */
  function pauseGame() {
    if (
      gameState.screenMode !== 'GAMEPLAY' ||
      gameState.phase !== 'PLAYING' ||
      gameState.levelCompleted ||
      gameState.levelLost
    ) {
      return false;
    }
    gameState.phase = 'PAUSED';
    gameState.keys.left = false;
    gameState.keys.right = false;
    gameState.keys.jumpHeld = false;
    const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
    for (let i = 0; i < list.length; i += 1) {
      list[i].isDragging = false;
    }
    playSound('pause');
    syncHud();
    return true;
  }

  /**
   * Resume paused gameplay from the Pause Menu or Pause shortcut.
   * @returns {boolean}
   */
  function resumeGame() {
    if (gameState.phase !== 'PAUSED') {
      return false;
    }
    ensureAudioContext();
    gameState.screenMode = 'GAMEPLAY';
    gameState.phase = 'PLAYING';
    playSound('pause');
    syncHud();
    if (gameState.canvas && typeof gameState.canvas.focus === 'function') {
      gameState.canvas.focus();
    }
    return true;
  }

  /**
   * Toggle between PLAYING and PAUSED states cleanly.
   * @returns {boolean}
   */
  function togglePause() {
    if (gameState.phase === 'PAUSED') {
      return resumeGame();
    }
    if (gameState.phase === 'PLAYING' && gameState.screenMode === 'GAMEPLAY') {
      return pauseGame();
    }
    return false;
  }

  /**
   * Compute the axis-aligned collision bounding box for the explorer.
   * Anchor is bottom-center (x, y) so platform snapping is exact.
   * @returns {{left: number, right: number, top: number, bottom: number, width: number, height: number}}
   */
  function getPlayerBounds() {
    const p = gameState.player;
    const halfW = p.width / 2;
    return {
      left: p.x - halfW,
      right: p.x + halfW,
      top: p.y - p.height,
      bottom: p.y,
      width: p.width,
      height: p.height
    };
  }

  /**
   * Reset the botanical explorer to the starting conservatory terrace position.
   */
  function resetPlayer() {
    const level = gameState.levels[gameState.activeLevelIndex];
    const p = gameState.player;
    p.x = level && level.hiddenMode ? 640 : PLAYER_CONFIG.spawnX;
    p.y = PLAYER_CONFIG.spawnY;
    p.vx = 0;
    p.vy = 0;
    p.facing = 1;
    p.state = PLAYER_STATES.IDLE;
    p.onGround = true;
    p.walkCycle = 0;
    p.animTime = 0;
    p.blinkTimer = 2.4;
    p.isBlinking = false;
    p.scaleX = 1;
    p.scaleY = 1;
    p.coyoteTimer = 0;
    p.jumpBufferTimer = 0;
    gameState.dustPuffs = [];
    gameState.keys.left = false;
    gameState.keys.right = false;
    gameState.keys.jumpHeld = false;
  }

  /**
   * Spawn small mossy dust puffs on jump takeoff or platform landing.
   * @param {number} x
   * @param {number} y
   * @param {number} count
   */
  function spawnDustPuffs(x, y, count) {
    for (let i = 0; i < count; i += 1) {
      const spread = (i - (count - 1) / 2) * 28;
      gameState.dustPuffs.push({
        x: x + (i - 1) * 4,
        y: y - 2,
        vx: spread,
        vy: -18 - (i % 2) * 14,
        radius: 3.2 + (i % 2) * 1.4,
        alpha: 0.7
      });
    }
  }

  /**
   * Reset Level 1 state and return to ready/idle state.
   */
  function resetLevelState() {
    const level = gameState.levels[gameState.activeLevelIndex];
    gameState.phase = 'IDLE';
    gameState.loseMessage = '';
    gameState.elapsedSeconds = 0;
    gameState.timeLimit = level && typeof level.timeLimit === 'number' ? level.timeLimit : 0;
    gameState.maxWater = level ? level.water : 6;
    gameState.score = 0;
    gameState.tiles = [];
    gameState.ripples = [];
    gameState.hoveredTile = null;
    gameState.vfx.interactionBursts = [];
    gameState.vfx.celebrationParticles = [];
    gameState.vfx.defeatParticles = [];
    gameState.vfx.footstepTimer = 0;
    resetPlayer();
    resetMechanism();
    resetWaterSystem();
    resetUnstableTiles();
    resetContaminationSystem();
    resetRotatingMechanisms();
    syncHud();
  }

  /**
   * Switch to a specific level by 1-based level ID (unlocked levels) and reset its state.
   * @param {number} levelId
   * @returns {boolean}
   */
  function selectLevel(levelId) {
    const idx = gameState.levels.findIndex(function (lvl) {
      return lvl.id === Number(levelId);
    });
    if (idx === -1 || !gameState.levels[idx].unlocked) {
      return false;
    }
    gameState.activeLevelIndex = idx;
    gameState.menuPreviewLevelId = gameState.levels[idx].id;
    resetLevelState();
    triggerLevelTransition(gameState.levels[idx]);
    return true;
  }

  /**
   * Advance to the next unlocked conservatory level only after completing the current one,
   * preventing accidental level skipping.
   * @returns {boolean}
   */
  function nextLevel() {
    const currentLvl = gameState.levels[gameState.activeLevelIndex];
    const nextIdx = gameState.activeLevelIndex + 1;
    if (
      !currentLvl ||
      (!currentLvl.completed && !gameState.levelCompleted) ||
      nextIdx >= gameState.levels.length ||
      !gameState.levels[nextIdx].unlocked
    ) {
      return false;
    }
    gameState.activeLevelIndex = nextIdx;
    gameState.menuPreviewLevelId = gameState.levels[nextIdx].id;
    gameState.screenMode = 'GAMEPLAY';
    resetLevelState();
    triggerLevelTransition(gameState.levels[nextIdx]);
    return true;
  }

  /**
   * Reset and immediately start the current level (Retry action from Victory/Game Over).
   */
  function retryCurrentLevel() {
    resetLevelState();
    triggerLevelTransition(gameState.levels[gameState.activeLevelIndex] || null);
    startGame();
  }

  /**
   * Start gameplay for the active level.
   */
  function startGame() {
    ensureAudioContext();
    gameState.screenMode = 'GAMEPLAY';
    if (gameState.phase === 'PAUSED') {
      return resumeGame();
    }
    if (gameState.phase === 'PLAYING' || gameState.levelCompleted || gameState.levelLost) {
      syncHud();
      return;
    }
    gameState.phase = 'PLAYING';
    if (gameState.sporeCycleState === SPORE_CYCLE_STATES.CALM && gameState.sporeCycleTimer > 1.2) {
      gameState.sporeCycleTimer = 1.2;
    }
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
    if (gameState.canvas && typeof gameState.canvas.focus === 'function') {
      gameState.canvas.focus();
    }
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
   * Handle keyboard press/release for the botanical explorer.
   * Supports A/Left Arrow (left), D/Right Arrow (right), and Space/W/Up Arrow (jump).
   * @param {KeyboardEvent} event
   * @param {boolean} isDown
   */
  function handleKeyInput(event, isDown) {
    const key = event.key;
    const code = event.code;

    if (isDown) {
      ensureAudioContext();
    }

    if (gameState.screenMode !== 'GAMEPLAY') {
      if (key === 'Escape' && isDown && gameState.screenMode === 'LEVEL_SELECT') {
        openMainMenu();
      }
      return;
    }

    // Keyboard shortcuts for Pause (P / Escape when no wheel active) and Restart (R)
    if (isDown && (key === 'p' || key === 'P' || code === 'KeyP')) {
      if (togglePause()) {
        if (typeof event.preventDefault === 'function') event.preventDefault();
        return;
      }
    }
    if (isDown && (key === 'r' || key === 'R' || code === 'KeyR')) {
      if (typeof event.preventDefault === 'function') event.preventDefault();
      if (gameState.phase === 'IDLE') {
        restartGame();
      } else {
        retryCurrentLevel();
      }
      return;
    }

    if (gameState.phase === 'PAUSED') {
      if (isDown && key === 'Escape') {
        resumeGame();
      }
      return;
    }

    if (key === 'ArrowLeft' || key === 'a' || key === 'A' || code === 'KeyA') {
      gameState.keys.left = isDown;
      if (key === 'ArrowLeft') {
        event.preventDefault();
      }
    } else if (key === 'ArrowRight' || key === 'd' || key === 'D' || code === 'KeyD') {
      gameState.keys.right = isDown;
      if (key === 'ArrowRight') {
        event.preventDefault();
      }
    } else if (
      key === ' ' ||
      code === 'Space' ||
      key === 'ArrowUp' ||
      key === 'w' ||
      key === 'W' ||
      code === 'KeyW'
    ) {
      if (isDown && !gameState.keys.jumpHeld) {
        gameState.player.jumpBufferTimer = PLAYER_CONFIG.jumpBufferDuration;
      } else if (!isDown && gameState.player.vy < -140) {
        // Variable jump height for crisp short-hops when Space is released early
        gameState.player.vy *= 0.56;
      }
      gameState.keys.jumpHeld = isDown;
      if (key === 'ArrowUp' || key === ' ' || code === 'Space') {
        event.preventDefault();
      }
    } else if (key === 'Escape') {
      if (isDown) {
        const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
        if (list.some(function (m) { return m.selected; })) {
          selectMechanism(false);
        } else if (gameState.phase === 'PLAYING') {
          pauseGame();
        }
      }
    }
  }

  /**
   * Attach DOM, canvas, keyboard, mouse-drag, and resize listeners.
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

    if (gameState.hud.pauseBtn) {
      gameState.hud.pauseBtn.addEventListener('click', function () {
        ensureAudioContext();
        togglePause();
      });
    }

    if (gameState.pauseEls.resumeBtn) {
      gameState.pauseEls.resumeBtn.addEventListener('click', resumeGame);
    }
    if (gameState.pauseEls.restartBtn) {
      gameState.pauseEls.restartBtn.addEventListener('click', retryCurrentLevel);
    }
    if (gameState.pauseEls.menuBtn) {
      gameState.pauseEls.menuBtn.addEventListener('click', openMainMenu);
    }
    if (gameState.pauseEls.musicSlider) {
      gameState.pauseEls.musicSlider.addEventListener('input', function (event) {
        const nextVal = Number(event.target.value);
        ensureAudioContext();
        setMusicVolume(nextVal);
      });
    }
    if (gameState.pauseEls.sfxSlider) {
      gameState.pauseEls.sfxSlider.addEventListener('input', function (event) {
        const nextVal = Number(event.target.value);
        ensureAudioContext();
        setSfxVolume(nextVal);
      });
    }
    if (gameState.pauseEls.musicToggleBtn) {
      gameState.pauseEls.musicToggleBtn.addEventListener('click', function () {
        ensureAudioContext();
        toggleMusicMute();
      });
    }
    if (gameState.pauseEls.sfxToggleBtn) {
      gameState.pauseEls.sfxToggleBtn.addEventListener('click', function () {
        ensureAudioContext();
        toggleSfxMute();
      });
    }

    if (gameState.hud.levelMenuBtn) {
      gameState.hud.levelMenuBtn.addEventListener('click', function () {
        if (gameState.screenMode === 'LEVEL_SELECT') {
          startGame();
        } else {
          openLevelSelect();
        }
      });
    }

    if (gameState.menuEls.mainPlayBtn) {
      gameState.menuEls.mainPlayBtn.addEventListener('click', function () {
        const rec = gameState.levels.find(function (l) { return l.unlocked && !l.completed; }) ||
          gameState.levels[gameState.activeLevelIndex] ||
          gameState.levels[0];
        if (rec && selectLevel(rec.id)) {
          startGame();
        }
      });
    }

    if (gameState.menuEls.mainLevelsBtn) {
      gameState.menuEls.mainLevelsBtn.addEventListener('click', function () {
        const rec = gameState.levels.find(function (l) { return l.unlocked && !l.completed; }) ||
          gameState.levels[gameState.activeLevelIndex] ||
          gameState.levels[0];
        openLevelSelect(rec ? rec.id : 1);
      });
    }

    if (gameState.menuEls.backMainMenuBtn) {
      gameState.menuEls.backMainMenuBtn.addEventListener('click', openMainMenu);
    }

    if (gameState.menuEls.menuPlayBtn) {
      gameState.menuEls.menuPlayBtn.addEventListener('click', playSelectedMenuLevel);
    }

    if (gameState.resultEls.victoryNextBtn) {
      gameState.resultEls.victoryNextBtn.addEventListener('click', function () {
        if (nextLevel()) {
          startGame();
        }
      });
    }
    if (gameState.resultEls.victoryRetryBtn) {
      gameState.resultEls.victoryRetryBtn.addEventListener('click', retryCurrentLevel);
    }
    if (gameState.resultEls.victoryMenuBtn) {
      gameState.resultEls.victoryMenuBtn.addEventListener('click', openMainMenu);
    }
    if (gameState.resultEls.gameoverRetryBtn) {
      gameState.resultEls.gameoverRetryBtn.addEventListener('click', retryCurrentLevel);
    }
    if (gameState.resultEls.gameoverMenuBtn) {
      gameState.resultEls.gameoverMenuBtn.addEventListener('click', openMainMenu);
    }

    if (gameState.hud.levelSelectEl) {
      gameState.hud.levelSelectEl.addEventListener('change', function (event) {
        const chosen = Number(event.target.value);
        if (!selectLevel(chosen)) {
          syncHud();
        }
      });
    }

    window.addEventListener('keydown', function (event) {
      handleKeyInput(event, true);
    });

    window.addEventListener('keyup', function (event) {
      handleKeyInput(event, false);
    });

    window.addEventListener('pointerup', function () {
      const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
      for (let i = 0; i < list.length; i += 1) {
        list[i].isDragging = false;
      }
    });

    window.addEventListener('pointercancel', function () {
      const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
      for (let i = 0; i < list.length; i += 1) {
        list[i].isDragging = false;
      }
    });

    window.addEventListener('blur', function () {
      gameState.keys.left = false;
      gameState.keys.right = false;
      gameState.keys.jumpHeld = false;
      const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
      for (let i = 0; i < list.length; i += 1) {
        list[i].isDragging = false;
      }
    });

    if (gameState.canvas) {
      gameState.canvas.addEventListener('pointermove', function (event) {
        if (gameState.screenMode !== 'GAMEPLAY' || gameState.phase === 'PAUSED') {
          return;
        }
        const pt = clientToWorld(event);
        const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
        const hoveredMech = pt ? findMechanismAtPoint(pt.x, pt.y) : null;
        for (let i = 0; i < list.length; i += 1) {
          const m = list[i];
          m.hovered = Boolean(hoveredMech && hoveredMech.id === m.id);
          if (m.isDragging && m.unlocked && pt) {
            const currAngle = Math.atan2(pt.y - m.pivotY, pt.x - m.pivotX);
            const delta = normalizeAngle(currAngle - m.dragLastPointerAngle);
            m.dragLastPointerAngle = currAngle;
            m.targetAngle = clampMechanismAngle(m.targetAngle + delta);
          }
        }
      });

      gameState.canvas.addEventListener('pointerleave', function () {
        const list = gameState.mechanisms && gameState.mechanisms.length > 0 ? gameState.mechanisms : [gameState.mechanism];
        for (let i = 0; i < list.length; i += 1) {
          list[i].hovered = false;
        }
      });

      gameState.canvas.addEventListener('pointerdown', function (event) {
        ensureAudioContext();
        if (gameState.screenMode !== 'GAMEPLAY' || gameState.phase === 'PAUSED') {
          return;
        }
        const pt = clientToWorld(event);
        if (!pt) {
          return;
        }

        if (gameState.levelCompleted) {
          const nextIdx = gameState.activeLevelIndex + 1;
          const nextLvl = gameState.levels[nextIdx];
          if (nextLvl && nextLvl.unlocked && pt.x >= 490 && pt.x <= 790 && pt.y >= 364 && pt.y <= 404) {
            nextLevel();
            return;
          }
        }
        // Check clickable rune switches in Level 6
        if (!gameState.levelCompleted && !gameState.levelLost && gameState.hiddenSwitches.length > 0) {
          for (let si = 0; si < gameState.hiddenSwitches.length; si += 1) {
            const sw = gameState.hiddenSwitches[si];
            if (!sw.activated && Math.abs(pt.x - sw.x) <= 26 && Math.abs(pt.y - sw.y) <= 26) {
              activateHiddenSwitch(sw);
              return;
            }
          }
        }
        const hitMech = !gameState.levelCompleted && !gameState.levelLost
          ? findMechanismAtPoint(pt.x, pt.y)
          : null;
        if (hitMech) {
          if (selectMechanism(true, hitMech.id)) {
            if (hitMech.frozen) {
              crackMechanismIce(hitMech);
            }
            hitMech.isDragging = true;
            hitMech.dragLastPointerAngle = Math.atan2(pt.y - hitMech.pivotY, pt.x - hitMech.pivotX);
          }
        } else {
          selectMechanism(false);
        }
      });
    }
  }

  /**
   * Update explorer physics, axis-separated solid platform collisions,
   * ground detection, world bounds, state machine, and animation timers.
   * @param {number} dt
   */
  function updatePlayer(dt) {
    const p = gameState.player;
    const keys = gameState.keys;
    const halfW = p.width / 2;

    if (gameState.levelLost) {
      p.vx = 0;
      return;
    }

    // 1. Horizontal velocity (routed to explorer when no mechanism is selected)
    const anyMechSelected = (gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism]).some(function (m) { return m.selected; });
    const moveDir = anyMechSelected
      ? 0
      : (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const maxMoveSpeed = p.onIce ? PLAYER_CONFIG.iceMoveSpeed : PLAYER_CONFIG.moveSpeed;
    const accel = p.onGround
      ? (p.onIce ? PLAYER_CONFIG.iceAccel : PLAYER_CONFIG.groundAccel)
      : PLAYER_CONFIG.airAccel;
    const decel = p.onGround
      ? (p.onIce ? PLAYER_CONFIG.iceDecel : PLAYER_CONFIG.groundDecel)
      : PLAYER_CONFIG.airDecel;

    if (moveDir !== 0) {
      p.facing = moveDir;
      p.vx += moveDir * accel * dt;
      if (Math.abs(p.vx) > maxMoveSpeed) {
        p.vx = moveDir * maxMoveSpeed;
      }
    } else if (p.vx !== 0) {
      const drop = decel * dt;
      if (Math.abs(p.vx) <= drop) {
        p.vx = 0;
      } else {
        p.vx -= Math.sign(p.vx) * drop;
      }
    }

    // 2. Coyote time & buffered Space jump trigger
    if (p.onGround) {
      p.coyoteTimer = PLAYER_CONFIG.coyoteDuration;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (p.jumpBufferTimer > 0) {
      p.jumpBufferTimer = Math.max(0, p.jumpBufferTimer - dt);
    }

    if (p.jumpBufferTimer > 0 && p.coyoteTimer > 0) {
      p.vy = PLAYER_CONFIG.jumpVelocity;
      p.onGround = false;
      p.coyoteTimer = 0;
      p.jumpBufferTimer = 0;
      p.scaleX = 0.88;
      p.scaleY = 1.14;
      spawnDustPuffs(p.x, p.y, 4);
    }

    // 3. Axis-Separated Horizontal Movement + Solid X Collision + World Bounds
    p.x += p.vx * dt;

    const minX = 24 + halfW;
    const maxX = GAME_CONFIG.worldWidth - 24 - halfW;
    if (p.x < minX) {
      p.x = minX;
      p.vx = 0;
    } else if (p.x > maxX) {
      p.x = maxX;
      p.vx = 0;
    }

    const activePlatforms = getCollidablePlatforms();

    let bounds = getPlayerBounds();
    for (let i = 0; i < activePlatforms.length; i += 1) {
      const plat = activePlatforms[i];
      if (!plat.solid) {
        continue;
      }
      const overlapsY = bounds.bottom > plat.y + 1 && bounds.top < plat.y + plat.height - 1;
      const overlapsX = bounds.right > plat.x && bounds.left < plat.x + plat.width;
      if (overlapsY && overlapsX) {
        if (p.vx > 0) {
          p.x = plat.x - halfW;
        } else if (p.vx < 0) {
          p.x = plat.x + plat.width + halfW;
        }
        p.vx = 0;
        bounds = getPlayerBounds();
      }
    }

    // 4. Axis-Separated Vertical Movement (Gravity) + Solid Y Collision + Ground Detection
    p.vy = Math.min(PLAYER_CONFIG.maxFallSpeed, p.vy + PLAYER_CONFIG.gravity * dt);
    p.y += p.vy * dt;

    // Prevent jumping above greenhouse ceiling boundary
    const minBottomY = 18 + p.height;
    if (p.y < minBottomY) {
      p.y = minBottomY;
      if (p.vy < 0) {
        p.vy = 0;
      }
    }

    const wasOnGround = p.onGround;
    p.onGround = false;
    let standingPlatform = null;
    bounds = getPlayerBounds();

    for (let i = 0; i < activePlatforms.length; i += 1) {
      const plat = activePlatforms[i];
      if (!plat.solid) {
        continue;
      }
      const overlapsX = bounds.right > plat.x + 1 && bounds.left < plat.x + plat.width - 1;
      const overlapsY = bounds.bottom > plat.y && bounds.top < plat.y + plat.height;
      if (overlapsX && overlapsY) {
        if (p.vy >= 0) {
          p.y = plat.y;
          p.vy = 0;
          p.onGround = true;
          standingPlatform = plat;
        } else if (p.vy < 0) {
          p.y = plat.y + plat.height + p.height;
          p.vy = 0;
        }
        bounds = getPlayerBounds();
      }
    }

    // Explicit 1px downward ground probe so resting contact stays stable
    if (!p.onGround && p.vy >= 0) {
      for (let i = 0; i < activePlatforms.length; i += 1) {
        const plat = activePlatforms[i];
        const overlapsX = bounds.right > plat.x + 1 && bounds.left < plat.x + plat.width - 1;
        const touchingTop = bounds.bottom >= plat.y - 0.5 && bounds.bottom <= plat.y + 1.5;
        if (overlapsX && touchingTop) {
          p.y = plat.y;
          p.vy = 0;
          p.onGround = true;
          standingPlatform = plat;
          break;
        }
      }
    }

    // Trigger 2-second countdown if explorer steps onto an unstable floor tile
    if (p.onGround && standingPlatform && standingPlatform.isUnstable) {
      triggerUnstableTile(standingPlatform);
    }
    if (p.onGround && standingPlatform && standingPlatform.isMoving) {
      p.x = Math.max(24 + halfW, Math.min(GAME_CONFIG.worldWidth - 24 - halfW, p.x + standingPlatform.dx));
      p.y += standingPlatform.dy;
    }
    p.onIce = Boolean(p.onGround && standingPlatform && standingPlatform.isIcy);

    // Trigger hidden switches and reveal hidden passages on explorer contact (Level 6)
    if (gameState.hiddenSwitches.length > 0 || gameState.hiddenPassages.length > 0) {
      const pBounds = getPlayerBounds();
      for (let si = 0; si < gameState.hiddenSwitches.length; si += 1) {
        const sw = gameState.hiddenSwitches[si];
        if (
          !sw.activated &&
          pBounds.right >= sw.x - sw.width / 2 - 4 &&
          pBounds.left <= sw.x + sw.width / 2 + 4 &&
          pBounds.bottom >= sw.y - 10 &&
          pBounds.top <= sw.y + sw.height + 6
        ) {
          activateHiddenSwitch(sw);
        }
      }
      for (let pi = 0; pi < gameState.hiddenPassages.length; pi += 1) {
        const pas = gameState.hiddenPassages[pi];
        if (
          !pas.revealed &&
          pBounds.right >= pas.x + 8 &&
          pBounds.left <= pas.x + pas.width - 8 &&
          pBounds.bottom >= pas.y &&
          pBounds.top <= pas.y + pas.height
        ) {
          pas.revealed = true;
          const relMech = gameState.mechanisms.find(function (m) { return m.id === pas.mechId; });
          if (relMech) {
            relMech.hidden = false;
            relMech.unlocked = true;
          }
        }
      }
    }

    if (!wasOnGround && p.onGround) {
      p.scaleX = 1.14;
      p.scaleY = 0.88;
      spawnDustPuffs(p.x, p.y, 5);
    }

    // 6. State machine transitions (IDLE, WALK, JUMP) & subtle running footstep mist
    if (!p.onGround) {
      p.state = PLAYER_STATES.JUMP;
      gameState.vfx.footstepTimer = 0;
    } else if (Math.abs(p.vx) >= 8) {
      p.state = PLAYER_STATES.WALK;
      gameState.vfx.footstepTimer -= dt;
      if (gameState.vfx.footstepTimer <= 0 && gameState.phase === 'PLAYING') {
        gameState.vfx.footstepTimer = 0.16;
        spawnDustPuffs(p.x - p.facing * 6, p.y, 2);
      }
    } else {
      p.state = PLAYER_STATES.IDLE;
      gameState.vfx.footstepTimer = 0;
    }

    // 7. Smooth procedural animation timers & squash/stretch recovery
    p.animTime += dt;
    if (p.state === PLAYER_STATES.WALK) {
      p.walkCycle += Math.abs(p.vx) * dt * 0.055;
    } else if (p.state === PLAYER_STATES.IDLE) {
      p.walkCycle = 0;
    }

    const recoverRate = Math.min(1, dt * 14);
    p.scaleX += (1 - p.scaleX) * recoverRate;
    p.scaleY += (1 - p.scaleY) * recoverRate;

    // Periodic idle eye blink
    p.blinkTimer -= dt;
    if (p.blinkTimer <= 0) {
      if (p.isBlinking) {
        p.isBlinking = false;
        p.blinkTimer = 2.2 + ((p.animTime * 1.7) % 2.4);
      } else {
        p.isBlinking = true;
        p.blinkTimer = 0.13;
      }
    }

    // Update dust puff particles
    for (let i = gameState.dustPuffs.length - 1; i >= 0; i -= 1) {
      const puff = gameState.dustPuffs[i];
      puff.x += puff.vx * dt;
      puff.y += puff.vy * dt;
      puff.radius += dt * 5;
      puff.alpha -= dt * 1.85;
      if (puff.alpha <= 0) {
        gameState.dustPuffs.splice(i, 1);
      }
    }
  }

  /**
   * Normalize an angle in radians into [-PI, PI].
   * @param {number} rad
   * @returns {number}
   */
  function normalizeAngle(rad) {
    let a = (rad + Math.PI) % (Math.PI * 2);
    if (a < 0) {
      a += Math.PI * 2;
    }
    return a - Math.PI;
  }

  /**
   * Evaluate individual level-specific victory objectives for the active level.
   * @param {Object} level
   * @returns {boolean}
   */
  function checkLevelVictoryCondition(level) {
    if (!level || gameState.waterCollectionPoints.length === 0) {
      return false;
    }
    const allCisternsFilled = gameState.waterCollectionPoints.every(function (point) {
      return point.collectedCount >= point.targetCount;
    });
    if (!allCisternsFilled || gameState.deliveredCount < gameState.targetParcels) {
      return false;
    }

    const mechList = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];

    if (level.aqueductMode) {
      return (
        mechList.every(function (m) { return Boolean(m.activated); }) &&
        gameState.brokenChannels.every(function (ch) { return Boolean(ch.repaired); })
      );
    }
    if (level.frozenMode) {
      return mechList.every(function (m) { return !m.frozen; });
    }
    if (level.hiddenMode) {
      return mechList.every(function (m) { return Boolean(m.unlocked) && !m.hidden; });
    }
    if (level.rootMode) {
      return mechList.every(function (m) { return Boolean(m.activated); });
    }
    if (level.grandMode) {
      return (
        gameState.grandStage >= 2 &&
        mechList.every(function (m) { return Boolean(m.activated); })
      );
    }
    return true;
  }

  /**
   * Mark the active level as completed when its individual victory condition is met,
   * tracking completion and unlocking the next sequential level.
   */
  function completeCurrentLevel() {
    if (gameState.levelCompleted || gameState.levelLost) {
      return;
    }

    const level = gameState.levels[gameState.activeLevelIndex];
    gameState.levelCompleted = true;
    gameState.phase = 'COMPLETED';
    gameState.score += gameState.completionBonus;

    if (level) {
      level.completed = true;
      if (gameState.completedLevelIds.indexOf(level.id) === -1) {
        gameState.completedLevelIds.push(level.id);
      }
      if (level.grandMode) {
        gameState.grandStage = 3;
        gameState.restorationActive = true;
        gameState.restorationProgress = 0;
        gameState.contamination = 0;
        gameState.restorationBlooms = [];
        for (let b = 0; b < 24; b += 1) {
          gameState.restorationBlooms.push({
            x: 110 + ((b * 137) % 1060),
            y: 120 + ((b * 89) % 360),
            radius: 7 + (b % 4) * 3,
            color: b % 3 === 0 ? '#f2cf83' : b % 3 === 1 ? '#6fd398' : '#7de4fa',
            delay: (b % 8) * 0.08
          });
        }
      }
    }
    const nextLvl = gameState.levels[gameState.activeLevelIndex + 1];
    if (nextLvl) {
      nextLvl.unlocked = true;
    }

    spawnVictoryCelebration();
    playSound('victory');
    selectMechanism(false);
    syncHud();
  }

  /**
   * Complete delivery of a WaterParcel into an upper WaterCollectionPoint,
   * updating delivery counters, splash animations, HUD target progress, and Level 1 completion.
   * @param {WaterParcel} parcel
   * @param {WaterCollectionPoint} cp
   */
  function completeParcelDelivery(parcel, cp) {
    const level = gameState.levels[gameState.activeLevelIndex];
    const mechList = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];
    const mech = mechList.find(function (m) {
      return m.id === parcel.mechanismId;
    }) || gameState.mechanism;
    parcel.state = PARCEL_STATES.DELIVERED;
    parcel.deliveredAlpha = 1;
    parcel.vx = 0;
    parcel.vy = 0;

    cp.collectedCount += parcel.volume;
    cp.pulse = 1;
    cp.deliveryAnimTimer = 0.85;
    playSound('waterDelivery');

    // Spawn celebratory splash droplets & glowing water interaction burst
    for (let s = 0; s < 12; s += 1) {
      const spread = (s - 5.5) * 16;
      cp.splashDrops.push({
        x: cp.x + (s - 5.5) * 2.5,
        y: cp.y - 6,
        vx: spread,
        vy: -80 - (s % 4) * 26,
        radius: 2.0 + (s % 3) * 0.7,
        alpha: 0.98
      });
    }
    spawnInteractionBurst(cp.x, cp.y, '#7de4fa', 12);

    gameState.collectedWater += parcel.volume;
    gameState.waterCount = gameState.collectedWater;
    gameState.deliveredCount += parcel.volume;
    gameState.waterDeliveryState = DELIVERY_STATES.DELIVERED;
    gameState.deliveryTimer = 1.65;
    gameState.lastDeliveredLabel = cp.label;

    mech.liftedCount += parcel.volume;
    if (cp.id === 'cistern-funnel') {
      mech.containerFill = Math.min(0.95, mech.containerFill + 0.14);
    }

    if (level && level.grandMode) {
      const targetCpObj = gameState.waterCollectionPoints.find(function (pt) {
        return pt.id === mech.targetCpId;
      });
      if (targetCpObj && targetCpObj.collectedCount >= targetCpObj.targetCount) {
        mech.activated = true;
      }
      // Stage 1 -> Stage 2 progression when both Outer Wheels (1 & 4) are filled
      const cp1 = gameState.waterCollectionPoints.find(function (pt) { return pt.id === 'grand-cistern-1'; });
      const cp4 = gameState.waterCollectionPoints.find(function (pt) { return pt.id === 'grand-cistern-4'; });
      if (
        gameState.grandStage === 1 &&
        cp1 && cp1.collectedCount >= cp1.targetCount &&
        cp4 && cp4.collectedCount >= cp4.targetCount
      ) {
        gameState.grandStage = 2;
        for (let mi = 0; mi < mechList.length; mi += 1) {
          if (mechList[mi].stage === 2) {
            mechList[mi].unlocked = true;
          }
        }
        gameState.liftFeedbacks.push({
          x: 640,
          y: 196,
          text: 'STAGE 2 AWAKENED: CANOPY WHEELS UNLOCKED!',
          alpha: 1
        });
      }
    } else if (level && level.rootMode) {
      mech.aligned = true;
      const targetCpObj = gameState.waterCollectionPoints.find(function (pt) {
        return pt.id === mech.targetCpId;
      });
      if (targetCpObj && targetCpObj.collectedCount >= targetCpObj.targetCount) {
        mech.activated = true;
      }
    } else if (level && level.hiddenMode) {
      const targetCpObj = gameState.waterCollectionPoints.find(function (pt) {
        return pt.id === mech.targetCpId;
      });
      if (targetCpObj && targetCpObj.collectedCount >= targetCpObj.targetCount) {
        mech.activated = true;
      }
    } else if (level && level.aqueductMode && !mech.activated) {
      mech.activated = true;
      mech.selected = false;
      mech.isDragging = false;
      gameState.sequenceStep = Math.max(gameState.sequenceStep, mech.order + 1);

      for (let ch = 0; ch < gameState.brokenChannels.length; ch += 1) {
        if (gameState.brokenChannels[ch].repairedAtStep <= gameState.sequenceStep) {
          gameState.brokenChannels[ch].repaired = true;
        }
      }
      for (let br = 0; br < gameState.temporaryBridges.length; br += 1) {
        if (gameState.temporaryBridges[br].triggerStep === gameState.sequenceStep) {
          activateTemporaryBridge(gameState.temporaryBridges[br]);
        }
      }

      const nextMech = mechList.find(function (m) {
        return m.order === gameState.sequenceStep;
      });
      if (nextMech) {
        nextMech.unlocked = true;
      }
    }

    let feedbackText = '+' + String(parcel.volume) + ' DELIVERED';
    if (gameState.phase === 'PLAYING') {
      const gained = GAME_CONFIG.pointsPerBloom * parcel.volume;
      gameState.score += gained;
      feedbackText = '+' + String(parcel.volume) + ' DELIVERED  •  +' + String(gained);
    }

    // Dual visual feedback rings + floating celebration banner
    gameState.ripples.push({ x: cp.x, y: cp.y, radius: 10, alpha: 0.95 });
    gameState.ripples.push({ x: cp.x, y: cp.y, radius: 22, alpha: 0.7 });
    gameState.liftFeedbacks.push({
      x: cp.x,
      y: cp.y - 18,
      text: feedbackText,
      alpha: 1
    });

    const allCisternsFilled =
      gameState.waterCollectionPoints.length > 0 &&
      gameState.waterCollectionPoints.every(function (point) {
        return point.collectedCount >= point.targetCount;
      });

    if (!gameState.levelCompleted && !gameState.levelLost && checkLevelVictoryCondition(level)) {
      completeCurrentLevel();
    } else {
      syncHud();
    }
  }

  /**
   * Update all WaterParcel and WaterCollectionPoint objects using Phase 9
   * angle-coupled water-lifting physics, solid mechanical collision checks,
   * and smooth upper collection delivery.
   * @param {number} dt
   */
  function updateWaterParcels(dt) {
    const mech = gameState.mechanism;
    const step = (Math.PI * 2) / mech.armCount;

    // Decay cistern reception pulse, delivery animations, and splash particles
    for (let c = 0; c < gameState.waterCollectionPoints.length; c += 1) {
      const cp = gameState.waterCollectionPoints[c];
      if (cp.pulse > 0) {
        cp.pulse = Math.max(0, cp.pulse - dt * 2.2);
      }
      if (cp.deliveryAnimTimer > 0) {
        cp.deliveryAnimTimer = Math.max(0, cp.deliveryAnimTimer - dt);
      }
      for (let s = cp.splashDrops.length - 1; s >= 0; s -= 1) {
        const sd = cp.splashDrops[s];
        sd.vy += 260 * dt;
        sd.x += sd.vx * dt;
        sd.y += sd.vy * dt;
        sd.alpha -= dt * 1.45;
        if (sd.alpha <= 0) {
          cp.splashDrops.splice(s, 1);
        }
      }
    }

    for (let f = gameState.liftFeedbacks.length - 1; f >= 0; f -= 1) {
      const fb = gameState.liftFeedbacks[f];
      fb.y -= dt * 26;
      fb.alpha -= dt * 0.72;
      if (fb.alpha <= 0) {
        gameState.liftFeedbacks.splice(f, 1);
      }
    }

    if (gameState.deliveryTimer > 0) {
      gameState.deliveryTimer = Math.max(0, gameState.deliveryTimer - dt);
      if (gameState.deliveryTimer === 0 && gameState.waterDeliveryState === DELIVERY_STATES.DELIVERED) {
        gameState.waterDeliveryState = DELIVERY_STATES.WAITING;
      }
    }

    const level = gameState.levels[gameState.activeLevelIndex];
    const maxConcurrent = level && typeof level.maxParcels === 'number' ? level.maxParcels : 4;

    const mechList = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];

    if (level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)) {
      for (let mi = 0; mi < mechList.length; mi += 1) {
        const m = mechList[mi];
        const targetCp = gameState.waterCollectionPoints.find(function (pt) {
          return pt.id === m.targetCpId;
        });
        if (!targetCp) {
          m.parcelAvailable = false;
          continue;
        }
        let mIdle = false;
        let mInFlight = 0;
        for (let p = 0; p < gameState.waterParcels.length; p += 1) {
          const pr = gameState.waterParcels[p];
          if (pr.mechanismId === m.id && pr.state !== PARCEL_STATES.DELIVERED) {
            mInFlight += pr.volume;
            if (pr.state === PARCEL_STATES.IDLE) {
              mIdle = true;
            }
          }
        }
        if (!mIdle && !gameState.levelCompleted && targetCp.collectedCount + mInFlight < targetCp.targetCount) {
          gameState.waterParcels.push(spawnWaterParcel(false, 'center', m));
          mIdle = true;
        }
        m.parcelAvailable = mIdle;
        m.intakeAligned = false;
        m.pourAligned = false;
      }
    } else if (level && level.splitLanes) {
      const laneSpecs = [
        { lane: 'west', cpId: 'left-siphon' },
        { lane: 'east', cpId: 'cistern-funnel' }
      ];
      let anyIdle = false;
      for (let ls = 0; ls < laneSpecs.length; ls += 1) {
        const spec = laneSpecs[ls];
        const cp = gameState.waterCollectionPoints.find(function (pt) {
          return pt.id === spec.cpId;
        });
        if (!cp) {
          continue;
        }
        let laneIdle = false;
        let laneInFlight = 0;
        for (let p = 0; p < gameState.waterParcels.length; p += 1) {
          const pr = gameState.waterParcels[p];
          if (pr.lane === spec.lane && pr.state !== PARCEL_STATES.DELIVERED) {
            laneInFlight += pr.volume;
            if (pr.state === PARCEL_STATES.IDLE) {
              laneIdle = true;
              anyIdle = true;
            }
          }
        }
        if (
          !laneIdle &&
          !gameState.levelCompleted &&
          cp.collectedCount + laneInFlight < cp.targetCount &&
          gameState.waterParcels.length < maxConcurrent
        ) {
          gameState.waterParcels.push(spawnWaterParcel(false, spec.lane));
          anyIdle = true;
        }
      }
      mech.parcelAvailable = anyIdle;
    } else {
      // Single central intake lane (Level 1)
      let hasIdleParcel = false;
      for (let i = 0; i < gameState.waterParcels.length; i += 1) {
        if (gameState.waterParcels[i].state === PARCEL_STATES.IDLE) {
          hasIdleParcel = true;
          break;
        }
      }

      const remainingToSpawn = gameState.targetParcels - (gameState.deliveredCount + gameState.waterParcels.length);

      if (
        !hasIdleParcel &&
        !gameState.levelCompleted &&
        gameState.waterParcels.length < maxConcurrent &&
        (maxConcurrent > 1 || remainingToSpawn > 0)
      ) {
        gameState.waterParcels.push(spawnWaterParcel(false, 'center'));
      }

      mech.parcelAvailable = hasIdleParcel;
    }

    // Precompute arm angles and tip bucket positions per mechanism
    const armTipsByMech = {};
    for (let mi = 0; mi < mechList.length; mi += 1) {
      const m = mechList[mi];
      const mStep = (Math.PI * 2) / m.armCount;
      const tips = [];
      for (let a = 0; a < m.arms.length; a += 1) {
        const armAngle = normalizeAngle(m.angle + a * mStep);
        tips.push({
          arm: m.arms[a],
          angle: armAngle,
          x: m.pivotX + Math.cos(armAngle) * m.armRadius,
          y: m.pivotY + Math.sin(armAngle) * m.armRadius
        });
      }
      armTipsByMech[m.id] = tips;
      m.intakeAligned = false;
      m.pourAligned = false;
    }

    for (let i = gameState.waterParcels.length - 1; i >= 0; i -= 1) {
      const parcel = gameState.waterParcels[i];
      const parcelMech = mechList.find(function (m) {
        return m.id === parcel.mechanismId;
      }) || mech;
      const armTips = armTipsByMech[parcelMech.id] || armTipsByMech[mech.id];
      const mChannelMaxR = parcelMech.armRadius;
      const mChannelMinR = Math.round(parcelMech.armRadius * 0.78);
      const mBucketRadius = Math.max(15, Math.round(parcelMech.armRadius * 0.14));
      const mLiftThresholdY = (parcelMech.intakeY || PARCEL_PHYSICS.intakeY) - 18;
      parcel.scale = Math.min(1, parcel.scale + dt * 4.5);

      if (parcel.state === PARCEL_STATES.IDLE) {
        // Glide smoothly from sump spawn toward its lane's intake gate with gentle wave bob
        const targetIntakeX =
          level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)
            ? parcelMech.intakeX
            : parcel.lane === 'west'
              ? PARCEL_PHYSICS.westIntakeX
              : parcel.lane === 'east'
                ? PARCEL_PHYSICS.eastIntakeX
                : PARCEL_PHYSICS.intakeX;
        const baseIntakeY =
          level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)
            ? parcelMech.intakeY
            : parcel.lane === 'center'
              ? PARCEL_PHYSICS.intakeY
              : PARCEL_PHYSICS.splitIntakeY;
        const dx = targetIntakeX - parcel.x;
        const targetY =
          baseIntakeY + Math.sin(gameState.animationTime * 3.2 + parcel.phase) * 2.5;
        if (Math.abs(dx) > 1.5) {
          parcel.vx = Math.sign(dx) * Math.min(PARCEL_PHYSICS.approachSpeed, Math.abs(dx) * 6);
          parcel.x += parcel.vx * dt;
        } else {
          parcel.x = targetIntakeX;
          parcel.vx = 0;
        }
        parcel.vy = (targetY - parcel.y) * 8;
        parcel.y += parcel.vy * dt;

        if (resolveSolidMechanicalCollisions(parcel, parcelMech)) {
          gameState.solidCollisionsResolved += 1;
        }

        // Circle collision between IDLE water parcel and empty mechanism buckets (when unlocked & thawed)
        const parcelCircle = parcel.getCollisionCircle();
        if (parcelMech.unlocked && !parcelMech.frozen) {
          for (let a = 0; a < armTips.length; a += 1) {
            const tip = armTips[a];
            if (tip.arm.hasParcel) {
              continue;
            }
            const bucketCircle = { x: tip.x, y: tip.y + 8, radius: mBucketRadius };
            if (circlesOverlap(parcelCircle, bucketCircle)) {
              parcelMech.intakeAligned = true;
              tip.arm.hasParcel = true;
              tip.arm.fill = 1;
              parcel.state = PARCEL_STATES.SCOOPED;
              playSound('waterMove');
              parcel.attachedArmIndex = a;
              parcel.radialPos = mChannelMaxR;
              parcel.radialVel = 0;
              parcel.sloshAngle = 0;
              parcel.trail = [];
              if (gameState.deliveryTimer <= 0) {
                gameState.waterDeliveryState = DELIVERY_STATES.CARRYING;
              }

              gameState.ripples.push({ x: tip.x, y: tip.y + 10, radius: 8, alpha: 0.9 });
              for (let d = -1; d <= 1; d += 2) {
                parcelMech.waterDrops.push({
                  x: tip.x + d * 6,
                  y: (parcelMech.intakeY || 406) + 8,
                  vx: d * 28,
                  vy: -55,
                  radius: 2.4,
                  alpha: 0.85
                });
              }
              break;
            }
          }
        }
      } else if (parcel.state === PARCEL_STATES.SCOOPED || parcel.state === PARCEL_STATES.LIFTING) {
        if (Math.abs(parcelMech.angularVelocity || 0) > 0.28 || Math.abs(parcel.radialVel || 0) > 12) {
          playSound('waterMove');
        }
        const tip = armTips[parcel.attachedArmIndex];
        if (!tip) {
          parcel.state = PARCEL_STATES.IDLE;
          parcel.attachedArmIndex = null;
          continue;
        }

        // Phase 9 Angle-Coupled Radial & Slosh Physics along the Archimedes arm chamber
        const gravityAlongArm = Math.sin(tip.angle) * PARCEL_PHYSICS.radialGravityAccel;
        const centrifugalPush = Math.min(35, Math.abs(parcelMech.angularVelocity) * 14);
        parcel.radialVel += (gravityAlongArm + centrifugalPush) * dt;
        parcel.radialVel *= Math.exp(-PARCEL_PHYSICS.radialDamping * dt);
        parcel.radialPos += parcel.radialVel * dt;

        // Solid mechanical containment inside [mChannelMinR, mChannelMaxR]
        if (parcel.radialPos < mChannelMinR) {
          parcel.radialPos = mChannelMinR;
          if (parcel.radialVel < 0) {
            parcel.radialVel = 0;
            gameState.solidCollisionsResolved += 1;
          }
        } else if (parcel.radialPos > mChannelMaxR) {
          parcel.radialPos = mChannelMaxR;
          if (parcel.radialVel > 0) {
            parcel.radialVel = 0;
          }
        }

        // Tangential slosh lag coupled to rotation velocity
        const targetSlosh = Math.max(-0.22, Math.min(0.22, -parcelMech.angularVelocity * 0.09));
        parcel.sloshAngle += (targetSlosh - parcel.sloshAngle) * Math.min(1, dt * 10);

        const prevX = parcel.x;
        const prevY = parcel.y;
        const effectiveAngle = tip.angle + parcel.sloshAngle * 0.15;
        parcel.x = parcelMech.pivotX + Math.cos(effectiveAngle) * parcel.radialPos;
        parcel.y = parcelMech.pivotY + Math.sin(effectiveAngle) * parcel.radialPos + 5;
        parcel.vx = dt > 0 ? (parcel.x - prevX) / dt : 0;
        parcel.vy = dt > 0 ? (parcel.y - prevY) / dt : 0;
        parcel.liftHeight = Math.max(0, (parcelMech.sumpSpawnY || PARCEL_PHYSICS.sumpSpawnY) - parcel.y);
        parcel.angularMoment = parcelMech.angularVelocity;

        if (resolveSolidMechanicalCollisions(parcel, parcelMech)) {
          gameState.solidCollisionsResolved += 1;
        }

        // Transition into LIFTING once raised out of the lower sump
        if (parcel.y < mLiftThresholdY) {
          parcel.state = PARCEL_STATES.LIFTING;
        } else {
          parcel.state = PARCEL_STATES.SCOOPED;
        }

        parcel.trail.push({ x: parcel.x, y: parcel.y });
        if (parcel.trail.length > 8) {
          parcel.trail.shift();
        }

        // Collision detection against upper WaterCollectionPoints matching the parcel's target/lane
        const parcelCircle = parcel.getCollisionCircle();
        for (let c = 0; c < gameState.waterCollectionPoints.length; c += 1) {
          const cp = gameState.waterCollectionPoints[c];
          if (cp.collectedCount >= cp.targetCount) {
            continue;
          }
          if (level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode) && cp.id !== parcelMech.targetCpId) {
            continue;
          }
          if (parcel.lane === 'west' && cp.id !== 'left-siphon') {
            continue;
          }
          if (parcel.lane === 'east' && cp.id !== 'cistern-funnel') {
            continue;
          }
          if (circlesOverlap(parcelCircle, cp.getCollisionCircle())) {
            if (level && level.rootMode && parcelMech.requiresAlignedId) {
              const reqMech = mechList.find(function (m) {
                return m.id === parcelMech.requiresAlignedId;
              });
              const isCoordAligned = reqMech && (reqMech.activated || reqMech.aligned || Math.abs(reqMech.angle) >= 0.45);
              if (!isCoordAligned) {
                if (gameState.gateWaitCooldown <= 0) {
                  gameState.gateWaitCooldown = 0.9;
                  gameState.liftFeedbacks.push({
                    x: cp.x,
                    y: cp.y - 18,
                    text: 'ALIGN ' + (reqMech ? reqMech.shortLabel.toUpperCase() : 'ROOT WHEEL') + ' FIRST!',
                    alpha: 1
                  });
                }
                break;
              }
            }
            if (level && level.rotatingHazards) {
              const sluiceRotor = gameState.rotatingMechanisms.find(function (rm) {
                return rm.isSluice && rm.cpId === cp.id;
              });
              if (sluiceRotor && !sluiceRotor.isOpen) {
                sluiceRotor.blockedPulse = 0.45;
                if (gameState.gateWaitCooldown <= 0) {
                  gameState.gateWaitCooldown = 0.9;
                  gameState.liftFeedbacks.push({
                    x: cp.x,
                    y: cp.y - 16,
                    text: 'WAIT FOR OPEN SLUICE!',
                    alpha: 1
                  });
                }
                break;
              }
            }
            if (level && level.frozenMode) {
              const iceSeal = gameState.iceObstacles.find(function (obs) {
                return obs.kind === 'seal' && obs.cpId === cp.id && !obs.broken;
              });
              if (iceSeal) {
                iceSeal.broken = true;
                spawnIceShards(cp.x, cp.y, 16);
                gameState.ripples.push({ x: cp.x, y: cp.y, radius: 14, alpha: 0.9 });
                gameState.liftFeedbacks.push({
                  x: cp.x,
                  y: cp.y - 22,
                  text: 'ICE SEAL SHATTERED!',
                  alpha: 1
                });
              }
            }
            parcelMech.pourAligned = true;
            tip.arm.hasParcel = false;
            tip.arm.fill = 0;
            tip.arm.bucketTilt = cp.x >= tip.x ? 1.12 : -1.12;
            parcel.state = PARCEL_STATES.TRANSIT;
            parcel.attachedArmIndex = null;
            parcel.targetPointId = cp.id;
            parcel.transitProgress = 0;
            parcel.transitStart = { x: parcel.x, y: parcel.y };
            parcel.transitEnd = { x: cp.x, y: cp.y };
            parcel.transitCtrl = {
              x: (parcel.x + cp.x) * 0.5,
              y: Math.min(parcel.y, cp.y) - 24
            };
            gameState.waterDeliveryState = DELIVERY_STATES.DELIVERING;

            for (let k = 0; k < 6; k += 1) {
              parcelMech.waterDrops.push({
                x: tip.x + (cp.x > tip.x ? 8 : -8),
                y: tip.y + 4,
                vx: (cp.x - tip.x) * 1.8 + (k - 2) * 8,
                vy: -20 + k * 10,
                radius: 2.5,
                alpha: 0.9
              });
            }
            break;
          }
        }
      } else if (parcel.state === PARCEL_STATES.TRANSIT) {
        parcel.transitProgress = Math.min(
          1,
          parcel.transitProgress + dt / PARCEL_PHYSICS.transitDuration
        );
        const u = parcel.transitProgress;
        const inv = 1 - u;
        const prevX = parcel.x;
        const prevY = parcel.y;

        parcel.x =
          inv * inv * parcel.transitStart.x +
          2 * inv * u * parcel.transitCtrl.x +
          u * u * parcel.transitEnd.x;
        parcel.y =
          inv * inv * parcel.transitStart.y +
          2 * inv * u * parcel.transitCtrl.y +
          u * u * parcel.transitEnd.y;
        parcel.vx = dt > 0 ? (parcel.x - prevX) / dt : 0;
        parcel.vy = dt > 0 ? (parcel.y - prevY) / dt : 0;

        parcel.trail.push({ x: parcel.x, y: parcel.y });
        if (parcel.trail.length > 10) {
          parcel.trail.shift();
        }

        if (parcel.transitProgress >= 1) {
          const targetCp = gameState.waterCollectionPoints.find(function (cp) {
            return cp.id === parcel.targetPointId;
          });
          if (targetCp) {
            completeParcelDelivery(parcel, targetCp);
          } else {
            parcel.state = PARCEL_STATES.DELIVERED;
          }
        }
      } else if (parcel.state === PARCEL_STATES.DELIVERED) {
        parcel.deliveredAlpha -= dt * 2.4;
        parcel.scale += dt * 1.4;
        if (parcel.deliveredAlpha <= 0) {
          gameState.waterParcels.splice(i, 1);
        }
      }
    }

    if (gameState.deliveryTimer <= 0) {
      let postTransit = 0;
      let postCarrying = 0;
      for (let i = 0; i < gameState.waterParcels.length; i += 1) {
        const st = gameState.waterParcels[i].state;
        if (st === PARCEL_STATES.TRANSIT) {
          postTransit += 1;
        } else if (st === PARCEL_STATES.SCOOPED || st === PARCEL_STATES.LIFTING) {
          postCarrying += 1;
        }
      }
      if (postTransit > 0) {
        gameState.waterDeliveryState = DELIVERY_STATES.DELIVERING;
      } else if (postCarrying > 0) {
        gameState.waterDeliveryState = DELIVERY_STATES.CARRYING;
      } else {
        gameState.waterDeliveryState = DELIVERY_STATES.WAITING;
      }
    }
  }

  /**
   * Update interactive Archimedes rotation controls, smooth angle easing,
   * mechanical angle limits [-180, +180], and bucket articulation.
   * @param {number} dt
   */
  function updateMechanism(dt) {
    const keys = gameState.keys;
    const mechList = gameState.mechanisms && gameState.mechanisms.length > 0
      ? gameState.mechanisms
      : [gameState.mechanism];

    for (let mi = 0; mi < mechList.length; mi += 1) {
      const m = mechList[mi];

      // 1. Keyboard rotation or ice-breaking torque when this mechanism is selected & unlocked
      if (m.selected && m.unlocked && !m.isDragging) {
        const rotDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        if (rotDir !== 0) {
          if (m.frozen) {
            m.iceCrackProgress += dt * 3.0;
            if (m.iceCrackProgress >= 0.45) {
              m.iceCrackProgress = 0;
              crackMechanismIce(m);
            }
          } else {
            const prevTarget = m.targetAngle;
            m.targetAngle = clampMechanismAngle(
              m.targetAngle + rotDir * MECHANISM_LIMITS.keyRotateSpeed * dt
            );
            const appliedDelta = m.targetAngle - prevTarget;
            if (appliedDelta !== 0 && m.coupledTo) {
              const linked = mechList.find(function (other) { return other.id === m.coupledTo; });
              if (linked && linked.unlocked && !linked.activated) {
                linked.targetAngle = clampMechanismAngle(
                  linked.targetAngle + appliedDelta * (m.couplingRatio || 0.2)
                );
              }
            }
          }
        }
      } else if (m.frozen && m.isDragging) {
        m.iceCrackProgress += dt * 3.4;
        if (m.iceCrackProgress >= 0.45) {
          m.iceCrackProgress = 0;
          crackMechanismIce(m);
        }
      }

      // 2. Smooth damped rotation animation toward targetAngle
      const prevAngle = m.angle;
      const angleDiff = m.targetAngle - m.angle;
      if (Math.abs(angleDiff) < 0.0005) {
        m.angle = m.targetAngle;
      } else {
        m.angle += angleDiff * Math.min(1, dt * 14);
      }
      m.angularVelocity = dt > 0 ? (m.angle - prevAngle) / dt : 0;
      if (Math.abs(m.angularVelocity) > 0.25 && !m.frozen && gameState.phase === 'PLAYING') {
        playSound('rotate');
      }

      // 3. Smooth bucket tilt relaxation
      for (let i = 0; i < m.arms.length; i += 1) {
        const arm = m.arms[i];
        const targetTilt = Math.sin(m.angle * 2 + i) * 0.04;
        arm.bucketTilt += (targetTilt - arm.bucketTilt) * Math.min(1, dt * 8);
      }

      m.containerFill = Math.max(0.28, m.containerFill - dt * 0.025);

      for (let i = m.waterDrops.length - 1; i >= 0; i -= 1) {
        const drop = m.waterDrops[i];
        drop.vy += PARCEL_PHYSICS.gravity * dt;
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        drop.alpha -= dt * 1.35;

        resolveSolidMechanicalCollisions(drop, m);

        const hitSump = drop.y >= 426 && drop.vy > 0;
        if (hitSump || drop.alpha <= 0) {
          m.waterDrops.splice(i, 1);
        }
      }
    }

    // 4. Update separate WaterParcel and WaterCollectionPoint objects across active mechanisms
    updateWaterParcels(dt);
  }

  /**
   * Update timer, particle drift, explorer physics, mechanism rotation, and ripples.
   * @param {number} dt
   */
  function update(dt) {
    if (gameState.phase === 'PAUSED') {
      syncLiveHudTelemetry();
      return;
    }
    gameState.animationTime += dt;

    if (gameState.restorationActive) {
      gameState.restorationProgress = Math.min(1, gameState.restorationProgress + dt * 0.65);
    }

    if (gameState.phase === 'PLAYING' && !gameState.levelCompleted && !gameState.levelLost) {
      const prevDisplayed = gameState.timeLimit > 0
        ? Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds))
        : Math.floor(gameState.elapsedSeconds);
      gameState.elapsedSeconds += dt;
      const nextDisplayed = gameState.timeLimit > 0
        ? Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds))
        : Math.floor(gameState.elapsedSeconds);
      if (nextDisplayed !== prevDisplayed) {
        syncHud();
      }
      if (gameState.timeLimit > 0 && gameState.elapsedSeconds >= gameState.timeLimit) {
        triggerLoseCondition('TIME_UP');
      }
    }

    updatePlayer(dt);
    updateUnstableTiles(dt);
    updateTemporaryBridges(dt);
    updateHiddenGreenhouseSystems(dt);
    updateIceShards(dt);
    updateRotatingMechanisms(dt);
    updateMechanism(dt);
    updateContaminationSystem(dt);

    for (let i = 0; i < gameState.spores.length; i += 1) {
      const sp = gameState.spores[i];
      sp.y -= sp.speedY * dt;
      if (sp.y < -12) {
        sp.y = GAME_CONFIG.worldHeight + 12;
      }
    }

    for (let i = gameState.ripples.length - 1; i >= 0; i -= 1) {
      const rp = gameState.ripples[i];
      rp.radius += dt * 95;
      rp.alpha -= dt * 1.45;
      if (rp.alpha <= 0) {
        gameState.ripples.splice(i, 1);
      }
    }

    // Update level transition curtain, interaction bursts, and celebration/defeat particles
    const vfx = gameState.vfx;
    if (vfx.transitionTimer > 0) {
      vfx.transitionTimer = Math.max(0, vfx.transitionTimer - dt);
      vfx.transitionAlpha = vfx.transitionDuration > 0
        ? vfx.transitionTimer / vfx.transitionDuration
        : 0;
    } else {
      vfx.transitionAlpha = 0;
    }

    for (let i = vfx.interactionBursts.length - 1; i >= 0; i -= 1) {
      const b = vfx.interactionBursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= 0.94;
      b.vy *= 0.94;
      b.alpha -= dt * 1.9;
      if (b.alpha <= 0) {
        vfx.interactionBursts.splice(i, 1);
      }
    }

    for (let i = vfx.celebrationParticles.length - 1; i >= 0; i -= 1) {
      const c = vfx.celebrationParticles[i];
      c.vy += 120 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vRot * dt;
      c.alpha -= dt * 0.34;
      if (c.alpha <= 0 || c.y > GAME_CONFIG.worldHeight + 20) {
        vfx.celebrationParticles.splice(i, 1);
      }
    }

    for (let i = vfx.defeatParticles.length - 1; i >= 0; i -= 1) {
      const d = vfx.defeatParticles[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.alpha -= dt * 0.38;
      if (d.alpha <= 0 || d.y > GAME_CONFIG.worldHeight + 20) {
        vfx.defeatParticles.splice(i, 1);
      }
    }

    syncLiveHudTelemetry();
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

  /* ========================================================================
     SHARED 2D BOTANICAL & MECHANICAL ART HELPERS
     ======================================================================== */

  /**
   * Draw an illustrated 2D botanical fern frond with paired pinnae.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} angle
   * @param {number} scale
   * @param {string} fillColor
   * @param {number} alpha
   */
  function drawFernFrond(ctx, x, y, angle, scale, fillColor, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;

    // Curved stem
    ctx.strokeStyle = '#18422b';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -56, 12, -108);
    ctx.stroke();

    // Paired fern leaflets tapering upward
    const pairs = 7;
    for (let i = 0; i < pairs; i += 1) {
      const t = i / (pairs - 1);
      const sy = -18 - t * 82;
      const sx = t * 10;
      const leafLen = (1 - t * 0.62) * 28;
      const leafW = (1 - t * 0.5) * 7.5;

      for (let side = -1; side <= 1; side += 2) {
        ctx.fillStyle = fillColor;
        ctx.strokeStyle = 'rgba(10, 32, 20, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(
          sx + side * leafLen * 0.55,
          sy - leafW,
          sx + side * leafLen,
          sy - 4
        );
        ctx.quadraticCurveTo(
          sx + side * leafLen * 0.45,
          sy + leafW * 0.7,
          sx,
          sy + 2
        );
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  /**
   * Draw a small illustrated 5-petal botanical blossom.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} radius
   * @param {string} petalColor
   */
  function drawBlossom(ctx, x, y, radius, petalColor) {
    ctx.save();
    ctx.translate(x, y);

    const petals = 5;
    for (let i = 0; i < petals; i += 1) {
      const a = (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = petalColor;
      ctx.strokeStyle = 'rgba(12, 28, 19, 0.5)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(0, -radius * 0.65, radius * 0.38, radius * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw a flowering potted/terraced conservatory shrub.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} scale
   * @param {string} flowerColor
   */
  function drawFloweringBush(ctx, x, y, scale, flowerColor) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft contact shadow on stone platform
    ctx.fillStyle = 'rgba(4, 12, 8, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 34, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Broad layered leaves
    const leafAngles = [-0.85, -0.45, 0, 0.45, 0.85];
    for (let i = 0; i < leafAngles.length; i += 1) {
      const a = leafAngles[i];
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#2b6a46' : '#3d8b5d';
      ctx.strokeStyle = '#112f1f';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-12, -26, 0, -48);
      ctx.quadraticCurveTo(12, -26, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Blossoms nestled in foliage
    drawBlossom(ctx, -14, -26, 6.5, flowerColor);
    drawBlossom(ctx, 13, -30, 7, flowerColor);
    drawBlossom(ctx, 0, -40, 6, flowerColor);

    ctx.restore();
  }

  /**
   * Draw a rotating brass/copper Archimedean gear with spokes.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} gear
   */
  function drawBrassGear(ctx, gear) {
    const pal = GAME_CONFIG.palette;
    const angle = gameState.animationTime * gear.speed;
    const outerR = gear.radius + 5;

    ctx.save();
    ctx.translate(gear.x, gear.y);
    ctx.rotate(angle);

    ctx.fillStyle = gear.brass ? 'rgba(216, 173, 94, 0.25)' : 'rgba(130, 180, 148, 0.2)';
    ctx.strokeStyle = gear.brass ? pal.brass : '#75a688';
    ctx.lineWidth = 1.6;

    // Gear teeth
    ctx.beginPath();
    const steps = gear.teeth * 2;
    for (let i = 0; i < steps; i += 1) {
      const r = i % 2 === 0 ? outerR : gear.radius;
      const a0 = (i / steps) * Math.PI * 2;
      const a1 = ((i + 0.7) / steps) * Math.PI * 2;
      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      } else {
        ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
      }
      ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner hub & spokes
    ctx.beginPath();
    ctx.arc(0, 0, gear.radius * 0.56, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 4; s += 1) {
      const sa = (s / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * gear.radius * 0.56, Math.sin(sa) * gear.radius * 0.56);
      ctx.stroke();
    }

    ctx.fillStyle = pal.brass;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /**
   * Draw a swaying decorative hanging vine with leaves and blossoms.
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} vine
   */
  function drawHangingVine(ctx, vine) {
    const swayOffset = Math.sin(gameState.animationTime * 1.15 + vine.phase) * vine.sway;

    ctx.save();
    ctx.strokeStyle = '#255c3c';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(vine.x, vine.y);
    ctx.quadraticCurveTo(
      vine.x + swayOffset * 0.5,
      vine.y + vine.length * 0.5,
      vine.x + swayOffset,
      vine.y + vine.length
    );
    ctx.stroke();

    for (let i = 1; i <= vine.leaves; i += 1) {
      const t = i / (vine.leaves + 0.5);
      const lx = vine.x + swayOffset * (t * t);
      const ly = vine.y + vine.length * t;
      const side = i % 2 === 0 ? 1 : -1;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(side * 0.65);
      ctx.fillStyle = i % 3 === 0 ? '#479464' : '#32744d';
      ctx.strokeStyle = '#0d2618';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(side * 9, -8, side * 16, -2);
      ctx.quadraticCurveTo(side * 9, 6, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (i === vine.leaves - 1) {
        drawBlossom(ctx, lx + side * 6, ly + 4, 5.5, vine.flowerColor);
      }
    }

    ctx.restore();
  }

  /* ========================================================================
     LAYER 1: BACKGROUND — LARGE GLASS GREENHOUSE, DISTANT FLORA & LIGHTING
     ======================================================================== */

  /**
   * Render full-bleed greenhouse ambient gradient across the entire viewport.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} viewW
   * @param {number} viewH
   */
  function renderFullBackdrop(ctx, viewW, viewH) {
    const pal = GAME_CONFIG.palette;
    const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
    skyGrad.addColorStop(0, pal.skyMist);
    skyGrad.addColorStop(0.38, pal.skyMid);
    skyGrad.addColorStop(0.76, pal.skyTop);
    skyGrad.addColorStop(1, pal.abyss);

    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  /**
   * Paint static glasshouse geometry (silhouettes, glass vault, mullions, biome haze)
   * onto either the main canvas or an offscreen cache canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  function drawStaticBackdropGeometry(ctx) {
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    ctx.save();

    // 1. Distant misty foliage silhouettes outside the glass walls
    drawFernFrond(ctx, 165, 510, -0.18, 2.2, '#1c4734', 0.42);
    drawFernFrond(ctx, 290, 515, 0.14,  1.9, '#19402e', 0.36);
    drawFernFrond(ctx, 640, 520, -0.05, 2.5, '#19402e', 0.3);
    drawFernFrond(ctx, 995, 515, -0.15, 1.95, '#19402e', 0.36);
    drawFernFrond(ctx, 1118, 510, 0.2,  2.2, '#1c4734', 0.42);

    // Soft atmospheric mist band along the distant horizon
    const mistGrad = ctx.createLinearGradient(0, 220, 0, 510);
    mistGrad.addColorStop(0, 'rgba(65, 130, 98, 0.08)');
    mistGrad.addColorStop(1, 'rgba(10, 28, 20, 0.42)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, 220, w, 290);

    // 2. Large vaulted glass greenhouse roof & side glass walls
    const roofY = 175;
    const archSpan = 960;
    const archLeft = (w - archSpan) / 2;
    const archRight = archLeft + archSpan;

    // Tinted glass panes inside arched ceiling & side bays
    ctx.fillStyle = pal.glassPane;
    ctx.beginPath();
    ctx.arc(w / 2, roofY, archSpan / 2, Math.PI, 0);
    ctx.lineTo(archRight, 508);
    ctx.lineTo(archLeft, 508);
    ctx.closePath();
    ctx.fill();

    // Diagonal glass reflection streaks for clear glass materiality
    ctx.save();
    ctx.beginPath();
    ctx.rect(30, 18, w - 60, 490);
    ctx.clip();

    ctx.fillStyle = pal.glassHighlight;
    const streaks = [120, 390, 740, 1020];
    for (let i = 0; i < streaks.length; i += 1) {
      const sx = streaks[i];
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + 48, 0);
      ctx.lineTo(sx - 110, 510);
      ctx.lineTo(sx - 144, 510);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Wrought-iron & brass greenhouse ribs (glass wall mullions + curved roof rafters)
    ctx.strokeStyle = pal.ironFrame;
    ctx.lineWidth = 4;
    const mullions = [56, 160, 270, 370, 510, 640, 770, 910, 1010, 1120, 1224];
    for (let i = 0; i < mullions.length; i += 1) {
      const mx = mullions[i];
      ctx.beginPath();
      ctx.moveTo(mx, 18);
      ctx.lineTo(mx, 508);
      ctx.stroke();

      ctx.strokeStyle = pal.ironHighlight;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(mx + 2, 18);
      ctx.lineTo(mx + 2, 508);
      ctx.stroke();

      ctx.strokeStyle = pal.ironFrame;
      ctx.lineWidth = 4;
    }

    // Horizontal glasshouse transoms
    const transoms = [84, 175, 295, 412];
    for (let i = 0; i < transoms.length; i += 1) {
      const ty = transoms[i];
      ctx.strokeStyle = pal.ironFrame;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, ty);
      ctx.lineTo(w - 22, ty);
      ctx.stroke();
    }

    // Curved cathedral glass roof arches
    const archRadii = [480, 360, 240];
    for (let i = 0; i < archRadii.length; i += 1) {
      ctx.strokeStyle = i === 0 ? pal.brassSoft : pal.ironHighlight;
      ctx.lineWidth = i === 0 ? 4 : 2.5;
      ctx.beginPath();
      ctx.arc(w / 2, roofY, archRadii[i], Math.PI, 0);
      ctx.stroke();
    }

    // 3. Natural diagonal daylight sunbeams & soft radial skylight glow
    const sunGlow = ctx.createRadialGradient(w * 0.34, 24, 20, w * 0.38, 140, 520);
    sunGlow.addColorStop(0, 'rgba(246, 232, 182, 0.17)');
    sunGlow.addColorStop(0.55, 'rgba(130, 214, 168, 0.06)');
    sunGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, w, h);

    ctx.globalAlpha = 0.085;
    ctx.fillStyle = '#f5e4b3';
    ctx.beginPath();
    ctx.moveTo(210, 0);
    ctx.lineTo(350, 0);
    ctx.lineTo(670, h);
    ctx.lineTo(470, h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = pal.emerald;
    ctx.beginPath();
    ctx.moveTo(740, 0);
    ctx.lineTo(860, 0);
    ctx.lineTo(1140, h);
    ctx.lineTo(960, h);
    ctx.closePath();
    ctx.fill();

    // Level 3 Spore Garden dense greenhouse backdrop details
    const levelBg = gameState.levels[gameState.activeLevelIndex];
    if (levelBg && levelBg.denseGarden) {
      ctx.globalAlpha = 0.55;
      drawFernFrond(ctx, 92,  510, -0.24, 2.35, '#1d543a', 0.55);
      drawFernFrond(ctx, 224, 510, 0.16,  2.15, '#1a4a34', 0.5);
      drawFernFrond(ctx, 412, 510, -0.1,  1.85, '#194531', 0.42);
      drawFernFrond(ctx, 868, 510, 0.12,  1.85, '#194531', 0.42);
      drawFernFrond(ctx, 1054, 510, -0.16, 2.15, '#1a4a34', 0.5);
      drawFernFrond(ctx, 1188, 510, 0.24,  2.35, '#1d543a', 0.55);

      const gardenMist = ctx.createLinearGradient(0, 120, 0, 510);
      gardenMist.addColorStop(0, 'rgba(136, 78, 198, 0.14)');
      gardenMist.addColorStop(0.55, 'rgba(42, 118, 92, 0.16)');
      gardenMist.addColorStop(1, 'rgba(14, 38, 28, 0.35)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = gardenMist;
      ctx.fillRect(40, 110, w - 80, 400);

      // Extra hanging botanical spore vines from glass ribs
      const gardenVines = [
        { x: 196, y: 24, length: 148, sway: 5, phase: 0.7, leaves: 6, flowerColor: '#d28eff' },
        { x: 318, y: 24, length: 124, sway: 4, phase: 1.9, leaves: 5, flowerColor: '#7de4fa' },
        { x: 962, y: 24, length: 126, sway: 4, phase: 1.2, leaves: 5, flowerColor: '#7de4fa' },
        { x: 1084, y: 24, length: 152, sway: 5, phase: 2.6, leaves: 6, flowerColor: '#d28eff' }
      ];
      for (let gv = 0; gv < gardenVines.length; gv += 1) {
        drawHangingVine(ctx, gardenVines[gv]);
      }
    }

    // Level 5 Frozen Herbarium frost haze, glacial skylight tint & hanging icicles
    if (levelBg && levelBg.frozenMode) {
      const frostSky = ctx.createLinearGradient(0, 18, 0, 510);
      frostSky.addColorStop(0, 'rgba(130, 218, 255, 0.2)');
      frostSky.addColorStop(0.55, 'rgba(72, 146, 184, 0.14)');
      frostSky.addColorStop(1, 'rgba(14, 38, 52, 0.36)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = frostSky;
      ctx.fillRect(34, 24, w - 68, 484);

      // Hanging glacial icicles along upper glass rafters
      ctx.fillStyle = 'rgba(186, 242, 255, 0.65)';
      ctx.strokeStyle = 'rgba(235, 252, 255, 0.8)';
      ctx.lineWidth = 1;
      for (let ic = 72; ic < w - 60; ic += 44) {
        const icLen = 14 + ((ic * 7) % 24);
        ctx.beginPath();
        ctx.moveTo(ic - 5, 84);
        ctx.lineTo(ic + 5, 84);
        ctx.lineTo(ic, 84 + icLen);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Level 6 Hidden Greenhouse mysterious twilight-indigo mist & overgrown arch vines
    if (levelBg && levelBg.hiddenMode) {
      const hiddenSky = ctx.createLinearGradient(0, 18, 0, 510);
      hiddenSky.addColorStop(0, 'rgba(38, 22, 68, 0.34)');
      hiddenSky.addColorStop(0.55, 'rgba(18, 52, 46, 0.24)');
      hiddenSky.addColorStop(1, 'rgba(8, 20, 16, 0.45)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = hiddenSky;
      ctx.fillRect(34, 24, w - 68, 484);

      const secretVines = [
        { x: 140, y: 20, length: 168, sway: 4, phase: 0.5, leaves: 7, flowerColor: '#b77dff' },
        { x: 472, y: 20, length: 142, sway: 4, phase: 1.6, leaves: 5, flowerColor: '#6fd398' },
        { x: 808, y: 20, length: 142, sway: 4, phase: 2.1, leaves: 5, flowerColor: '#6fd398' },
        { x: 1140, y: 20, length: 168, sway: 4, phase: 1.1, leaves: 7, flowerColor: '#b77dff' }
      ];
      for (let sv = 0; sv < secretVines.length; sv += 1) {
        drawHangingVine(ctx, secretVines[sv]);
      }
    }

    // Level 7 Ancient Root System: subterranean cavern skylight, giant gnarled roots & pulsing sap veins
    if (levelBg && levelBg.rootMode) {
      const rootCavern = ctx.createLinearGradient(0, 18, 0, 510);
      rootCavern.addColorStop(0, 'rgba(32, 20, 12, 0.56)');
      rootCavern.addColorStop(0.55, 'rgba(18, 40, 26, 0.34)');
      rootCavern.addColorStop(1, 'rgba(8, 16, 12, 0.54)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = rootCavern;
      ctx.fillRect(34, 24, w - 68, 484);

      const rootPaths = [
        { sx: 36,   sy: 120, cx: 290, cy: 190, ex: 640, ey: 80 },
        { sx: 1244, sy: 120, cx: 990, cy: 190, ex: 640, ey: 80 },
        { sx: 110,  sy: 506, cx: 280, cy: 380, ex: 510, ey: 506 },
        { sx: 1170, sy: 506, cx: 1000, cy: 380, ex: 770, ey: 506 }
      ];
      for (let rp = 0; rp < rootPaths.length; rp += 1) {
        const r = rootPaths[rp];
        ctx.strokeStyle = '#3a2718';
        ctx.lineWidth = 12;
        ctx.beginPath();
        ctx.moveTo(r.sx, r.sy);
        ctx.quadraticCurveTo(r.cx, r.cy, r.ex, r.ey);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(111, 211, 152, 0.45)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(r.sx, r.sy);
        ctx.quadraticCurveTo(r.cx, r.cy, r.ex, r.ey);
        ctx.stroke();
      }
    }

    // Level 8 The Grand Herbarium: imperial sunbeams & towering Tree of Life canopy
    if (levelBg && levelBg.grandMode) {
      const grandGlow = ctx.createRadialGradient(w / 2, 160, 40, w / 2, 260, 560);
      grandGlow.addColorStop(0, gameState.restorationActive ? 'rgba(242, 207, 131, 0.38)' : 'rgba(242, 207, 131, 0.16)');
      grandGlow.addColorStop(0.55, 'rgba(65, 168, 114, 0.14)');
      grandGlow.addColorStop(1, 'rgba(8, 22, 16, 0.35)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = grandGlow;
      ctx.fillRect(34, 24, w - 68, 484);

      // Towering Tree of Life silhouette in central atrium
      ctx.fillStyle = 'rgba(34, 58, 42, 0.72)';
      ctx.beginPath();
      ctx.moveTo(614, 506);
      ctx.quadraticCurveTo(626, 360, 620, 220);
      ctx.lineTo(660, 220);
      ctx.quadraticCurveTo(654, 360, 666, 506);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = gameState.restorationActive ? 'rgba(111, 211, 152, 0.42)' : 'rgba(52, 118, 82, 0.32)';
      ctx.beginPath();
      ctx.arc(640, 198, 96, 0, Math.PI * 2);
      ctx.arc(566, 224, 62, 0, Math.PI * 2);
      ctx.arc(714, 224, 62, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Render the conservatory backdrop using an offscreen canvas cache keyed by level & restoration state
   * so static glasshouse geometry is blitted with a single drawImage call per frame.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderBackgroundLayer(ctx) {
    const levelBg = gameState.levels[gameState.activeLevelIndex];
    const cacheKey = (levelBg ? String(levelBg.id) : '0') + '|' + (gameState.restorationActive ? '1' : '0');
    const vfx = gameState.vfx;

    if (
      typeof ctx.drawImage === 'function' &&
      typeof document.createElement === 'function'
    ) {
      if (!vfx.backdropCanvas) {
        const off = document.createElement('canvas');
        if (off && typeof off.getContext === 'function') {
          off.width = GAME_CONFIG.worldWidth;
          off.height = GAME_CONFIG.worldHeight;
          const offCtx = off.getContext('2d');
          if (offCtx) {
            vfx.backdropCanvas = off;
            vfx.backdropCtx = offCtx;
          }
        }
      }
      if (vfx.backdropCanvas && vfx.backdropCtx) {
        if (vfx.backdropKey !== cacheKey) {
          vfx.backdropCtx.clearRect(0, 0, GAME_CONFIG.worldWidth, GAME_CONFIG.worldHeight);
          drawStaticBackdropGeometry(vfx.backdropCtx);
          vfx.backdropKey = cacheKey;
        } else {
          vfx.backdropCacheHits += 1;
        }
        ctx.drawImage(vfx.backdropCanvas, 0, 0);
        return;
      }
    }

    drawStaticBackdropGeometry(ctx);
  }

  /**
   * Render dynamic greenhouse sunbeam lighting, caustic cistern shimmer, and explorer lantern light.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderGreenhouseLighting(ctx) {
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const t = gameState.animationTime;
    const sway = Math.sin(t * 0.45) * 26;

    ctx.save();
    // Gently breathing golden diagonal skylight beam
    const beamAlpha = 0.045 + 0.02 * Math.sin(t * 0.9);
    ctx.fillStyle = 'rgba(248, 232, 178, ' + beamAlpha.toFixed(3) + ')';
    ctx.beginPath();
    ctx.moveTo(260 + sway, 0);
    ctx.lineTo(410 + sway, 0);
    ctx.lineTo(740 + sway * 1.4, h);
    ctx.lineTo(520 + sway * 1.4, h);
    ctx.closePath();
    ctx.fill();

    // Soft explorer lantern warm light halo projected onto floor
    const p = gameState.player;
    const lanternGrad = ctx.createRadialGradient(p.x + p.facing * 8, p.y - 18, 4, p.x + p.facing * 8, p.y - 18, 76);
    lanternGrad.addColorStop(0, 'rgba(155, 240, 255, 0.14)');
    lanternGrad.addColorStop(0.55, 'rgba(111, 211, 152, 0.06)');
    lanternGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = lanternGrad;
    ctx.beginPath();
    ctx.arc(p.x + p.facing * 8, p.y - 18, 76, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ========================================================================
     LAYER 2: MIDDLE-GROUND — STONE PLATFORMS, WATER CHANNELS & MECHANICALS
     ======================================================================== */

  /**
   * Render stone conservatory platforms, flowing aqueduct water channels,
   * mechanical brass contraptions, and mid-ground botanical flora.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderMiddleGroundLayer(ctx) {
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    ctx.save();

    // 1. Brass mechanical aqueduct pipes running under the upper arch
    ctx.strokeStyle = pal.brassDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(56, 84);
    ctx.lineTo(356, 84);
    ctx.lineTo(356, 122);
    ctx.moveTo(w - 56, 84);
    ctx.lineTo(w - 356, 84);
    ctx.lineTo(w - 356, 122);
    ctx.stroke();

    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(56, 82);
    ctx.lineTo(356, 82);
    ctx.moveTo(w - 56, 82);
    ctx.lineTo(w - 356, 82);
    ctx.stroke();

    // Rotating mechanical botanical gears
    for (let i = 0; i < CONSERVATORY_PROPS.gears.length; i += 1) {
      drawBrassGear(ctx, CONSERVATORY_PROPS.gears[i]);
    }

    // 2. Main stone conservatory terrace platform (supports vessels & board at y = 508)
    const terraceGrad = ctx.createLinearGradient(0, 506, 0, h);
    terraceGrad.addColorStop(0, pal.stoneTop);
    terraceGrad.addColorStop(0.28, pal.stoneFace);
    terraceGrad.addColorStop(1, pal.stoneDark);
    ctx.fillStyle = terraceGrad;
    ctx.fillRect(0, 506, w, h - 506);

    // Top bevel & mossy stone rim
    ctx.fillStyle = pal.stoneEdge;
    ctx.fillRect(0, 506, w, 4);
    ctx.fillStyle = 'rgba(71, 148, 100, 0.35)';
    ctx.fillRect(24, 506, w - 48, 3);

    // Stone masonry block seams
    ctx.strokeStyle = 'rgba(8, 18, 13, 0.55)';
    ctx.lineWidth = 1.5;
    for (let bx = 80; bx < w; bx += 110) {
      ctx.beginPath();
      ctx.moveTo(bx, 508);
      ctx.lineTo(bx, 534);
      ctx.stroke();
    }

    // 3. Recessed flowing water channels along the lower terrace
    const chanY = 536;
    const chanH = 26;

    // Channel shadow trough
    ctx.fillStyle = '#091812';
    ctx.fillRect(24, chanY - 3, w - 48, chanH + 6);

    // Animated aqua water stream
    const waterGrad = ctx.createLinearGradient(0, chanY, 0, chanY + chanH);
    waterGrad.addColorStop(0, pal.aquaDeep);
    waterGrad.addColorStop(0.45, pal.aquaMid);
    waterGrad.addColorStop(1, '#104454');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(24, chanY, w - 48, chanH);

    // Animated flowing current highlights
    ctx.strokeStyle = 'rgba(182, 244, 255, 0.42)';
    ctx.lineWidth = 1.5;
    const flowShift = (gameState.animationTime * 42) % 90;
    for (let rx = 20 - flowShift; rx < w - 30; rx += 90) {
      ctx.beginPath();
      ctx.moveTo(rx, chanY + 9);
      ctx.quadraticCurveTo(rx + 22, chanY + 6, rx + 44, chanY + 10);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(rx + 30, chanY + 18);
      ctx.quadraticCurveTo(rx + 48, chanY + 21, rx + 66, chanY + 17);
      ctx.stroke();
    }

    // Channel stone lip highlight
    const levelAq = gameState.levels[gameState.activeLevelIndex];
    ctx.fillStyle = levelAq && levelAq.frozenMode ? '#8be2ff' : pal.stoneEdge;
    ctx.fillRect(24, chanY + chanH, w - 48, 3);

    // Frozen ice sheet & crack fractures across lower terrace water channel (Level 5)
    if (levelAq && levelAq.frozenMode) {
      ctx.fillStyle = 'rgba(196, 244, 255, 0.38)';
      ctx.fillRect(24, chanY, w - 48, chanH);
      ctx.strokeStyle = 'rgba(232, 252, 255, 0.65)';
      ctx.lineWidth = 1.25;
      for (let fx = 60; fx < w - 80; fx += 95) {
        ctx.beginPath();
        ctx.moveTo(fx, chanY + 2);
        ctx.lineTo(fx + 18, chanY + 13);
        ctx.lineTo(fx + 8, chanY + chanH - 2);
        ctx.stroke();
      }
    }

    // Level 4 Broken Water Channels (fractured aqueduct masonry + leaking water breaches)
    if (levelAq && levelAq.aqueductMode && gameState.brokenChannels.length > 0) {
      for (let bc = 0; bc < gameState.brokenChannels.length; bc += 1) {
        const ch = gameState.brokenChannels[bc];
        // Cracked stone breach gap in the lower aqueduct trough
        ctx.fillStyle = ch.repaired ? 'rgba(95, 211, 236, 0.35)' : '#050c09';
        ctx.fillRect(ch.breachX - 24, chanY - 2, 48, chanH + 4);
        ctx.strokeStyle = ch.repaired ? pal.emerald : '#ff8a65';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ch.breachX - 24, chanY);
        ctx.lineTo(ch.breachX - 18, chanY + 12);
        ctx.lineTo(ch.breachX - 22, chanY + chanH);
        ctx.moveTo(ch.breachX + 24, chanY);
        ctx.lineTo(ch.breachX + 18, chanY + 14);
        ctx.lineTo(ch.breachX + 22, chanY + chanH);
        ctx.stroke();

        // Overhead aqueduct conduit segment (broken until repaired at sequence step)
        ctx.setLineDash(ch.repaired ? [] : [7, 6]);
        ctx.strokeStyle = ch.repaired ? pal.aqua : 'rgba(244, 176, 76, 0.55)';
        ctx.lineWidth = ch.repaired ? 4.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(ch.x1, ch.y1);
        ctx.quadraticCurveTo((ch.x1 + ch.x2) * 0.5, ch.y1 + 26, ch.x2, ch.y2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // 4. Raised central stone bridge spanning the water channel below the puzzle board
    const bridgeW = 466;
    const bridgeX = (w - bridgeW) / 2;
    ctx.fillStyle = 'rgba(4, 11, 8, 0.55)';
    ctx.fillRect(bridgeX - 6, 530, bridgeW + 12, 74);

    ctx.fillStyle = pal.stoneTop;
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, bridgeX, 526, bridgeW, 74, 10);
    ctx.fill();
    ctx.stroke();

    // 5. Lush middle-ground botanical shrubs & ferns flanking the terrace
    for (let i = 0; i < CONSERVATORY_PROPS.midgroundPlants.length; i += 1) {
      const plant = CONSERVATORY_PROPS.midgroundPlants[i];
      if (plant.type === 'fern') {
        drawFernFrond(ctx, plant.x, plant.y, plant.angle, plant.scale, plant.tone, 0.94);
      } else {
        drawFloweringBush(ctx, plant.x, plant.y, plant.scale, plant.flowerColor);
      }
    }

    // Level 3 Spore Garden dense foreground/midground Nymphaea flora & sanctuary columns
    const levelMid = gameState.levels[gameState.activeLevelIndex];
    if (levelMid && levelMid.denseGarden) {
      const extraPlants = [
        { type: 'fern', x: 132, y: 506, angle: -0.36, scale: 1.12, tone: '#2d6e49' },
        { type: 'bush', x: 162, y: 508, scale: 1.05, flowerColor: '#c98aff' },
        { type: 'fern', x: 282, y: 508, angle: 0.18,  scale: 0.95, tone: '#388559' },
        { type: 'fern', x: 998, y: 508, angle: -0.18, scale: 0.95, tone: '#388559' },
        { type: 'bush', x: 1118, y: 508, scale: 1.05, flowerColor: '#c98aff' },
        { type: 'fern', x: 1148, y: 506, angle: 0.36, scale: 1.12, tone: '#2d6e49' }
      ];
      for (let ep = 0; ep < extraPlants.length; ep += 1) {
        const p = extraPlants[ep];
        if (p.type === 'fern') {
          drawFernFrond(ctx, p.x, p.y, p.angle, p.scale, p.tone, 0.92);
        } else {
          drawFloweringBush(ctx, p.x, p.y, p.scale, p.flowerColor);
        }
      }

      // Wrought-iron botanical trellises supporting upper safe platforms
      ctx.strokeStyle = 'rgba(138, 168, 146, 0.34)';
      ctx.lineWidth = 2.5;
      const trellisX = [172, 250, 1030, 1108];
      for (let tx = 0; tx < trellisX.length; tx += 1) {
        ctx.beginPath();
        ctx.moveTo(trellisX[tx], 284);
        ctx.lineTo(trellisX[tx], 506);
        ctx.stroke();
      }
    }

    // Soft ambient contact shadows beneath Hydro-Vessel, central board, and Specimen Ledger
    ctx.fillStyle = 'rgba(3, 10, 7, 0.58)';
    ctx.beginPath();
    ctx.ellipse(188, 511, 114, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(w / 2, 511, 224, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(1092, 511, 114, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /* ========================================================================
     GAMEPLAY PLANE — HYDRO-VESSEL, CENTRAL PUZZLE BOARD & SPECIMEN LEDGER
     ======================================================================== */

  /**
   * Render the left-hand Archimedes Hydro-Vessel displaying live water reserve.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderHydroVessel(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    const x = 68;
    const y = 92;
    const w = 240;
    const h = 416;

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
    ctx.fillText('HYDRO-VESSEL', x + w / 2, y + 34);

    ctx.fillStyle = pal.sageMuted;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('Archimedes Reservoir', x + w / 2, y + 54);

    const tubeX = x + 78;
    const tubeY = y + 80;
    const tubeW = 84;
    const tubeH = 236;
    const fillRatio =
      gameState.maxWater > 0 ? Math.min(1, gameState.collectedWater / gameState.maxWater) : 0;

    ctx.fillStyle = 'rgba(5, 16, 12, 0.9)';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, tubeX, tubeY, tubeW, tubeH, 24);
    ctx.fill();
    ctx.stroke();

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
    ctx.font = 'bold 25px "Trebuchet MS", sans-serif';
    ctx.fillText(String(gameState.collectedWater) + ' / ' + String(gameState.maxWater), x + w / 2, y + 362);

    ctx.fillStyle = pal.sageMuted;
    ctx.font = '12px "Trebuchet MS", sans-serif';
    ctx.fillText('COLLECTED WATER PARCELS', x + w / 2, y + 386);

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
      ctx.strokeStyle = pal.brass;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.27, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(216, 173, 94, 0.22)';
      ctx.fill();
    }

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
   * Draw a pressed botanical specimen inside a rotating glass-and-brass arm cassette.
   * @param {CanvasRenderingContext2D} ctx
   * @param {string} type - 'ginkgo' | 'fern' | 'lotus'
   */
  function drawPressedSpecimen(ctx, type) {
    const pal = GAME_CONFIG.palette;

    ctx.save();
    if (type === 'ginkgo') {
      // Pressed fan-shaped Ginkgo leaf
      ctx.fillStyle = 'rgba(216, 173, 94, 0.55)';
      ctx.strokeStyle = pal.brassBright;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(6, -8);
      ctx.quadraticCurveTo(12, -2, 8, 0);
      ctx.quadraticCurveTo(12, 2, 6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (type === 'fern') {
      // Pressed delicate fern pinnae
      ctx.strokeStyle = pal.emerald;
      ctx.fillStyle = 'rgba(111, 211, 152, 0.48)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.lineTo(11, 0);
      ctx.stroke();
      for (let k = -6; k <= 6; k += 4) {
        ctx.beginPath();
        ctx.ellipse(k, -3, 2, 4, -0.35, 0, Math.PI * 2);
        ctx.ellipse(k, 3, 2, 4, 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Pressed conservatory lotus blossom
      ctx.fillStyle = 'rgba(228, 137, 123, 0.52)';
      ctx.strokeStyle = '#f3b4a9';
      ctx.lineWidth = 1.1;
      for (let p = -1; p <= 1; p += 1) {
        ctx.beginPath();
        ctx.ellipse(p * 3, p * 2.5, 8, 3.2, p * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /**
   * Draw an articulated copper-and-brass water-lifting bucket hanging from an arm tip.
   * Shows lifted aqua water and glowing Water Parcel orb when carrying one.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {number} tilt
   * @param {number} fill
   * @param {boolean} hasParcel
   */
  function drawMechanismBucket(ctx, x, y, tilt, fill, hasParcel) {
    const pal = GAME_CONFIG.palette;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);

    // Pivot pin
    ctx.fillStyle = pal.brassBright;
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing Water Parcel orb nestled in the bucket when carrying a parcel
    if (hasParcel) {
      ctx.fillStyle = 'rgba(125, 228, 250, 0.3)';
      ctx.beginPath();
      ctx.arc(0, 6, 11, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.aqua;
      ctx.strokeStyle = pal.brassBright;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(0, 6, 5.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Bucket body hanging below wrist pin
    ctx.beginPath();
    ctx.moveTo(-11, 4);
    ctx.lineTo(11, 4);
    ctx.lineTo(8, 22);
    ctx.lineTo(-8, 22);
    ctx.closePath();

    ctx.fillStyle = '#5a3d24';
    ctx.strokeStyle = hasParcel ? pal.aqua : pal.brass;
    ctx.lineWidth = 1.6;
    ctx.fill();
    ctx.stroke();

    // Visible lifted aqua water inside the bucket
    if (fill > 0.04) {
      const topY = 21 - fill * 14;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(-9.5, 5);
      ctx.lineTo(9.5, 5);
      ctx.lineTo(7, 21);
      ctx.lineTo(-7, 21);
      ctx.closePath();
      ctx.clip();

      ctx.fillStyle = pal.aqua;
      ctx.fillRect(-10, topY, 20, 22 - topY);
      ctx.fillStyle = '#c8f8ff';
      ctx.fillRect(-10, topY, 20, 2);
      ctx.restore();
    }

    // Brass bucket rim
    ctx.strokeStyle = pal.brassBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-12, 4);
    ctx.lineTo(12, 4);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Render the elevated glass-and-brass Water Collection Container aligned at -20 deg.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWaterCollectionContainer(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && (level.frozenMode || level.grandMode)) {
      return;
    }
    const mech = gameState.mechanism;
    const pal = GAME_CONFIG.palette;
    const tankX = 770;
    const tankY = 258;
    const tankW = 64;
    const tankH = 114;

    ctx.save();

    // Wrought-iron support bracket anchored down to pedestal
    ctx.strokeStyle = pal.ironHighlight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tankX + tankW / 2, tankY + tankH);
    ctx.lineTo(tankX + tankW / 2, 468);
    ctx.moveTo(tankX + 8, tankY + tankH - 6);
    ctx.lineTo(tankX - 28, 468);
    ctx.stroke();

    // Copper siphon outflow pipe curving from tank base into lower sump
    ctx.strokeStyle = pal.brassDark;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tankX + 10, tankY + tankH - 18);
    ctx.quadraticCurveTo(tankX - 22, tankY + tankH - 12, tankX - 42, 424);
    ctx.stroke();

    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tankX + 10, tankY + tankH - 19);
    ctx.quadraticCurveTo(tankX - 22, tankY + tankH - 13, tankX - 42, 424);
    ctx.stroke();

    // Flared brass catch-funnel at top of collection container
    ctx.fillStyle = '#5f471e';
    ctx.strokeStyle = mech.pourAligned ? pal.emerald : pal.brassBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(744, 226);
    ctx.lineTo(818, 226);
    ctx.lineTo(tankX + tankW - 10, tankY);
    ctx.lineTo(tankX + 10, tankY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glass collection cylinder
    ctx.fillStyle = 'rgba(5, 18, 14, 0.88)';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, tankX, tankY, tankW, tankH, 12);
    ctx.fill();
    ctx.stroke();

    const cp = gameState.waterCollectionPoints.find(function (pt) {
      return pt.id === 'cistern-funnel';
    });
    const delivered = cp ? cp.collectedCount : 0;
    const targetCount = cp ? cp.targetCount : gameState.targetParcels;
    const isFull = cp ? delivered >= targetCount : false;
    const animGlow = cp ? cp.deliveryAnimTimer : 0;
    const ratio = targetCount > 0 ? Math.min(1, delivered / targetCount) : 0;
    const tankFill = Math.max(gameState.waterCollectionPoints.length > 1 ? 0.12 : mech.containerFill, ratio);

    // Radiant bioluminescent glow behind filled or actively receiving cistern
    const cisternGlowAlpha = isFull ? (0.28 + 0.1 * Math.sin(gameState.animationTime * 3)) : animGlow > 0 ? 0.36 : 0.14;
    const glowHalo = ctx.createRadialGradient(
      tankX + tankW / 2, tankY + tankH / 2, 12,
      tankX + tankW / 2, tankY + tankH / 2, 74
    );
    glowHalo.addColorStop(0, isFull ? 'rgba(111, 211, 152, ' + cisternGlowAlpha.toFixed(2) + ')' : 'rgba(125, 228, 250, ' + cisternGlowAlpha.toFixed(2) + ')');
    glowHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = glowHalo;
    ctx.beginPath();
    ctx.arc(tankX + tankW / 2, tankY + tankH / 2, 74, 0, Math.PI * 2);
    ctx.fill();

    // Rippling collected water column + rising effervescent bubbles inside container
    if (tankFill > 0) {
      ctx.save();
      ctx.beginPath();
      traceRoundedRect(ctx, tankX + 3, tankY + 3, tankW - 6, tankH - 6, 10);
      ctx.clip();

      const waterTop = tankY + tankH - (tankH - 10) * tankFill;
      const waterGrad = ctx.createLinearGradient(0, waterTop, 0, tankY + tankH);
      waterGrad.addColorStop(0, animGlow > 0 ? '#b6f6ff' : pal.aqua);
      waterGrad.addColorStop(1, pal.aquaDeep);

      ctx.fillStyle = waterGrad;
      ctx.beginPath();
      ctx.moveTo(tankX, tankY + tankH);
      for (let wx = tankX; wx <= tankX + tankW; wx += 6) {
        const amp = 2.5 + animGlow * 4.5;
        const wave = Math.sin(wx * 0.1 + gameState.animationTime * 3.8) * amp;
        ctx.lineTo(wx, waterTop + wave);
      }
      ctx.lineTo(tankX + tankW, tankY + tankH);
      ctx.closePath();
      ctx.fill();

      // Rising luminous bubbles inside tank fluid
      ctx.fillStyle = 'rgba(220, 252, 255, 0.55)';
      const colH = Math.max(8, tankY + tankH - waterTop);
      for (let b = 0; b < 5; b += 1) {
        const phase = (gameState.animationTime * (0.45 + b * 0.12) + b * 0.23) % 1;
        const bx = tankX + 12 + ((b * 11) % (tankW - 24)) + Math.sin(gameState.animationTime * 3 + b) * 3;
        const by = tankY + tankH - 6 - phase * colH;
        ctx.beginPath();
        ctx.arc(bx, by, 1.5 + (b % 2) * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Specular glass highlight & brass graduation ticks
    ctx.fillStyle = animGlow > 0 ? 'rgba(125, 228, 250, 0.28)' : 'rgba(220, 250, 255, 0.16)';
    ctx.fillRect(tankX + 7, tankY + 10, 8, tankH - 20);

    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1;
    for (let t = 1; t <= 4; t += 1) {
      const ty = tankY + (tankH / 5) * t;
      ctx.beginPath();
      ctx.moveTo(tankX + tankW - 14, ty);
      ctx.lineTo(tankX + tankW - 4, ty);
      ctx.stroke();
    }

    // Label plaque on container base
    ctx.fillStyle = 'rgba(8, 22, 16, 0.92)';
    ctx.strokeStyle = animGlow > 0 ? pal.emerald : pal.brassSoft;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    traceRoundedRect(ctx, tankX - 8, tankY + tankH + 8, tankW + 16, 34, 7);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isFull ? pal.emerald : pal.brass;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(
      gameState.waterCollectionPoints.length === 1
        ? (isFull ? 'UPPER CISTERN ✓' : 'UPPER CISTERN')
        : (isFull ? 'EAST CISTERN ✓' : 'EAST CISTERN'),
      tankX + tankW / 2,
      tankY + tankH + 21
    );
    ctx.fillStyle = isFull ? pal.emerald : pal.aqua;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText(
      'DELIVERED: ' + String(delivered) + ' / ' + String(targetCount),
      tankX + tankW / 2,
      tankY + tankH + 35
    );

    ctx.restore();
  }

  /**
   * Render the Elevated West Botanical Water Cistern (WaterCollectionPoint #2 at -155 deg).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderLeftHydroSiphon(ctx) {
    const pal = GAME_CONFIG.palette;
    const cp = gameState.waterCollectionPoints.find(function (pt) {
      return pt.id === 'left-siphon';
    });
    const cx = cp ? cp.x : 512;
    const cy = cp ? cp.y : 224;
    const pulse = cp ? cp.pulse : 0;
    const animGlow = cp ? cp.deliveryAnimTimer : 0;
    const delivered = cp ? cp.collectedCount : 0;
    const targetCount = cp ? cp.targetCount : 3;
    const isFull = cp ? delivered >= targetCount : false;
    const tankW = 58;
    const tankH = 104;
    const tankX = cx - tankW / 2 - 4;
    const tankY = cy + 20;

    ctx.save();

    // Iron stanchion anchored to pedestal
    ctx.strokeStyle = pal.ironHighlight;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(tankX + tankW / 2, tankY + tankH);
    ctx.lineTo(tankX + tankW / 2 - 6, 466);
    ctx.stroke();

    // Copper siphon tube curving toward lower left aqueduct
    ctx.strokeStyle = pal.brassDark;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tankX + 8, tankY + tankH - 16);
    ctx.quadraticCurveTo(tankX - 24, tankY + tankH + 14, tankX - 10, 424);
    ctx.stroke();

    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tankX + 8, tankY + tankH - 17);
    ctx.quadraticCurveTo(tankX - 24, tankY + tankH + 13, tankX - 10, 424);
    ctx.stroke();

    // Brass flared catch-funnel
    ctx.fillStyle = '#4e3b18';
    ctx.strokeStyle = pulse > 0.1 || animGlow > 0 ? pal.emerald : pal.brassBright;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy - 10);
    ctx.lineTo(cx + 24, cy - 10);
    ctx.lineTo(tankX + tankW - 8, tankY);
    ctx.lineTo(tankX + 8, tankY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Elevated glass cistern tank
    ctx.fillStyle = 'rgba(5, 18, 14, 0.88)';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    traceRoundedRect(ctx, tankX, tankY, tankW, tankH, 11);
    ctx.fill();
    ctx.stroke();

    // Rippling water column inside West Cistern
    const fillRatio = Math.max(0.12, targetCount > 0 ? Math.min(1, delivered / targetCount) : 0.14);
    ctx.save();
    ctx.beginPath();
    traceRoundedRect(ctx, tankX + 3, tankY + 3, tankW - 6, tankH - 6, 9);
    ctx.clip();

    const waterTop = tankY + tankH - (tankH - 10) * fillRatio;
    const wGrad = ctx.createLinearGradient(0, waterTop, 0, tankY + tankH);
    wGrad.addColorStop(0, animGlow > 0 ? '#b6f6ff' : pal.aqua);
    wGrad.addColorStop(1, pal.aquaDeep);
    ctx.fillStyle = wGrad;
    ctx.beginPath();
    ctx.moveTo(tankX, tankY + tankH);
    for (let wx = tankX; wx <= tankX + tankW; wx += 6) {
      const amp = 2 + animGlow * 4;
      const wave = Math.sin(wx * 0.1 + gameState.animationTime * 3.6) * amp;
      ctx.lineTo(wx, waterTop + wave);
    }
    ctx.lineTo(tankX + tankW, tankY + tankH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = animGlow > 0 ? 'rgba(125, 228, 250, 0.28)' : 'rgba(220, 250, 255, 0.15)';
    ctx.fillRect(tankX + 6, tankY + 8, 7, tankH - 16);

    // Label plaque on West Cistern base
    ctx.fillStyle = 'rgba(8, 22, 16, 0.92)';
    ctx.strokeStyle = animGlow > 0 ? pal.emerald : pal.brassSoft;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    traceRoundedRect(ctx, tankX - 8, tankY + tankH + 8, tankW + 16, 34, 7);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isFull ? pal.emerald : pal.brass;
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillText(isFull ? 'WEST CISTERN ✓' : 'WEST CISTERN', tankX + tankW / 2, tankY + tankH + 21);
    ctx.fillStyle = isFull ? pal.emerald : pal.aqua;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText('DELIVERED: ' + String(delivered) + ' / ' + String(targetCount), tankX + tankW / 2, tankY + tankH + 35);

    ctx.restore();
  }

  /**
   * Render visible water delivery target beacons, alignment rings,
   * and successful delivery splash animations above all upper cisterns.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWaterCollectionPoints(ctx) {
    const pal = GAME_CONFIG.palette;

    ctx.save();
    for (let i = 0; i < gameState.waterCollectionPoints.length; i += 1) {
      const cp = gameState.waterCollectionPoints[i];
      const breathe = 0.5 + 0.5 * Math.sin(gameState.animationTime * 3.2 + i);
      const ringRadius = cp.radius - 4 + cp.pulse * 9;
      const isAnimating = cp.deliveryAnimTimer > 0;
      const isFull = cp.collectedCount >= cp.targetCount;

      // Glowing cistern radial halo (brightens on reception and full status)
      const haloAlpha = isFull ? (0.28 + breathe * 0.12) : isAnimating ? 0.36 : (0.12 + breathe * 0.08);
      const cpGlow = ctx.createRadialGradient(cp.x, cp.y + 8, 4, cp.x, cp.y + 8, ringRadius + 24);
      cpGlow.addColorStop(
        0,
        isFull || isAnimating
          ? 'rgba(111, 211, 152, ' + haloAlpha.toFixed(2) + ')'
          : 'rgba(125, 228, 250, ' + haloAlpha.toFixed(2) + ')'
      );
      cpGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = cpGlow;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y + 8, ringRadius + 24, 0, Math.PI * 2);
      ctx.fill();

      // Outer concentric target ring
      ctx.strokeStyle = isFull || isAnimating
        ? pal.emerald
        : 'rgba(125, 228, 250, ' + (0.34 + breathe * 0.3) + ')';
      ctx.lineWidth = isFull || isAnimating ? 3 : 1.8;
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();

      // Visible pulsing "TARGET" beacon chevron above each cistern funnel
      const bob = Math.sin(gameState.animationTime * 4 + i) * 3;
      const beaconY = cp.y - 36 + bob;
      ctx.fillStyle = isFull || isAnimating ? pal.emerald : pal.brassBright;
      ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isFull ? 'FULL ✓' : isAnimating ? 'DELIVERED!' : 'TARGET', cp.x, beaconY - 8);

      ctx.strokeStyle = isAnimating ? pal.emerald : pal.brassBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cp.x - 6, beaconY - 4);
      ctx.lineTo(cp.x, beaconY + 2);
      ctx.lineTo(cp.x + 6, beaconY - 4);
      ctx.stroke();

      // Delivery glow beam & celebratory splash droplets
      if (isAnimating) {
        const beamAlpha = Math.min(0.45, cp.deliveryAnimTimer * 0.55);
        const beamGrad = ctx.createLinearGradient(cp.x, cp.y - 54, cp.x, cp.y + 12);
        beamGrad.addColorStop(0, 'rgba(111, 211, 152, 0)');
        beamGrad.addColorStop(1, 'rgba(125, 228, 250, ' + beamAlpha + ')');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(cp.x - 16, cp.y - 54, 32, 66);
      }

      for (let s = 0; s < cp.splashDrops.length; s += 1) {
        const sd = cp.splashDrops[s];
        ctx.globalAlpha = Math.max(0, sd.alpha);
        ctx.fillStyle = '#c8f8ff';
        ctx.beginPath();
        ctx.arc(sd.x, sd.y, sd.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  /**
   * Render all separate WaterParcel game objects with trails, botanical halo, and crystal glow.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWaterParcels(ctx) {
    const pal = GAME_CONFIG.palette;

    ctx.save();
    for (let i = 0; i < gameState.waterParcels.length; i += 1) {
      const parcel = gameState.waterParcels[i];
      const alpha = parcel.state === PARCEL_STATES.DELIVERED ? Math.max(0, parcel.deliveredAlpha) : 1;

      // Movement trail behind moving parcels
      if (parcel.trail.length > 1 && parcel.state !== PARCEL_STATES.DELIVERED) {
        for (let t = 0; t < parcel.trail.length; t += 1) {
          const pt = parcel.trail[t];
          const ratio = (t + 1) / parcel.trail.length;
          ctx.globalAlpha = ratio * 0.35;
          ctx.fillStyle = pal.aqua;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, parcel.radius * 0.45 * ratio, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.save();
      ctx.translate(parcel.x, parcel.y);
      ctx.scale(parcel.scale, parcel.scale);
      ctx.globalAlpha = alpha;

      // Soft outer cyan-emerald aura
      const auraGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, parcel.radius * 1.9);
      auraGrad.addColorStop(0, 'rgba(125, 228, 250, 0.55)');
      auraGrad.addColorStop(0.6, 'rgba(111, 211, 152, 0.22)');
      auraGrad.addColorStop(1, 'rgba(111, 211, 152, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, parcel.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Rotating botanical brass filigree ring around the parcel
      ctx.save();
      ctx.rotate(gameState.animationTime * 1.4 + parcel.phase);
      ctx.strokeStyle = parcel.state === PARCEL_STATES.TRANSIT ? pal.emerald : pal.brassBright;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(0, 0, parcel.radius + 2.5, 0.3, Math.PI - 0.3);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, parcel.radius + 2.5, Math.PI + 0.3, Math.PI * 2 - 0.3);
      ctx.stroke();
      ctx.restore();

      // Crystalline dewdrop orb body
      const orbGrad = ctx.createRadialGradient(-3, -3, 1, 0, 0, parcel.radius);
      orbGrad.addColorStop(0, '#e8fcff');
      orbGrad.addColorStop(0.45, pal.aqua);
      orbGrad.addColorStop(1, pal.aquaDeep);
      ctx.fillStyle = orbGrad;
      ctx.strokeStyle = pal.brassBright;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, parcel.radius - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Crisp specular highlight droplet glint
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath();
      ctx.ellipse(-3.5, -3.8, 3, 1.8, -0.5, 0, Math.PI * 2);
      ctx.fill();

      // Split-lane direction tag ('W' / 'E') on dual-lane parcels
      if (parcel.lane === 'west' || parcel.lane === 'east') {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#072219';
        ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
        ctx.fillText(parcel.lane === 'west' ? 'W' : 'E', 0, 3.2);
      }

      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Render the dual curved botanical aqueduct delivery lanes when splitLanes is enabled
   * (West Delivery Lane -> West Cistern, East Delivery Lane -> East Cistern).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderWaterDeliveryLanes(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.splitLanes) {
      return;
    }

    const mech = gameState.mechanism;
    const pal = GAME_CONFIG.palette;
    const cx = mech.pivotX;
    const cy = mech.pivotY;
    const westCp = gameState.waterCollectionPoints.find(function (p) { return p.id === 'left-siphon'; });
    const eastCp = gameState.waterCollectionPoints.find(function (p) { return p.id === 'cistern-funnel'; });
    const westDone = westCp ? westCp.collectedCount >= westCp.targetCount : false;
    const eastDone = eastCp ? eastCp.collectedCount >= eastCp.targetCount : false;

    ctx.save();

    // West Delivery Lane (Bottom-West intake up along West rim to West Cistern)
    ctx.strokeStyle = westDone ? 'rgba(111, 211, 152, 0.48)' : 'rgba(125, 228, 250, 0.36)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, mech.armRadius + 4, 1.82, -2.55, false);
    ctx.stroke();

    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -gameState.animationTime * 24;
    ctx.strokeStyle = westDone ? pal.emerald : '#7de4fa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, mech.armRadius + 4, 1.82, -2.55, false);
    ctx.stroke();
    ctx.setLineDash([]);

    // East Delivery Lane (Bottom-East intake up along East rim to East Cistern)
    ctx.strokeStyle = eastDone ? 'rgba(111, 211, 152, 0.48)' : 'rgba(240, 201, 108, 0.36)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, mech.armRadius + 4, 1.32, -0.35, true);
    ctx.stroke();

    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -gameState.animationTime * 24;
    ctx.strokeStyle = eastDone ? pal.emerald : pal.brassBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, mech.armRadius + 4, 1.32, -0.35, true);
    ctx.stroke();
    ctx.setLineDash([]);

    // Lane badges in the split sump deck
    ctx.textAlign = 'center';
    ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
    ctx.fillStyle = westDone ? pal.emerald : pal.aqua;
    ctx.fillText(westDone ? 'WEST ✓' : 'W LANE (D →)', PARCEL_PHYSICS.westIntakeX - 18, 456);

    ctx.fillStyle = eastDone ? pal.emerald : pal.brassBright;
    ctx.fillText(eastDone ? 'EAST ✓' : 'E LANE (← A)', PARCEL_PHYSICS.eastIntakeX + 18, 456);

    ctx.restore();
  }

  /**
   * Render auxiliary rotating sluice gate rotors and canopy spore turbines (Level 3).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderRotatingMechanisms(ctx) {
    if (!gameState.rotatingMechanisms || gameState.rotatingMechanisms.length === 0) {
      return;
    }
    const pal = GAME_CONFIG.palette;

    ctx.save();
    for (let i = 0; i < gameState.rotatingMechanisms.length; i += 1) {
      const rotor = gameState.rotatingMechanisms[i];
      const r = rotor.radius;
      const isOpen = rotor.isOpen;
      const isBlocked = rotor.blockedPulse > 0;

      ctx.save();
      ctx.translate(rotor.x, rotor.y);

      // Outer housing ring
      ctx.fillStyle = 'rgba(10, 26, 20, 0.85)';
      ctx.strokeStyle = rotor.isSluice
        ? (isBlocked ? '#ff7a88' : isOpen ? pal.emerald : '#f4b04c')
        : 'rgba(176, 128, 232, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Rotating brass blades / turbine vanes
      ctx.save();
      ctx.rotate(rotor.angle);
      const bladeCount = rotor.isSluice ? 2 : 4;
      for (let b = 0; b < bladeCount; b += 1) {
        ctx.rotate((Math.PI * 2) / bladeCount);
        ctx.fillStyle = rotor.isSluice ? (isOpen ? pal.aqua : pal.brassBright) : '#9c6ade';
        ctx.beginPath();
        traceRoundedRect(ctx, -3, -(r - 4), 6, (r - 4) * 2, 2);
        ctx.fill();
      }
      ctx.restore();

      // Central brass axle cap
      ctx.fillStyle = pal.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      if (rotor.isSluice) {
        ctx.textAlign = 'center';
        ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
        ctx.fillStyle = isBlocked ? '#ff7a88' : isOpen ? pal.emerald : '#f4b04c';
        ctx.fillText(isOpen ? 'OPEN' : 'WAIT', rotor.x, rotor.y + r + 11);
      }
    }
    ctx.restore();
  }

  /**
   * Render the central Pressed-Flora Archimedes Water-Lifting Mechanism:
   * stone sump basin, selection/limit protractor, rotation angle readout,
   * rotating axle, 6 botanical arms, water collection points, and parcels.
   * @param {CanvasRenderingContext2D} ctx
   */
  /**
   * Render temporary botanical/water bridges spanning aqueduct breaches (Level 4).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderTemporaryBridges(ctx) {
    if (!gameState.temporaryBridges || gameState.temporaryBridges.length === 0) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    ctx.save();
    for (let i = 0; i < gameState.temporaryBridges.length; i += 1) {
      const br = gameState.temporaryBridges[i];
      const active = br.state === 'ACTIVE';
      if (!active) {
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(125, 228, 250, 0.38)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        traceRoundedRect(ctx, br.x, br.y, br.width, br.height, 4);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(167, 200, 178, 0.65)';
        ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
        ctx.fillText(br.label + ' (MECH ' + String(br.triggerStep - 1) + ')', br.x + br.width / 2, br.y - 5);
      } else {
        const ratio = Math.max(0, Math.min(1, br.timer / br.duration));
        const flicker = ratio < 0.28 ? 0.5 + 0.5 * Math.sin(gameState.animationTime * 16) : 1;
        ctx.globalAlpha = flicker;
        ctx.fillStyle = 'rgba(42, 148, 168, 0.85)';
        ctx.strokeStyle = ratio < 0.28 ? '#f4b04c' : pal.aqua;
        ctx.lineWidth = 2;
        ctx.beginPath();
        traceRoundedRect(ctx, br.x, br.y, br.width, br.height, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.emerald;
        ctx.fillRect(br.x + 6, br.y + br.height - 4, (br.width - 12) * ratio, 2.5);

        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.aqua;
        ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
        ctx.fillText(br.label + ' • ' + br.timer.toFixed(1) + 's', br.x + br.width / 2, br.y - 5);
      }
    }
    ctx.restore();
  }

  /**
   * Render West Conduit Target 1 and East Reservoir Target 3 receptacles in Level 4.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderAqueductWingTargets(ctx) {
    const pal = GAME_CONFIG.palette;
    const wingDefs = [
      { id: 'aqueduct-west', title: 'TARGET 1' },
      { id: 'aqueduct-east', title: 'TARGET 3' }
    ];
    ctx.save();
    for (let i = 0; i < wingDefs.length; i += 1) {
      const def = wingDefs[i];
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === def.id; });
      if (!cp) {
        continue;
      }
      const isFull = cp.collectedCount >= cp.targetCount;
      const boxW = 54;
      const boxH = 68;
      const boxX = cp.x - boxW / 2;
      const boxY = cp.y + 12;

      ctx.fillStyle = 'rgba(6, 20, 15, 0.9)';
      ctx.strokeStyle = isFull ? pal.emerald : pal.brass;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      traceRoundedRect(ctx, boxX, boxY, boxW, boxH, 9);
      ctx.fill();
      ctx.stroke();

      if (isFull) {
        ctx.fillStyle = pal.aquaMid;
        ctx.beginPath();
        traceRoundedRect(ctx, boxX + 4, boxY + 12, boxW - 8, boxH - 16, 6);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = isFull ? pal.emerald : pal.brassBright;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(def.title + (isFull ? ' ✓' : ''), cp.x, boxY + boxH + 14);
      ctx.fillStyle = pal.aqua;
      ctx.fillText(String(cp.collectedCount) + ' / ' + String(cp.targetCount), cp.x, boxY + boxH + 26);
    }
    ctx.restore();
  }

  /**
   * Render sequential mechanism activation progress and targets cards in Level 4
   * cleanly flanking the top banner without overlapping any Archimedes wheels.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderAqueductSequenceHUD(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.aqueductMode) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    const activatedCount = gameState.mechanisms.filter(function (m) { return m.activated; }).length;
    const repairedCount = gameState.brokenChannels.filter(function (c) { return c.repaired; }).length;

    ctx.save();

    // Top-Left Card: Mechanism Activation Sequence (1 -> 2 -> 3)
    const lx = 34;
    const ly = 52;
    const lw = 418;
    const lh = 64;
    ctx.fillStyle = 'rgba(8, 22, 16, 0.9)';
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, lx, ly, lw, lh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.brassBright;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('MECHANISM SEQUENCE  •  ACTIVATED: ' + String(activatedCount) + ' / 3', lx + 12, ly + 19);

    for (let i = 0; i < gameState.mechanisms.length; i += 1) {
      const m = gameState.mechanisms[i];
      const pillX = lx + 12 + i * 134;
      const pillY = ly + 28;
      const pillW = 124;
      const pillH = 26;
      ctx.fillStyle = m.activated
        ? 'rgba(111, 211, 152, 0.2)'
        : m.unlocked
          ? 'rgba(240, 201, 108, 0.16)'
          : 'rgba(20, 28, 24, 0.8)';
      ctx.strokeStyle = m.activated ? pal.emerald : m.unlocked ? pal.brassBright : 'rgba(167, 200, 178, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, pillX, pillY, pillW, pillH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = m.activated ? pal.emerald : m.unlocked ? pal.parchment : pal.sageMuted;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      const stLabel = m.activated ? ' ✓' : m.unlocked ? ' • READY' : ' • LOCKED';
      ctx.fillText(m.shortLabel + stLabel, pillX + pillW / 2, pillY + 17);
    }

    // Top-Right Card: Aqueduct Targets & Channel Repair Status
    const rx = 828;
    const ry = 52;
    const rw = 418;
    const rh = 64;
    ctx.fillStyle = 'rgba(8, 22, 16, 0.9)';
    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, rx, ry, rw, rh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText(
      'TARGETS: ' + String(gameState.deliveredCount) + ' / 3  •  CHANNELS REPAIRED: ' + String(repairedCount) + ' / 3',
      rx + 12,
      ry + 19
    );

    const cpLabels = [
      { id: 'aqueduct-west', name: 'Target 1' },
      { id: 'cistern-funnel', name: 'Target 2' },
      { id: 'aqueduct-east', name: 'Target 3' }
    ];
    for (let c = 0; c < cpLabels.length; c += 1) {
      const info = cpLabels[c];
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === info.id; });
      const done = cp ? cp.collectedCount >= cp.targetCount : false;
      const pillX = rx + 12 + c * 134;
      const pillY = ry + 28;
      const pillW = 124;
      const pillH = 26;

      ctx.fillStyle = done ? 'rgba(111, 211, 152, 0.2)' : 'rgba(15, 34, 28, 0.85)';
      ctx.strokeStyle = done ? pal.emerald : 'rgba(125, 228, 250, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, pillX, pillY, pillW, pillH, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.aqua;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(info.name + ': ' + (done ? '1 / 1 ✓' : '0 / 1'), pillX + pillW / 2, pillY + 17);
    }

    ctx.restore();
  }

  /**
   * Render one Archimedes wheel assembly (shared by center wheel and Level 4 wing wheels).
   * @param {CanvasRenderingContext2D} ctx
   * @param {Object} mech
   */
  function renderArchimedesWheelAssembly(ctx, mech) {
    const pal = GAME_CONFIG.palette;
    const cx = mech.pivotX;
    const cy = mech.pivotY;

    // Stone dais & sump basin for wing wheels (Level 4)
    if (mech.id !== 'mech-2') {
      ctx.fillStyle = pal.stoneFace;
      ctx.strokeStyle = pal.brassSoft;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      traceRoundedRect(ctx, cx - 86, 466, 172, 40, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0d2018';
      ctx.strokeStyle = mech.activated ? pal.emerald : mech.unlocked ? pal.brass : pal.ironHighlight;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      traceRoundedRect(ctx, cx - 64, 396, 128, 70, 9);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = pal.ironHighlight;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx - 48, 466);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + 48, 466);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = mech.activated
        ? pal.emerald
        : mech.frozen
          ? '#9ee8ff'
          : mech.unlocked
            ? pal.brassBright
            : pal.sageMuted;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      const badgeText = mech.activated
        ? mech.shortLabel + ' ✓'
        : mech.frozen
          ? mech.shortLabel + ' FROZEN (' + String(mech.iceHealth) + ')'
          : mech.unlocked
            ? mech.shortLabel + ' (CLICK)'
            : mech.shortLabel + ' LOCKED';
      ctx.fillText(badgeText, cx, cy - mech.armRadius - 14);
    }

    if (mech.selected || mech.hovered) {
      ctx.save();
      ctx.strokeStyle = mech.frozen
        ? 'rgba(130, 228, 255, 0.7)'
        : mech.selected
          ? 'rgba(111, 211, 152, 0.56)'
          : 'rgba(242, 207, 131, 0.35)';
      ctx.lineWidth = mech.selected ? 3 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, mech.armRadius + 18, 0, Math.PI * 2);
      ctx.stroke();

      if (mech.selected && !mech.frozen) {
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = -gameState.animationTime * 22;
        ctx.strokeStyle = 'rgba(242, 207, 131, 0.52)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(cx, cy, mech.armRadius + 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    // Rotational speed brass trail arc while actively spinning
    const absVel = Math.abs(mech.angularVelocity || 0);
    if (absVel > 0.2 && mech.unlocked && !mech.frozen) {
      ctx.save();
      const trailAlpha = Math.min(0.45, absVel * 0.16);
      const dirSign = mech.angularVelocity >= 0 ? -1 : 1;
      ctx.strokeStyle = mech.selected
        ? 'rgba(111, 211, 152, ' + trailAlpha.toFixed(2) + ')'
        : 'rgba(242, 207, 131, ' + trailAlpha.toFixed(2) + ')';
      ctx.lineWidth = 4;
      for (let t = 0; t < 2; t += 1) {
        const a0 = mech.angle + t * Math.PI;
        ctx.beginPath();
        ctx.arc(cx, cy, mech.armRadius * 0.92, a0, a0 + dirSign * 0.55, dirSign < 0);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Translucent frost shell overlay when frozen
    if (mech.frozen) {
      ctx.fillStyle = 'rgba(165, 232, 255, 0.24)';
      ctx.strokeStyle = '#b9f3ff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(cx, cy, mech.armRadius * 0.88, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Wheel rim
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(mech.angle);
    ctx.strokeStyle = !mech.unlocked
      ? 'rgba(130, 145, 136, 0.45)'
      : mech.selected
        ? pal.emerald
        : mech.activated
          ? pal.aqua
          : pal.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, mech.armRadius * 0.75, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Mechanical arms & buckets
    const armStep = (Math.PI * 2) / mech.armCount;
    for (let i = 0; i < mech.arms.length; i += 1) {
      const arm = mech.arms[i];
      const armAngle = mech.angle + i * armStep;
      const tipX = cx + Math.cos(armAngle) * mech.armRadius;
      const tipY = cy + Math.sin(armAngle) * mech.armRadius;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(armAngle);
      ctx.strokeStyle = mech.unlocked ? pal.brassBright : pal.ironHighlight;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(mech.armRadius - 4, 0);
      ctx.stroke();
      ctx.restore();

      drawMechanismBucket(ctx, tipX, tipY, arm.bucketTilt, arm.fill, arm.hasParcel);
    }

    // Central axle hub with rotating interlocking gear ring
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(mech.angle);
    const hubR = mech.id === 'mech-2' ? 21 : 15;
    ctx.fillStyle = '#14261e';
    ctx.strokeStyle = mech.unlocked ? pal.brassBright : pal.ironHighlight;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, hubR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = mech.unlocked ? pal.brass : pal.ironFrame;
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g += 1) {
      const ga = (g / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ga) * 4, Math.sin(ga) * 4);
      ctx.lineTo(Math.cos(ga) * (hubR - 2), Math.sin(ga) * (hubR - 2));
      ctx.stroke();
    }
    ctx.fillStyle = pal.brassBright;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function renderArchimedesMechanism(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    const activeMech = (gameState.mechanisms && gameState.mechanisms.find(function (m) {
      return m.selected;
    })) || gameState.mechanism;
    const mech = gameState.mechanism;
    const pal = GAME_CONFIG.palette;
    const cx = mech.pivotX;
    const cy = mech.pivotY;
    const angleDeg = Math.round((activeMech.angle * 180) / Math.PI);
    const atLimit =
      Math.abs(activeMech.targetAngle - MECHANISM_LIMITS.minAngle) < 0.02 ||
      Math.abs(activeMech.targetAngle - MECHANISM_LIMITS.maxAngle) < 0.02;

    ctx.save();

    // 1. Title banner above the central mechanism
    ctx.fillStyle = 'rgba(8, 22, 16, 0.88)';
    ctx.strokeStyle = mech.selected ? pal.emerald : mech.hovered ? pal.brassBright : pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, cx - 168, 52, 336, 30, 15);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 14.5px Georgia, serif';
    ctx.fillText(
      'Level ' + (level ? level.id : 1) + ': ' + (level ? level.title : 'Archimedes Pressed-Flora Lifter'),
      cx,
      72
    );

    // 2. Rotation angle & selection readout badge directly below title
    ctx.fillStyle = mech.selected ? 'rgba(14, 42, 30, 0.94)' : 'rgba(8, 22, 16, 0.9)';
    ctx.strokeStyle = mech.selected ? pal.emerald : pal.brassSoft;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, cx - 122, 90, 244, 28, 8);
    ctx.fill();
    ctx.stroke();

    const angleLabel = (angleDeg > 0 ? '+' : '') + String(angleDeg) + '°';
    const modeLabel = mech.selected
      ? atLimit
        ? 'LIMIT'
        : 'SELECTED'
      : 'CLICK TO SELECT';
    ctx.fillStyle = atLimit ? pal.blossomGold : pal.aqua;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText('ANGLE: ' + angleLabel + '  •  ' + modeLabel, cx, 108);

    // 3. Center mechanism assembly (Levels 1-4, 6, 7; Levels 5 & 8 render custom wing layouts)
    if (!level || (!level.frozenMode && !level.grandMode)) {
      ctx.fillStyle = pal.stoneFace;
      ctx.strokeStyle = pal.brassSoft;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      traceRoundedRect(ctx, 472, 466, 336, 40, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0d2018';
      ctx.strokeStyle = pal.brass;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      traceRoundedRect(ctx, 546, 412, 188, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      traceRoundedRect(ctx, 550, 420, 180, 42, 8);
      ctx.clip();
      const sumpGrad = ctx.createLinearGradient(0, 420, 0, 462);
      sumpGrad.addColorStop(0, pal.aquaMid);
      sumpGrad.addColorStop(1, pal.aquaDeep);
      ctx.fillStyle = sumpGrad;
      ctx.fillRect(550, 424, 180, 38);

      ctx.strokeStyle = 'rgba(195, 248, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let sx = 550; sx <= 730; sx += 6) {
        const sy = 425 + Math.sin(sx * 0.08 + gameState.animationTime * 3.5) * 2;
        if (sx === 550) {
          ctx.moveTo(sx, sy);
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = pal.ironHighlight;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(548, 466);
      ctx.lineTo(cx, cy);
      ctx.lineTo(732, 466);
      ctx.stroke();

      ctx.strokeStyle = pal.brassSoft;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(548, 466);
      ctx.lineTo(cx, cy);
      ctx.lineTo(732, 466);
      ctx.stroke();

      if (mech.selected || mech.hovered) {
        ctx.strokeStyle = mech.selected ? 'rgba(111, 211, 152, 0.45)' : 'rgba(242, 207, 131, 0.35)';
        ctx.lineWidth = mech.selected ? 3 : 2;
        ctx.beginPath();
        ctx.arc(cx, cy, mech.armRadius + 22, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(216, 173, 94, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, mech.armRadius + 14, -Math.PI, Math.PI);
      ctx.stroke();

      drawBrassGear(ctx, {
        x: cx - 56,
        y: cy + 48,
        radius: 26,
        teeth: 11,
        speed: -mech.angularVelocity * 1.25,
        brass: true
      });

      renderWaterDeliveryLanes(ctx);
      renderWaterCollectionContainer(ctx);
      if (gameState.waterCollectionPoints.some(function (pt) { return pt.id === 'left-siphon'; })) {
        renderLeftHydroSiphon(ctx);
      }
      if (level && level.aqueductMode) {
        renderAqueductWingTargets(ctx);
        renderAqueductSequenceHUD(ctx);
      }
      if (level && level.hiddenMode) {
        renderHiddenWingCisterns(ctx);
        renderHiddenGreenhouseHUD(ctx);
      }
      if (level && level.rootMode) {
        renderRootInterconnections(ctx);
        renderRootWingCisterns(ctx);
        renderRootSystemHUD(ctx);
      }
      renderWaterCollectionPoints(ctx);
      renderRotatingMechanisms(ctx);

      if (level && level.splitLanes) {
        ctx.strokeStyle = 'rgba(125, 228, 250, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(PARCEL_PHYSICS.westIntakeX, PARCEL_PHYSICS.splitIntakeY + 4, 14, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(240, 201, 108, 0.55)';
        ctx.beginPath();
        ctx.arc(PARCEL_PHYSICS.eastIntakeX, PARCEL_PHYSICS.splitIntakeY + 4, 14, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        const intakeX = cx + Math.cos(MECHANISM_LIMITS.intakeAngle) * mech.armRadius;
        const intakeY = cy + Math.sin(MECHANISM_LIMITS.intakeAngle) * mech.armRadius;
        ctx.strokeStyle = mech.parcelAvailable ? pal.aqua : 'rgba(125, 228, 250, 0.25)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(intakeX, intakeY + 8, 16, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mech.angle);
      ctx.strokeStyle = mech.selected ? pal.emerald : mech.hovered ? pal.brassBright : pal.brass;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = pal.brassSoft;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 88, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const armStep = (Math.PI * 2) / mech.armCount;
      for (let i = 0; i < mech.arms.length; i += 1) {
        const arm = mech.arms[i];
        const armAngle = mech.angle + i * armStep;
        const tipX = cx + Math.cos(armAngle) * mech.armRadius;
        const tipY = cy + Math.sin(armAngle) * mech.armRadius;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(armAngle);
        ctx.strokeStyle = pal.brassDark;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(16, -4.5);
        ctx.lineTo(mech.armRadius - 4, -2.5);
        ctx.moveTo(16, 4.5);
        ctx.lineTo(mech.armRadius - 4, 2.5);
        ctx.stroke();

        ctx.strokeStyle = arm.hasParcel ? pal.aqua : pal.brassBright;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(16, -4.5);
        ctx.lineTo(mech.armRadius - 4, -2.5);
        ctx.moveTo(16, 4.5);
        ctx.lineTo(mech.armRadius - 4, 2.5);
        ctx.stroke();

        ctx.fillStyle = 'rgba(13, 42, 30, 0.85)';
        ctx.strokeStyle = pal.brass;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(62, 0, 20, 10.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.translate(62, 0);
        drawPressedSpecimen(ctx, arm.specimen);
        ctx.restore();

        ctx.fillStyle = pal.brassBright;
        ctx.beginPath();
        ctx.arc(96, 0, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawMechanismBucket(ctx, tipX, tipY, arm.bucketTilt, arm.fill, arm.hasParcel);
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(mech.angle);
      const teeth = 14;
      const innerR = 29;
      const outerR = 35;
      ctx.fillStyle = '#4e3a18';
      ctx.strokeStyle = mech.selected ? pal.emerald : pal.brassBright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let t = 0; t < teeth * 2; t += 1) {
        const r = t % 2 === 0 ? outerR : innerR;
        const a0 = (t / (teeth * 2)) * Math.PI * 2;
        const a1 = ((t + 0.65) / (teeth * 2)) * Math.PI * 2;
        if (t === 0) {
          ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
        } else {
          ctx.lineTo(Math.cos(a0) * r, Math.sin(a0) * r);
        }
        ctx.lineTo(Math.cos(a1) * r, Math.sin(a1) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#14261e';
      ctx.strokeStyle = pal.brass;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = pal.aqua;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let s = 0; s <= 26; s += 1) {
        const theta = s * 0.36;
        const rad = s * 0.62;
        const sx = Math.cos(theta) * rad;
        const sy = Math.sin(theta) * rad;
        if (s === 0) {
          ctx.moveTo(sx, sy);
        } else {
          ctx.lineTo(sx, sy);
        }
      }
      ctx.stroke();

      ctx.fillStyle = pal.brassBright;
      ctx.beginPath();
      ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (level && (level.aqueductMode || level.hiddenMode || level.rootMode) && gameState.mechanisms.length > 1) {
        for (let wi = 0; wi < gameState.mechanisms.length; wi += 1) {
          if (gameState.mechanisms[wi].id !== 'mech-2') {
            renderArchimedesWheelAssembly(ctx, gameState.mechanisms[wi]);
          }
        }
      }
    } else if (level && level.grandMode) {
      renderGrandInterconnections(ctx);
      renderGrandHerbariumHUD(ctx);
      renderGrandCisterns(ctx);
      renderWaterCollectionPoints(ctx);
      for (let gi = 0; gi < gameState.mechanisms.length; gi += 1) {
        renderArchimedesWheelAssembly(ctx, gameState.mechanisms[gi]);
      }
    } else {
      renderFrozenHerbariumHUD(ctx);
      renderFrozenCisterns(ctx);
      renderWaterCollectionPoints(ctx);
      for (let fi = 0; fi < gameState.mechanisms.length; fi += 1) {
        renderArchimedesWheelAssembly(ctx, gameState.mechanisms[fi]);
      }
    }

    // 10. Separate WaterParcel objects, droplets, and alignment ripples
    renderWaterParcels(ctx);

    for (let i = 0; i < mech.waterDrops.length; i += 1) {
      const drop = mech.waterDrops[i];
      ctx.globalAlpha = Math.max(0, drop.alpha);
      ctx.fillStyle = pal.aqua;
      ctx.beginPath();
      ctx.arc(drop.x, drop.y, drop.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (let i = 0; i < gameState.ripples.length; i += 1) {
      const rp = gameState.ripples[i];
      ctx.strokeStyle = pal.brassBright;
      ctx.globalAlpha = Math.max(0, rp.alpha);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Floating visual feedback when water is successfully lifted
    for (let f = 0; f < gameState.liftFeedbacks.length; f += 1) {
      const fb = gameState.liftFeedbacks[f];
      ctx.save();
      ctx.globalAlpha = Math.max(0, fb.alpha);
      ctx.textAlign = 'center';
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#07140d';
      ctx.fillText(fb.text, fb.x + 1, fb.y + 1);
      ctx.fillStyle = pal.emerald;
      ctx.fillText(fb.text, fb.x, fb.y);
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Render the right-hand Botanical Specimen Plaque.
   * @param {CanvasRenderingContext2D} ctx
   */
  /**
   * Render Frozen Herbarium cisterns, ice obstacles, ice-breaking shards, and top status cards (Level 5).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderFrozenHerbariumHUD(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.frozenMode) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    ctx.save();

    const lx = 34;
    const ly = 52;
    ctx.fillStyle = 'rgba(10, 26, 36, 0.9)';
    ctx.strokeStyle = '#8be2ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, lx, ly, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#9ee8ff';
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('FROZEN MECHANISMS  •  ROTATE TO SHATTER ICE', lx + 12, ly + 19);

    for (let i = 0; i < gameState.mechanisms.length; i += 1) {
      const m = gameState.mechanisms[i];
      const px = lx + 12 + i * 202;
      const py = ly + 28;
      ctx.fillStyle = m.frozen ? 'rgba(92, 178, 214, 0.18)' : 'rgba(111, 211, 152, 0.18)';
      ctx.strokeStyle = m.frozen ? '#8be2ff' : pal.emerald;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, py, 190, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = m.frozen ? '#c6f4ff' : pal.emerald;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(
        m.shortLabel + (m.frozen ? ' • FROZEN (' + String(m.iceHealth) + ')' : ' • THAWED ✓'),
        px + 95,
        py + 17
      );
    }

    const rx = 828;
    ctx.fillStyle = 'rgba(10, 26, 36, 0.9)';
    ctx.strokeStyle = '#8be2ff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, rx, ly, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('GLACIER CISTERN TARGETS  •  TOTAL: ' + String(gameState.deliveredCount) + ' / 4', rx + 12, ly + 19);

    const cpDefs = [
      { id: 'ice-west-cistern', name: 'West Cistern' },
      { id: 'ice-east-cistern', name: 'East Cistern' }
    ];
    for (let c = 0; c < cpDefs.length; c += 1) {
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === cpDefs[c].id; });
      const count = cp ? cp.collectedCount : 0;
      const tgt = cp ? cp.targetCount : 2;
      const done = count >= tgt;
      const px = rx + 12 + c * 202;
      const py = ly + 28;
      ctx.fillStyle = done ? 'rgba(111, 211, 152, 0.2)' : 'rgba(18, 44, 56, 0.85)';
      ctx.strokeStyle = done ? pal.emerald : '#7de4fa';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, py, 190, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.aqua;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(cpDefs[c].name + ': ' + String(count) + ' / ' + String(tgt) + (done ? ' ✓' : ''), px + 95, py + 17);
    }

    ctx.restore();
  }

  function renderFrozenCisterns(ctx) {
    const pal = GAME_CONFIG.palette;
    ctx.save();
    for (let i = 0; i < gameState.waterCollectionPoints.length; i += 1) {
      const cp = gameState.waterCollectionPoints[i];
      const boxW = 58;
      const boxH = 82;
      const bx = cp.x - boxW / 2;
      const by = cp.y + 12;
      const done = cp.collectedCount >= cp.targetCount;

      ctx.fillStyle = 'rgba(8, 26, 36, 0.9)';
      ctx.strokeStyle = done ? pal.emerald : '#8be2ff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      traceRoundedRect(ctx, bx, by, boxW, boxH, 9);
      ctx.fill();
      ctx.stroke();

      const ratio = cp.targetCount > 0 ? Math.min(1, cp.collectedCount / cp.targetCount) : 0;
      if (ratio > 0) {
        ctx.fillStyle = pal.aquaMid;
        ctx.beginPath();
        traceRoundedRect(ctx, bx + 4, by + boxH - (boxH - 12) * ratio, boxW - 8, (boxH - 12) * ratio - 4, 6);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : '#b9f3ff';
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(cp.id === 'ice-west-cistern' ? 'WEST ICE' : 'EAST ICE', cp.x, by + boxH + 14);
      ctx.fillStyle = pal.aqua;
      ctx.fillText(String(cp.collectedCount) + ' / ' + String(cp.targetCount), cp.x, by + boxH + 26);
    }
    ctx.restore();
  }

  function renderIceObstaclesAndShards(ctx) {
    ctx.save();
    for (let i = 0; i < gameState.iceObstacles.length; i += 1) {
      const obs = gameState.iceObstacles[i];
      if (obs.broken) {
        continue;
      }
      ctx.fillStyle = 'rgba(148, 228, 255, 0.72)';
      ctx.strokeStyle = '#e2fbff';
      ctx.lineWidth = 1.6;
      if (obs.kind === 'monolith') {
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.height);
        ctx.lineTo(obs.x + 5, obs.y + 14);
        ctx.lineTo(obs.x + obs.width * 0.5, obs.y);
        ctx.lineTo(obs.x + obs.width - 5, obs.y + 12);
        ctx.lineTo(obs.x + obs.width, obs.y + obs.height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        traceRoundedRect(ctx, obs.x - obs.width / 2, obs.y - obs.height / 2, obs.width, obs.height, 5);
        ctx.fill();
        ctx.stroke();
      }
    }

    for (let s = 0; s < gameState.iceShards.length; s += 1) {
      const sh = gameState.iceShards[s];
      ctx.save();
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.globalAlpha = Math.max(0, sh.alpha);
      ctx.fillStyle = '#c8f6ff';
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -sh.size);
      ctx.lineTo(sh.size * 0.65, 0);
      ctx.lineTo(0, sh.size);
      ctx.lineTo(-sh.size * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  /**
   * Render hidden West/East vault cisterns, moving platforms, rune switches,
   * interactive vault doors, veiled hidden passages, and top HUD (Level 6).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderHiddenWingCisterns(ctx) {
    const pal = GAME_CONFIG.palette;
    const defs = [
      { id: 'hidden-west-cistern', title: 'WEST VAULT' },
      { id: 'hidden-east-cistern', title: 'EAST VAULT' }
    ];
    ctx.save();
    for (let i = 0; i < defs.length; i += 1) {
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === defs[i].id; });
      if (!cp) {
        continue;
      }
      const done = cp.collectedCount >= cp.targetCount;
      const bw = 54;
      const bh = 68;
      const bx = cp.x - bw / 2;
      const by = cp.y + 12;

      ctx.fillStyle = 'rgba(10, 22, 24, 0.9)';
      ctx.strokeStyle = done ? pal.emerald : '#b77dff';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      traceRoundedRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      if (done) {
        ctx.fillStyle = pal.aquaMid;
        ctx.beginPath();
        traceRoundedRect(ctx, bx + 4, by + 12, bw - 8, bh - 16, 6);
        ctx.fill();
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : '#dbb4ff';
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(defs[i].title + (done ? ' ✓' : ''), cp.x, by + bh + 14);
      ctx.fillStyle = pal.aqua;
      ctx.fillText(String(cp.collectedCount) + ' / ' + String(cp.targetCount), cp.x, by + bh + 26);
    }
    ctx.restore();
  }

  function renderHiddenGreenhouseHUD(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.hiddenMode) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    const revealedCount = gameState.hiddenPassages.filter(function (p) { return p.revealed; }).length;
    ctx.save();

    ctx.fillStyle = 'rgba(14, 22, 28, 0.92)';
    ctx.strokeStyle = '#b77dff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 34, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#dbb4ff';
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('HIDDEN PASSAGES & MECHANISMS  •  FOUND: ' + String(revealedCount) + ' / 3', 46, 71);

    for (let i = 0; i < gameState.mechanisms.length; i += 1) {
      const m = gameState.mechanisms[i];
      const px = 46 + i * 134;
      ctx.fillStyle = m.activated
        ? 'rgba(111, 211, 152, 0.2)'
        : !m.hidden
          ? 'rgba(183, 125, 255, 0.2)'
          : 'rgba(18, 22, 28, 0.85)';
      ctx.strokeStyle = m.activated ? pal.emerald : !m.hidden ? '#d2a2ff' : 'rgba(167, 200, 178, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 124, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = m.activated ? pal.emerald : !m.hidden ? '#edd4ff' : pal.sageMuted;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(m.shortLabel + (m.activated ? ' ✓' : !m.hidden ? ' • OPEN' : ' • HIDDEN'), px + 62, 97);
    }

    ctx.fillStyle = 'rgba(14, 22, 28, 0.92)';
    ctx.strokeStyle = '#b77dff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 828, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('3 CISTERN TARGETS  •  DELIVERED: ' + String(gameState.deliveredCount) + ' / 4', 840, 71);

    const cpDefs = [
      { id: 'hidden-west-cistern', name: 'West' },
      { id: 'cistern-funnel', name: 'Sanctum' },
      { id: 'hidden-east-cistern', name: 'East' }
    ];
    for (let c = 0; c < cpDefs.length; c += 1) {
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === cpDefs[c].id; });
      const count = cp ? cp.collectedCount : 0;
      const tgt = cp ? cp.targetCount : 1;
      const done = count >= tgt;
      const px = 840 + c * 134;
      ctx.fillStyle = done ? 'rgba(111, 211, 152, 0.2)' : 'rgba(14, 30, 38, 0.85)';
      ctx.strokeStyle = done ? pal.emerald : '#7de4fa';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 124, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.aqua;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(cpDefs[c].name + ': ' + String(count) + ' / ' + String(tgt) + (done ? ' ✓' : ''), px + 62, 97);
    }

    ctx.restore();
  }

  function renderMovingPlatforms(ctx) {
    if (!gameState.movingPlatforms || gameState.movingPlatforms.length === 0) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    ctx.save();
    for (let i = 0; i < gameState.movingPlatforms.length; i += 1) {
      const mp = gameState.movingPlatforms[i];
      ctx.fillStyle = '#284a3c';
      ctx.strokeStyle = pal.brassBright;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      traceRoundedRect(ctx, mp.x, mp.y, mp.width, mp.height, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6fd398';
      ctx.fillRect(mp.x + 4, mp.y + 1, mp.width - 8, 3);

      ctx.fillStyle = pal.aqua;
      ctx.beginPath();
      ctx.arc(mp.x + 12, mp.y + 9, 2.2, 0, Math.PI * 2);
      ctx.arc(mp.x + mp.width - 12, mp.y + 9, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function renderInteractiveDoorsAndSwitches(ctx) {
    const pal = GAME_CONFIG.palette;
    ctx.save();

    for (let d = 0; d < gameState.interactiveDoors.length; d += 1) {
      const door = gameState.interactiveDoors[d];
      const slideY = door.y - door.openProgress * (door.height - 14);
      const visH = Math.max(14, door.height * (1 - door.openProgress * 0.92));

      ctx.fillStyle = door.open ? 'rgba(65, 130, 98, 0.45)' : 'rgba(56, 36, 68, 0.92)';
      ctx.strokeStyle = door.open ? pal.emerald : '#d28eff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      traceRoundedRect(ctx, door.x, slideY, door.width, visH, 4);
      ctx.fill();
      ctx.stroke();

      if (!door.open) {
        ctx.fillStyle = '#e5b8ff';
        ctx.beginPath();
        ctx.arc(door.x + door.width / 2, slideY + visH / 2, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let s = 0; s < gameState.hiddenSwitches.length; s += 1) {
      const sw = gameState.hiddenSwitches[s];
      ctx.fillStyle = sw.activated ? 'rgba(111, 211, 152, 0.9)' : 'rgba(183, 125, 255, 0.88)';
      ctx.strokeStyle = sw.activated ? '#e2fff0' : pal.brassBright;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      traceRoundedRect(ctx, sw.x - sw.width / 2, sw.y, sw.width, sw.height, 4);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = sw.activated ? pal.emerald : '#e5b8ff';
      ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
      ctx.fillText(sw.activated ? 'OPEN ✓' : sw.label, sw.x, sw.y - 5);
    }

    ctx.restore();
  }

  function renderHiddenPassages(ctx) {
    if (!gameState.hiddenPassages || gameState.hiddenPassages.length === 0) {
      return;
    }
    ctx.save();
    for (let i = 0; i < gameState.hiddenPassages.length; i += 1) {
      const pas = gameState.hiddenPassages[i];
      if (pas.revealAlpha <= 0.14) {
        continue;
      }
      ctx.globalAlpha = pas.revealAlpha;
      ctx.fillStyle = '#0d241b';
      ctx.strokeStyle = 'rgba(130, 198, 152, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      traceRoundedRect(ctx, pas.x, pas.y, pas.width, pas.height, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#b4e4c4';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.fillText('✦ ' + pas.label + ' ✦', pas.x + pas.width / 2, pas.y + pas.height / 2);
      ctx.font = '11px "Trebuchet MS", sans-serif';
      ctx.fillStyle = '#dbb4ff';
      ctx.fillText('(Step on Rune Switch or Explore to Reveal)', pas.x + pas.width / 2, pas.y + pas.height / 2 + 20);
    }
    ctx.restore();
  }

  /**
   * Render interconnected root drive-shafts, root wing cisterns, coordinated alignment HUD (Level 7),
   * and Grand Herbarium 4-wheel conduits, stage progress, and restoration animation (Level 8).
   */
  function renderRootInterconnections(ctx) {
    const pal = GAME_CONFIG.palette;
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 92, 54, 0.85)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(224, 306);
    ctx.lineTo(640, 274);
    ctx.lineTo(1056, 306);
    ctx.stroke();

    ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -gameState.animationTime * 22;
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(224, 306);
    ctx.lineTo(640, 274);
    ctx.lineTo(1056, 306);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function renderRootWingCisterns(ctx) {
    const pal = GAME_CONFIG.palette;
    const defs = [
      { id: 'root-west-cistern', title: 'ROOT WEST' },
      { id: 'root-east-cistern', title: 'ROOT EAST' }
    ];
    ctx.save();
    for (let i = 0; i < defs.length; i += 1) {
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === defs[i].id; });
      if (!cp) {
        continue;
      }
      const done = cp.collectedCount >= cp.targetCount;
      const bx = cp.x - 27;
      const by = cp.y + 12;
      ctx.fillStyle = 'rgba(14, 22, 16, 0.9)';
      ctx.strokeStyle = done ? pal.emerald : '#d69548';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      traceRoundedRect(ctx, bx, by, 54, 68, 8);
      ctx.fill();
      ctx.stroke();
      if (done) {
        ctx.fillStyle = pal.aquaMid;
        ctx.beginPath();
        traceRoundedRect(ctx, bx + 4, by + 12, 46, 52, 6);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.brassBright;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(defs[i].title + (done ? ' ✓' : ''), cp.x, by + 82);
      ctx.fillStyle = pal.aqua;
      ctx.fillText(String(cp.collectedCount) + ' / ' + String(cp.targetCount), cp.x, by + 94);
    }
    ctx.restore();
  }

  function renderRootSystemHUD(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.rootMode) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    ctx.save();

    ctx.fillStyle = 'rgba(14, 20, 14, 0.9)';
    ctx.strokeStyle = '#d69548';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 34, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.brassBright;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('INTERCONNECTED ROOT ALIGNMENT  •  SYNC VALVES', 46, 71);

    for (let i = 0; i < gameState.mechanisms.length; i += 1) {
      const m = gameState.mechanisms[i];
      const isSync = m.activated || m.aligned || Math.abs(m.angle) >= 0.45;
      const px = 46 + i * 134;
      ctx.fillStyle = m.activated ? 'rgba(111, 211, 152, 0.2)' : isSync ? 'rgba(240, 201, 108, 0.16)' : 'rgba(20, 18, 14, 0.85)';
      ctx.strokeStyle = m.activated ? pal.emerald : isSync ? pal.brassBright : 'rgba(214, 149, 72, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 124, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = m.activated ? pal.emerald : isSync ? pal.parchment : '#d69548';
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(m.shortLabel + (m.activated ? ' ✓' : isSync ? ' • SYNC' : ' • TURN'), px + 62, 97);
    }

    ctx.fillStyle = 'rgba(14, 20, 14, 0.9)';
    ctx.strokeStyle = '#d69548';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 828, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('ROOT CISTERNS  •  DELIVERED: ' + String(gameState.deliveredCount) + ' / 4', 840, 71);

    const cpDefs = [
      { id: 'root-west-cistern', name: 'West' },
      { id: 'cistern-funnel', name: 'Heart' },
      { id: 'root-east-cistern', name: 'East' }
    ];
    for (let c = 0; c < cpDefs.length; c += 1) {
      const cp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === cpDefs[c].id; });
      const count = cp ? cp.collectedCount : 0;
      const tgt = cp ? cp.targetCount : 1;
      const done = count >= tgt;
      const px = 840 + c * 134;
      ctx.fillStyle = done ? 'rgba(111, 211, 152, 0.2)' : 'rgba(14, 28, 26, 0.85)';
      ctx.strokeStyle = done ? pal.emerald : '#7de4fa';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 124, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.aqua;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(cpDefs[c].name + ': ' + String(count) + ' / ' + String(tgt) + (done ? ' ✓' : ''), px + 62, 97);
    }

    ctx.restore();
  }

  function renderGrandInterconnections(ctx) {
    const pal = GAME_CONFIG.palette;
    ctx.save();
    ctx.strokeStyle = 'rgba(201, 157, 78, 0.55)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(196, 336);
    ctx.lineTo(464, 260);
    ctx.lineTo(640, 210);
    ctx.lineTo(816, 260);
    ctx.lineTo(1084, 336);
    ctx.stroke();

    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -gameState.animationTime * 26;
    ctx.strokeStyle = gameState.grandStage >= 2 ? pal.emerald : pal.aqua;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(196, 336);
    ctx.lineTo(464, 260);
    ctx.lineTo(640, 210);
    ctx.lineTo(816, 260);
    ctx.lineTo(1084, 336);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function renderGrandCisterns(ctx) {
    const pal = GAME_CONFIG.palette;
    ctx.save();
    for (let i = 0; i < gameState.waterCollectionPoints.length; i += 1) {
      const cp = gameState.waterCollectionPoints[i];
      const done = cp.collectedCount >= cp.targetCount;
      const bw = 50;
      const bh = 62;
      const bx = cp.x - bw / 2;
      const by = cp.y + 12;

      ctx.fillStyle = 'rgba(10, 26, 20, 0.9)';
      ctx.strokeStyle = done ? pal.emerald : pal.brassBright;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      traceRoundedRect(ctx, bx, by, bw, bh, 8);
      ctx.fill();
      ctx.stroke();
      if (done) {
        ctx.fillStyle = pal.aquaMid;
        ctx.beginPath();
        traceRoundedRect(ctx, bx + 4, by + 10, bw - 8, bh - 14, 6);
        ctx.fill();
      }
      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.brassBright;
      ctx.font = 'bold 8.5px "Trebuchet MS", sans-serif';
      ctx.fillText('CISTERN ' + String(i + 1) + (done ? ' ✓' : ''), cp.x, by + bh + 13);
      ctx.fillStyle = pal.aqua;
      ctx.fillText(String(cp.collectedCount) + ' / ' + String(cp.targetCount), cp.x, by + bh + 24);
    }
    ctx.restore();
  }

  function renderGrandHerbariumHUD(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.grandMode) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    ctx.save();

    ctx.fillStyle = 'rgba(10, 24, 18, 0.92)';
    ctx.strokeStyle = pal.brassBright;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 34, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.brassBright;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('FINAL STAGE ' + String(gameState.grandStage) + ' / 3  •  4 INTERCONNECTED WHEELS', 46, 71);

    for (let i = 0; i < gameState.mechanisms.length; i += 1) {
      const m = gameState.mechanisms[i];
      const px = 46 + i * 99;
      ctx.fillStyle = m.activated ? 'rgba(111, 211, 152, 0.2)' : m.unlocked ? 'rgba(240, 201, 108, 0.16)' : 'rgba(20, 26, 22, 0.85)';
      ctx.strokeStyle = m.activated ? pal.emerald : m.unlocked ? pal.brassBright : 'rgba(167, 200, 178, 0.25)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 92, 26, 5);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = m.activated ? pal.emerald : m.unlocked ? pal.parchment : pal.sageMuted;
      ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
      ctx.fillText('W' + String(i + 1) + (m.activated ? ' ✓' : m.unlocked ? ' ON' : ' LOCK'), px + 46, 97);
    }

    ctx.fillStyle = 'rgba(10, 24, 18, 0.92)';
    ctx.strokeStyle = pal.brassBright;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, 828, 52, 418, 64, 10);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 10.5px "Trebuchet MS", sans-serif';
    ctx.fillText('IMPERIAL CISTERNS  •  FILLED: ' + String(gameState.deliveredCount) + ' / 4', 840, 71);

    for (let c = 0; c < gameState.waterCollectionPoints.length; c += 1) {
      const cp = gameState.waterCollectionPoints[c];
      const done = cp.collectedCount >= cp.targetCount;
      const px = 840 + c * 99;
      ctx.fillStyle = done ? 'rgba(111, 211, 152, 0.2)' : 'rgba(14, 32, 34, 0.85)';
      ctx.strokeStyle = done ? pal.emerald : '#7de4fa';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      traceRoundedRect(ctx, px, 80, 92, 26, 5);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = done ? pal.emerald : pal.aqua;
      ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
      ctx.fillText('C' + String(c + 1) + ': ' + String(cp.collectedCount) + '/1' + (done ? '✓' : ''), px + 46, 97);
    }

    ctx.restore();
  }

  /**
   * Render the Epic Greenhouse Restoration Animation upon completing Level 8.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderGrandRestorationOverlay(ctx) {
    if (!gameState.restorationActive) {
      return;
    }
    const prog = gameState.restorationProgress;
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    ctx.save();
    // Radiant golden-emerald restoration shockwave from Tree of Life
    const waveR = 40 + prog * 680;
    ctx.strokeStyle = 'rgba(242, 207, 131, ' + String(Math.max(0.15, (1 - prog * 0.65) * 0.75)) + ')';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(w / 2, 240, waveR, 0, Math.PI * 2);
    ctx.stroke();

    // Glowing sunbeams celebrating full conservatory restoration
    ctx.globalAlpha = Math.min(0.45, prog * 0.45);
    const beamGrad = ctx.createRadialGradient(w / 2, 180, 20, w / 2, 260, 540);
    beamGrad.addColorStop(0, '#fff4cc');
    beamGrad.addColorStop(0.5, pal.emerald);
    beamGrad.addColorStop(1, 'rgba(111, 211, 152, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(0, 0, w, h);

    // Blooming botanical restoration flowers across the conservatory
    ctx.globalAlpha = 1;
    for (let i = 0; i < gameState.restorationBlooms.length; i += 1) {
      const bl = gameState.restorationBlooms[i];
      const localP = Math.max(0, Math.min(1, (prog - bl.delay) * 1.8));
      if (localP <= 0) {
        continue;
      }
      drawBlossom(ctx, bl.x, bl.y, bl.radius * localP, bl.color);
    }
    ctx.restore();
  }

  function renderSpecimenPlaque(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && (level.aqueductMode || level.frozenMode || level.hiddenMode || level.rootMode || level.grandMode)) {
      return;
    }
    const pal = GAME_CONFIG.palette;
    const x = 972;
    const y = 92;
    const w = 240;
    const h = 416;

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
      ctx.fillText('Stage ' + level.code, x + w / 2, y + 72);

      ctx.fillStyle = pal.emerald;
      ctx.font = 'italic 16px Georgia, serif';
      ctx.fillText(level.specimen, x + w / 2, y + 100);

      renderBotanicalGlyph(ctx, x + w / 2, y + 182, 120, 1, true);

      ctx.fillStyle = pal.emerald;
      ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
      ctx.fillText(
        'Difficulty: ' + level.difficulty + (level.isTutorial ? ' • Tutorial' : ''),
        x + w / 2,
        y + 256
      );

      ctx.fillStyle = pal.sageMuted;
      ctx.font = '12.5px "Trebuchet MS", sans-serif';
      ctx.fillText(
        'Grid: ' + level.grid.cols + ' × ' + level.grid.rows + ' • Target: ' + level.water + (level.water === 1 ? ' Parcel' : ' Parcels'),
        x + w / 2,
        y + 278
      );
      ctx.fillText(
        'Progress: Level ' + level.id + ' of ' + GAME_CONFIG.totalLevels,
        x + w / 2,
        y + 300
      );
    }

    ctx.fillStyle = 'rgba(15, 38, 28, 0.9)';
    ctx.strokeStyle = gameState.phase === 'PLAYING' ? pal.emerald : pal.brassSoft;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    traceRoundedRect(ctx, x + 16, y + 314, w - 32, 84, 10);
    ctx.fill();
    ctx.stroke();

    if (gameState.waterCollectionPoints.length > 1) {
      const westCp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === 'left-siphon'; });
      const eastCp = gameState.waterCollectionPoints.find(function (pt) { return pt.id === 'cistern-funnel'; });
      const rows = [
        { label: 'West Cistern', cp: westCp, color: pal.aqua },
        { label: 'East Cistern', cp: eastCp, color: pal.brassBright }
      ];

      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillStyle = gameState.levelCompleted ? pal.emerald : pal.brass;
      ctx.fillText(
        gameState.levelCompleted ? 'BOTH CISTERNS FILLED!' : 'CISTERN TARGETS',
        x + w / 2,
        y + 332
      );

      for (let r = 0; r < rows.length; r += 1) {
        const row = rows[r];
        const count = row.cp ? row.cp.collectedCount : 0;
        const target = row.cp ? row.cp.targetCount : 2;
        const full = count >= target;
        const ry = y + 344 + r * 24;
        const barX = x + 28;
        const barW = w - 56;

        ctx.textAlign = 'left';
        ctx.fillStyle = full ? pal.emerald : pal.parchment;
        ctx.font = '11px "Trebuchet MS", sans-serif';
        ctx.fillText(row.label, barX, ry + 8);

        ctx.textAlign = 'right';
        ctx.fillStyle = full ? pal.emerald : row.color;
        ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
        ctx.fillText(String(count) + ' / ' + String(target) + (full ? ' ✓' : ''), barX + barW, ry + 8);

        ctx.fillStyle = 'rgba(6, 16, 12, 0.9)';
        ctx.fillRect(barX, ry + 12, barW, 5);
        ctx.fillStyle = full ? pal.emerald : row.color;
        ctx.fillRect(barX, ry + 12, barW * (target > 0 ? Math.min(1, count / target) : 0), 5);
      }
      ctx.textAlign = 'center';
    } else {
      ctx.fillStyle =
        gameState.levelCompleted
          ? pal.emerald
          : gameState.waterDeliveryState === DELIVERY_STATES.DELIVERED
            ? pal.aqua
            : gameState.phase === 'PLAYING'
              ? pal.emerald
              : pal.brass;
      ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
      const statusHeading = gameState.levelCompleted
        ? (level && level.isTutorial ? 'TUTORIAL COMPLETE!' : 'LEVEL ' + (level ? level.id : 1) + ' COMPLETE!')
        : 'DELIVERY: ' + gameState.waterDeliveryState;
      ctx.fillText(statusHeading, x + w / 2, y + 346);

      ctx.fillStyle = pal.parchment;
      ctx.font = '12px Georgia, serif';
      const statusNote = gameState.levelCompleted
        ? 'All ' + String(gameState.targetParcels) + ' parcels delivered!'
        : gameState.waterDeliveryState === DELIVERY_STATES.DELIVERED && gameState.lastDeliveredLabel
          ? 'Delivered to ' + gameState.lastDeliveredLabel
          : gameState.mechanism.selected
            ? 'A/D or Drag to rotate • Esc/Click out'
            : gameState.phase === 'PLAYING'
              ? 'Target: ' + String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels) + ' parcels'
              : 'Press Start Game to begin';
      ctx.fillText(statusNote, x + w / 2, y + 370);
    }

    ctx.restore();
  }

  /**
   * Render celebratory Level 1 completion message overlay when all target parcels are delivered.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderLevelCompletionOverlay(ctx) {
    if (!gameState.levelCompleted) {
      return;
    }

    const level = gameState.levels[gameState.activeLevelIndex];
    const pal = GAME_CONFIG.palette;
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const cardW = 480;
    const cardH = 246;
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2 - 12;

    ctx.save();

    // Soft conservatory dim scrim
    ctx.fillStyle = 'rgba(4, 14, 10, 0.58)';
    ctx.fillRect(0, 0, w, h);

    // Ornate botanical completion plaque
    ctx.fillStyle = 'rgba(10, 28, 20, 0.96)';
    ctx.strokeStyle = pal.brassBright;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.emeraldSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, cardX + 8, cardY + 8, cardW - 16, cardH - 16, 12);
    ctx.stroke();

    const isTutorial = Boolean(level && level.isTutorial);
    const isGrandVictory = Boolean(level && level.grandMode);
    ctx.textAlign = 'center';
    ctx.fillStyle = isGrandVictory ? pal.brassBright : pal.emerald;
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(
      isGrandVictory
        ? 'FINAL VICTORY • ALL 8 CONSERVATORY STAGES MASTERED'
        : isTutorial
          ? 'TUTORIAL COMPLETE • LEVEL ' + (level ? level.id : 1) + ' CLEARED'
          : 'CONSERVATORY MILESTONE ACHIEVED',
      w / 2,
      cardY + 38
    );

    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(
      isGrandVictory
        ? 'Grand Herbarium Restored!'
        : isTutorial
          ? 'Tutorial Complete!'
          : 'Level ' + (level ? level.id : 1) + ' Complete!',
      w / 2,
      cardY + 74
    );

    ctx.fillStyle = pal.brassBright;
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(
      isGrandVictory
        ? 'Epic restoration complete! All 4 Imperial Cisterns bloom in harmony.'
        : isTutorial
          ? 'The First Lift mastered! You lifted the water parcel into the upper cistern.'
          : level && level.rootMode
            ? 'Ancient Root System harmonized! All interconnected root cisterns filled.'
            : level && level.hiddenMode
              ? 'Hidden Greenhouse uncovered! All secret passages & 3 cisterns completed.'
              : level && level.frozenMode
                ? 'Frozen Herbarium thawed! All glacier cisterns filled.'
                : level && level.aqueductMode
                  ? 'Broken Aqueduct restored! All 3 mechanisms activated and all 3 targets filled.'
                  : level && level.denseGarden
                    ? 'Spore Garden purified! Both upper cisterns filled through timed routes.'
                    : level && level.splitLanes
                      ? 'Both upper cisterns in ' + level.title + ' are completely filled!'
                      : 'All ' + String(gameState.targetParcels) + ' required water parcels delivered to the upper cisterns',
      w / 2,
      cardY + 104
    );

    // Summary stat pills inside completion modal
    const stats = [
      { label: 'TIME', val: formatTimer(gameState.elapsedSeconds) },
      { label: 'DELIVERED', val: String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels) },
      { label: 'SCORE', val: String(gameState.score) }
    ];
    const pillW = 126;
    const pillGap = 16;
    const startX = w / 2 - (stats.length * pillW + (stats.length - 1) * pillGap) / 2;
    for (let i = 0; i < stats.length; i += 1) {
      const px = startX + i * (pillW + pillGap);
      const py = cardY + 124;
      ctx.fillStyle = 'rgba(16, 42, 30, 0.9)';
      ctx.strokeStyle = pal.brassSoft;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      traceRoundedRect(ctx, px, py, pillW, 52, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.sageMuted;
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(stats[i].label, px + pillW / 2, py + 20);

      ctx.fillStyle = i === 1 ? pal.aqua : pal.parchment;
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.fillText(stats[i].val, px + pillW / 2, py + 41);
    }

    const nextLvl = gameState.levels[gameState.activeLevelIndex + 1];
    if (nextLvl && nextLvl.unlocked && nextLvl.id <= 8) {
      const btnW = 280;
      const btnH = 36;
      const btnX = (w - btnW) / 2;
      const btnY = cardY + 188;
      ctx.fillStyle = '#2b7a50';
      ctx.strokeStyle = pal.emerald;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      traceRoundedRect(ctx, btnX, btnY, btnW, btnH, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f6fff8';
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText('Next: Level ' + nextLvl.id + ' — ' + nextLvl.title + ' →', w / 2, btnY + 23);
    } else {
      ctx.fillStyle = isGrandVictory ? pal.emerald : pal.sageMuted;
      ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
      ctx.fillText(
        isGrandVictory
          ? 'Victory! Use Stage Selector or Restart to replay any conservatory.'
          : 'Press "Restart" or choose a stage in the top bar',
        w / 2,
        cardY + 210
      );
    }

    ctx.restore();
  }

  /**
   * Render Safe Zones where the explorer is shielded from spore contamination.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderSafeZones(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (level && level.enableSporeHazards === false) {
      return;
    }

    const pal = GAME_CONFIG.palette;
    const zones = getActiveSafeZones();

    ctx.save();
    for (let i = 0; i < zones.length; i += 1) {
      const sz = zones[i];
      const pulse = 0.5 + 0.5 * Math.sin(gameState.animationTime * 2.5 + i);

      // Soft emerald sanctuary dome gradient
      const domeGrad = ctx.createLinearGradient(0, sz.y, 0, sz.y + sz.height);
      domeGrad.addColorStop(0, 'rgba(111, 211, 152, 0.04)');
      domeGrad.addColorStop(1, 'rgba(111, 211, 152, 0.16)');
      ctx.fillStyle = domeGrad;
      ctx.beginPath();
      traceRoundedRect(ctx, sz.x, sz.y, sz.width, sz.height, 14);
      ctx.fill();

      // Dotted clean-air barrier rim
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(111, 211, 152, ' + (0.35 + pulse * 0.25) + ')';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      traceRoundedRect(ctx, sz.x, sz.y, sz.width, sz.height, 14);
      ctx.stroke();
      ctx.setLineDash([]);

      // Micro safe zone badge
      ctx.textAlign = 'center';
      ctx.fillStyle = pal.emerald;
      ctx.font = 'bold 9px "Trebuchet MS", sans-serif';
      ctx.fillText(sz.label, sz.x + sz.width / 2, sz.y + 13);
    }
    ctx.restore();
  }

  /**
   * Render floating spore clouds along their defined paths, pre-surge warning
   * indicators, and active toxic contamination zones.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderSporeClouds(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if ((level && level.enableSporeHazards === false) || gameState.sporeClouds.length === 0) {
      return;
    }

    ctx.save();

    // 1. Subtle dotted trajectory paths during WARNING & ACTIVE phases
    if (gameState.sporeCycleState !== SPORE_CYCLE_STATES.CALM) {
      const isWarn = gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING;
      ctx.setLineDash([4, 7]);
      ctx.strokeStyle = isWarn ? 'rgba(244, 176, 76, 0.3)' : 'rgba(201, 107, 255, 0.25)';
      ctx.lineWidth = 1.2;

      for (let c = 0; c < gameState.sporeClouds.length; c += 1) {
        const spec = gameState.sporeClouds[c].spec;
        ctx.beginPath();
        for (let step = 0; step <= 32; step += 1) {
          const sampleT = (step / 32) * ((Math.PI * 2) / spec.speed);
          const pt = getSporeCloudPosition(spec, sampleT);
          if (step === 0) {
            ctx.moveTo(pt.x, pt.y);
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // 2. Render each spore cloud with smooth pulsing & warning/active effects
    for (let i = 0; i < gameState.sporeClouds.length; i += 1) {
      const cloud = gameState.sporeClouds[i];
      const pulse = 0.5 + 0.5 * Math.sin(gameState.animationTime * 4.2 + i);
      const isActive = cloud.active;
      const isWarning = cloud.warning;

      ctx.save();
      ctx.translate(cloud.x, cloud.y);

      // Contamination zone aura
      const auraGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, cloud.radius);
      if (isActive) {
        auraGrad.addColorStop(0, 'rgba(220, 120, 255, 0.52)');
        auraGrad.addColorStop(0.6, 'rgba(182, 72, 232, 0.26)');
        auraGrad.addColorStop(1, 'rgba(182, 72, 232, 0)');
      } else if (isWarning) {
        auraGrad.addColorStop(0, 'rgba(244, 176, 76, 0.35)');
        auraGrad.addColorStop(0.65, 'rgba(214, 108, 224, 0.16)');
        auraGrad.addColorStop(1, 'rgba(214, 108, 224, 0)');
      } else {
        auraGrad.addColorStop(0, 'rgba(164, 198, 178, 0.2)');
        auraGrad.addColorStop(1, 'rgba(164, 198, 178, 0)');
      }

      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(0, 0, cloud.radius, 0, Math.PI * 2);
      ctx.fill();

      // Zone boundary ring (warning dashed ring or active hazard ring)
      if (isWarning || isActive) {
        ctx.strokeStyle = isActive
          ? 'rgba(225, 132, 255, ' + (0.45 + pulse * 0.35) + ')'
          : 'rgba(255, 196, 92, ' + (0.4 + pulse * 0.45) + ')';
        ctx.lineWidth = isActive ? 1.8 : 1.5;
        if (isWarning) {
          ctx.setLineDash([5, 4]);
        }
        ctx.beginPath();
        ctx.arc(0, 0, cloud.radius - 2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Orbiting spore cluster puffs inside the cloud
      const puffCount = 7;
      for (let p = 0; p < puffCount; p += 1) {
        const ang = (p / puffCount) * Math.PI * 2 + gameState.animationTime * (isActive ? 1.8 : 0.7);
        const dist = (p % 2 === 0 ? 0.45 : 0.22) * cloud.radius;
        const px = Math.cos(ang) * dist;
        const py = Math.sin(ang) * dist * 0.72;
        const pr = isActive ? 5.5 + (p % 3) * 1.8 : 3.5 + (p % 2) * 1.4;

        ctx.fillStyle = isActive
          ? 'rgba(232, 154, 255, 0.72)'
          : isWarning
            ? 'rgba(255, 198, 108, 0.6)'
            : 'rgba(182, 226, 200, 0.38)';
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (isWarning) {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffd480';
        ctx.font = 'bold 9.5px "Trebuchet MS", sans-serif';
        ctx.fillText('SPORE WARNING', 0, -cloud.radius - 4);
      }

      ctx.restore();
    }

    // 3. Cycle alert banner near top center when WARNING or ACTIVE
    if (
      gameState.phase === 'PLAYING' &&
      (gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING ||
        gameState.sporeCycleState === SPORE_CYCLE_STATES.ACTIVE)
    ) {
      const isWarn = gameState.sporeCycleState === SPORE_CYCLE_STATES.WARNING;
      const w = GAME_CONFIG.worldWidth;
      ctx.fillStyle = isWarn ? 'rgba(62, 40, 14, 0.88)' : 'rgba(54, 18, 62, 0.88)';
      ctx.strokeStyle = isWarn ? '#f4b04c' : '#d978ff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      traceRoundedRect(ctx, w / 2 - 148, 22, 296, 24, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isWarn ? '#ffe09e' : '#f2c4ff';
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      const label = isWarn
        ? 'SPORE SURGE IN ' + gameState.sporeCycleTimer.toFixed(1) + 's — SEEK SAFE ZONE'
        : 'SPORE CONTAMINATION ACTIVE (' + Math.round(gameState.contamination) + '%)';
      ctx.fillText(label, w / 2, 38);
    }

    ctx.restore();
  }

  /**
   * Render lose condition summary overlay when spore contamination reaches 100%.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderGameOverOverlay(ctx) {
    if (!gameState.levelLost) {
      return;
    }

    const pal = GAME_CONFIG.palette;
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const cardW = 480;
    const cardH = 246;
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2 - 12;

    ctx.save();

    ctx.fillStyle = 'rgba(18, 6, 16, 0.66)';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(26, 12, 24, 0.96)';
    ctx.strokeStyle = '#ff6b7a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(217, 120, 255, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, cardX + 8, cardY + 8, cardW - 16, cardH - 16, 12);
    ctx.stroke();

    const isTimeout = gameState.loseReason === 'TIME_UP';
    const isObjectiveFailed = gameState.loseReason === 'OBJECTIVE_FAILED';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8a95';
    ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
    ctx.fillText(
      isTimeout
        ? 'CONSERVATORY TIMER EXPIRED'
        : isObjectiveFailed
          ? 'OBJECTIVE FAILED'
          : 'HAZARD LIMIT REACHED',
      w / 2,
      cardY + 38
    );

    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 27px Georgia, serif';
    ctx.fillText(
      isTimeout ? "Time's Up!" : isObjectiveFailed ? 'Objective Failed' : 'Contamination Critical',
      w / 2,
      cardY + 74
    );

    ctx.fillStyle = '#e5b3ff';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.fillText(
      gameState.loseMessage ||
        (isTimeout
          ? 'The conservatory targets were not filled before dusk — retry to refine your route!'
          : 'Spore levels reached 100% — shelter in Safe Zones during surges'),
      w / 2,
      cardY + 104
    );

    const stats = [
      { label: 'TIME', val: gameState.timeLimit > 0 ? '00:00' : formatTimer(gameState.elapsedSeconds) },
      { label: 'DELIVERED', val: String(gameState.deliveredCount) + ' / ' + String(gameState.targetParcels) },
      { label: 'SPORES', val: String(Math.round(gameState.contamination)) + '%' }
    ];
    const pillW = 126;
    const pillGap = 16;
    const startX = w / 2 - (stats.length * pillW + (stats.length - 1) * pillGap) / 2;
    for (let i = 0; i < stats.length; i += 1) {
      const px = startX + i * (pillW + pillGap);
      const py = cardY + 124;
      ctx.fillStyle = 'rgba(40, 18, 36, 0.9)';
      ctx.strokeStyle = 'rgba(255, 107, 122, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      traceRoundedRect(ctx, px, py, pillW, 52, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#d4a6c8';
      ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
      ctx.fillText(stats[i].label, px + pillW / 2, py + 20);

      ctx.fillStyle = i === 2 ? '#ff7a88' : pal.parchment;
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.fillText(stats[i].val, px + pillW / 2, py + 41);
    }

    ctx.fillStyle = pal.sageMuted;
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.fillText('Press "Restart" in the top bar to purify and retry', w / 2, cardY + 204);

    ctx.restore();
  }

  /**
   * Render guidance caption cleanly on the central stone bridge below the mechanism.
   * @param {CanvasRenderingContext2D} ctx
   */
  /**
   * Render beginner-friendly on-screen rotation instructions and directional cues
   * for Level 1: The First Lift.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderTutorialGuide(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    if (!level || !level.isTutorial || gameState.levelCompleted) {
      return;
    }

    const pal = GAME_CONFIG.palette;
    const mech = gameState.mechanism;
    const parcel = gameState.waterParcels[0] || null;
    const hasScooped = Boolean(
      parcel &&
        (parcel.state === PARCEL_STATES.SCOOPED ||
          parcel.state === PARCEL_STATES.LIFTING ||
          parcel.state === PARCEL_STATES.TRANSIT ||
          parcel.state === PARCEL_STATES.DELIVERED)
    );
    const isPlaying = gameState.phase === 'PLAYING';
    const isSelected = mech.selected || mech.isDragging;

    const cardX = 68;
    const cardY = 104;
    const cardW = 304;
    const cardH = 186;

    ctx.save();
    ctx.fillStyle = 'rgba(10, 26, 20, 0.88)';
    ctx.strokeStyle = isSelected ? pal.emerald : pal.brassBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    traceRoundedRect(ctx, cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    // Header pill
    ctx.textAlign = 'left';
    ctx.fillStyle = pal.brassBright;
    ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
    ctx.fillText('TUTORIAL • LEVEL 1: THE FIRST LIFT', cardX + 16, cardY + 24);

    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('How to Lift Water', cardX + 16, cardY + 46);

    const steps = [
      {
        done: isPlaying && isSelected,
        active: !isPlaying || !isSelected,
        text: !isPlaying
          ? '1. Click Start Game, then Click Wheel'
          : '1. Click the Brass Wheel (or Drag it)'
      },
      {
        done: hasScooped,
        active: isPlaying && isSelected && !hasScooped,
        text: '2. Turn Right (D / →) to scoop parcel'
      },
      {
        done: gameState.levelCompleted,
        active: isPlaying && hasScooped,
        text: '3. Turn Left (A / ←) to Upper Cistern'
      }
    ];

    for (let i = 0; i < steps.length; i += 1) {
      const st = steps[i];
      const sy = cardY + 74 + i * 28;
      const badgeColor = st.done ? pal.emerald : st.active ? pal.brassBright : 'rgba(167, 200, 178, 0.35)';

      ctx.fillStyle = st.done ? 'rgba(111, 211, 152, 0.16)' : st.active ? 'rgba(240, 201, 108, 0.14)' : 'transparent';
      ctx.beginPath();
      traceRoundedRect(ctx, cardX + 12, sy - 15, cardW - 24, 23, 6);
      ctx.fill();

      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.arc(cardX + 24, sy - 3.5, 4.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = st.done ? pal.emerald : st.active ? pal.parchment : pal.sageMuted;
      ctx.font = (st.active ? 'bold ' : '') + '12px "Trebuchet MS", sans-serif';
      ctx.fillText(st.text, cardX + 36, sy);
    }

    ctx.fillStyle = pal.aqua;
    ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
    ctx.fillText('Goal: Deliver 1 water parcel to East Cistern', cardX + 16, cardY + 166);

    // Subtle directional arc next to the wheel indicating next rotation direction
    if (!hasScooped) {
      const pulse = 0.65 + 0.35 * Math.sin(gameState.animationTime * 4);
      ctx.strokeStyle = 'rgba(240, 201, 108, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(mech.pivotX, mech.pivotY, mech.armRadius + 30, 0.35, 1.05, false);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = pal.brassBright;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText('SCOOP (D / →)', mech.pivotX + 130, mech.pivotY + 114);
    } else {
      const pulse = 0.65 + 0.35 * Math.sin(gameState.animationTime * 4);
      ctx.strokeStyle = 'rgba(125, 228, 250, ' + pulse.toFixed(2) + ')';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(mech.pivotX, mech.pivotY, mech.armRadius + 30, -0.05, -0.85, true);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = pal.aqua;
      ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
      ctx.fillText('LIFT TO CISTERN (A / ←)', mech.pivotX + 148, mech.pivotY - 102);
    }

    ctx.restore();
  }

  function renderFooterPrompt(ctx) {
    const level = gameState.levels[gameState.activeLevelIndex];
    const pal = GAME_CONFIG.palette;
    const w = GAME_CONFIG.worldWidth;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = gameState.mechanism.selected
      ? pal.emerald
      : gameState.phase === 'IDLE'
        ? pal.brassBright
        : pal.parchment;
    ctx.font = '12px "Trebuchet MS", sans-serif';

    const message = gameState.mechanism.selected
      ? (level && level.splitLanes
        ? 'Wheel Selected: Rotate D → for West Cistern • Rotate A ← for East Cistern • Esc: Move'
        : 'Wheel Selected: A/D or Drag to lift Water Parcels • Space: Jump • Esc/Click outside: Move')
      : (level && level.splitLanes
        ? 'Split Conservatory: Align both lanes (W & E) before timer ends • Shelter in Safe Zones'
        : 'Move: A/D or Arrows • Jump: Space • Click or Drag Wheel to Rotate & Lift Parcels');

    ctx.fillText(message, w / 2, 567);
    ctx.restore();
  }

  /* ========================================================================
     PLAYABLE CHARACTER — BOTANICAL CONSERVATORY EXPLORER
     ======================================================================== */

  /**
   * Render elevated mossy stone platforms that the explorer can stand and jump onto.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderConservatoryPlatforms(ctx) {
    const pal = GAME_CONFIG.palette;
    const platforms = getActiveBasePlatforms();

    ctx.save();
    for (let i = 0; i < platforms.length; i += 1) {
      const plat = platforms[i];
      if (!plat.visibleLedge) {
        continue;
      }

      // Soft shadow beneath floating stone ledge
      ctx.fillStyle = 'rgba(4, 12, 8, 0.48)';
      ctx.beginPath();
      traceRoundedRect(ctx, plat.x + 3, plat.y + 4, plat.width, plat.height + 2, 6);
      ctx.fill();

      // Carved limestone body (or frosted glacier body on icy platforms)
      ctx.fillStyle = plat.isIcy ? '#31586b' : pal.stoneFace;
      ctx.strokeStyle = plat.isIcy ? '#9ee8ff' : pal.brassSoft;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      traceRoundedRect(ctx, plat.x, plat.y, plat.width, plat.height, 5);
      ctx.fill();
      ctx.stroke();

      // Walkable mossy top cap (or glossy frost cap on ice)
      ctx.fillStyle = plat.isIcy ? '#b4f0ff' : pal.mossMid;
      ctx.beginPath();
      traceRoundedRect(ctx, plat.x + 1, plat.y, plat.width - 2, 5, 3);
      ctx.fill();

      ctx.fillStyle = pal.brass;
      ctx.beginPath();
      ctx.arc(plat.x + 7, plat.y + plat.height * 0.62, 1.8, 0, Math.PI * 2);
      ctx.arc(plat.x + plat.width - 7, plat.y + plat.height * 0.62, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  /**
   * Render recognizable cracked amber-sandstone unstable floor tiles,
   * 2-second warning tremble/countdowns, regeneration ghosts, and crumble debris.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderUnstableTiles(ctx) {
    ctx.save();

    for (let i = 0; i < gameState.unstableTiles.length; i += 1) {
      const tile = gameState.unstableTiles[i];

      if (tile.state === UNSTABLE_TILE_STATES.COLLAPSED) {
        // Dashed ghost silhouette & subtle regeneration progress bar while collapsed
        const regenProgress =
          1 - Math.max(0, tile.regenTimer) / UNSTABLE_TILE_CONFIG.regenerateDelay;

        ctx.save();
        ctx.setLineDash([5, 5]);
        ctx.strokeStyle = 'rgba(229, 159, 77, 0.32)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        traceRoundedRect(ctx, tile.x, tile.y, tile.width, tile.height, 5);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = 'rgba(229, 159, 77, 0.45)';
        ctx.fillRect(tile.x + 6, tile.y + tile.height - 4, (tile.width - 12) * regenProgress, 2);
        ctx.restore();
        continue;
      }

      const isWarning = tile.state === UNSTABLE_TILE_STATES.WARNING;
      const warnRatio = isWarning ? 1 - tile.countdown / UNSTABLE_TILE_CONFIG.collapseDelay : 0;
      const shakeX = isWarning
        ? Math.sin(gameState.animationTime * 54 + i) * (1.2 + warnRatio * 3.2)
        : 0;
      const shakeY = isWarning
        ? Math.cos(gameState.animationTime * 46 + i) * (0.6 + warnRatio * 1.4)
        : 0;

      const tx = tile.x + shakeX;
      const ty = tile.y + shakeY;

      ctx.save();
      if (tile.regrowProgress < 1) {
        const cx = tx + tile.width / 2;
        const cy = ty + tile.height / 2;
        ctx.translate(cx, cy);
        ctx.scale(0.6 + 0.4 * tile.regrowProgress, 0.6 + 0.4 * tile.regrowProgress);
        ctx.translate(-cx, -cy);
        ctx.globalAlpha = tile.regrowProgress;
      }

      // Soft drop shadow beneath tile
      ctx.fillStyle = 'rgba(4, 12, 8, 0.45)';
      ctx.beginPath();
      traceRoundedRect(ctx, tx + 2, ty + 4, tile.width, tile.height + 1, 5);
      ctx.fill();

      // Cracked amber-sandstone body (clearly distinct from solid moss-green platforms)
      ctx.fillStyle = isWarning
        ? warnRatio > 0.65
          ? '#6e3422'
          : '#664324'
        : '#543c24';
      ctx.strokeStyle = isWarning
        ? warnRatio > 0.65
          ? '#ff6b52'
          : '#f4b04c'
        : '#d69548';
      ctx.lineWidth = isWarning ? 2 : 1.5;

      ctx.beginPath();
      traceRoundedRect(ctx, tx, ty, tile.width, tile.height, 4);
      ctx.fill();
      ctx.stroke();

      // Withered amber-ochre top crust (visually signals fragile footing)
      ctx.fillStyle = isWarning ? '#e5873c' : '#9c6a37';
      ctx.fillRect(tx + 2, ty + 1, tile.width - 4, 4);

      // Jagged fracture cracks etched across the stone face
      ctx.strokeStyle = isWarning ? '#ff9f68' : '#24170c';
      ctx.lineWidth = isWarning ? 1.8 : 1.3;
      ctx.beginPath();
      ctx.moveTo(tx + tile.width * 0.24, ty + 1);
      ctx.lineTo(tx + tile.width * 0.3, ty + 8);
      ctx.lineTo(tx + tile.width * 0.22, ty + tile.height - 1);

      ctx.moveTo(tx + tile.width * 0.66, ty + 1);
      ctx.lineTo(tx + tile.width * 0.6, ty + 9);
      ctx.lineTo(tx + tile.width * 0.72, ty + tile.height - 1);
      ctx.stroke();

      // Small amber hazard diamond emblem in center so player recognizes it immediately
      const midX = tx + tile.width / 2;
      const midY = ty + tile.height * 0.58;
      ctx.fillStyle = isWarning ? '#ffcf70' : '#d69548';
      ctx.beginPath();
      ctx.moveTo(midX, midY - 3.5);
      ctx.lineTo(midX + 4, midY);
      ctx.lineTo(midX, midY + 3.5);
      ctx.lineTo(midX - 4, midY);
      ctx.closePath();
      ctx.fill();

      // Visual countdown warning bar & timer readout above trembling tile
      if (isWarning) {
        const barW = tile.width - 10;
        const barX = tx + 5;
        const barY = ty - 11;
        const remRatio = Math.max(0, tile.countdown / UNSTABLE_TILE_CONFIG.collapseDelay);

        ctx.fillStyle = 'rgba(10, 18, 14, 0.85)';
        ctx.fillRect(barX, barY, barW, 5);
        ctx.fillStyle = remRatio < 0.35 ? '#ff6b52' : '#f4b04c';
        ctx.fillRect(barX, barY, barW * remRatio, 5);

        ctx.textAlign = 'center';
        ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
        ctx.fillStyle = remRatio < 0.35 ? '#ff8b75' : '#ffd485';
        ctx.fillText(tile.countdown.toFixed(1) + 's', midX, barY - 3);
      }

      ctx.restore();
    }

    // Tumbling sandstone crumble debris particles
    for (let i = 0; i < gameState.tileDebris.length; i += 1) {
      const d = gameState.tileDebris[i];
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.globalAlpha = Math.max(0, d.alpha);
      ctx.fillStyle = d.color;
      ctx.strokeStyle = '#1d1208';
      ctx.lineWidth = 1;
      ctx.fillRect(-d.size / 2, -d.size / 2, d.size, d.size * 0.8);
      ctx.strokeRect(-d.size / 2, -d.size / 2, d.size, d.size * 0.8);
      ctx.restore();
    }

    ctx.restore();
  }

  /**
   * Find the top Y of the platform directly supporting or below the explorer for shadow projection.
   * @returns {number}
   */
  function getShadowGroundY() {
    const p = gameState.player;
    const halfW = p.width / 2;
    let closestY = PLAYER_CONFIG.spawnY;
    const activePlatforms = getCollidablePlatforms();

    for (let i = 0; i < activePlatforms.length; i += 1) {
      const plat = activePlatforms[i];
      const overlaps = p.x + halfW > plat.x && p.x - halfW < plat.x + plat.width;
      if (overlaps && plat.y >= p.y - 2 && plat.y < closestY) {
        closestY = plat.y;
      }
    }
    return closestY;
  }

  /**
   * Render the animated 2D botanical conservatory explorer (IDLE, WALK, JUMP states).
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderPlayer(ctx) {
    const p = gameState.player;
    const pal = GAME_CONFIG.palette;
    const groundY = getShadowGroundY();
    const heightAbove = Math.max(0, groundY - p.y);
    const shadowScale = Math.max(0.42, 1 - heightAbove / 180);

    ctx.save();

    // 1. Dust puffs from jump/landing
    for (let i = 0; i < gameState.dustPuffs.length; i += 1) {
      const puff = gameState.dustPuffs[i];
      ctx.globalAlpha = Math.max(0, puff.alpha);
      ctx.fillStyle = '#a8d6b8';
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 2. Ground shadow projected onto nearest platform below
    ctx.fillStyle = 'rgba(3, 10, 6, 0.55)';
    ctx.beginPath();
    ctx.ellipse(p.x, groundY + 1, 15 * shadowScale, 4.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 3. Procedural pose offsets per state
    const isWalking = p.state === PLAYER_STATES.WALK;
    const isJumping = p.state === PLAYER_STATES.JUMP;

    const idleBob = p.state === PLAYER_STATES.IDLE ? Math.sin(p.animTime * 2.8) * 1.4 : 0;
    const walkBob = isWalking ? Math.abs(Math.sin(p.walkCycle)) * 2.4 : 0;
    const bodyTilt = isWalking
      ? 0.08
      : isJumping
        ? Math.max(-0.14, Math.min(0.14, p.vy * 0.00024))
        : 0;

    const legSwing = isWalking
      ? Math.sin(p.walkCycle) * 0.65
      : isJumping
        ? (p.vy < 0 ? -0.45 : 0.28)
        : 0;
    const armSwing = isWalking ? -Math.sin(p.walkCycle) * 0.52 : isJumping ? -0.85 : Math.sin(p.animTime * 2.2) * 0.06;

    // Anchor at feet (p.x, p.y) with squash-and-stretch + facing mirror
    ctx.translate(p.x, p.y - walkBob);
    ctx.scale(p.facing * p.scaleX, p.scaleY);
    ctx.rotate(bodyTilt);

    // Back leg
    ctx.save();
    ctx.translate(-3, -15);
    ctx.rotate(-legSwing);
    ctx.fillStyle = '#253b2f';
    ctx.strokeStyle = '#091710';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, -3, 0, 6, 11, 3);
    ctx.fill();
    ctx.stroke();
    // Back boot
    ctx.fillStyle = '#5c3f26';
    ctx.beginPath();
    traceRoundedRect(ctx, -3, 9, 9, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Herbarium leather & brass satchel behind cloak
    ctx.save();
    ctx.translate(-8, -22 + idleBob * 0.5);
    ctx.fillStyle = '#6c492a';
    ctx.strokeStyle = '#19110a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    traceRoundedRect(ctx, -5, -4, 9, 11, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pal.brass;
    ctx.fillRect(-2, -1, 3, 2);
    ctx.restore();

    // Front leg
    ctx.save();
    ctx.translate(3, -15);
    ctx.rotate(legSwing);
    ctx.fillStyle = '#2f4d3d';
    ctx.strokeStyle = '#091710';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    traceRoundedRect(ctx, -3, 0, 6, 11, 3);
    ctx.fill();
    ctx.stroke();
    // Front boot
    ctx.fillStyle = '#755132';
    ctx.beginPath();
    traceRoundedRect(ctx, -3, 9, 9, 5, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Botanical explorer cloak / tunic
    ctx.save();
    ctx.translate(0, idleBob * 0.6);
    const cloakFlare = isJumping ? (p.vy < 0 ? 1.5 : 3.5) : isWalking ? 1.5 : 0;
    ctx.fillStyle = '#256644';
    ctx.strokeStyle = '#0b2116';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-7, -29);
    ctx.lineTo(7, -29);
    ctx.lineTo(10 + cloakFlare, -13);
    ctx.quadraticCurveTo(0, -10, -10 - cloakFlare, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass belt & cream collar scarf
    ctx.fillStyle = pal.brass;
    ctx.fillRect(-7, -20, 14, 2.5);

    ctx.fillStyle = '#e5dcc5';
    ctx.strokeStyle = '#183526';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    traceRoundedRect(ctx, -8, -31, 16, 5, 2.5);
    ctx.fill();
    ctx.stroke();

    // Head & expressive face
    ctx.fillStyle = '#f2dec2';
    ctx.strokeStyle = '#182b20';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -37, 8.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes (blinking in idle)
    if (p.isBlinking) {
      ctx.strokeStyle = '#1b2b22';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(1.5, -36.5);
      ctx.lineTo(4.8, -36.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#1b2b22';
      ctx.beginPath();
      ctx.arc(3.2, -36.8, 1.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(3.6, -37.3, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wide-brimmed mossy explorer hat with brass band & fern sprig
    const hatSquash = isJumping ? (p.vy < 0 ? -1.2 : 1.2) : 0;
    ctx.save();
    ctx.translate(0, -42 + hatSquash);

    // Hat crown
    ctx.fillStyle = '#2d754e';
    ctx.strokeStyle = '#0c2417';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, 1);
    ctx.quadraticCurveTo(-8, -10, 0, -10);
    ctx.quadraticCurveTo(8, -10, 9, 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Brass hatband
    ctx.fillStyle = pal.brass;
    ctx.fillRect(-8.5, -2.2, 17, 2.4);

    // Hat brim
    ctx.fillStyle = '#388a5d';
    ctx.beginPath();
    ctx.ellipse(0, 1, 14.5, 3.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Swaying botanical sprout tucked in hatband
    const sprigSway = Math.sin(p.animTime * 4 + p.walkCycle) * 0.14 - p.vx * 0.0012;
    ctx.save();
    ctx.translate(-3, -3);
    ctx.rotate(sprigSway);
    ctx.strokeStyle = pal.emerald;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-2, -6, -4, -10);
    ctx.stroke();

    ctx.fillStyle = '#82e6a9';
    ctx.beginPath();
    ctx.ellipse(-6, -10, 3.6, 1.8, -0.5, 0, Math.PI * 2);
    ctx.ellipse(-1, -11, 3.2, 1.6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // end hat

    // Front arm holding a miniature glowing botanical lantern
    ctx.save();
    ctx.translate(4, -27);
    ctx.rotate(armSwing);
    ctx.fillStyle = '#317c53';
    ctx.strokeStyle = '#0c2417';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    traceRoundedRect(ctx, -2.5, 0, 5, 11, 2.5);
    ctx.fill();
    ctx.stroke();

    // Glowing brass botanical lantern at hand
    ctx.translate(1.5, 11);
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 4);
    ctx.stroke();

    const glowPulse = 0.55 + 0.2 * Math.sin(p.animTime * 4);
    ctx.fillStyle = 'rgba(125, 228, 250, ' + (glowPulse * 0.25) + ')';
    ctx.beginPath();
    ctx.arc(0, 7.5, 8.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b4f5ff';
    ctx.strokeStyle = pal.brass;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    traceRoundedRect(ctx, -3, 4, 6, 7, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore(); // end cloak & torso
    ctx.restore(); // end player
  }

  /* ========================================================================
     LAYER 3: FOREGROUND — HANGING VINES, CORNER FLORA & FLOATING SPORES
     ======================================================================== */

  /**
   * Render swaying hanging vines, corner framing leaves, outer conservatory frame,
   * and sunlit spores without obscuring the central gameplay canvas.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderForegroundLayer(ctx) {
    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    ctx.save();

    // 1. Swaying hanging vines from upper conservatory rafters
    for (let i = 0; i < CONSERVATORY_PROPS.hangingVines.length; i += 1) {
      drawHangingVine(ctx, CONSERVATORY_PROPS.hangingVines[i]);
    }

    // 2. Corner foreground ferns for crisp depth framing (kept strictly at edges)
    drawFernFrond(ctx, 18,  h + 10, -0.45, 1.35, '#133725', 0.92);
    drawFernFrond(ctx, 48,  h + 14, -0.15, 1.05, '#1d4d34', 0.88);
    drawFernFrond(ctx, w - 18, h + 10, 0.45, 1.35, '#133725', 0.92);
    drawFernFrond(ctx, w - 48, h + 14, 0.15, 1.05, '#1d4d34', 0.88);

    // 3. Bioluminescent spores across foreground & background depth with soft outer glow
    for (let i = 0; i < gameState.spores.length; i += 1) {
      const sp = gameState.spores[i];
      const swayX = Math.sin(gameState.animationTime * sp.swayFreq + sp.phase) * sp.swayAmp;
      const px = sp.x + swayX;
      const py = sp.y;
      const pulse = 0.4 + 0.4 * Math.sin(gameState.animationTime * 2.2 + sp.phase);
      const baseAlpha = sp.layer === 'foreground' ? pulse : pulse * 0.65;

      ctx.globalAlpha = baseAlpha * 0.25;
      ctx.fillStyle = sp.isGold ? pal.brassBright : pal.emerald;
      ctx.beginPath();
      ctx.arc(px, py, sp.radius * 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = baseAlpha;
      ctx.beginPath();
      ctx.arc(px, py, sp.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Cached soft edge vignette & gilded conservatory border
    ctx.globalAlpha = 1;
    if (!gameState.vfx.cachedVignette) {
      const vignette = ctx.createRadialGradient(w / 2, h / 2, 340, w / 2, h / 2, 740);
      vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vignette.addColorStop(1, 'rgba(3, 10, 6, 0.42)');
      gameState.vfx.cachedVignette = vignette;
    }
    ctx.fillStyle = gameState.vfx.cachedVignette;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = pal.brassSoft;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    traceRoundedRect(ctx, 16, 14, w - 32, h - 28, 12);
    ctx.stroke();

    ctx.restore();
  }

  /**
   * Render interactive radial sparkle bursts, victory celebration petals, and defeat ash.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderVfxEffects(ctx) {
    const vfx = gameState.vfx;
    ctx.save();

    // 1. Expanding interaction burst sparks
    for (let i = 0; i < vfx.interactionBursts.length; i += 1) {
      const b = vfx.interactionBursts[i];
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Victory celebration petals & golden sparkles
    for (let i = 0; i < vfx.celebrationParticles.length; i += 1) {
      const c = vfx.celebrationParticles[i];
      ctx.save();
      ctx.globalAlpha = Math.max(0, c.alpha);
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.fillStyle = c.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, c.size, c.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Defeat ash & crimson spore particles
    for (let i = 0; i < vfx.defeatParticles.length; i += 1) {
      const d = vfx.defeatParticles[i];
      ctx.globalAlpha = Math.max(0, d.alpha);
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Render smooth botanical glasshouse transition fade when loading or switching levels.
   * @param {CanvasRenderingContext2D} ctx
   */
  function renderTransitionOverlay(ctx) {
    const vfx = gameState.vfx;
    if (vfx.transitionAlpha <= 0.005) {
      return;
    }

    const w = GAME_CONFIG.worldWidth;
    const h = GAME_CONFIG.worldHeight;
    const pal = GAME_CONFIG.palette;

    ctx.save();
    ctx.globalAlpha = Math.min(0.88, vfx.transitionAlpha * 0.88);
    ctx.fillStyle = '#06120c';
    ctx.fillRect(0, 0, w, h);

    ctx.globalAlpha = Math.min(1, vfx.transitionAlpha);
    ctx.strokeStyle = pal.brassBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 12, 42 + (1 - vfx.transitionAlpha) * 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.parchment;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(vfx.transitionTitle || 'Conservatory', w / 2, h / 2 + 54);
    ctx.restore();
  }

  /**
   * Render one complete frame of the botanical glass conservatory main screen.
   * @param {CanvasRenderingContext2D} ctx
   */
  function render(ctx) {
    const vp = gameState.viewport;

    ctx.save();
    ctx.setTransform(vp.dpr, 0, 0, vp.dpr, 0, 0);
    ctx.clearRect(0, 0, vp.width, vp.height);

    // Paint edge-to-edge skylight backdrop
    renderFullBackdrop(ctx, vp.width, vp.height);

    // Transform into centered 1280x620 logical world
    ctx.translate(vp.offsetX, vp.offsetY);
    ctx.scale(vp.scale, vp.scale);

    // Strict back-to-front layer order so gameplay remains unobstructed
    renderBackgroundLayer(ctx);
    renderMiddleGroundLayer(ctx);
    renderGreenhouseLighting(ctx);
    renderHydroVessel(ctx);
    renderArchimedesMechanism(ctx);
    renderSpecimenPlaque(ctx);
    renderTutorialGuide(ctx);
    renderSafeZones(ctx);
    renderConservatoryPlatforms(ctx);
    renderMovingPlatforms(ctx);
    renderUnstableTiles(ctx);
    renderTemporaryBridges(ctx);
    renderIceObstaclesAndShards(ctx);
    renderInteractiveDoorsAndSwitches(ctx);
    renderPlayer(ctx);
    renderHiddenPassages(ctx);
    renderSporeClouds(ctx);
    renderFooterPrompt(ctx);
    renderForegroundLayer(ctx);
    renderVfxEffects(ctx);
    renderGrandRestorationOverlay(ctx);
    renderLevelCompletionOverlay(ctx);
    renderGameOverOverlay(ctx);
    renderTransitionOverlay(ctx);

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
      levelNameEl: document.getElementById('hud-level-name'),
      levelSelectEl: document.getElementById('hud-level-select'),
      levelMenuBtn: document.getElementById('btn-level-menu'),
      timerEl: document.getElementById('hud-timer'),
      timerLabelEl: document.getElementById('hud-timer-label'),
      timerPillEl: document.getElementById('hud-timer-pill'),
      waterEl: document.getElementById('hud-water'),
      targetEl: document.getElementById('hud-target'),
      targetBarEl: document.getElementById('hud-target-bar'),
      contamEl: document.getElementById('hud-contam'),
      contamBarEl: document.getElementById('hud-contam-bar'),
      contamPillEl: document.getElementById('hud-contam-pill'),
      scoreEl: document.getElementById('hud-score'),
      progressPillEl: document.getElementById('hud-progress-pill'),
      progressBarEl: document.getElementById('hud-progress-bar'),
      levelProgressEl: document.getElementById('hud-level-progress'),
      rotationPillEl: document.getElementById('hud-rotation-pill'),
      mechNameEl: document.getElementById('hud-mech-name'),
      mechAngleEl: document.getElementById('hud-mech-angle'),
      mechDirEl: document.getElementById('hud-mech-dir'),
      hazardPillEl: document.getElementById('hud-hazard-pill'),
      hazardBadgeEl: document.getElementById('hud-hazard-badge'),
      hazardTextEl: document.getElementById('hud-hazard-text'),
      startBtn: document.getElementById('btn-start'),
      pauseBtn: document.getElementById('btn-pause'),
      restartBtn: document.getElementById('btn-restart')
    };
    gameState.pauseEls = {
      pauseOverlay: document.getElementById('pause-overlay'),
      pauseLevelSubtitle: document.getElementById('pause-level-subtitle'),
      musicSlider: document.getElementById('slider-music-volume'),
      musicValue: document.getElementById('val-music-volume'),
      musicToggleBtn: document.getElementById('btn-toggle-music'),
      sfxSlider: document.getElementById('slider-sfx-volume'),
      sfxValue: document.getElementById('val-sfx-volume'),
      sfxToggleBtn: document.getElementById('btn-toggle-sfx'),
      resumeBtn: document.getElementById('btn-pause-resume'),
      restartBtn: document.getElementById('btn-pause-restart'),
      menuBtn: document.getElementById('btn-pause-menu')
    };
    gameState.menuEls = {
      mainMenuOverlay: document.getElementById('main-menu-overlay'),
      mainMenuProgress: document.getElementById('main-menu-progress'),
      mainPlayBtn: document.getElementById('btn-main-play'),
      mainLevelsBtn: document.getElementById('btn-main-levels'),
      levelSelectOverlay: document.getElementById('level-select-overlay'),
      levelMenuProgress: document.getElementById('level-menu-progress'),
      backMainMenuBtn: document.getElementById('btn-back-main-menu'),
      levelGrid: document.getElementById('level-grid'),
      previewCanvas: document.getElementById('level-preview-canvas'),
      previewStatusChip: document.getElementById('preview-status-chip'),
      previewCodeBadge: document.getElementById('preview-code-badge'),
      previewDifficulty: document.getElementById('preview-difficulty'),
      previewTitle: document.getElementById('preview-title'),
      previewSpecimen: document.getElementById('preview-specimen'),
      previewDescription: document.getElementById('preview-description'),
      previewTargets: document.getElementById('preview-targets'),
      previewHazards: document.getElementById('preview-hazards'),
      previewTimer: document.getElementById('preview-timer'),
      previewUnlockHint: document.getElementById('preview-unlock-hint'),
      menuPlayBtn: document.getElementById('btn-menu-play')
    };
    gameState.resultEls = {
      victoryOverlay: document.getElementById('victory-overlay'),
      victoryEyebrow: document.getElementById('victory-eyebrow'),
      victoryTitle: document.getElementById('victory-title'),
      victoryMessage: document.getElementById('victory-message'),
      victoryUnlockNotice: document.getElementById('victory-unlock-notice'),
      victoryStatTime: document.getElementById('victory-stat-time'),
      victoryStatDelivered: document.getElementById('victory-stat-delivered'),
      victoryStatScore: document.getElementById('victory-stat-score'),
      victoryStatCleared: document.getElementById('victory-stat-cleared'),
      victoryNextBtn: document.getElementById('btn-victory-next'),
      victoryRetryBtn: document.getElementById('btn-victory-retry'),
      victoryMenuBtn: document.getElementById('btn-victory-menu'),
      gameoverOverlay: document.getElementById('gameover-overlay'),
      gameoverEyebrow: document.getElementById('gameover-eyebrow'),
      gameoverTitle: document.getElementById('gameover-title'),
      gameoverMessage: document.getElementById('gameover-message'),
      gameoverStatTime: document.getElementById('gameover-stat-time'),
      gameoverStatDelivered: document.getElementById('gameover-stat-delivered'),
      gameoverStatContam: document.getElementById('gameover-stat-contam'),
      gameoverRetryBtn: document.getElementById('btn-gameover-retry'),
      gameoverMenuBtn: document.getElementById('btn-gameover-menu')
    };

    gameState.levels = createInitialLevels();
    gameState.completedLevelIds = [];
    gameState.spores = createSpores();
    gameState.initialized = true;
    gameState.screenMode = 'MAIN_MENU';
    gameState.menuPreviewLevelId = 1;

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
    pauseGame: pauseGame,
    resumeGame: resumeGame,
    togglePause: togglePause,
    restartGame: restartGame,
    retryLevel: retryCurrentLevel,
    setMusicVolume: setMusicVolume,
    setSfxVolume: setSfxVolume,
    toggleMusicMute: toggleMusicMute,
    toggleSfxMute: toggleSfxMute,
    failObjective: function (message) {
      triggerLoseCondition('OBJECTIVE_FAILED', message);
    },
    selectLevel: selectLevel,
    nextLevel: nextLevel,
    openMainMenu: openMainMenu,
    openLevelSelect: openLevelSelect,
    previewLevel: previewMenuLevel,
    playSelectedLevel: playSelectedMenuLevel,
    selectMechanism: selectMechanism,
    getStateSnapshot: function () {
      const level = gameState.levels[gameState.activeLevelIndex];
      return {
        initialized: gameState.initialized,
        phase: gameState.phase,
        isPaused: gameState.phase === 'PAUSED',
        screenMode: gameState.screenMode,
        menuPreviewLevelId: gameState.menuPreviewLevelId,
        level: level ? level.id : 1,
        levelTitle: level ? level.title : '',
        difficulty: level ? level.difficulty : 'Normal',
        audio: {
          unlocked: gameState.audio.unlocked,
          musicVolume: Math.round(gameState.audio.musicVolume * 100) / 100,
          sfxVolume: Math.round(gameState.audio.sfxVolume * 100) / 100,
          musicMuted: gameState.audio.musicMuted,
          sfxMuted: gameState.audio.sfxMuted,
          musicActive: Boolean(gameState.audio.musicTimerId !== null && !gameState.audio.musicMuted && gameState.audio.musicVolume > 0),
          lastSound: gameState.audio.lastSound,
          eventCounts: Object.assign({}, gameState.audio.eventCounts)
        },
        animationTime: Math.round(gameState.animationTime * 1000) / 1000,
        elapsedSeconds: Math.round(gameState.elapsedSeconds * 1000) / 1000,
        hudRotation: computeMechanismRotationTelemetry(),
        hudHazard: computeHazardTelemetry(),
        vfx: {
          transitionAlpha: Math.round(gameState.vfx.transitionAlpha * 100) / 100,
          interactionBursts: gameState.vfx.interactionBursts.length,
          celebrationParticles: gameState.vfx.celebrationParticles.length,
          defeatParticles: gameState.vfx.defeatParticles.length,
          activeSpores: gameState.spores.length,
          backdropCacheHits: gameState.vfx.backdropCacheHits
        },
        completedLevels: gameState.completedLevelIds.slice(),
        completedCount: gameState.levels.filter(function (l) { return l.completed; }).length,
        unlockedCount: gameState.levels.filter(function (l) { return l.unlocked; }).length,
        levels: gameState.levels.map(function (lvl) {
          return {
            id: lvl.id,
            code: lvl.code,
            title: lvl.title,
            specimen: lvl.specimen,
            difficulty: lvl.difficulty,
            unlocked: lvl.unlocked,
            completed: lvl.completed,
            hazardsSummary: lvl.hazardsSummary,
            previewDescription: lvl.previewDescription
          };
        }),
        isTutorial: Boolean(level && level.isTutorial),
        splitLanes: Boolean(level && level.splitLanes),
        aqueductMode: Boolean(level && level.aqueductMode),
        frozenMode: Boolean(level && level.frozenMode),
        hiddenMode: Boolean(level && level.hiddenMode),
        rootMode: Boolean(level && level.rootMode),
        grandMode: Boolean(level && level.grandMode),
        grandStage: gameState.grandStage,
        restorationActive: gameState.restorationActive,
        restorationProgress: Math.round(gameState.restorationProgress * 100) / 100,
        sequenceStep: gameState.sequenceStep,
        activatedMechanismsCount: gameState.mechanisms.filter(function (m) { return m.activated; }).length,
        denseGarden: Boolean(level && level.denseGarden),
        rotatingHazards: Boolean(level && level.rotatingHazards),
        timeLimit: gameState.timeLimit,
        remainingSeconds: gameState.timeLimit > 0
          ? Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds))
          : 0,
        timer: gameState.timeLimit > 0
          ? formatTimer(Math.max(0, Math.ceil(gameState.timeLimit - gameState.elapsedSeconds)))
          : formatTimer(gameState.elapsedSeconds),
        waterCount: gameState.waterCount,
        collectedWater: gameState.collectedWater,
        deliveredCount: gameState.deliveredCount,
        targetParcels: gameState.targetParcels,
        levelCompleted: gameState.levelCompleted,
        levelLost: gameState.levelLost,
        loseReason: gameState.loseReason,
        loseMessage: gameState.loseMessage,
        contamination: Math.round(gameState.contamination * 100) / 100,
        sporeCycleState: gameState.sporeCycleState,
        playerInSafeZone: gameState.playerInSafeZone,
        playerInSporeZone: gameState.playerInSporeZone,
        safeZones: getActiveSafeZones().map(function (sz) {
          return { id: sz.id, x: sz.x, y: sz.y, width: sz.width, height: sz.height };
        }),
        platformCount: getActiveBasePlatforms().length,
        rotatingMechanisms: gameState.rotatingMechanisms.map(function (rm) {
          return {
            id: rm.id,
            x: rm.x,
            y: rm.y,
            angle: Math.round(rm.angle * 1000) / 1000,
            isSluice: rm.isSluice,
            isOpen: rm.isOpen
          };
        }),
        sporeClouds: gameState.sporeClouds.map(function (c) {
          return {
            id: c.id,
            x: Math.round(c.x * 100) / 100,
            y: Math.round(c.y * 100) / 100,
            radius: c.radius,
            warning: c.warning,
            active: c.active
          };
        }),
        waterDeliveryState: gameState.waterDeliveryState,
        waterParcels: gameState.waterParcels.map(function (p) {
          return {
            id: p.id,
            state: p.state,
            x: Math.round(p.x * 100) / 100,
            y: Math.round(p.y * 100) / 100,
            radialPos: Math.round(p.radialPos * 100) / 100,
            liftHeight: Math.round(p.liftHeight * 100) / 100,
            attachedArmIndex: p.attachedArmIndex,
            targetPointId: p.targetPointId
          };
        }),
        solidCollisionsResolved: gameState.solidCollisionsResolved,
        liftFeedbackCount: gameState.liftFeedbacks.length,
        unstableTiles: gameState.unstableTiles.map(function (t) {
          return {
            id: t.id,
            x: t.x,
            y: t.y,
            width: t.width,
            state: t.state,
            collidable: t.collidable,
            countdown: Math.round(t.countdown * 1000) / 1000,
            regenTimer: Math.round(t.regenTimer * 1000) / 1000
          };
        }),
        tileDebrisCount: gameState.tileDebris.length,
        waterCollectionPoints: gameState.waterCollectionPoints.map(function (cp) {
          return {
            id: cp.id,
            label: cp.label,
            x: cp.x,
            y: cp.y,
            collectedCount: cp.collectedCount,
            targetCount: cp.targetCount
          };
        }),
        score: gameState.score,
        totalLevels: gameState.levels.length,
        playerState: gameState.player.state,
        playerOnIce: Boolean(gameState.player.onIce),
        playerVx: Math.round(gameState.player.vx * 100) / 100,
        playerPosition: {
          x: Math.round(gameState.player.x * 100) / 100,
          y: Math.round(gameState.player.y * 100) / 100
        },
        playerOnGround: gameState.player.onGround,
        playerBounds: getPlayerBounds(),
        iceObstacles: gameState.iceObstacles.map(function (o) {
          return { id: o.id, kind: o.kind, solid: o.solid, broken: o.broken };
        }),
        iceShardsCount: gameState.iceShards.length,
        movingPlatforms: gameState.movingPlatforms.map(function (mp) {
          return { id: mp.id, x: Math.round(mp.x * 100) / 100, y: Math.round(mp.y * 100) / 100, width: mp.width };
        }),
        hiddenPassages: gameState.hiddenPassages.map(function (hp) {
          return { id: hp.id, revealed: hp.revealed, mechId: hp.mechId };
        }),
        interactiveDoors: gameState.interactiveDoors.map(function (dr) {
          return { id: dr.id, open: dr.open, solid: dr.solid };
        }),
        hiddenSwitches: gameState.hiddenSwitches.map(function (sw) {
          return { id: sw.id, activated: sw.activated, doorId: sw.doorId, mechId: sw.mechId };
        }),
        mechanisms: gameState.mechanisms.map(function (m) {
          return {
            id: m.id,
            order: m.order,
            label: m.label,
            pivotX: m.pivotX,
            pivotY: m.pivotY,
            armRadius: m.armRadius,
            angleDegrees: Math.round((m.angle * 180) / Math.PI),
            selected: m.selected,
            unlocked: m.unlocked,
            activated: m.activated,
            hidden: Boolean(m.hidden),
            frozen: m.frozen,
            iceHealth: m.iceHealth,
            targetCpId: m.targetCpId
          };
        }),
        temporaryBridges: gameState.temporaryBridges.map(function (br) {
          return {
            id: br.id,
            state: br.state,
            collidable: br.collidable,
            timer: Math.round(br.timer * 100) / 100
          };
        }),
        brokenChannels: gameState.brokenChannels.map(function (ch) {
          return { id: ch.id, repaired: ch.repaired };
        }),
        mechanism: (function () {
          const sel = gameState.mechanisms.find(function (m) { return m.selected; }) || gameState.mechanism;
          return {
            id: sel.id,
            pivotX: sel.pivotX,
            pivotY: sel.pivotY,
            angle: Math.round(sel.angle * 1000) / 1000,
            targetAngle: Math.round(sel.targetAngle * 1000) / 1000,
            angleDegrees: Math.round((sel.angle * 180) / Math.PI),
            selected: sel.selected,
            isDragging: sel.isDragging,
            parcelAvailable: sel.parcelAvailable,
            intakeAligned: sel.intakeAligned,
            pourAligned: sel.pourAligned,
            armCount: sel.armCount,
            liftedCount: sel.liftedCount,
            containerFill: Math.round(sel.containerFill * 1000) / 1000
          };
        })()
      };
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initGame);
  } else {
    initGame();
  }
})();
