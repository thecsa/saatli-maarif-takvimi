# Saatli Maarif Takvimi Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an authentic, offline-first digital **Saatli Maarif Takvimi** for personal daily use in İzmir, Turkey, with real ephemeris astronomy, hybrid Diyanet prayer times, genuine CC0 paper-tear SFX, Excalifont graphite pencil notes, a complete 366-day verified Turkish dataset, a keepsake archive box, a compact `?mode=widget` view, and a Linux Chromium `--app` desktop launcher.

**Architecture:** Clean separation between a pure TypeScript, DOM/React-free core (`src/core/`), a curated 366-day Turkish dataset (`src/data/`), local bundled assets (`public/fonts/`, `public/audio/`), a tactile React UI (`src/ui/`), and a compact future-ready widget view (`src/widget/`). Every behavioral module is developed strictly Red→Green via Vitest, followed by Playwright E2E checks against headless `/usr/bin/chromium` and visual self-inspection iterations recorded in `docs/decision-log.md`.

**Tech Stack:** Vite, React 18+, TypeScript (`strict: true`), `astronomy-engine`, `adhan`, `@fontsource/space-grotesk`, `@fontsource/patrick-hand`, Vitest + jsdom + Testing Library, Playwright + `/usr/bin/chromium`, `ffmpeg`.

**Spec:** `docs/superpowers/specs/2026-12-30-saatli-maarif-takvimi-design.md`

## Global Constraints

- Location: İzmir, Turkey (`38.4237° N, 27.1428° E`, elevation `25 m`, timezone `Europe/Istanbul` / TRT UTC+3, no DST).
- Automatic local computer date reading and graceful midnight rollover watcher.
- Paper & palette: **samanlı kağıt** (`#E4E0D5` – `#DAD6CA` with organic fibers/speckles/grain, perforated top edge, underlying pad stack thickness), burgundy embossed cardboard backboard (`#5E1418` – `#74191E`), front ink press red (`#9E1B1B` / `#AE2222`) + charcoal (`#1E1D1B`), back ink monochrome charcoal (`#23221F`), pencil notes graphite (`#3F3F3C` – `#4C4C48`).
- Fonts: **Space Grotesk** locally bundled (`@fontsource/space-grotesk`, `tabular-nums`, full Turkish support) and **Excalifont** (`public/fonts/Excalifont-Regular.woff2`, OFL-1.1) with Turkish glyph coverage check (`ÇĞIİÖŞÜçğıiöşü`) and local Turkish-complete handwritten fallback (`Patrick Hand`) solely for missing glyphs.
- Audio: **Real CC0 recordings** of paper tearing and page turning (BigSoundBank CC0, trimmed/normalized with `ffmpeg`, credited in `public/audio/ATTRIBUTION.md`). Zero synthetic Web Audio white noise.
- Plain Turkish labels only: NEVER display abbreviations `Evre` or `D/B`. Use `Yeni Ay`, `Büyüyen Hilal`, `İlk Dördün (Yarım Ay)`, `Büyüyen Şişkin Ay`, `Dolunay`, `Küçülen Şişkin Ay`, `Son Dördün (Yarım Ay)`, `Küçülen Hilal`, `Aydınlanma`, `Güneş Doğuşu`, `Güneş Batışı`, `Ay Doğuşu`, `Ay Batışı`, `Bugün doğmuyor`, `Bugün batmıyor`.
- Moon reference time: `21:00` TRT (`21:00 İzmir gökyüzü`) default for deterministic archived leaves; optional live toggle on today's leaf (`Anlık İzmir gökyüzü`).
- Prayer times: hybrid official Diyanet İzmir (`https://ezanvakti.emushaf.net/vakitler/9560`, cached in `localStorage`) + offline `adhan` (`CalculationMethod.Turkey()`, `Madhab.Shafi`) with transparent source label (`Diyanet · İzmir` vs `Astronomik Hesap · İzmir`) and micro-note explaining `temkin` vs true astronomical horizon times.
- 366-day dataset (`01-01` .. `12-31`, including `02-29`): zero empty fields, 366 unique dishes, 366 unique book quotes, 366 unique front-face quotes, 366 unique girl names, 366 unique boy names, 2–4 historical events/day. Must include `Hünkar Beğendi`, `Ece`, `Yiğit`, and `9 Eylül 1922` İzmir'in Kurtuluşu.
- Future dates (`> today`) sealed; past dates (`<= today`) readable; tear progression from un-torn yesterday leaves + `Bugüne Kadar Kopar ve Sakla`; keepsake archive box with filters, Turkish case-insensitive search, and JSON backup export/import.
- Headless core (`src/core/` zero DOM/React imports), compact `?mode=widget` (~320×420, optional `?bg=transparent`), Linux `.desktop` launcher (`chromium --app=...`).

