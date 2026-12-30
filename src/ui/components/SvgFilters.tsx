export function SvgFilters() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute', pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <defs>
        {/* Anisotropic unbleached samanlı kağıt pulp fiber & fine speck noise */}
        <filter id="samanli-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.06 0.42"
            numOctaves="3"
            seed="17"
            result="fibers"
          />
          <feColorMatrix
            type="matrix"
            values="
              0.30 0.30 0.25 0 0.36
              0.28 0.28 0.24 0 0.34
              0.24 0.23 0.20 0 0.30
              0    0    0    0.32 0
            "
            in="fibers"
            result="fiberLayer"
          />
          <feTurbulence
            type="turbulence"
            baseFrequency="0.65"
            numOctaves="2"
            seed="9"
            result="specks"
          />
          <feColorMatrix
            type="matrix"
            values="
              0.15 0.12 0.10 0 0.48
              0.14 0.11 0.09 0 0.46
              0.12 0.10 0.08 0 0.43
              0    0    0    0.16 0
            "
            in="specks"
            result="speckLayer"
          />
          <feBlend mode="multiply" in="fiberLayer" in2="speckLayer" />
        </filter>

        {/* Subtle wall plaster texture */}
        <filter id="plaster-grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.35"
            numOctaves="3"
            seed="3"
            result="wall"
          />
          <feColorMatrix
            type="matrix"
            values="
              0.2 0.2 0.2 0 0.62
              0.2 0.2 0.2 0 0.59
              0.2 0.2 0.2 0 0.54
              0   0   0   0.18 0
            "
            in="wall"
          />
        </filter>

        {/* Crisp dry 2B graphite pencil tooth for Excalifont handwritten notes */}
        <filter id="graphite-grain" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="1.1"
            numOctaves="2"
            seed="7"
            result="granule"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="granule"
            scale="0.34"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
