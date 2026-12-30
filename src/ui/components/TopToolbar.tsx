interface TopToolbarProps {
  archiveCount: number;
  soundEnabled: boolean;
  onOpenArchive: () => void;
  onToggleSound: () => void;
}

export function TopToolbar({
  archiveCount,
  soundEnabled,
  onOpenArchive,
  onToggleSound,
}: TopToolbarProps) {
  return (
    <nav className="top-toolbar" aria-label="Takvim araçları">
      <div className="toolbar-brand">
        <span className="toolbar-brand-dot" aria-hidden="true" />
        <span>Saatli Maarif · İzmir</span>
      </div>

      <div className="toolbar-actions">
        <button
          type="button"
          className="tool-btn"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Kağıt seslerini kapat' : 'Kağıt seslerini aç'}
        >
          <span>{soundEnabled ? '🔊 Ses Açık' : '🔇 Sessiz'}</span>
        </button>

        <button type="button" className="tool-btn" onClick={onOpenArchive}>
          <span>Saklanan Yapraklar</span>
          <span className="tool-btn-count">{archiveCount}</span>
        </button>
      </div>
    </nav>
  );
}
