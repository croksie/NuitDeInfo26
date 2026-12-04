import { AtmosphereOverlay } from './AtmosphereOverlay.tsx';

interface HallSceneProps {
  ecoMode: boolean;
  showIntro: boolean;
  onDismissIntro: () => void;
  onEnterEra: (year: number) => void;
  onOpenCasino: () => void;
  onOpenTours: () => void;
  onOpenAdd: () => void;
  onHoverAction: (label: string | null) => void;
}

export function HallScene({
  ecoMode,
  showIntro,
  onDismissIntro,
  onEnterEra,
  onOpenCasino,
  onOpenTours,
  onOpenAdd,
  onHoverAction
}: HallSceneProps) {
  return (
    <section className="scene-viewport" aria-label="Hall d'entrée Point and Click du Musée">
      <div
        className="scene-bg-layer"
        style={{ backgroundImage: "url('/scenes/hall.jpg')" }}
      />
      <div className="scene-vignette" />
      {!ecoMode && <AtmosphereOverlay mode="hall" />}

      {/* Aile du Passé — arche cyan à gauche */}
      <button
        type="button"
        className="hotspot-medallion hotspot-medallion--hall"
        style={{ left: '12%', top: '53%', '--bob-delay': '0s' } as React.CSSProperties}
        onClick={() => onEnterEra(2006)}
        onMouseEnter={() => onHoverAction("▶ Entrer dans l'Aile du Passé (2006–2026)")}
        onMouseLeave={() => onHoverAction(null)}
        onFocus={() => onHoverAction("▶ Entrer dans l'Aile du Passé (2006–2026)")}
        onBlur={() => onHoverAction(null)}
        aria-label="Entrer dans l'Aile du Passé (2006–2026)"
      >
        <span className="hotspot-emoji" aria-hidden="true">🕰️</span>
        <span className="hotspot-tooltip">Aile du Passé · 2006–2026</span>
      </button>

      {/* Guichet des Archives — comptoir doré en bas à gauche */}
      <button
        type="button"
        className="hotspot-medallion hotspot-medallion--hall"
        style={{ left: '26%', top: '69%', '--bob-delay': '0.5s' } as React.CSSProperties}
        onClick={onOpenAdd}
        onMouseEnter={() => onHoverAction('✍️ Consigner une nouvelle découverte au guichet')}
        onMouseLeave={() => onHoverAction(null)}
        onFocus={() => onHoverAction('✍️ Consigner une nouvelle découverte au guichet')}
        onBlur={() => onHoverAction(null)}
        aria-label="Consigner un nouveau souvenir"
      >
        <span className="hotspot-emoji" aria-hidden="true">✍️</span>
        <span className="hotspot-tooltip">Guichet · Ajouter un souvenir</span>
      </button>

      {/* Borne Visites Guidées — arche centrale */}
      <button
        type="button"
        className="hotspot-medallion hotspot-medallion--hall"
        style={{ left: '50%', top: '57%', '--bob-delay': '1.1s' } as React.CSSProperties}
        onClick={onOpenTours}
        onMouseEnter={() => onHoverAction('🧭 Choisir une visite guidée thématique')}
        onMouseLeave={() => onHoverAction(null)}
        onFocus={() => onHoverAction('🧭 Choisir une visite guidée thématique')}
        onBlur={() => onHoverAction(null)}
        aria-label="Ouvrir les visites guidées"
      >
        <span className="hotspot-emoji" aria-hidden="true">🧭</span>
        <span className="hotspot-tooltip">Visites Guidées</span>
      </button>

      {/* Table des Souvenirs (Casino + IA) — table velours en bas droite */}
      <button
        type="button"
        className="hotspot-medallion hotspot-medallion--hall"
        style={{ left: '66%', top: '73%', '--bob-delay': '0.8s' } as React.CSSProperties}
        onClick={onOpenCasino}
        onMouseEnter={() => onHoverAction('🎰 Jouer avec la Croupière IA (Bluff & Cartes)')}
        onMouseLeave={() => onHoverAction(null)}
        onFocus={() => onHoverAction('🎰 Jouer avec la Croupière IA (Bluff & Cartes)')}
        onBlur={() => onHoverAction(null)}
        aria-label="Ouvrir la Table des Souvenirs (Casino + IA)"
      >
        <span className="hotspot-emoji" aria-hidden="true">🎰</span>
        <span className="hotspot-tooltip">Table des Souvenirs · Casino IA</span>
      </button>

      {/* Aile du Futur — arche émeraude à droite */}
      <button
        type="button"
        className="hotspot-medallion hotspot-medallion--hall"
        style={{ left: '88%', top: '52%', '--bob-delay': '1.4s' } as React.CSSProperties}
        onClick={() => onEnterEra(2046)}
        onMouseEnter={() => onHoverAction("🌱 Entrer dans l'Aile du Futur (2027–2046)")}
        onMouseLeave={() => onHoverAction(null)}
        onFocus={() => onHoverAction("🌱 Entrer dans l'Aile du Futur (2027–2046)")}
        onBlur={() => onHoverAction(null)}
        aria-label="Entrer dans l'Aile du Futur (2027–2046)"
      >
        <span className="hotspot-emoji" aria-hidden="true">🌱</span>
        <span className="hotspot-tooltip">Aile du Futur · 2027–2046</span>
      </button>

      {showIntro && (
        <aside className="intro-bubble" role="dialog" aria-label="Introduction du voyage temporel">
          <div style={{ fontWeight: 800, fontFamily: 'var(--font-title)', fontSize: '1.05rem', marginBottom: '0.25rem' }}>
            🌙 De retour de 2046…
          </div>
          <p style={{ margin: '0 0 0.65rem', fontSize: '0.88rem', fontWeight: 600, lineHeight: 1.45 }}>
            Ton voyage via une obscure IA s’efface déjà ! Clique sur les portes du Hall pour sauver
            les réussites de l’Humanité (2006–2046) avant l’oubli.
          </p>
          <button type="button" className="comic-btn comic-btn--gold" onClick={onDismissIntro}>
            C’est parti ! ✨
          </button>
        </aside>
      )}
    </section>
  );
}
