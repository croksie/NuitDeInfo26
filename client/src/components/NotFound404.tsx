interface NotFound404Props {
  onGoHall: () => void;
  onGoCasino: () => void;
}

export default function NotFound404({ onGoHall, onGoCasino }: NotFound404Props) {
  return (
    <section className="casino-stage" aria-label="Page introuvable">
      <div className="flip-face" style={{ maxWidth: '520px', textAlign: 'center' }}>
        <div style={{ fontSize: '3rem' }} aria-hidden="true">
          🎰🃏🚫
        </div>
        <h1 style={{ fontFamily: 'var(--font-title)', fontSize: '1.9rem', margin: '0.4rem 0' }}>
          404 — Rien ne va plus !
        </h1>
        <p style={{ fontWeight: 600, lineHeight: 1.5 }}>
          Cette salle temporelle n’existe pas (ou la Croupière IA a bluffé sur l'adresse).
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.7rem', marginTop: '1rem', flexWrap: 'wrap' }}>
          <button type="button" className="comic-btn comic-btn--cyan" onClick={onGoHall}>
            🚪 Hall
          </button>
          <button type="button" className="comic-btn comic-btn--gold" onClick={onGoCasino}>
            🎰 Casino IA
          </button>
        </div>
      </div>
    </section>
  );
}
