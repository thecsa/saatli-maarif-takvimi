/** Local calendar date key in YYYY-MM-DD format. */
export type DateKey = string;

/** Recurring day-of-year key in MM-DD format (01-01 through 12-31, including 02-29). */
export type MonthDayKey = string;

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem?(key: string): void;
}

export interface CalendarDates {
  dateKey: DateKey;
  monthDayKey: MonthDayKey;
  year: number;
  month: number; // 1-12
  day: number; // 1-31
  monthName: string; // e.g. "Aralık"
  dayOfWeekName: string; // e.g. "Çarşamba"
  gregorianLong: string; // e.g. "30 Aralık 2026, Çarşamba"
  dayOfYear: number; // 1-366
  daysInYear: number; // 365 or 366
  daysRemaining: number;
  isWeekend: boolean;
  rumi: {
    day: number;
    monthName: string;
    year: number;
    formatted: string; // e.g. "17 Kanunuevvel 1442"
  };
  hijri: {
    day: number;
    monthName: string;
    year: number;
    formatted: string; // e.g. "21 Recep 1448"
    isFromDiyanet: boolean;
  };
}

export type FolkEventKind = 'folk' | 'holiday' | 'season' | 'izmir';

export interface FolkEvent {
  title: string;
  description: string;
  kind: FolkEventKind;
}

export type MoonPhaseKey =
  | 'new-moon'
  | 'waxing-crescent'
  | 'first-quarter'
  | 'waxing-gibbous'
  | 'full-moon'
  | 'waning-gibbous'
  | 'last-quarter'
  | 'waning-crescent';

export interface IzmirAstronomy {
  dateKey: DateKey;
  sunrise: string | null; // "HH:MM" TRT
  sunset: string | null; // "HH:MM" TRT
  dayLengthMinutes: number;
  dayLengthFormatted: string; // e.g. "9 saat 33 dakika"
  dayLengthDeltaMinutes: number;
  dayLengthDeltaLabel: string; // e.g. "Dünden 1 dakika uzun"
  moonPhaseKey: MoonPhaseKey;
  moonPhaseLabel: string; // Plain Turkish label, zero abbreviations
  moonPhaseAngleDeg: number; // 0..360 (0=New, 90=First Quarter, 180=Full, 270=Last Quarter)
  moonIlluminationPercent: number; // 0..100 integer
  moonRise: string | null; // "HH:MM" TRT or null when no rise today
  moonRiseLabel: string; // "HH:MM" or "Bugün doğmuyor"
  moonSet: string | null; // "HH:MM" TRT or null when no set today
  moonSetLabel: string; // "HH:MM" or "Bugün batmıyor"
  moonAgeDays: number; // ~0..29.53
  referenceTimeLabel: string; // "21:00 İzmir gökyüzü" or "Anlık İzmir gökyüzü"
  isLiveReference: boolean;
}

export type PrayerTimesSource = 'diyanet' | 'astronomical';

export interface IzmirPrayerTimes {
  dateKey: DateKey;
  imsak: string; // "HH:MM"
  gunes: string; // "HH:MM"
  ogle: string; // "HH:MM"
  ikindi: string; // "HH:MM"
  aksam: string; // "HH:MM"
  yatsi: string; // "HH:MM"
  source: PrayerTimesSource;
  sourceLabel: string; // "Diyanet · İzmir" | "Astronomik Hesap · İzmir"
  hijriFromDiyanet?: string;
}

export type PrayerName = 'İmsak' | 'Güneş' | 'Öğle' | 'İkindi' | 'Akşam' | 'Yatsı';

export interface NextPrayerInfo {
  name: PrayerName;
  time: string; // "HH:MM"
  minutesRemaining: number;
  remainingLabel: string; // e.g. "1 saat 12 dk"
  isTomorrow: boolean;
}

export interface BabyNameSuggestion {
  name: string;
  meaning: string;
}

export interface HistoryEntry {
  year: number;
  text: string;
  sourceRef?: string;
}

export type TurkishSeason = 'Kış' | 'İlkbahar' | 'Yaz' | 'Sonbahar';

export interface DishRecipe {
  name: string;
  season: TurkishSeason;
  prepTime: string; // e.g. "45 dk"
  ingredients: string[];
  steps: string[]; // 3-5 clear steps
}

export interface BookQuote {
  text: string;
  book: string;
  author: string;
  sourceRef?: string;
}

export interface DayContent {
  monthDayKey: MonthDayKey;
  dayQuote: string;
  girlName: BabyNameSuggestion;
  boyName: BabyNameSuggestion;
  history: HistoryEntry[]; // 2-4 entries
  dish: DishRecipe;
  bookQuote: BookQuote;
}

export interface ArchiveState {
  version: 1;
  initializedDateKey: DateKey;
  lastTornDateKey: DateKey | null;
  tornDateKeys: DateKey[];
  savedDateKeys: DateKey[];
  notes: Record<DateKey, string>;
  soundEnabled: boolean;
}

export type ArchiveFilter = 'all' | 'saved' | 'noted';

export interface SearchResult {
  dateKey: DateKey;
  monthDayKey: MonthDayKey;
  matchedFields: string[];
  snippet: string;
}

export interface ArchiveBackupPayload {
  app: 'saatli-maarif-takvimi';
  version: 1;
  exportedAt: string;
  state: ArchiveState;
}
