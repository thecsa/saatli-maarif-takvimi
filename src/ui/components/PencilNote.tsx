import { useEffect, useState } from 'react';

interface PencilNoteProps {
  dateKey: string;
  value: string;
  onChange: (nextText: string) => void;
}

export function PencilNote({ dateKey, value, onChange }: PencilNoteProps) {
  const [status, setStatus] = useState<'idle' | 'saved'>('idle');

  useEffect(() => {
    setStatus('idle');
  }, [dateKey]);

  const handleChange = (next: string) => {
    onChange(next);
    setStatus(next.trim().length > 0 ? 'saved' : 'idle');
  };

  return (
    <div className="pencil-note-wrap">
      <div className="pencil-note-header">
        <label htmlFor={`pencil-note-${dateKey}`} className="pencil-note-label">
          ✎ Kurşun Kalem Notu
        </label>
        <span className="pencil-save-status" aria-live="polite">
          {status === 'saved'
            ? 'Yaprağın arkasına kaydedildi'
            : value.trim().length > 0
              ? 'Not kayıtlı'
              : 'İstersen bu güne küçük bir iz bırak'}
        </span>
      </div>
      <textarea
        id={`pencil-note-${dateKey}`}
        aria-label="Kurşun Kalem Notu"
        className="pencil-textarea"
        placeholder="Bugün hava nasıldı, sofrada ne vardı, gökyüzünde ay nasıl görünüyordu…"
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        rows={3}
      />
    </div>
  );
}
