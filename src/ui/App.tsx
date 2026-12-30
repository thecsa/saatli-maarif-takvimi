import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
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
} from '../core/archiveStore';
import { computeIzmirAstronomy } from '../core/astronomy';
import { getDayContent } from '../core/contentStore';
import { getCalendarDates, getLocalTodayDateKey, isFutureDate } from '../core/date';
import { getFolkEventsForDate } from '../core/folkCalendar';
import {
  calculateOfflineIzmirPrayerTimes,
  getIzmirPrayerTimes,
  getNextPrayer,
} from '../core/prayerTimes';
import type { ArchiveState, DateKey, IzmirPrayerTimes } from '../core/types';
import { playPageFlipSound, playPaperTearSound } from './audio';
import { ArchiveDrawer } from './components/ArchiveDrawer';
import { CalendarLeaf } from './components/CalendarLeaf';
import { SvgFilters } from './components/SvgFilters';
import { TopToolbar } from './components/TopToolbar';
import { WallBackboard } from './components/WallBackboard';

const DEFAULT_NOW_PROVIDER = () => new Date();

interface AppProps {
  nowProvider?: () => Date;
  disableNetworkFetch?: boolean;
}

function getHHMM(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export function App({ nowProvider = DEFAULT_NOW_PROVIDER, disableNetworkFetch = false }: AppProps) {
  const initialNow = nowProvider();
  const [today, setToday] = useState<DateKey>(() => getLocalTodayDateKey(initialNow));
  const [currentHHMM, setCurrentHHMM] = useState<string>(() => getHHMM(initialNow));
  const [newDayNotice, setNewDayNotice] = useState<DateKey | null>(null);
  const tearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tearTimerRef.current !== null) {
        window.clearTimeout(tearTimerRef.current);
      }
    };
  }, []);

  const [archive, setArchive] = useState<ArchiveState>(() =>
    loadArchiveState(localStorage, getLocalTodayDateKey(initialNow)),
  );
  const [selectedArchiveDate, setSelectedArchiveDate] = useState<DateKey | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isTearing, setIsTearing] = useState(false);
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);
  const [isLiveSky, setIsLiveSky] = useState(false);

  const pendingDates = useMemo(() => getPendingUntornDates(archive, today), [archive, today]);
  const activeWallDate = useMemo(() => getActiveWallDate(archive, today), [archive, today]);
  const viewingDate = selectedArchiveDate ?? activeWallDate;
  const isViewingArchive = selectedArchiveDate !== null;
  const isTodayLeaf = viewingDate === today;
  const todayAlreadyTorn = !isViewingArchive && pendingDates.length === 0 && isTodayTorn(archive, today);

  const [prayerTimes, setPrayerTimes] = useState<IzmirPrayerTimes>(() =>
    calculateOfflineIzmirPrayerTimes(viewingDate),
  );

  // Persist archive state changes cleanly
  useEffect(() => {
    saveArchiveState(localStorage, archive);
  }, [archive]);

  // Fetch / read cached official Diyanet İzmir prayer times
  useEffect(() => {
    let active = true;
    const offline = calculateOfflineIzmirPrayerTimes(viewingDate);
    setPrayerTimes(offline);

    if (disableNetworkFetch) return;

    void getIzmirPrayerTimes(viewingDate, { todayKey: today }).then((result) => {
      if (active) setPrayerTimes(result);
    });

    return () => {
      active = false;
    };
  }, [viewingDate, today, disableNetworkFetch]);

  // Watch clock & midnight rollover gracefully every 30s
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = nowProvider();
      const nextToday = getLocalTodayDateKey(now);
      setCurrentHHMM(getHHMM(now));
      if (nextToday !== today) {
        setNewDayNotice(nextToday);
      }
    }, 30_000);
    return () => window.clearInterval(id);
  }, [nowProvider, today]);

  const calendarDates = useMemo(
    () => getCalendarDates(viewingDate, prayerTimes.hijriFromDiyanet),
    [viewingDate, prayerTimes.hijriFromDiyanet],
  );
  const folkEvents = useMemo(() => getFolkEventsForDate(viewingDate), [viewingDate]);
  const content = useMemo(() => getDayContent(viewingDate), [viewingDate]);

  const astronomy = useMemo(() => {
    if (isTodayLeaf && isLiveSky) {
      const now = nowProvider();
      return computeIzmirAstronomy(viewingDate, {
        hour: now.getHours(),
        minute: now.getMinutes(),
        isLive: true,
      });
    }
    return computeIzmirAstronomy(viewingDate);
  }, [viewingDate, isTodayLeaf, isLiveSky, nowProvider]);

  const nextPrayer = useMemo(() => {
    if (!isTodayLeaf) return null;
    return getNextPrayer(prayerTimes, currentHHMM);
  }, [isTodayLeaf, prayerTimes, currentHHMM]);

  const handleFlip = useCallback(() => {
    void playPageFlipSound(archive.soundEnabled);
    setIsFlipped((prev) => !prev);
  }, [archive.soundEnabled]);

  // Keyboard shortcuts: F or Space to flip (when not typing in an input/textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isArchiveOpen) {
        if (e.key === 'Escape') setIsArchiveOpen(false);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
      if (e.key === 'f' || e.key === 'F' || e.key === ' ') {
        e.preventDefault();
        handleFlip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFlip, isArchiveOpen]);

  const handleTear = () => {
    if (isTearing) return;
    void playPaperTearSound(archive.soundEnabled);
    setIsFlipped(false);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setArchive((prev) => tearLeaf(prev, viewingDate));
      setSelectedArchiveDate(null);
      return;
    }

    setIsTearing(true);
    tearTimerRef.current = window.setTimeout(() => {
      setArchive((prev) => tearLeaf(prev, viewingDate));
      setSelectedArchiveDate(null);
      setIsTearing(false);
      tearTimerRef.current = null;
    }, 520);
  };

  const handleTearAllToToday = () => {
    void playPaperTearSound(archive.soundEnabled);
    setIsFlipped(false);
    setSelectedArchiveDate(null);
    setArchive((prev) => tearUpToToday(prev, today));
  };

  const handleSelectDate = (dateKey: DateKey) => {
    if (isFutureDate(dateKey, today)) return;
    setIsFlipped(false);
    setIsLiveSky(false);
    const shouldStayOnWall =
      dateKey === activeWallDate && pendingDates.length === 0 && !isTodayTorn(archive, today);
    setSelectedArchiveDate(shouldStayOnWall ? null : dateKey);
  };

  const handleExportBackup = () => {
    const json = exportArchiveBackup(archive);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `saatli-maarif-yedek-${today}.json`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleImportBackup = (rawJson: string): { ok: boolean; message: string } => {
    const res = importArchiveBackup(archive, rawJson);
    if (!res.ok) {
      return { ok: false, message: res.error };
    }
    setArchive(res.state);
    setSelectedArchiveDate(null);
    return { ok: true, message: 'Yedek başarıyla geri yüklendi.' };
  };

  const archiveCount = useMemo(() => {
    const set = new Set<DateKey>([
      ...archive.tornDateKeys,
      ...archive.savedDateKeys,
      ...Object.keys(archive.notes),
    ]);
    return set.size;
  }, [archive]);

  const tearLabel = isViewingArchive
    ? 'Arşivden Kapat'
    : pendingDates.length > 0
      ? 'Yaprağı Kopar ve Sonrakine Geç'
      : 'Yaprağı Kopar ve Sakla';

  const handlePrimaryAction = () => {
    if (isViewingArchive) {
      setIsFlipped(false);
      setSelectedArchiveDate(null);
    } else {
      handleTear();
    }
  };

  return (
    <main className="app-shell">
      <SvgFilters />

      <TopToolbar
        archiveCount={archiveCount}
        soundEnabled={archive.soundEnabled}
        onOpenArchive={() => setIsArchiveOpen(true)}
        onToggleSound={() => setArchive((prev) => setSoundEnabled(prev, !prev.soundEnabled))}
      />

      {/* Graceful midnight rollover notice */}
      {newDayNotice && (
        <div className="status-banner" role="status">
          <span>
            <strong>Yeni bir gün başladı!</strong> Bilgisayar tarihi {newDayNotice} olarak güncellendi.
          </span>
          <button
            type="button"
            className="status-banner-btn"
            onClick={() => {
              setToday(newDayNotice);
              setNewDayNotice(null);
              setSelectedArchiveDate(null);
              setIsLiveSky(false);
              setIsFlipped(false);
            }}
          >
            Yeni Güne Geç
          </button>
        </div>
      )}

      {/* Un-torn previous leaves notice */}
      {!isViewingArchive && pendingDates.length > 0 && (
        <div className="status-banner" role="status">
          <span>
            {pendingDates.length === 1 ? 'Dünden' : 'Geçmiş günlerden'} koparılmayı{' '}
            <strong>bekleyen {pendingDates.length} yaprak</strong> var. İsterseniz tek tek okuyup
            koparın, isterseniz bugüne geçin.
          </span>
          <button type="button" className="status-banner-btn" onClick={handleTearAllToToday}>
            Bugüne Kadar Kopar ve Sakla
          </button>
        </div>
      )}

      {/* Viewing an archived past leaf notice */}
      {isViewingArchive && (
        <div className="status-banner status-banner-subtle" role="status">
          <span>
            Saklanan yaprak görüntüleniyor: <strong>{calendarDates.gregorianLong}</strong>
          </span>
          <button
            type="button"
            className="status-banner-btn status-banner-btn-ghost"
            onClick={() => {
              setIsFlipped(false);
              setSelectedArchiveDate(null);
            }}
          >
            Bugüne Dön
          </button>
        </div>
      )}

      <WallBackboard>
        {todayAlreadyTorn ? (
          <div className="leaf-pad-wrap">
            <div className="leaf-stack-layers" aria-hidden="true">
              <div className="leaf-stack-layer" />
              <div className="leaf-stack-layer" />
            </div>
            <article className="paper-leaf torn-today-card">
              <div className="paper-grain-overlay" style={{ filter: 'url(#samanli-grain)' }} aria-hidden="true" />
              <div className="paper-content">
                <p className="torn-today-title">Bugünün yaprağını sakladınız</p>
                <p className="torn-today-desc">
                  <strong>{calendarDates.gregorianLong}</strong> yaprağı Saklanan Yapraklar
                  Kutusu’na kaldırıldı. Yarın sabah yeni yaprak hazır olacak.
                </p>
                <div className="leaf-actions" style={{ justifyContent: 'center', marginTop: 14 }}>
                  <button
                    type="button"
                    className="leaf-btn leaf-btn-primary"
                    onClick={() => setSelectedArchiveDate(today)}
                  >
                    Bugünün Yaprağına Tekrar Bak
                  </button>
                  <button
                    type="button"
                    className="leaf-btn"
                    onClick={() => setIsArchiveOpen(true)}
                  >
                    Saklanan Yapraklar Kutusu
                  </button>
                </div>
              </div>
            </article>
          </div>
        ) : (
          <CalendarLeaf
            dates={calendarDates}
            folkEvents={folkEvents}
            astronomy={astronomy}
            prayerTimes={prayerTimes}
            nextPrayer={nextPrayer}
            content={content}
            note={archive.notes[viewingDate] ?? ''}
            isFlipped={isFlipped}
            isTearing={isTearing}
            isSaved={archive.savedDateKeys.includes(viewingDate)}
            isTodayLeaf={isTodayLeaf}
            isLiveSky={isLiveSky}
            tearLabel={tearLabel}
            onToggleLiveSky={() => setIsLiveSky((prev) => !prev)}
            onFlip={handleFlip}
            onTear={handlePrimaryAction}
            onToggleSave={() => setArchive((prev) => toggleSavedLeaf(prev, viewingDate))}
            onNoteChange={(next) => setArchive((prev) => setLeafNote(prev, viewingDate, next))}
          />
        )}
      </WallBackboard>

      <p className="wall-caption">
        İpucu: Yaprağı çevirmek için <strong>F</strong> veya <strong>Boşluk</strong> tuşunu
        kullanabilirsiniz · İzmir ({calendarDates.hijri.isFromDiyanet ? 'Diyanet' : 'Çevrimdışı'} Hicri)
      </p>

      <ArchiveDrawer
        isOpen={isArchiveOpen}
        today={today}
        state={archive}
        onClose={() => setIsArchiveOpen(false)}
        onSelectDate={handleSelectDate}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />
    </main>
  );
}
