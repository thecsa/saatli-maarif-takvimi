import { computeMoonSvgPath } from '../../core/astronomy';

interface MoonPhaseSvgProps {
  phaseAngleDeg: number;
  size?: number;
  label: string;
}

export function MoonPhaseSvg({ phaseAngleDeg, size = 76, label }: MoonPhaseSvgProps) {
  const r = 40;
  const { litPath, isFull, isNew } = computeMoonSvgPath(phaseAngleDeg, r);
  const clipId = `moon-clip-${Math.round(phaseAngleDeg * 10)}-${size}`;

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
        <radialGradient id={`${clipId}-lit`} cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#f5eedb" />
          <stop offset="72%" stopColor="#e5dcc5" />
          <stop offset="100%" stopColor="#cfc3a7" />
        </radialGradient>
        <radialGradient id={`${clipId}-dark`} cx="55%" cy="55%" r="65%">
          <stop offset="0%" stopColor="#2f2e2b" />
          <stop offset="100%" stopColor="#1b1a17" />
        </radialGradient>
      </defs>

      {/* Dark side of the moon */}
      <circle
        cx="44"
        cy="44"
        r={r}
        fill={`url(#${clipId}-dark)`}
        stroke="#2a2722"
        strokeWidth="1.4"
      />

      {/* Very delicate moon surface craters/maria visible under shadow & light */}
      <g clipPath={`url(#${clipId})`}>
        <g opacity="0.16" fill="#46423b">
          <circle cx="31" cy="31" r="10" />
          <circle cx="49" cy="27" r="7" />
          <circle cx="57" cy="41" r="9" />
          <circle cx="36" cy="54" r="6" />
          <circle cx="52" cy="57" r="5" />
        </g>

        {/* Illuminated hemisphere (accurate northern hemisphere orientation) */}
        {!isNew && (
          <g transform="translate(4, 4)">
            <path
              d={
                isFull
                  ? `M ${r} 0 A ${r} ${r} 0 1 1 ${r} ${2 * r} A ${r} ${r} 0 1 1 ${r} 0 Z`
                  : litPath
              }
              fill={`url(#${clipId}-lit)`}
            />
            {/* Delicate print-like crater shading on lit surface */}
            <path
              d={
                isFull
                  ? `M ${r} 0 A ${r} ${r} 0 1 1 ${r} ${2 * r} A ${r} ${r} 0 1 1 ${r} 0 Z`
                  : litPath
              }
              fill="none"
              stroke="rgba(30,29,26,0.18)"
              strokeWidth="0.8"
            />
          </g>
        )}

        {/* Lit lunar maria subtly overlaid */}
        {!isNew && (
          <g clipPath={`url(#${clipId})`} opacity="0.12" fill="#6f6552">
            <circle cx="29" cy="30" r="8.5" />
            <circle cx="50" cy="28" r="6" />
            <circle cx="57" cy="42" r="7.5" />
            <circle cx="35" cy="55" r="5" />
          </g>
        )}
      </g>

      {/* Crisp fine ink ring */}
      <circle
        cx="44"
        cy="44"
        r={r}
        fill="none"
        stroke="rgba(30, 29, 26, 0.72)"
        strokeWidth="1.2"
      />
    </svg>
  );
}
