import { CalculationMethod, Coordinates, Madhab, PrayerTimes } from 'adhan';
import { IZMIR_COORDS } from './astronomy';
import { diffDays, parseDateKey } from './date';
import type {
  DateKey,
  IzmirPrayerTimes,
  NextPrayerInfo,
  PrayerName,
  StorageLike,
} from './types';

export const IZMIR_DIYANET_ID = '9560';
const DIYANET_CACHE_KEY = 'saatli-maarif:diyanet-izmir:v1';
const DIYANET_API_URL = `https://ezanvakti.emushaf.net/vakitler/${IZMIR_DIYANET_ID}`;

interface EzanVaktiEntry {
  MiladiTarihKisa?: string;
  HicriTarihUzun?: string;
  Imsak?: string;
  Gunes?: string;
  Ogle?: string;
  Ikindi?: string;
  Aksam?: string;
  Yatsi?: string;
}

type PrayerCacheMap = Record<DateKey, IzmirPrayerTimes>;

function formatDateInTrt(d: Date): string {
  const shifted = new Date(d.getTime() + IZMIR_COORDS.utcOffsetHours * 3_600_000);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function calculateOfflineIzmirPrayerTimes(dateKey: DateKey): IzmirPrayerTimes {
  const { year, month, day } = parseDateKey(dateKey);
  const coordinates = new Coordinates(IZMIR_COORDS.latitude, IZMIR_COORDS.longitude);
  const params = CalculationMethod.Turkey();
  // Diyanet uses standard (Shafi'i 1x shadow) for Asr.
  params.madhab = Madhab.Shafi;

  // Use noon UTC so local date matches regardless of runner system timezone.
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const pt = new PrayerTimes(coordinates, dateObj, params);

  return {
    dateKey,
    imsak: formatDateInTrt(pt.fajr),
    gunes: formatDateInTrt(pt.sunrise),
    ogle: formatDateInTrt(pt.dhuhr),
    ikindi: formatDateInTrt(pt.asr),
    aksam: formatDateInTrt(pt.maghrib),
    yatsi: formatDateInTrt(pt.isha),
    source: 'astronomical',
    sourceLabel: 'Astronomik Hesap · İzmir',
  };
}

function parseDiyanetDateToKey(raw: string): DateKey | null {
  const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(raw.trim());
  if (!match) return null;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

function isValidHHMM(value: unknown): value is string {
  return typeof value === 'string' && /^\d{2}:\d{2}$/.test(value.trim());
}

function readCache(storage: StorageLike | undefined): PrayerCacheMap {
  if (!storage) return {};
  try {
    const raw = storage.getItem(DIYANET_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as PrayerCacheMap;
  } catch {
    return {};
  }
}

function writeCache(storage: StorageLike | undefined, cache: PrayerCacheMap): void {
  if (!storage) return;
  try {
    storage.setItem(DIYANET_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}

export function getCachedIzmirPrayerTimes(
  dateKey: DateKey,
  storage?: StorageLike,
): IzmirPrayerTimes | null {
  const cache = readCache(storage);
  const entry = cache[dateKey];
  if (entry && entry.source === 'diyanet') return entry;
  return null;
}

export async function getIzmirPrayerTimes(
  dateKey: DateKey,
  deps?: {
    fetchImpl?: typeof fetch;
    storage?: StorageLike;
    timeoutMs?: number;
    todayKey?: DateKey;
  },
): Promise<IzmirPrayerTimes> {
  const storage = deps?.storage ?? (typeof localStorage !== 'undefined' ? localStorage : undefined);
  const cached = getCachedIzmirPrayerTimes(dateKey, storage);
  if (cached) return cached;

  // ezanvakti serves a rolling ~30-day forward window; skip network fetch for older past dates.
  if (deps?.todayKey && diffDays(dateKey, deps.todayKey) > 2) {
    return calculateOfflineIzmirPrayerTimes(dateKey);
  }

  const fetchImpl = deps?.fetchImpl ?? (typeof fetch !== 'undefined' ? fetch : undefined);
  if (!fetchImpl) {
    return calculateOfflineIzmirPrayerTimes(dateKey);
  }

  const controller = new AbortController();
  const timeoutMs = deps?.timeoutMs ?? 4500;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetchImpl(DIYANET_API_URL, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      return calculateOfflineIzmirPrayerTimes(dateKey);
    }

    const payload = (await res.json()) as unknown;
    if (!Array.isArray(payload)) {
      return calculateOfflineIzmirPrayerTimes(dateKey);
    }

    const cache = readCache(storage);
    let updated = false;

    for (const item of payload as EzanVaktiEntry[]) {
      if (!item || typeof item.MiladiTarihKisa !== 'string') continue;
      const key = parseDiyanetDateToKey(item.MiladiTarihKisa);
      if (!key) continue;
      if (
        !isValidHHMM(item.Imsak) ||
        !isValidHHMM(item.Gunes) ||
        !isValidHHMM(item.Ogle) ||
        !isValidHHMM(item.Ikindi) ||
        !isValidHHMM(item.Aksam) ||
        !isValidHHMM(item.Yatsi)
      ) {
        continue;
      }

      cache[key] = {
        dateKey: key,
        imsak: item.Imsak.trim(),
        gunes: item.Gunes.trim(),
        ogle: item.Ogle.trim(),
        ikindi: item.Ikindi.trim(),
        aksam: item.Aksam.trim(),
        yatsi: item.Yatsi.trim(),
        source: 'diyanet',
        sourceLabel: 'Diyanet · İzmir',
        hijriFromDiyanet:
          typeof item.HicriTarihUzun === 'string' && item.HicriTarihUzun.trim()
            ? item.HicriTarihUzun.trim()
            : undefined,
      };
      updated = true;
    }

    if (updated) {
      writeCache(storage, cache);
    }

    return cache[dateKey] ?? calculateOfflineIzmirPrayerTimes(dateKey);
  } catch {
    return calculateOfflineIzmirPrayerTimes(dateKey);
  } finally {
    clearTimeout(timer);
  }
}

function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

function formatRemaining(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} saat`;
  return `${h} saat ${m} dk`;
}

export function getNextPrayer(prayerTimes: IzmirPrayerTimes, nowHHMM: string): NextPrayerInfo {
  const nowMin = hhmmToMinutes(nowHHMM);
  const list: Array<{ name: PrayerName; time: string }> = [
    { name: 'İmsak', time: prayerTimes.imsak },
    { name: 'Güneş', time: prayerTimes.gunes },
    { name: 'Öğle', time: prayerTimes.ogle },
    { name: 'İkindi', time: prayerTimes.ikindi },
    { name: 'Akşam', time: prayerTimes.aksam },
    { name: 'Yatsı', time: prayerTimes.yatsi },
  ];

  for (const item of list) {
    const tMin = hhmmToMinutes(item.time);
    if (tMin > nowMin) {
      const diff = tMin - nowMin;
      return {
        name: item.name,
        time: item.time,
        minutesRemaining: diff,
        remainingLabel: formatRemaining(diff),
        isTomorrow: false,
      };
    }
  }

  const imsakMin = hhmmToMinutes(prayerTimes.imsak);
  const wrapDiff = 24 * 60 - nowMin + imsakMin;
  return {
    name: 'İmsak',
    time: prayerTimes.imsak,
    minutesRemaining: wrapDiff,
    remainingLabel: formatRemaining(wrapDiff),
    isTomorrow: true,
  };
}
