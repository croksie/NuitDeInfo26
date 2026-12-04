import { ERA_INFO, yearToEra, type EraId, type Exhibit } from '../types.ts';

interface EraRoomSceneProps {
  year: number;
  exhibits: Exhibit[];
  memorizedIds: Set<string>;
  onSelectExhibit: (exhibit: Exhibit) => void;
  onJumpYear: (year: number) => void;
  onOpenAdd: () => void;
}

function EraBackdropSvg({ era, year }: { era: EraId; year: number }) {
  if (era === 'web2') {
    return (
      <svg className="scene-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="aeroSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284c7" />
            <stop offset="55%" stopColor="#0e7490" />
            <stop offset="100%" stopColor="#083344" />
          </linearGradient>
        </defs>
        <rect width="1200" height="675" fill="url(#aeroSky)" />
        {/* Bulles Frutiger Aero */}
        <circle cx="200" cy="140" r="85" fill="rgba(255,255,255,0.14)" stroke="rgba(255,255,255,0.4)" />
        <circle cx="960" cy="180" r="110" fill="rgba(163,230,53,0.15)" stroke="rgba(255,255,255,0.35)" />
        <circle cx="620" cy="110" r="52" fill="rgba(255,255,255,0.18)" />
        {/* Panneau vitré glossy */}
        <rect x="80" y="210" width="1040" height="250" rx="28" fill="rgba(255,255,255,0.1)" stroke="rgba(186,230,253,0.5)" strokeWidth="2" />
        {/* Sol damier clair */}
        <polygon points="0,470 1200,470 1200,675 0,675" fill="rgba(6, 40, 71, 0.85)" />
        <text x="1110" y="635" textAnchor="end" fill="rgba(255,255,255,0.14)" fontSize="96" fontWeight="800">
          {year}
        </text>
      </svg>
    );
  }

  if (era === 'memes') {
    return (
      <svg className="scene-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1200" height="675" fill="#1e1233" />
        {/* Grille synthwave / pop */}
        {[140, 220, 300, 380, 460].map((y) => (
          <line key={y} x1="0" y1={y} x2="1200" y2={y} stroke="rgba(244,114,182,0.15)" strokeWidth="2" />
        ))}
        <circle cx="600" cy="240" r="130" fill="rgba(250,204,21,0.16)" stroke="#f472b6" strokeWidth="4" />
        {/* Cadres pop-art */}
        <rect x="100" y="190" width="220" height="160" rx="12" fill="rgba(244,114,182,0.12)" stroke="#facc15" strokeWidth="3" />
        <rect x="880" y="190" width="220" height="160" rx="12" fill="rgba(56,189,248,0.12)" stroke="#f472b6" strokeWidth="3" />
        <polygon points="0,475 1200,475 1200,675 0,675" fill="#130924" />
        <text x="1110" y="635" textAnchor="end" fill="rgba(250,204,21,0.14)" fontSize="96" fontWeight="800">
          {year}
        </text>
      </svg>
    );
  }

  if (era === 'ai') {
    return (
      <svg className="scene-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <rect width="1200" height="675" fill="#070b14" />
        {/* Nuage de gaussiennes / nœuds neuronaux */}
        <g stroke="rgba(129,140,248,0.3)" strokeWidth="1.5">
          <line x1="220" y1="180" x2="540" y2="140" />
          <line x1="540" y1="140" x2="880" y2="210" />
          <line x1="220" y1="180" x2="600" y2="310" />
          <line x1="600" y1="310" x2="880" y2="210" />
        </g>
        {[
          [220, 180, '#818cf8'],
          [540, 140, '#2dd4bf'],
          [880, 210, '#818cf8'],
          [600, 310, '#38bdf8']
        ].map(([cx, cy, fill], idx) => (
          <circle key={idx} cx={cx as number} cy={cy as number} r="14" fill={fill as string} opacity="0.55" />
        ))}
        <polygon points="0,475 1200,475 1200,675 0,675" fill="#0d1526" />
        <line x1="0" y1="475" x2="1200" y2="475" stroke="#818cf8" strokeWidth="2" />
        <text x="1110" y="635" textAnchor="end" fill="rgba(129,140,248,0.16)" fontSize="96" fontWeight="800">
          {year}
        </text>
      </svg>
    );
  }

  // solarpunk (2033-2046)
  return (
    <svg className="scene-svg" viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="solarSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#134e4a" />
          <stop offset="100%" stopColor="#0c2419" />
        </linearGradient>
      </defs>
      <rect width="1200" height="675" fill="url(#solarSky)" />
      {/* Soleil doux et arches organiques en mycélium */}
      <circle cx="600" cy="175" r="105" fill="rgba(251,191,36,0.22)" />
      <path
        d="M 100 475 Q 250 120 420 475"
        fill="rgba(52,211,153,0.12)"
        stroke="rgba(110,231,183,0.45)"
        strokeWidth="3"
      />
      <path
        d="M 780 475 Q 950 120 1100 475"
        fill="rgba(52,211,153,0.12)"
        stroke="rgba(110,231,183,0.45)"
        strokeWidth="3"
      />
      <polygon points="0,475 1200,475 1200,675 0,675" fill="#081a12" />
      <text x="1110" y="635" textAnchor="end" fill="rgba(110,231,183,0.16)" fontSize="96" fontWeight="800">
        {year}
      </text>
    </svg>
  );
}

