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
              width="52"
              height="52"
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
              {/* Hanging ring */}
              <circle cx="32" cy="7" r="4" fill="none" stroke="url(#clock-rim-grad)" strokeWidth="2.5" />
              {/* Outer brass bezel */}
              <circle cx="32" cy="34" r="24" fill="url(#clock-rim-grad)" />
              {/* Inner dial */}
              <circle cx="32" cy="34" r="19.5" fill="url(#clock-face-grad)" stroke="#5b1518" strokeWidth="1" />
              {/* Hour ticks */}
              {Array.from({ length: 12 }).map((_, i) => {
                const angle = (i * 30 * Math.PI) / 180;
                const inner = i % 3 === 0 ? 13.5 : 15.5;
                const outer = 17.8;
                return (
                  <line
                    key={i}
                    x1={32 + Math.sin(angle) * inner}
                    y1={34 - Math.cos(angle) * inner}
                    x2={32 + Math.sin(angle) * outer}
                    y2={34 - Math.cos(angle) * outer}
                    stroke="#2c1d18"
                    strokeWidth={i % 3 === 0 ? 1.8 : 1}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Classic 10:10 watch hands */}
              <line x1="32" y1="34" x2="22.5" y2="27" stroke="#1f1815" strokeWidth="2.4" strokeLinecap="round" />
              <line x1="32" y1="34" x2="43" y2="25.5" stroke="#1f1815" strokeWidth="1.7" strokeLinecap="round" />
              <line x1="32" y1="34" x2="32" y2="45" stroke="#9f1c1c" strokeWidth="1" strokeLinecap="round" />
              <circle cx="32" cy="34" r="2.2" fill="#9f1c1c" />
            </svg>

            <div className="masthead-text">
              <h1 className="masthead-title">SAATLİ MAARİF</h1>
              <p className="masthead-subtitle">İzmir · Halk ve Gökyüzü Takvimi</p>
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
