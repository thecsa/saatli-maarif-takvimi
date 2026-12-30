import { describe, expect, it, vi } from 'vitest';
import {
  calculateOfflineIzmirPrayerTimes,
  getIzmirPrayerTimes,
  getNextPrayer,
} from '../../src/core/prayerTimes';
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

function toMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

describe('hybrid İzmir Diyanet prayer times', () => {
  it('computes strictly ordered offline İzmir times close to official Diyanet tables', () => {
    const times = calculateOfflineIzmirPrayerTimes('2026-12-30');
    expect(times.source).toBe('astronomical');
    expect(times.sourceLabel).toBe('Astronomik Hesap · İzmir');

    expect(toMin(times.imsak)).toBeLessThan(toMin(times.gunes));
    expect(toMin(times.gunes)).toBeLessThan(toMin(times.ogle));
    expect(toMin(times.ogle)).toBeLessThan(toMin(times.ikindi));
    expect(toMin(times.ikindi)).toBeLessThan(toMin(times.aksam));
    expect(toMin(times.aksam)).toBeLessThan(toMin(times.yatsi));

    // Official Diyanet İzmir reference for 2026-12-30 (verified via ezanvakti/aladhan):
    // Imsak ~06:53, Gunes ~08:21, Ogle ~13:19, Ikindi ~15:45, Aksam ~18:06, Yatsi ~19:29
    expect(Math.abs(toMin(times.imsak) - toMin('06:53'))).toBeLessThanOrEqual(4);
    expect(Math.abs(toMin(times.gunes) - toMin('08:21'))).toBeLessThanOrEqual(4);
    expect(Math.abs(toMin(times.ogle) - toMin('13:19'))).toBeLessThanOrEqual(4);
    expect(Math.abs(toMin(times.ikindi) - toMin('15:45'))).toBeLessThanOrEqual(4);
    expect(Math.abs(toMin(times.aksam) - toMin('18:06'))).toBeLessThanOrEqual(4);
    expect(Math.abs(toMin(times.yatsi) - toMin('19:29'))).toBeLessThanOrEqual(4);
  });

  it('fetches Diyanet payload once, caches all days, and serves subsequent days from cache', async () => {
    const storage = createMemoryStorage();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [
        {
          MiladiTarihKisa: '30.12.2026',
          HicriTarihUzun: '21 Recep 1448',
          Imsak: '06:53',
          Gunes: '08:21',
          Ogle: '13:19',
          Ikindi: '15:45',
          Aksam: '18:06',
          Yatsi: '19:29',
        },
        {
          MiladiTarihKisa: '31.12.2026',
          HicriTarihUzun: '22 Recep 1448',
          Imsak: '06:53',
          Gunes: '08:21',
          Ogle: '13:19',
          Ikindi: '15:46',
          Aksam: '18:07',
          Yatsi: '19:30',
        },
      ],
    });

    const first = await getIzmirPrayerTimes('2026-12-30', {
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
    });
    expect(first.source).toBe('diyanet');
    expect(first.sourceLabel).toBe('Diyanet · İzmir');
    expect(first.imsak).toBe('06:53');
    expect(first.hijriFromDiyanet).toBe('21 Recep 1448');
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const second = await getIzmirPrayerTimes('2026-12-31', {
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
    });
    expect(second.source).toBe('diyanet');
    expect(second.ikindi).toBe('15:46');
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('gracefully falls back to offline astronomical times on network error, HTTP 500, or invalid JSON', async () => {
    const scenarios = [
      vi.fn().mockRejectedValue(new Error('offline')),
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }),
      vi.fn().mockResolvedValue({ ok: true, json: async () => ({ unexpected: true }) }),
    ];

    for (const fetchMock of scenarios) {
      const storage = createMemoryStorage();
      const result = await getIzmirPrayerTimes('2026-12-30', {
        fetchImpl: fetchMock as unknown as typeof fetch,
        storage,
      });
      expect(result.source).toBe('astronomical');
      expect(result.sourceLabel).toBe('Astronomik Hesap · İzmir');
      expect(toMin(result.imsak)).toBeLessThan(toMin(result.yatsi));
    }
  });

  it('computes the next prayer time and rolls over to tomorrow İmsak after Yatsı', () => {
    const times = calculateOfflineIzmirPrayerTimes('2026-12-30');
    const afternoon = getNextPrayer({ ...times, ogle: '13:19', ikindi: '15:45' }, '14:00');
    expect(afternoon.name).toBe('İkindi');
    expect(afternoon.time).toBe('15:45');
    expect(afternoon.minutesRemaining).toBe(105);
    expect(afternoon.isTomorrow).toBe(false);

    const lateNight = getNextPrayer({ ...times, imsak: '06:53', yatsi: '19:29' }, '22:00');
    expect(lateNight.name).toBe('İmsak');
    expect(lateNight.isTomorrow).toBe(true);
  });

  it('skips network fetch for older archived past dates outside the rolling Diyanet window', async () => {
    const storage = createMemoryStorage();
    const fetchMock = vi.fn();
    const result = await getIzmirPrayerTimes('2024-05-10', {
      fetchImpl: fetchMock as unknown as typeof fetch,
      storage,
      todayKey: '2026-12-30',
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.source).toBe('astronomical');
  });
});
