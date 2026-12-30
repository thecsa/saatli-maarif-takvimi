import { addDays, diffDays } from './date';
import type {
  ArchiveBackupPayload,
  ArchiveState,
  DateKey,
  StorageLike,
} from './types';

export const STORAGE_KEY = 'saatli-maarif:archive:v1';

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

function createDefaultState(today: DateKey): ArchiveState {
  return {
    version: 1,
    initializedDateKey: today,
    lastTornDateKey: null,
    tornDateKeys: [],
    savedDateKeys: [],
    notes: {},
    soundEnabled: true,
  };
}

function sanitizeDateList(input: unknown): DateKey[] {
  if (!Array.isArray(input)) return [];
  const unique = new Set<DateKey>();
  for (const item of input) {
    if (typeof item === 'string' && DATE_KEY_RE.test(item)) {
      unique.add(item);
    }
  }
  return Array.from(unique).sort();
}

function sanitizeNotes(input: unknown): Record<DateKey, string> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const result: Record<DateKey, string> = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    if (DATE_KEY_RE.test(k) && typeof v === 'string' && v.trim().length > 0) {
      result[k] = v.trim();
    }
  }
  return result;
}

function normalizeState(raw: unknown, fallbackToday: DateKey): ArchiveState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1) return null;

  const initializedDateKey =
    typeof obj.initializedDateKey === 'string' && DATE_KEY_RE.test(obj.initializedDateKey)
      ? obj.initializedDateKey
      : fallbackToday;

  const lastTornDateKey =
    typeof obj.lastTornDateKey === 'string' && DATE_KEY_RE.test(obj.lastTornDateKey)
      ? obj.lastTornDateKey
      : null;

  return {
    version: 1,
    initializedDateKey,
    lastTornDateKey,
    tornDateKeys: sanitizeDateList(obj.tornDateKeys),
    savedDateKeys: sanitizeDateList(obj.savedDateKeys),
    notes: sanitizeNotes(obj.notes),
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
  };
}

export function loadArchiveState(storage: StorageLike, today: DateKey): ArchiveState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState(today);
    const parsed = JSON.parse(raw) as unknown;
    return normalizeState(parsed, today) ?? createDefaultState(today);
  } catch {
    return createDefaultState(today);
  }
}

export function saveArchiveState(storage: StorageLike, state: ArchiveState): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully.
  }
}

export function getPendingUntornDates(state: ArchiveState, today: DateKey): DateKey[] {
  const start = state.initializedDateKey;
  if (start >= today) return [];

  const totalGap = diffDays(start, today);
  // Safety cap for multi-year gaps so UI never locks up.
  const cappedStart = totalGap > 366 ? addDays(today, -366) : start;
  const tornSet = new Set(state.tornDateKeys);
  const pending: DateKey[] = [];

  let cursor = cappedStart;
  while (cursor < today) {
    if (!tornSet.has(cursor)) {
      pending.push(cursor);
    }
    cursor = addDays(cursor, 1);
  }
  return pending;
}

export function getActiveWallDate(state: ArchiveState, today: DateKey): DateKey {
  const pending = getPendingUntornDates(state, today);
  return pending.length > 0 ? pending[0] : today;
}

export function isTodayTorn(state: ArchiveState, today: DateKey): boolean {
  return state.tornDateKeys.includes(today);
}

export function tearLeaf(state: ArchiveState, dateKey: DateKey): ArchiveState {
  const torn = new Set(state.tornDateKeys);
  torn.add(dateKey);
  const sorted = Array.from(torn).sort();
  const nextLast =
    state.lastTornDateKey === null || dateKey > state.lastTornDateKey
      ? dateKey
      : state.lastTornDateKey;

  return {
    ...state,
    lastTornDateKey: nextLast,
    tornDateKeys: sorted,
  };
}

export function tearUpToToday(state: ArchiveState, today: DateKey): ArchiveState {
  const pending = getPendingUntornDates(state, today);
  if (pending.length === 0) return state;

  const torn = new Set(state.tornDateKeys);
  for (const key of pending) {
    torn.add(key);
  }
  const sorted = Array.from(torn).sort();
  const lastPending = pending[pending.length - 1];
  const nextLast =
    state.lastTornDateKey === null || lastPending > state.lastTornDateKey
      ? lastPending
      : state.lastTornDateKey;

  return {
    ...state,
    lastTornDateKey: nextLast,
    tornDateKeys: sorted,
  };
}

export function toggleSavedLeaf(state: ArchiveState, dateKey: DateKey): ArchiveState {
  const saved = new Set(state.savedDateKeys);
  if (saved.has(dateKey)) {
    saved.delete(dateKey);
  } else {
    saved.add(dateKey);
  }
  return {
    ...state,
    savedDateKeys: Array.from(saved).sort(),
  };
}

export function setLeafNote(
  state: ArchiveState,
  dateKey: DateKey,
  text: string,
): ArchiveState {
  const trimmed = text.trim();
  const nextNotes = { ...state.notes };
  if (trimmed.length === 0) {
    delete nextNotes[dateKey];
  } else {
    nextNotes[dateKey] = trimmed;
  }
  return {
    ...state,
    notes: nextNotes,
  };
}

export function setSoundEnabled(state: ArchiveState, enabled: boolean): ArchiveState {
  return {
    ...state,
    soundEnabled: enabled,
  };
}

export function exportArchiveBackup(state: ArchiveState): string {
  const payload: ArchiveBackupPayload = {
    app: 'saatli-maarif-takvimi',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function importArchiveBackup(
  currentState: ArchiveState,
  rawJson: string,
): { ok: true; state: ArchiveState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {
        ok: false,
        error: 'Seçilen yedek dosyası geçerli bir Saatli Maarif Takvimi yedeği değil.',
      };
    }

    const obj = parsed as Record<string, unknown>;
    if (obj.app !== 'saatli-maarif-takvimi' || obj.version !== 1 || !obj.state) {
      return {
        ok: false,
        error: 'Yedek dosyası biçimi tanınamadı. Lütfen bu uygulamadan alınmış bir yedek seçin.',
      };
    }

    const normalized = normalizeState(obj.state, currentState.initializedDateKey);
    if (!normalized) {
      return {
        ok: false,
        error: 'Yedek dosyası içindeki arşiv verisi okunamadı.',
      };
    }

    return { ok: true, state: normalized };
  } catch {
    return {
      ok: false,
      error: 'Yedek dosyası bozuk görünüyor (geçersiz JSON biçimi).',
    };
  }
}
