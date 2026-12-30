export function SvgFilters() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        {/* Organic unbleached samanlı kağıt fiber noise */}
        <filter id="samanli-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.72"
            numOctaves="4"
            seed="17"
            result="noise"
          />
          <feColorMatrix
            type="matrix"
            values="
              0.33 0.33 0.33 0 0.25
              0.31 0.31 0.31 0 0.22
              0.27 0.27 0.27 0 0.17
              0    0    0    0.34 0
            "
            in="noise"
            result="paperFiber"
          />
        </filter>

        {/* Subtle dry-graphite pencil texture for Excalifont handwritten notes */}
        <filter id="graphite-grain" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.95"
            numOctaves="2"
            seed="7"
            result="granule"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="granule"
            scale="0.75"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
