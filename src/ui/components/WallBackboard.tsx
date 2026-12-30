import type { ReactNode } from 'react';

interface WallBackboardProps {
  children: ReactNode;
}

export function WallBackboard({ children }: WallBackboardProps) {
  return (
    <div className="wall-stage">
      <div className="wall-nail" aria-hidden="true" />
      <div className="backboard">
        <div className="backboard-inner-frame">
          <div className="backboard-masthead">
            <svg
              className="masthead-clock"
              width="54"
              height="54"
              viewBox="0 0 64 64"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="clock-face-grad" cx="45%" cy="38%" r="60%">
                  <stop offset="0%" stopColor="#f5ebd5" />
                  <stop offset="100%" stopColor="#d8caa9" />
                </radialGradient>
                <linearGradient id="clock-rim-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#f0dfa8" />
                  <stop offset="50%" stopColor="#b99148" />
                  <stop offset="100%" stopColor="#6f501e" />
                </linearGradient>
              </defs>
              {/* Hanging ring + crown stem */}
              <circle cx="32" cy="6.5" r="3.8" fill="none" stroke="url(#clock-rim-grad)" strokeWidth="2.2" />
              <rect x="29.5" y="10" width="5" height="3.2" rx="1" fill="url(#clock-rim-grad)" />
              {/* Outer brass bezel + engraved groove */}
              <circle cx="32" cy="36" r="23.5" fill="url(#clock-rim-grad)" />
              <circle cx="32" cy="36" r="21" fill="none" stroke="rgba(76,48,14,0.45)" strokeWidth="0.8" />
              {/* Inner dial */}
              <circle cx="32" cy="36" r="19" fill="url(#clock-face-grad)" stroke="#5b1518" strokeWidth="1" />
              <circle cx="32" cy="36" r="17.2" fill="none" stroke="rgba(91,21,24,0.2)" strokeWidth="0.6" />
              {/* Hour ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const inner = i % 3 === 0 ? 12.6 : 14.8;
                const outer = 16.9;
                return (
                  <line
                    key={i}
                    x1={32 + Math.sin(angle) * inner}
                    y1={36 - Math.cos(angle) * inner}
                    x2={32 + Math.sin(angle) * outer}
                    y2={36 - Math.cos(angle) * outer}
                    stroke="#2c1d18"
                    strokeWidth={i % 3 === 0 ? 1.85 : 0.9}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Classic 10:10 tapered watch hands */}
              <path d="M32 36 L22.2 29.4 L23.4 27.9 Z" fill="#1f1815" />
              <path d="M32 36 L43.4 27.1 L42.2 25.8 Z" fill="#1f1815" />
              <line x1="32" y1="36" x2="32" y2="47.2" stroke="#931d19" strokeWidth="0.95" strokeLinecap="round" />
              <circle cx="32" cy="36" r="2.2" fill="#931d19" />
              <circle cx="32" cy="36" r="0.8" fill="#f0dfa8" />
            </svg>

            <div className="masthead-text">
              <h1 className="masthead-title">SAATLİ MAARİF TAKVİMİ</h1>
              <p className="masthead-subtitle">İzmir · Halk ve Gökyüzü</p>
            </div>
          </div>
        </div>

        <div className="brass-clasp" aria-hidden="true">
          <span className="brass-rivet" />
          <span className="brass-rivet" />
        </div>

        {children}
      </div>
    </div>
  );
}
