import type { CalendarDates, DateKey, MonthDayKey } from './types';

export const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const;

export const TURKISH_WEEKDAYS = [
  'Pazar',
  'Pazartesi',
  'Salı',
  'Çarşamba',
  'Perşembe',
  'Cuma',
  'Cumartesi',
] as const;

export const RUMI_MONTHS = [
  'Kanunusani',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Teşrinievvel',
  'Teşrinisani',
  'Kanunuevvel',
] as const;

export const HIJRI_MONTHS_TR = [
  'Muharrem',
  'Safer',
  'Rebiülevvel',
  'Rebiülahir',
  'Cemaziyelevvel',
  'Cemaziyelahir',
  'Recep',
  'Şaban',
  'Ramazan',
  'Şevval',
  'Zilkade',
  'Zilhicce',
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function getLocalTodayDateKey(now: Date = new Date()): DateKey {
  return toDateKey(now);
}

export function isValidDateKey(key: unknown): key is DateKey {
  if (typeof key !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return (
    d.getUTCFullYear() === year &&
    d.getUTCMonth() + 1 === month &&
    d.getUTCDate() === day
  );
}

export function parseDateKey(key: DateKey): { year: number; month: number; day: number } {
  if (!isValidDateKey(key)) {
    throw new Error(`Geçersiz tarih anahtarı: ${key}`);
  }
  const [y, m, d] = key.split('-').map(Number);
  return { year: y, month: m, day: d };
}

export function toMonthDayKey(key: DateKey): MonthDayKey {
  const { month, day } = parseDateKey(key);
  return `${pad2(month)}-${pad2(day)}`;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function addDays(key: DateKey, delta: number): DateKey {
  const { year, month, day } = parseDateKey(key);
  const utc = Date.UTC(year, month - 1, day + delta);
  const d = new Date(utc);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
}

export function diffDays(from: DateKey, to: DateKey): number {
  const a = parseDateKey(from);
  const b = parseDateKey(to);
  const utcA = Date.UTC(a.year, a.month - 1, a.day);
  const utcB = Date.UTC(b.year, b.month - 1, b.day);
  return Math.round((utcB - utcA) / 86_400_000);
}

export function isFutureDate(target: DateKey, today: DateKey): boolean {
  return target > today;
}

function computeRumiDate(dateKey: DateKey): CalendarDates['rumi'] {
  // Rumi year starts on 1 Mart (14 Mart Gregorian): Mar-Dec = jy - 584, Jan-Feb = jy - 585.
  const julianKey = addDays(dateKey, -13);
  const { year: jy, month: jm, day: jd } = parseDateKey(julianKey);
  const rumiYear = jm >= 3 ? jy - 584 : jy - 585;
  const monthName = RUMI_MONTHS[jm - 1];
  return {
    day: jd,
    monthName,
    year: rumiYear,
    formatted: `${jd} ${monthName} ${rumiYear}`,
  };
}

function parseDiyanetHijri(raw: string): CalendarDates['hijri'] | null {
  const trimmed = raw.trim();
  const match = /^(\d{1,2})\s+(.+?)\s+(\d{4})$/.exec(trimmed);
  if (!match) return null;
  return {
    day: Number(match[1]),
    monthName: match[2],
    year: Number(match[3]),
    formatted: `${Number(match[1])} ${match[2]} ${match[3]}`,
    isFromDiyanet: true,
  };
}

function computeOfflineHijri(year: number, month: number, day: number): CalendarDates['hijri'] {
  // Use Intl Umm al-Qura calendar for accurate offline lunar conversion (with noon UTC to avoid zone edge drift).
  try {
    const sample = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      timeZone: 'UTC',
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
    }).formatToParts(sample);

    const hDay = Number(parts.find((p) => p.type === 'day')?.value);
    const hMonth = Number(parts.find((p) => p.type === 'month')?.value);
    const hYear = Number(parts.find((p) => p.type === 'year')?.value);

    if (
      Number.isInteger(hDay) &&
      Number.isInteger(hMonth) &&
      hMonth >= 1 &&
      hMonth <= 12 &&
      Number.isInteger(hYear)
    ) {
      const monthName = HIJRI_MONTHS_TR[hMonth - 1];
      return {
        day: hDay,
        monthName,
        year: hYear,
        formatted: `${hDay} ${monthName} ${hYear}`,
        isFromDiyanet: false,
      };
    }
  } catch {
    // Fallback below if runtime lacks islamic-umalqura locale data.
  }

  // Kuwaity tabular Hijri approximation fallback
  const jd =
    Math.floor((1461 * (year + 4800 + Math.floor((month - 14) / 12))) / 4) +
    Math.floor((367 * (month - 2 - 12 * Math.floor((month - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((year + 4900 + Math.floor((month - 14) / 12)) / 100)) / 4) +
    day -
    32075;
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l3) / 709);
  const hDay = l3 - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  const monthName = HIJRI_MONTHS_TR[Math.max(0, Math.min(11, hMonth - 1))];
  return {
    day: hDay,
    monthName,
    year: hYear,
    formatted: `${hDay} ${monthName} ${hYear}`,
    isFromDiyanet: false,
  };
}

export function getCalendarDates(dateKey: DateKey, hijriOverride?: string): CalendarDates {
  const { year, month, day } = parseDateKey(dateKey);
  const utc = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dow = utc.getUTCDay();
  const monthName = TURKISH_MONTHS[month - 1];
  const dayOfWeekName = TURKISH_WEEKDAYS[dow];
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const startOfYear = `${year}-01-01`;
  const dayOfYear = diffDays(startOfYear, dateKey) + 1;
  const daysRemaining = daysInYear - dayOfYear;

  const parsedOverride = hijriOverride ? parseDiyanetHijri(hijriOverride) : null;
  const hijri = parsedOverride ?? computeOfflineHijri(year, month, day);

  return {
    dateKey,
    monthDayKey: toMonthDayKey(dateKey),
    year,
    month,
    day,
    monthName,
    dayOfWeekName,
    gregorianLong: `${day} ${monthName} ${year}, ${dayOfWeekName}`,
    dayOfYear,
    daysInYear,
    daysRemaining,
    isWeekend: dow === 0 || dow === 6,
    rumi: computeRumiDate(dateKey),
    hijri,
  };
}
