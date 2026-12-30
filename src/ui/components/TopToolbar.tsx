import { IconBox, IconSpeakerOff, IconSpeakerOn } from './Icons';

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
        <span>Saatli Maarif Takvimi · İzmir</span>
      </div>

      <div className="toolbar-actions">
        <button
          type="button"
          className="tool-btn"
          onClick={onToggleSound}
          aria-pressed={soundEnabled}
          title={soundEnabled ? 'Kağıt seslerini kapat' : 'Kağıt seslerini aç'}
        >
          {soundEnabled ? <IconSpeakerOn size={14} /> : <IconSpeakerOff size={14} />}
          <span>{soundEnabled ? 'Ses Açık' : 'Sessiz'}</span>
        </button>

        <button type="button" className="tool-btn" onClick={onOpenArchive}>
          <IconBox size={14} />
          <span>Saklanan Yapraklar</span>
          <span className="tool-btn-count">{archiveCount}</span>
        </button>
      </div>
    </nav>
  );
}
