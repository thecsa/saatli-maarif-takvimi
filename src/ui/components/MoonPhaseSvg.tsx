import { useId } from 'react';
import { computeMoonSvgPath } from '../../core/astronomy';

interface MoonPhaseSvgProps {
  phaseAngleDeg: number;
  size?: number;
  label: string;
}

/** Shared single-pass lunar maria geometry (never duplicated across shadow/light layers). */
function LunarMaria() {
  return (
    <>
      <ellipse cx="30" cy="30" rx="9.5" ry="8" transform="rotate(-18 30 30)" />
      <ellipse cx="47" cy="27" rx="7" ry="5.5" transform="rotate(12 47 27)" />
      <ellipse cx="56" cy="40" rx="8" ry="10" transform="rotate(10 56 40)" />
      <ellipse cx="35" cy="52" rx="6.5" ry="4.5" transform="rotate(-8 35 52)" />
      <ellipse cx="51" cy="56" rx="5" ry="4" />
    </>
  );
}

export function MoonPhaseSvg({ phaseAngleDeg, size = 76, label }: MoonPhaseSvgProps) {
  const uid = useId().replace(/:/g, '');
  const r = 40;
  const { litPath, isFull, isNew } = computeMoonSvgPath(phaseAngleDeg, r);
  const clipId = `moon-clip-${uid}`;
  const fullDiscPath = `M ${r} 0 A ${r} ${r} 0 1 1 ${r} ${2 * r} A ${r} ${r} 0 1 1 ${r} 0 Z`;
  const activeLitPath = isFull ? fullDiscPath : litPath;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 88"
      role="img"
      aria-label={`Ay görünümü: ${label}`}
      className="moon-svg"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="44" cy="44" r={r} />
        </clipPath>
        {!isNew && (
          <clipPath id={`${clipId}-lit-region`}>
            <path d={activeLitPath} transform="translate(4, 4)" />
          </clipPath>
        )}
        <filter id={`${clipId}-maria-soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="0.9" />
        </filter>
        <radialGradient id={`${clipId}-lit`} cx="46%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#f4edda" />
          <stop offset="72%" stopColor="#e4dbc3" />
          <stop offset="100%" stopColor="#c9bc9f" />
        </radialGradient>
        <radialGradient id={`${clipId}-dark`} cx="55%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#2c2b28" />
          <stop offset="100%" stopColor="#1b1a17" />
        </radialGradient>
      </defs>

      {/* Shadow hemisphere */}
      <circle cx="44" cy="44" r={r} fill={`url(#${clipId}-dark)`} />

      <g clipPath={`url(#${clipId})`}>
        {/* Subtle dark-side surface depth */}
        <g filter={`url(#${clipId}-maria-soft)`} opacity="0.2" fill="#4e4a42">
          <LunarMaria />
        </g>

        {/* Illuminated hemisphere (accurate northern hemisphere orientation) */}
        {!isNew && (
          <>
            <path
              d={activeLitPath}
              transform="translate(4, 4)"
              fill={`url(#${clipId}-lit)`}
            />
            {/* Single aligned maria pass clipped strictly to the lit region */}
            <g
              clipPath={`url(#${clipId}-lit-region)`}
              filter={`url(#${clipId}-maria-soft)`}
              opacity="0.14"
              fill="#7d725b"
            >
              <LunarMaria />
            </g>
            {/* Whisper-soft terminator feather for woodblock/lithograph warmth */}
            <path
              d={activeLitPath}
              transform="translate(4, 4)"
              fill="none"
              stroke="rgba(30,29,26,0.16)"
              strokeWidth="1.2"
            />
          </>
        )}
      </g>

      {/* Crisp fine press-ink rim */}
      <circle
        cx="44"
        cy="44"
        r={r}
        fill="none"
        stroke="rgba(30, 29, 26, 0.78)"
        strokeWidth="1.25"
      />
    </svg>
  );
}