## Review Focus

1. **Moonrise/moonset skipping a calendar day:** On ~1–2 days per lunar month, the moon does not rise or set within a 24h TRT calendar day. `astronomy.ts` must return `null` with plain Turkish `"Bugün doğmuyor"` / `"Bugün batmıyor"`, never `NaN` or throwing.
2. **Leap day (`02-29`) rollover & Rumi/Hicri edge dates:** `addDays`, `toMonthDayKey`, and content lookup must work cleanly for `2028-02-29` while skipping `02-29` in non-leap years like `2026`.
3. **Corrupted local storage or malformed backup JSON:** Invalid JSON in `localStorage` or user-uploaded backup files must recover gracefully / show a clear Turkish error without wiping valid state or crashing the app.
4. **Diyanet API outage, timeout, HTTP 500, or malformed payload:** `getIzmirPrayerTimes` must silently fall back to offline `adhan` (`Turkey()`, `Shafi`) with source label `'Astronomik Hesap · İzmir'`.
5. **Turkish case-insensitive search (`İ/i`, `I/ı`, `Ğ/ğ`, `Ü/ü`, `Ş/ş`, `Ö/ö`, `Ç/ç`):** Archive search must normalize with `toLocaleLowerCase('tr-TR')` so searching `HÜNKAR`, `hünkar`, `YİĞİT`, `yiğit`, `İZMİR`, `izmir` all match reliably across dishes, names, quotes, history, front quotes, folk events, and pencil notes.

---

### Task 1: Scaffold Project & Core Types

**Files:**
- Create: `package.json`, `.gitignore`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `index.html`, `src/core/types.ts`

**Interfaces:**
- Produces: `DateKey`, `MonthDayKey`, `CalendarDates`, `FolkEvent`, `MoonPhaseKey`, `IzmirAstronomy`, `PrayerTimesSource`, `IzmirPrayerTimes`, `NextPrayerInfo`, `BabyNameSuggestion`, `HistoryEntry`, `DishRecipe`, `BookQuote`, `DayContent`, `ArchiveState`, `ArchiveFilter`, `SearchResult`, `StorageLike`

