import { describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  exportArchiveBackup,
  getActiveWallDate,
  getPendingUntornDates,
  importArchiveBackup,
  isTodayTorn,
  loadArchiveState,
  saveArchiveState,
  setLeafNote,
  setSoundEnabled,
  tearLeaf,
  tearUpToToday,
  toggleSavedLeaf,
} from '../../src/core/archiveStore';
import type { StorageLike } from '../../src/core/types';

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>();
  return {
    getItem: (k) => map.get(k) ?? null,
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
  };
}

describe('archive store and tear-off ritual', () => {
  it('starts on today on first launch', () => {
    const storage = createMemoryStorage();
    const state = loadArchiveState(storage, '2026-12-30');
    expect(state.initializedDateKey).toBe('2026-12-30');
    expect(getPendingUntornDates(state, '2026-12-30')).toEqual([]);
    expect(getActiveWallDate(state, '2026-12-30')).toBe('2026-12-30');
    expect(isTodayTorn(state, '2026-12-30')).toBe(false);
    expect(state.soundEnabled).toBe(true);
  });

  it('shows un-torn previous leaves in order and advances when torn one by one or in bulk', () => {
    const storage = createMemoryStorage();
    const initial = loadArchiveState(storage, '2026-12-28');
    saveArchiveState(storage, initial);

    const loaded = loadArchiveState(storage, '2026-12-30');
    expect(getPendingUntornDates(loaded, '2026-12-30')).toEqual(['2026-12-28', '2026-12-29']);
    expect(getActiveWallDate(loaded, '2026-12-30')).toBe('2026-12-28');

    const afterOne = tearLeaf(loaded, '2026-12-28');
    expect(afterOne.tornDateKeys).toContain('2026-12-28');
    expect(getActiveWallDate(afterOne, '2026-12-30')).toBe('2026-12-29');

    const afterCatchUp = tearUpToToday(loaded, '2026-12-30');
    expect(afterCatchUp.tornDateKeys).toEqual(['2026-12-28', '2026-12-29']);
    expect(getActiveWallDate(afterCatchUp, '2026-12-30')).toBe('2026-12-30');
    expect(getPendingUntornDates(afterCatchUp, '2026-12-30')).toEqual([]);
  });

  it('allows tearing today leaf and records it in tornDateKeys', () => {
    const storage = createMemoryStorage();
    const state = loadArchiveState(storage, '2026-12-30');
    const torn = tearLeaf(state, '2026-12-30');
    expect(isTodayTorn(torn, '2026-12-30')).toBe(true);
    expect(torn.tornDateKeys).toContain('2026-12-30');
  });

  it('manages saved leaves, pencil notes (trimming empties), and sound toggle', () => {
    const storage = createMemoryStorage();
    let state = loadArchiveState(storage, '2026-12-30');

    state = toggleSavedLeaf(state, '2026-12-30');
    expect(state.savedDateKeys).toEqual(['2026-12-30']);
    state = toggleSavedLeaf(state, '2026-12-30');
    expect(state.savedDateKeys).toEqual([]);

    state = setLeafNote(state, '2026-12-30', '  Akşam dışarı çıkıp aya baktık!  ');
    expect(state.notes['2026-12-30']).toBe('Akşam dışarı çıkıp aya baktık!');
    state = setLeafNote(state, '2026-12-30', '   ');
    expect(state.notes['2026-12-30']).toBeUndefined();

    state = setSoundEnabled(state, false);
    expect(state.soundEnabled).toBe(false);
  });

  it('recovers cleanly from corrupted localStorage JSON', () => {
    const storage = createMemoryStorage();
    storage.setItem(STORAGE_KEY, '{corrupted json');
    const state = loadArchiveState(storage, '2026-12-30');
    expect(state.initializedDateKey).toBe('2026-12-30');
    expect(state.tornDateKeys).toEqual([]);
  });

  it('round-trips JSON backup export/import and rejects malformed backups without mutating state', () => {
    const storage = createMemoryStorage();
    let state = loadArchiveState(storage, '2026-12-29');
    state = tearLeaf(state, '2026-12-29');
    state = toggleSavedLeaf(state, '2026-12-29');
    state = setLeafNote(state, '2026-12-29', 'Hünkar beğendi yaptık, harika oldu.');

    const json = exportArchiveBackup(state);
    const fresh = loadArchiveState(storage, '2026-12-30');
    const imported = importArchiveBackup(fresh, json);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.tornDateKeys).toEqual(['2026-12-29']);
      expect(imported.state.savedDateKeys).toEqual(['2026-12-29']);
      expect(imported.state.notes['2026-12-29']).toBe('Hünkar beğendi yaptık, harika oldu.');
    }

    const bad = importArchiveBackup(state, '{"app":"wrong"}');
    expect(bad.ok).toBe(false);
    if (!bad.ok) {
      expect(bad.error.length).toBeGreaterThan(10);
    }
  });
});
