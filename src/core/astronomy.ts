import {
  AstroTime,
  Body,
  Illumination,
  MoonPhase,
  Observer,
  SearchRiseSet,
} from 'astronomy-engine';
import { addDays, parseDateKey, toDateKey } from './date';
import type { DateKey, IzmirAstronomy, MoonPhaseKey } from './types';

export const IZMIR_COORDS = {
  latitude: 38.4237,
  longitude: 27.1428,
  elevationMeters: 25,
  utcOffsetHours: 3,
  timeZone: 'Europe/Istanbul',
} as const;

const IZMIR_OBSERVER = new Observer(
  IZMIR_COORDS.latitude,
  IZMIR_COORDS.longitude,
  IZMIR_COORDS.elevationMeters,
);

const SYNODIC_MONTH_DAYS = 29.530588853;

function trtDateParts(utcDate: Date): { dateKey: DateKey; hour: number; minute: number } {
  const shifted = new Date(utcDate.getTime() + IZMIR_COORDS.utcOffsetHours * 3_600_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return {
    dateKey: `${y}-${m}-${d}`,
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
  };
}

function formatTrtHHMM(utcDate: Date): string {
  const { hour, minute } = trtDateParts(utcDate);
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function trtStartOfDayUtc(dateKey: DateKey): Date {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(Date.UTC(year, month - 1, day, -IZMIR_COORDS.utcOffsetHours, 0, 0));
}

function trtMomentUtc(dateKey: DateKey, hour: number, minute: number): Date {
  const { year, month, day } = parseDateKey(dateKey);
  return new Date(
    Date.UTC(year, month - 1, day, hour - IZMIR_COORDS.utcOffsetHours, minute, 0),
  );
}

function findEventOnLocalDay(
  body: Body,
  direction: 1 | -1,
  dateKey: DateKey,
): Date | null {
  const start = trtStartOfDayUtc(dateKey);
  const result = SearchRiseSet(body, IZMIR_OBSERVER, direction, new AstroTime(start), 1.0);
  if (!result) return null;
  const candidate = result.date;
  if (trtDateParts(candidate).dateKey !== dateKey) {
    // Safety fallback: ensure we did not barely wrap past midnight
    return null;
  }
  return candidate;
}

function computeDayLengthMinutes(dateKey: DateKey): {
  sunriseDate: Date | null;
  sunsetDate: Date | null;
  minutes: number;
} {
  const sunriseDate = findEventOnLocalDay(Body.Sun, 1, dateKey);
  const sunsetDate = findEventOnLocalDay(Body.Sun, -1, dateKey);
  if (!sunriseDate || !sunsetDate) {
    return { sunriseDate, sunsetDate, minutes: 0 };
  }
  const minutes = Math.round((sunsetDate.getTime() - sunriseDate.getTime()) / 60_000);
  return { sunriseDate, sunsetDate, minutes };
}

function formatDurationTurkish(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  return `${hours} saat ${mins} dakika`;
}

function formatDayLengthDelta(deltaMinutes: number): string {
  if (deltaMinutes === 0) return 'Dünle aynı';
  const abs = Math.abs(deltaMinutes);
  return deltaMinutes > 0
    ? `Dünden ${abs} dakika uzun`
    : `Dünden ${abs} dakika kısa`;
}

export function getMoonPhaseInfo(phaseAngleDeg: number): {
  key: MoonPhaseKey;
  label: string;
} {
  const deg = ((phaseAngleDeg % 360) + 360) % 360;
  if (deg < 22.5 || deg >= 337.5) {
    return { key: 'new-moon', label: 'Yeni Ay' };
  }
  if (deg < 67.5) {
    return { key: 'waxing-crescent', label: 'Büyüyen Hilal' };
  }
  if (deg < 112.5) {
    return { key: 'first-quarter', label: 'İlk Dördün (Yarım Ay)' };
  }
  if (deg < 157.5) {
    return { key: 'waxing-gibbous', label: 'Büyüyen Şişkin Ay' };
  }
  if (deg < 202.5) {
    return { key: 'full-moon', label: 'Dolunay' };
  }
  if (deg < 247.5) {
    return { key: 'waning-gibbous', label: 'Küçülen Şişkin Ay' };
  }
  if (deg < 292.5) {
    return { key: 'last-quarter', label: 'Son Dördün (Yarım Ay)' };
  }
  return { key: 'waning-crescent', label: 'Küçülen Hilal' };
}

export function computeIzmirAstronomy(
  dateKey: DateKey,
  options?: { hour?: number; minute?: number; isLive?: boolean },
): IzmirAstronomy {
  const hour = options?.hour ?? 21;
  const minute = options?.minute ?? 0;
  const isLive = options?.isLive ?? false;

  const todaySun = computeDayLengthMinutes(dateKey);
  const yesterdaySun = computeDayLengthMinutes(addDays(dateKey, -1));
  const deltaMinutes = todaySun.minutes - yesterdaySun.minutes;

  const refDate = trtMomentUtc(dateKey, hour, minute);
  const refTime = new AstroTime(refDate);
  const rawPhaseDeg = MoonPhase(refTime);
  const phaseAngleDeg = ((rawPhaseDeg % 360) + 360) % 360;
  const illum = Illumination(Body.Moon, refTime);
  const moonIlluminationPercent = Math.max(
    0,
    Math.min(100, Math.round(illum.phase_fraction * 100)),
  );
  const phaseInfo = getMoonPhaseInfo(phaseAngleDeg);
  const moonAgeDays = Number(((phaseAngleDeg / 360) * SYNODIC_MONTH_DAYS).toFixed(1));

  const moonRiseDate = findEventOnLocalDay(Body.Moon, 1, dateKey);
  const moonSetDate = findEventOnLocalDay(Body.Moon, -1, dateKey);

  const moonRise = moonRiseDate ? formatTrtHHMM(moonRiseDate) : null;
  const moonSet = moonSetDate ? formatTrtHHMM(moonSetDate) : null;

  return {
    dateKey: toDateKey(new Date(parseDateKey(dateKey).year, parseDateKey(dateKey).month - 1, parseDateKey(dateKey).day)),
    sunrise: todaySun.sunriseDate ? formatTrtHHMM(todaySun.sunriseDate) : null,
    sunset: todaySun.sunsetDate ? formatTrtHHMM(todaySun.sunsetDate) : null,
    dayLengthMinutes: todaySun.minutes,
    dayLengthFormatted: formatDurationTurkish(todaySun.minutes),
    dayLengthDeltaMinutes: deltaMinutes,
    dayLengthDeltaLabel: formatDayLengthDelta(deltaMinutes),
    moonPhaseKey: phaseInfo.key,
    moonPhaseLabel: phaseInfo.label,
    moonPhaseAngleDeg: Number(phaseAngleDeg.toFixed(1)),
    moonIlluminationPercent,
    moonRise,
    moonRiseLabel: moonRise ?? 'Bugün doğmuyor',
    moonSet,
    moonSetLabel: moonSet ?? 'Bugün batmıyor',
    moonAgeDays,
    referenceTimeLabel: isLive
      ? 'Anlık İzmir gökyüzü'
      : `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} İzmir gökyüzü`,
    isLiveReference: isLive,
  };
}

/**
 * Generates an SVG path for the lit lunar disc oriented for the Northern Hemisphere (İzmir).
 * Centered at (r, r) inside a (2r x 2r) viewBox.
 */
export function computeMoonSvgPath(
  phaseAngleDeg: number,
  radius = 40,
): { litPath: string; isFull: boolean; isNew: boolean } {
  const deg = ((phaseAngleDeg % 360) + 360) % 360;
  if (deg <= 2 || deg >= 358) {
    return { litPath: '', isFull: false, isNew: true };
  }
  if (deg >= 178 && deg <= 182) {
    return {
      litPath: `M ${radius} 0 A ${radius} ${radius} 0 1 1 ${radius} ${2 * radius} A ${radius} ${radius} 0 1 1 ${radius} 0 Z`,
      isFull: true,
      isNew: false,
    };
  }

  const rad = (deg * Math.PI) / 180;
  const rx = Number((Math.abs(Math.cos(rad)) * radius).toFixed(3));
  const topY = 0;
  const bottomY = 2 * radius;
  const cx = radius;

  const isWaxing = deg < 180;
  const outerSweep = isWaxing ? 1 : 0; // Right limb when waxing, left limb when waning
  // Return arc along terminator from bottom back to top
  let termSweep: number;
  if (isWaxing) {
    termSweep = deg < 90 ? 0 : 1; // Crescent curves right, gibbous curves left
  } else {
    termSweep = deg < 270 ? 0 : 1; // Gibbous curves right, crescent curves left
  }

  const litPath =
    `M ${cx} ${topY} ` +
    `A ${radius} ${radius} 0 0 ${outerSweep} ${cx} ${bottomY} ` +
    `A ${rx} ${radius} 0 0 ${termSweep} ${cx} ${topY} Z`;

  return { litPath, isFull: false, isNew: false };
}