- [ ] **Step 1:** Initialize `package.json`, install runtime & dev dependencies, configure `.gitignore`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts` (using `/usr/bin/chromium`), and `index.html`.
- [ ] **Step 2:** Create `src/core/types.ts` with strict TypeScript types matching the spec.
- [ ] **Step 3:** Run `npm run typecheck` and verify exit 0.
- [ ] **Step 4:** Commit scaffold.

### Task 2: Local Fonts & Real CC0 Paper SFX

**Files:**
- Create: `public/fonts/Excalifont-Regular.woff2`, `public/audio/paper-tear.mp3`, `public/audio/paper-tear.ogg`, `public/audio/page-flip.mp3`, `public/audio/page-flip.ogg`, `public/audio/ATTRIBUTION.md`
- Test: `tests/assets.test.ts`

- [ ] **Step 1 (RED):** Write `tests/assets.test.ts` asserting font/audio file existence, valid binary headers (`wOF2`, MP3 `ID3`/frame sync, `OggS`), non-trivial sizes, and `ATTRIBUTION.md` containing CC0 credit. Run Vitest and confirm FAIL.
- [ ] **Step 2:** Download `Excalifont-Regular.woff2`, inspect Turkish glyph coverage (`ÇĞIİÖŞÜçğıiöşü`), log findings in `docs/decision-log.md`.
- [ ] **Step 3:** Download real CC0 paper-tear & page-flip recordings from BigSoundBank (or Wikimedia/OpenGameArt CC0 fallback), inspect with `ffprobe`, trim & normalize with `ffmpeg` to MP3 + OGG, write `public/audio/ATTRIBUTION.md`.
- [ ] **Step 4 (GREEN):** Run `npx vitest run tests/assets.test.ts` and confirm PASS. Commit.

### Task 3: Core Date, Hicri, Rumi & Turkish Folk Calendar

**Files:**
- Create: `src/core/date.ts`, `src/core/folkCalendar.ts`
- Test: `tests/core/date.test.ts`, `tests/core/folkCalendar.test.ts`

**Interfaces:**
- Produces: `getLocalTodayDateKey(now?: Date): DateKey`, `toDateKey(d: Date): DateKey`, `parseDateKey(key: DateKey): { year: number; month: number; day: number }`, `toMonthDayKey(key: DateKey): MonthDayKey`, `addDays(key: DateKey, delta: number): DateKey`, `diffDays(from: DateKey, to: DateKey): number`, `isFutureDate(target: DateKey, today: DateKey): boolean`, `isLeapYear(year: number): boolean`, `getCalendarDates(key: DateKey, hijriOverride?: string): CalendarDates`, `getFolkEventsForDate(key: DateKey): FolkEvent[]`

- [ ] **Step 1 (RED):** Write failing tests for formatting, leap year, future lock, Turkish Gregorian, Rumi (`17 Kanunuevvel 1442` for `2026-12-30`), Hicri Turkish month names + Diyanet override, and folk calendar / holiday dates (including `09-09` İzmir'in Kurtuluşu). Confirm FAIL.
- [ ] **Step 2 (GREEN):** Implement `src/core/date.ts` and `src/core/folkCalendar.ts`. Confirm PASS. Commit.

### Task 4: Core İzmir Astronomy Engine

**Files:**
- Create: `src/core/astronomy.ts`
- Test: `tests/core/astronomy.test.ts`

**Interfaces:**
- Produces: `IZMIR_COORDS`, `computeIzmirAstronomy(dateKey: DateKey, options?: { hour?: number; minute?: number; isLive?: boolean }): IzmirAstronomy`, `computeMoonSvgPath(phaseAngleDeg: number, radius?: number): { litPath: string; isFull: boolean; isNew: boolean }`, `getMoonPhaseInfo(phaseAngleDeg: number): { key: MoonPhaseKey; label: string }`

- [ ] **Step 1 (RED):** Write failing tests for İzmir winter & summer sunrise/sunset, day length & delta, 2026 full/new/quarter phases, absence of `Evre` / `D/B`, full-month scan confirming `"Bugün doğmuyor"` / `"Bugün batmıyor"` handling, default `21:00` TRT reference time vs live mode, and valid SVG moon paths for all 8 phases. Confirm FAIL.
- [ ] **Step 2 (GREEN):** Implement `src/core/astronomy.ts` using `astronomy-engine`. Confirm PASS. Commit.

### Task 5: Core Hybrid İzmir Diyanet Prayer Times

**Files:**
- Create: `src/core/prayerTimes.ts`
- Test: `tests/core/prayerTimes.test.ts`

**Interfaces:**
- Produces: `IZMIR_DIYANET_ID = '9560'`, `calculateOfflineIzmirPrayerTimes(dateKey: DateKey): IzmirPrayerTimes`, `getIzmirPrayerTimes(dateKey: DateKey, deps?: { fetchImpl?: typeof fetch; storage?: StorageLike; timeoutMs?: number }): Promise<IzmirPrayerTimes>`, `getNextPrayer(prayerTimes: IzmirPrayerTimes, nowHHMM: string): NextPrayerInfo`

- [ ] **Step 1 (RED):** Write failing tests for offline `Turkey()` + `Shafi` ordering & accuracy against `2026-12-30` Diyanet İzmir values, online JSON parsing & multi-day cache hit, timeout/HTTP 500/invalid JSON fallback, and `getNextPrayer`. Confirm FAIL.
- [ ] **Step 2 (GREEN):** Implement `src/core/prayerTimes.ts`. Confirm PASS. Commit.

### Task 6: Core Archive, Tear-Off Ritual, Pencil Notes & Backup

**Files:**
- Create: `src/core/archiveStore.ts`
- Test: `tests/core/archiveStore.test.ts`

**Interfaces:**
- Produces: `STORAGE_KEY`, `loadArchiveState(storage: StorageLike, today: DateKey): ArchiveState`, `saveArchiveState(storage: StorageLike, state: ArchiveState): void`, `getPendingUntornDates(state: ArchiveState, today: DateKey): DateKey[]`, `getActiveWallDate(state: ArchiveState, today: DateKey): DateKey`, `isTodayTorn(state: ArchiveState, today: DateKey): boolean`, `tearLeaf(state: ArchiveState, dateKey: DateKey): ArchiveState`, `tearUpToToday(state: ArchiveState, today: DateKey): ArchiveState`, `toggleSavedLeaf(state: ArchiveState, dateKey: DateKey): ArchiveState`, `setLeafNote(state: ArchiveState, dateKey: DateKey, text: string): ArchiveState`, `setSoundEnabled(state: ArchiveState, enabled: boolean): ArchiveState`, `exportArchiveBackup(state: ArchiveState): string`, `importArchiveBackup(state: ArchiveState, json: string): { ok: true; state: ArchiveState } | { ok: false; error: string }`

- [ ] **Step 1 (RED):** Write failing tests for first launch, pending un-torn backlog, single tear, bulk catch-up, tearing today, bookmarking, note save/trim/delete, sound preference, corrupted storage recovery, and JSON backup round-trip / malformed rejection. Confirm FAIL.
- [ ] **Step 2 (GREEN):** Implement `src/core/archiveStore.ts`. Confirm PASS. Commit.

### Task 7: 366-Day Authentic Turkish Dataset & Search Store

**Files:**
- Create: `src/data/months/month01.ts` .. `month12.ts`, `src/data/index.ts`, `src/core/contentStore.ts`
- Test: `tests/data/contentIntegrity.test.ts`, `tests/core/contentStore.test.ts`

**Interfaces:**
- Produces: `ALL_DAYS_CONTENT: Record<MonthDayKey, DayContent>`, `getDayContent(key: DateKey | MonthDayKey): DayContent`, `normalizeTurkish(text: string): string`, `searchArchiveContent(query: string, dateKeys: DateKey[], notes: Record<DateKey, string>): SearchResult[]`

- [ ] **Step 1 (RED):** Write strict integrity & Turkish search tests (366 days, zero blanks, global uniqueness across dishes/bookQuotes/dayQuotes/girlNames/boyNames, seasonal alignment, `Hünkar Beğendi`, `Ece`, `Yiğit`, `09-09` İzmir'in Kurtuluşu, Turkish `İ/i`/`I/ı` search). Confirm FAIL.
- [ ] **Step 2:** Dispatch 6 parallel curator subagents with disjoint baby-name letter buckets and culinary themes to author `month01.ts`..`month12.ts`. Wire `src/data/index.ts` and `src/core/contentStore.ts`.
- [ ] **Step 3 (GREEN):** Run Vitest, fix any cross-month duplicates or violations until 100% PASS.
- [ ] **Step 4:** Dispatch `Turkish Content & Fact Auditor` subagent to audit a stratified sample across all 12 months; apply fixes and log in `docs/decision-log.md`. Commit.

### Task 8: Audio Manager, Tactile Samanlı Kağıt UI & Widget View

**Files:**
- Create: `src/ui/audio.ts`, `src/ui/styles/tokens.css`, `src/ui/styles/global.css`, `src/ui/styles/calendar.css`, `src/ui/components/WallBackboard.tsx`, `src/ui/components/MoonPhaseSvg.tsx`, `src/ui/components/FrontLeaf.tsx`, `src/ui/components/BackLeaf.tsx`, `src/ui/components/PencilNote.tsx`, `src/ui/components/CalendarLeaf.tsx`, `src/ui/components/ArchiveDrawer.tsx`, `src/ui/components/TopToolbar.tsx`, `src/ui/App.tsx`, `src/widget/WidgetView.tsx`, `src/main.tsx`
- Test: `tests/ui/audio.test.ts`, `tests/ui/App.test.tsx`, `tests/ui/WidgetView.test.tsx`

- [ ] **Step 1 (RED):** Write failing tests for audio manager, `App` (front/back flip, no `Evre`/`D/B`, pencil note persistence, tear-off backlog + catch-up, archive search, future date seal), and `WidgetView` (`?mode=widget`, `?bg=transparent`). Confirm FAIL.
- [ ] **Step 2 (GREEN):** Implement audio manager, full samanlı kağıt CSS material system, SVG moon phase, classic burgundy wall backboard, front/back 3D flip + peel-tear animations, Excalifont graphite pencil note, keepsake archive drawer, midnight rollover banner, and compact widget view. Confirm PASS. Commit.

### Task 9: Linux Desktop Launcher, Icon & README

**Files:**
- Create: `public/icon.svg`, `public/manifest.webmanifest`, `scripts/launch-desktop.sh`, `scripts/install-desktop-shortcut.sh`, `README.md`

- [ ] **Step 1:** Create custom burgundy-clock SVG icon, web manifest, executable launcher scripts, and concise Turkish `README.md`.
- [ ] **Step 2:** Syntax-check shell scripts (`bash -n`) and dry-verify desktop shortcut generation. Commit.

### Task 10: Playwright E2E Suite & Visual Self-Inspection Loop

**Files:**
- Create: `tests/e2e/calendar.spec.ts`, `scripts/capture-screenshots.mjs`

- [ ] **Step 1:** Write Playwright E2E suite verifying zero console errors, loaded fonts (`Space Grotesk`, `Excalifont`), Turkish characters, front/back flip, pencil note reload persistence, tear-off flow, archive filtering & Turkish search, future seal, JSON backup, sound toggle, and `?mode=widget`. Run `npm run test:e2e`.
- [ ] **Step 2:** Capture screenshots for front, back (with Turkish graphite note), archive box, narrow desktop window (`940×940`), widget mode (`360×480`), un-torn stack, and moon phases + Turkish font glyph audit sheet.
- [ ] **Step 3:** Inspect EVERY screenshot via `read_file` + dispatch `Visual & Print Design Critic` subagent. Log honest critique in `docs/decision-log.md`. Polish typography, spacing, textures, moon realism, and graphite pencil feel.
- [ ] **Step 4:** Re-run tests + re-capture + re-inspect (minimum 2 full polish iterations). Commit.

### Task 11: Final Independent Code Review & Full Verification Gate

- [ ] **Step 1:** Dispatch `Final Code & Spec Reviewer` subagent to audit the entire repository against the design spec. Fix any legitimate findings.
- [ ] **Step 2:** Run fresh `npm run typecheck && npm test && npm run build && npm run test:e2e`. Confirm 0 errors, 0 failures.
- [ ] **Step 3:** Write final entry in `docs/decision-log.md`, verify `git status` clean, present concise Turkish summary with clickable links and `<!-- GOAL_COMPLETE -->`.
