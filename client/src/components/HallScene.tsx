interface HallSceneProps {
  exhibitsCount: number;
  onEnterEra: (year: number) => void;
  onOpenCasino: () => void;
  onOpenTours: () => void;
  onOpenAdd: () => void;
}

export function HallScene({
  exhibitsCount,
  onEnterEra,
  onOpenCasino,
  onOpenTours,
  onOpenAdd
}: HallSceneProps) {
  return (
    <section className="scene-frame" aria-label="Hall d'entrée Point and Click du Musée">
      {/* Décor SVG léger du Hall d'entrée */}
      <svg
        className="scene-svg"
        viewBox="0 0 1200 675"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="hallWall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1e3a" />
            <stop offset="68%" stopColor="#172c52" />
            <stop offset="100%" stopColor="#0b1426" />
          </linearGradient>
          <linearGradient id="hallFloor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a5f" />
            <stop offset="100%" stopColor="#0a1222" />
          </linearGradient>
          <radialGradient id="domeGlow" cx="50%" cy="22%" r="42%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1200" height="675" fill="url(#hallWall)" />
        <rect width="1200" height="675" fill="url(#domeGlow)" />

        {/* Verrière temporelle */}
        <path
          d="M 350 220 A 250 180 0 0 1 850 220 Z"
          fill="rgba(56,189,248,0.08)"
          stroke="rgba(125,211,252,0.45)"
          strokeWidth="3"
        />
        <line x1="600" y1="40" x2="600" y2="220" stroke="rgba(125,211,252,0.3)" strokeWidth="2" />
        <line x1="470" y1="78" x2="530" y2="220" stroke="rgba(125,211,252,0.25)" strokeWidth="2" />
        <line x1="730" y1="78" x2="670" y2="220" stroke="rgba(125,211,252,0.25)" strokeWidth="2" />

        {/* Colonnes classiques */}
        {[120, 310, 890, 1080].map((x) => (
          <g key={x}>
            <rect x={x - 20} y="150" width="40" height="330" fill="rgba(226,232,240,0.12)" stroke="rgba(148,163,184,0.25)" />
            <rect x={x - 28} y="140" width="56" height="14" rx="4" fill="rgba(251,191,36,0.35)" />
            <rect x={x - 28} y="475" width="56" height="16" rx="4" fill="rgba(251,191,36,0.28)" />
          </g>
        ))}

        {/* Arches des deux ailes */}
        <path
          d="M 160 480 L 160 300 A 65 65 0 0 1 290 300 L 290 480 Z"
          fill="rgba(34,211,238,0.14)"
          stroke="#38bdf8"
          strokeWidth="3"
        />
        <path
          d="M 910 480 L 910 300 A 65 65 0 0 1 1040 300 L 1040 480 Z"
          fill="rgba(52,211,153,0.14)"
          stroke="#34d399"
          strokeWidth="3"
        />

        {/* Sol en perspective */}
        <polygon points="0,480 1200,480 1200,675 0,675" fill="url(#hallFloor)" />
        <line x1="0" y1="480" x2="1200" y2="480" stroke="rgba(251,191,36,0.4)" strokeWidth="2" />
        <line x1="600" y1="480" x2="600" y2="675" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <line x1="350" y1="480" x2="120" y2="675" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        <line x1="850" y1="480" x2="1080" y2="675" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />

        {/* Tapis rouge central vers la table casino */}
        <polygon points="520,480 680,480 780,675 420,675" fill="rgba(225,29,72,0.38)" />
      </svg>

      <div className="scene-overlay-header">
        <div className="scene-title-box">
          <h1>Hall d'entrée — Le Musée des Réussites (2006–2046)</h1>
          <p>
            De retour de 2046 après un prompt hasardeux, explore {exhibitsCount} souvenirs exposés
            avant qu'ils ne s'effacent. Clique sur une zone du hall !
          </p>
        </div>
      </div>

      {/* Hotspots Point & Click */}
      <button
        type="button"
        className="hotspot hotspot-pulse"
        style={{ left: '19%', top: '53%' }}
        onClick={() => onEnterEra(2006)}
      >
        <span className="hotspot-icon" aria-hidden="true">🚪</span>
        <span className="hotspot-label">Aile du Passé</span>
        <span className="hotspot-sub">2006–2026</span>
      </button>

      <button
        type="button"
        className="hotspot"
        style={{ left: '50%', top: '38%' }}
        onClick={onOpenTours}
      >
        <span className="hotspot-icon" aria-hidden="true">🧭</span>
        <span className="hotspot-label">Borne Visites Guidées</span>
        <span className="hotspot-sub">Parcours thématiques</span>
      </button>

      <button
        type="button"
        className="hotspot hotspot-pulse"
        style={{ left: '50%', top: '76%' }}
        onClick={onOpenCasino}
      >
        <span className="hotspot-icon" aria-hidden="true">🎰</span>
        <span className="hotspot-label">Table des Souvenirs</span>
        <span className="hotspot-sub">Casino + IA Bluff</span>
      </button>

      <button
        type="button"
        className="hotspot"
        style={{ left: '24%', top: '80%' }}
        onClick={onOpenAdd}
      >
        <span className="hotspot-icon" aria-hidden="true">✍️</span>
        <span className="hotspot-label">Guichet des Archives</span>
        <span className="hotspot-sub">Ajouter un souvenir</span>
      </button>

      <button
        type="button"
        className="hotspot hotspot-pulse"
        style={{ left: '81%', top: '53%' }}
        onClick={() => onEnterEra(2046)}
      >
        <span className="hotspot-icon" aria-hidden="true">🌱</span>
        <span className="hotspot-label">Aile du Futur</span>
        <span className="hotspot-sub">2027–2046</span>
      </button>
    </section>
  );
}

