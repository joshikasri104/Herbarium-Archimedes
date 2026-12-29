export interface ChamberRecord {
  completed: boolean;
  bestTimeSec: number | null;
  madePar: boolean;
  zeroFalls: boolean;
}

export type ProgressMap = Record<number, ChamberRecord>;

const STORAGE_KEY = 'herbarium_archimedes_progress_v1';

export function loadProgress(): ProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as ProgressMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: ProgressMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage errors in private/restricted browsers.
  }
}

export function recordChamberCompletion(
  progress: ProgressMap,
  chamberIndex: number,
  elapsedSec: number,
  parTimeSec: number,
  falls: number,
): ProgressMap {
  const prev = progress[chamberIndex];
  const bestTime =
    prev?.bestTimeSec === null || prev?.bestTimeSec === undefined
      ? elapsedSec
      : Math.min(prev.bestTimeSec, elapsedSec);

  const next: ProgressMap = {
    ...progress,
    [chamberIndex]: {
      completed: true,
      bestTimeSec: bestTime,
      madePar: Boolean(prev?.madePar || elapsedSec <= parTimeSec),
      zeroFalls: Boolean(prev?.zeroFalls || falls === 0),
    },
  };
  saveProgress(next);
  return next;
}

export function clearProgress(): ProgressMap {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
  return {};
}