export function EraRoomScene({
  year,
  exhibits,
  memorizedIds,
  onSelectExhibit,
  onJumpYear,
  onOpenAdd
}: EraRoomSceneProps) {
  const era = yearToEra(year);
  const info = ERA_INFO[era];

  const exactYearExhibits = exhibits.filter((e) => e.year === year);
  const eraExhibits = exhibits.filter((e) => e.era === era);
  const displayExhibits = exactYearExhibits.length > 0 ? exactYearExhibits : eraExhibits.slice(0, 4);

  return (
    <section className="scene-frame" aria-label={`Salle de l'année ${year}`}>
      <EraBackdropSvg era={era} year={year} />

      <div className="scene-overlay-header">
        <div className="scene-title-box">
          <h2>
            Salle {year} — {info.label}
          </h2>
          <p>
            {exactYearExhibits.length > 0
              ? `${exactYearExhibits.length} découverte(s) exposée(s) en ${year}. Clique sur un socle pour inspecter.`
              : `Aucune archive enregistrée précisément en ${year} — aperçu des découvertes voisines de l'ère ${info.years}.`}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          style={{ pointerEvents: 'auto' }}
          onClick={onOpenAdd}
        >
          + Ajouter en {year}
        </button>
      </div>

      {displayExhibits.map((ex, idx) => {
        const visited = memorizedIds.has(ex.id);
        const left = exactYearExhibits.length > 0 ? ex.spotX : 20 + idx * 20;
        const top = exactYearExhibits.length > 0 ? ex.spotY : 56 + (idx % 2 === 0 ? -4 : 6);
        return (
          <button
            key={ex.id}
            type="button"
            className={`hotspot ${visited ? 'hotspot-visited' : 'hotspot-pulse'}`}
            style={{ left: `${left}%`, top: `${top}%` }}
            onClick={() => onSelectExhibit(ex)}
          >
            <span className="hotspot-icon" aria-hidden="true">
              {ex.icon}
            </span>
            <span className="hotspot-label">{ex.title}</span>
            <span className="hotspot-sub">
              {ex.year} {visited ? '• Mémorisé ✓' : `• ${ex.rarity}`}
            </span>
          </button>
        );
      })}

      {/* Accès rapide vers d'autres années de l'ère qui ont des découvertes */}
      <div
        style={{
          position: 'absolute',
          left: '1rem',
          bottom: '0.85rem',
          zIndex: 4,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.35rem'
        }}
      >
        {Array.from(new Set(eraExhibits.map((e) => e.year))).map((y) => (
          <button
            key={y}
            type="button"
            className={`era-tab ${y === year ? 'active' : ''}`}
            onClick={() => onJumpYear(y)}
          >
            {y}
          </button>
        ))}
      </div>
    </section>
  );
}

