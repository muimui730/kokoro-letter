export function WashiFilterDefs() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      className="washi-filter-defs"
      style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden', pointerEvents: 'none' }}
    >
      <defs>
        <filter id="washi-fiber" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.65"
            numOctaves="2"
            stitchTiles="stitch"
            result="washiNoise"
          />
          <feColorMatrix type="saturate" values="0" in="washiNoise" result="washiMono" />
          <feComponentTransfer in="washiMono" result="washiSoft">
            <feFuncA type="linear" slope="0.09" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="washiSoft" mode="multiply" />
        </filter>

        <linearGradient id="goldfoil-sheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B88930" />
          <stop offset="28%" stopColor="#F5E2A8" />
          <stop offset="52%" stopColor="#C9A24E" />
          <stop offset="76%" stopColor="#F7E7B4" />
          <stop offset="100%" stopColor="#A97B27" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default WashiFilterDefs;
