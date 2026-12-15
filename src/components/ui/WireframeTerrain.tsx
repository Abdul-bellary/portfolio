export default function WireframeTerrain() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-[34vh] min-h-[200px] overflow-hidden"
    >
      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="terrainFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000000" stopOpacity="1" />
            <stop offset="42%" stopColor="#000000" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Faceted low-poly monochrome wireframe terrain */}
        <g stroke="rgba(255, 255, 255, 0.14)" strokeWidth="0.9" strokeLinejoin="round">
          <polygon points="0,360 0,210 140,170 190,260" fill="#070707" />
          <polygon points="140,170 290,145 190,260" fill="#0b0b0b" />
          <polygon points="190,260 290,145 370,240" fill="#060606" />
          <polygon points="290,145 450,120 370,240" fill="#0d0d0d" />
          <polygon points="370,240 450,120 560,215" fill="#080808" />
          <polygon points="450,120 620,150 560,215" fill="#0b0b0b" />
          <polygon points="560,215 620,150 740,235" fill="#060606" />
          <polygon points="620,150 810,125 740,235" fill="#0e0e0e" />
          <polygon points="740,235 810,125 940,205" fill="#080808" />
          <polygon points="810,125 1020,145 940,205" fill="#0c0c0c" />
          <polygon points="940,205 1020,145 1130,245" fill="#060606" />
          <polygon points="1020,145 1220,118 1130,245" fill="#0d0d0d" />
          <polygon points="1130,245 1220,118 1330,215" fill="#080808" />
          <polygon points="1220,118 1440,165 1330,215" fill="#0a0a0a" />
          <polygon points="1330,215 1440,165 1440,360" fill="#060606" />

          {/* Foreground higher-contrast faceted ridge */}
          <polygon points="0,360 190,260 270,360" fill="#0a0a0a" />
          <polygon points="190,260 370,240 270,360" fill="#050505" />
          <polygon points="270,360 370,240 490,330" fill="#0c0c0c" />
          <polygon points="370,240 560,215 490,330" fill="#070707" />
          <polygon points="490,330 560,215 680,320" fill="#0a0a0a" />
          <polygon points="560,215 740,235 680,320" fill="#050505" />
          <polygon points="680,320 740,235 890,335" fill="#0d0d0d" />
          <polygon points="740,235 940,205 890,335" fill="#070707" />
          <polygon points="890,335 940,205 1080,315" fill="#0a0a0a" />
          <polygon points="940,205 1130,245 1080,315" fill="#050505" />
          <polygon points="1080,315 1130,245 1290,330" fill="#0c0c0c" />
          <polygon points="1130,245 1330,215 1290,330" fill="#070707" />
          <polygon points="1290,330 1330,215 1440,360" fill="#0a0a0a" />
          <polygon
            points="270,360 490,330 680,320 890,335 1080,315 1290,330 1440,360"
            fill="#040404"
          />
        </g>

        {/* Top gradient blend into the pure black stage */}
        <rect x="0" y="0" width="1440" height="220" fill="url(#terrainFade)" />
      </svg>
    </div>
  );
}
