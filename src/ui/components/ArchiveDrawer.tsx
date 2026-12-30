import { useMemo, useRef, useState } from 'react';
import { getDayContent, searchArchiveContent } from '../../core/contentStore';
import { getCalendarDates, isFutureDate, isValidDateKey } from '../../core/date';
import type { ArchiveFilter, ArchiveState, DateKey } from '../../core/types';
import { IconDownload, IconUpload } from './Icons';

interface ArchiveDrawerProps {
  isOpen: boolean;
  today: DateKey;
  state: ArchiveState;
  onClose: () => void;
  onSelectDate: (dateKey: DateKey) => void;
  onExportBackup: () => void;
  onImportBackup: (json: string) => { ok: boolean; message: string };
}

export function ArchiveDrawer({
  isOpen,
  today,
  state,
  onClose,
  onSelectDate,
  onExportBackup,
  onImportBackup,
}: ArchiveDrawerProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ArchiveFilter>('all');
  const [jumpDate, setJumpDate] = useState(today);
  const [backupFeedback, setBackupFeedback] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allKnownDates = useMemo(() => {
    const set = new Set<DateKey>([
      ...state.tornDateKeys,
      ...state.savedDateKeys,
      ...Object.keys(state.notes),
    ]);
    return Array.from(set).sort().reverse();
  }, [state.tornDateKeys, state.savedDateKeys, state.notes]);

  const filteredDates = useMemo(() => {
    if (filter === 'saved') {
      return allKnownDates.filter((d) => state.savedDateKeys.includes(d));
    }
    if (filter === 'noted') {
      return allKnownDates.filter((d) => Boolean(state.notes[d]));
    }
    return allKnownDates;
  }, [allKnownDates, filter, state.savedDateKeys, state.notes]);

  const searchHits = useMemo(() => {
    if (!query.trim()) return null;
    return searchArchiveContent(query, filteredDates, state.notes);
  }, [query, filteredDates, state.notes]);

  if (!isOpen) return null;

  const displayedItems: Array<{ dateKey: DateKey; matchedFields?: string[] }> = searchHits
    ? searchHits.map((r) => ({ dateKey: r.dateKey, matchedFields: r.matchedFields }))
    : filteredDates.map((d) => ({ dateKey: d }));

  const handleJump = () => {
    if (!jumpDate || !isValidDateKey(jumpDate)) {
      setBackupFeedback({
        ok: false,
        message: 'Lütfen geçerli bir tarih girin.',
      });
      return;
    }
    if (isFutureDate(jumpDate, today)) {
      setBackupFeedback({
        ok: false,
        message: 'Yarının yaprağı sürpriz kalsın diye günü gelince açılacak.',
      });
      return;
    }
    setBackupFeedback(null);
    onSelectDate(jumpDate);
    onClose();
  };

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const result = onImportBackup(text);
      setBackupFeedback(result);
    } catch {
      setBackupFeedback({ ok: false, message: 'Dosya okunamadı.' });
    }
  };

  return (
    <div
      className="archive-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Saklanan Yapraklar Kutusu"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="archive-drawer">
        <header className="archive-header">
          <div>
            <h2 className="archive-title">Saklanan Yapraklar Kutusu</h2>
            <p className="archive-subtitle">
              {state.tornDateKeys.length} koparılmış · {state.savedDateKeys.length} işaretli ·{' '}
              {Object.keys(state.notes).length} notlu
            </p>
          </div>
          <button
            type="button"
            className="archive-close-btn"
            onClick={onClose}
            aria-label="Kutuyu kapat"
          >
            ×
          </button>
        </header>

        <div className="archive-controls">
          <input
            type="search"
            className="archive-search-input"
            placeholder="Yemek, isim, alıntı, tarih veya not ara…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Saklanan yapraklarda ara"
          />

          <div className="archive-filter-row" role="tablist" aria-label="Arşiv filtresi">
            {(
              [
                ['all', 'Tümü'],
                ['saved', 'İşaretlenenler'],
                ['noted', 'Notlu Yapraklar'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`filter-pill${filter === key ? ' is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="archive-date-row">
            <label htmlFor="archive-jump-date" className="archive-date-label">
              Tarihe git:
            </label>
            <input
              id="archive-jump-date"
              type="date"
              className="archive-date-input"
              max={today}
              value={jumpDate}
              onChange={(e) => setJumpDate(e.target.value)}
              aria-label="Geçmiş bir tarihe git"
            />
            <button type="button" className="status-banner-btn" onClick={handleJump}>
              Aç
            </button>
          </div>
          <p className="archive-seal-note">
            Gelecek günler sürpriz bozulmasın diye mühürlüdür; geçmiş tüm günlere bakabilirsiniz.
          </p>
        </div>

        <div className="archive-list">
          {displayedItems.length === 0 ? (
            <div className="archive-empty">
              {query.trim()
                ? 'Aramanızla eşleşen saklanmış yaprak bulunamadı.'
                : 'Henüz saklama kutunuz boş. İlk yaprağınızı kopardığınızda veya yıldızladığınızda burada birikecek.'}
            </div>
          ) : (
            displayedItems.map(({ dateKey, matchedFields }) => {
              const d = getCalendarDates(dateKey);
              const content = getDayContent(dateKey);
              const note = state.notes[dateKey];
              const isSaved = state.savedDateKeys.includes(dateKey);
              const isTorn = state.tornDateKeys.includes(dateKey);
              return (
                <button
                  key={dateKey}
                  type="button"
                  className="archive-item"
                  onClick={() => {
                    onSelectDate(dateKey);
                    onClose();
                  }}
                >
                  <div className="archive-item-top">
                    <span className="archive-item-date">{d.gregorianLong}</span>
                    <span className="archive-item-badges">
                      {isSaved && <span className="stamp-tag">Saklı</span>}
                      {isTorn && <span className="stamp-tag">Koparılmış</span>}
                      {note && <span className="stamp-tag stamp-tag-note">Notlu</span>}
                    </span>
                  </div>
                  <div className="archive-item-meta">
                    {content.dish.name} · {content.girlName.name} &amp; {content.boyName.name}
                  </div>
                  {matchedFields && matchedFields.length > 0 && (
                    <div className="archive-item-meta">
                      Eşleşme: {matchedFields.join(', ')}
                    </div>
                  )}
                  {note && (
                    <p className="archive-item-note">
                      “{note.length > 84 ? `${note.slice(0, 81)}…` : note}”
                    </p>
                  )}
                </button>
              );
            })
          )}
        </div>

        <footer className="archive-footer">
          <div className="archive-backup-row">
            <button type="button" className="tool-btn" onClick={onExportBackup}>
              <IconDownload size={13} />
              <span>Yedeği İndir</span>
            </button>
            <button
              type="button"
              className="tool-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <IconUpload size={13} />
              <span>Yedekten Yükle</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                void handleFileSelected(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          {backupFeedback && (
            <p className={`backup-status${backupFeedback.ok ? '' : ' is-error'}`}>
              {backupFeedback.message}
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}
