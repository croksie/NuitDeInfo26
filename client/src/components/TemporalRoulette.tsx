export interface RoulettePocket {
  year: number;
  color: string;
}

export const ROULETTE_POCKETS: RoulettePocket[] = [
  { year: 2006, color: '#0284c7' },
  { year: 2009, color: '#1e293b' },
  { year: 2011, color: '#e11d48' },
  { year: 2013, color: '#1e293b' },
  { year: 2020, color: '#c026d3' },
  { year: 2022, color: '#1e293b' },
  { year: 2023, color: '#4f46e5' },
  { year: 2026, color: '#e11d48' },
  { year: 2030, color: '#1e293b' },
  { year: 2035, color: '#0d9488' },
  { year: 2040, color: '#e11d48' },
  { year: 2046, color: '#10b981' }
];

export function findClosestPocketIndex(year: number): number {
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < ROULETTE_POCKETS.length; i += 1) {
    const dist = Math.abs(ROULETTE_POCKETS[i].year - year);
    if (dist < bestDist) {
      bestDist = dist;
      bestIdx = i;
    }
  }
  return bestIdx;
}

interface TemporalRouletteProps {
  spinning: boolean;
  wheelAngle: number;
  winFlash: boolean;
  targetYear: number | null;
  onSpinClick: () => void;
}

const CX = 140;
const CY = 140;
const OUTER_R = 104;
const INNER_R = 38;
const SLICE_DEG = 360 / ROULETTE_POCKETS.length;

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad)
  };
}

function buildWedgePath(index: number): string {
  const startAngle = index * SLICE_DEG - SLICE_DEG / 2;
  const endAngle = startAngle + SLICE_DEG;
  const p1 = polarToCartesian(CX, CY, OUTER_R, startAngle);
  const p2 = polarToCartesian(CX, CY, OUTER_R, endAngle);
  const p3 = polarToCartesian(CX, CY, INNER_R, endAngle);
  const p4 = polarToCartesian(CX, CY, INNER_R, startAngle);

  return [
    `M ${p1.x.toFixed(2)} ${p1.y.toFixed(2)}`,
    `A ${OUTER_R} ${OUTER_R} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`,
    `L ${p3.x.toFixed(2)} ${p3.y.toFixed(2)}`,
    `A ${INNER_R} ${INNER_R} 0 0 0 ${p4.x.toFixed(2)} ${p4.y.toFixed(2)}`,
    'Z'
  ].join(' ');
}

const BULB_COUNT = 16;

export function TemporalRoulette({
  spinning,
  wheelAngle,
  winFlash,
  targetYear,
  onSpinClick
}: TemporalRouletteProps) {
  return (
    <div className="roulette-stage">
      {/* Cliquet supérieur à 12h */}
      <div
        className={`roulette-flapper ${spinning ? 'roulette-flapper--spinning' : ''}`}
        aria-hidden="true"
      />

      <svg
        className="roulette-wheel-svg"
        viewBox="0 0 280 280"
        role="img"
        aria-label={
          spinning
            ? 'La roulette temporelle tourne...'
            : targetYear
              ? `Roulette temporelle arrêtée vers ${targetYear}`
              : 'Roulette temporelle du musée'
        }
      >
        <defs>
          <radialGradient id="mahoganyRim" cx="50%" cy="45%" r="55%">
            <stop offset="68%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#431407" />
          </radialGradient>
          <radialGradient id="brassTurret" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="55%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#b45309" />
          </radialGradient>
          <radialGradient id="ivoryBall" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="70%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
          </radialGradient>
        </defs>

        {/* Anneau extérieur en acajou & contour BD */}
        <circle cx={CX} cy={CY} r="134" fill="#0f172a" />
        <circle cx={CX} cy={CY} r="130" fill="url(#mahoganyRim)" stroke="#fbbf24" strokeWidth="3.5" />

        {/* Piste extérieure de la bille */}
        <circle
          cx={CX}
          cy={CY}
          r="112"
          fill="none"
          stroke="rgba(251, 191, 36, 0.35)"
          strokeWidth="12"
        />

        {/* 16 ampoules de casino animées */}
        {Array.from({ length: BULB_COUNT }).map((_, i) => {
          const pos = polarToCartesian(CX, CY, 124, (360 / BULB_COUNT) * i);
          const cls = winFlash
            ? 'roulette-bulb roulette-bulb--win'
            : spinning
              ? 'roulette-bulb roulette-bulb--chase'
              : 'roulette-bulb';
          return (
            <circle
              key={i}
              cx={pos.x}
              cy={pos.y}
              r="4.2"
              className={cls}
              style={{ '--bulb-idx': i } as React.CSSProperties}
            />
          );
        })}

        {/* Rotor tournant avec les 12 cases d'années */}
        <g
          className="roulette-rotor"
          style={{ transform: `rotate(${wheelAngle}deg)` }}
        >
          {ROULETTE_POCKETS.map((pocket, idx) => {
            const labelPos = polarToCartesian(CX, CY, 74, idx * SLICE_DEG);
            const rot = idx * SLICE_DEG;
            return (
              <g key={pocket.year}>
                <path
                  d={buildWedgePath(idx)}
                  fill={pocket.color}
                  stroke="#fbbf24"
                  strokeWidth="2"
                />
                <text
                  x={labelPos.x}
                  y={labelPos.y}
                  fill="#fffdf5"
                  fontSize="10.5"
                  fontWeight="800"
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={`rotate(${rot}, ${labelPos.x}, ${labelPos.y})`}
                  style={{ fontFamily: 'var(--font-title)', letterSpacing: '0.02em' }}
                >
                  {pocket.year}
                </text>
              </g>
            );
          })}

          {/* Rayons dorés de la tourelle centrale */}
          {[0, 90, 180, 270].map((deg) => {
            const end = polarToCartesian(CX, CY, INNER_R - 4, deg);
            return (
              <line
                key={deg}
                x1={CX}
                y1={CY}
                x2={end.x}
                y2={end.y}
                stroke="#fde047"
                strokeWidth="4"
                strokeLinecap="round"
              />
            );
          })}
        </g>

        {/* Bille d'ivoire animée (spirale inverse pendant le spin) */}
        <g
          className={`roulette-ball-orbit ${spinning ? 'roulette-ball-orbit--spinning' : ''}`}
          key={spinning ? 'spin-ball' : `idle-ball-${wheelAngle}`}
        >
          <circle
            className={`roulette-ball ${spinning ? 'roulette-ball--spinning' : ''}`}
            cx={CX}
            cy={spinning ? CY - 110 : CY - 92}
            r="6.8"
            fill="url(#ivoryBall)"
            stroke="#0f172a"
            strokeWidth="2"
          />
        </g>

        {/* Tourelle centrale cliquable */}
        <g
          onClick={spinning ? undefined : onSpinClick}
          style={{ cursor: spinning ? 'wait' : 'pointer' }}
        >
          <circle
            cx={CX}
            cy={CY}
            r="26"
            fill="url(#brassTurret)"
            stroke="#0f172a"
            strokeWidth="3"
          />
          <circle cx={CX} cy={CY} r="10" fill="#fffbeb" stroke="#0f172a" strokeWidth="2" />
          <text
            x={CX}
            y={CY + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="11"
            aria-hidden="true"
          >
            {spinning ? '⚡' : '🎲'}
          </text>
        </g>
      </svg>
    </div>
  );
}

