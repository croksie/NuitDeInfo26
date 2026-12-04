interface NotFound404Props {
  onGoHall: () => void;
  onGoCasino: () => void;
}

export default function NotFound404({ onGoHall, onGoCasino }: NotFound404Props) {
  return (
    <section
      className="panel-box"
      style={{ textAlign: 'center', padding: '3rem 1.5rem', maxWidth: '640px', margin: '2rem auto' }}
      aria-label="Page introuvable"
    >
      <div style={{ fontSize: '3.2rem' }} aria-hidden="true">
        🎰🃏🚫
      </div>
      <h1 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>404 — Rien ne va plus !</h1>
      <p style={{ color: 'var(--text-muted)', lineHeight: 1.55 }}>
        Cette salle du continuum temporel n’a pas encore été construite (ou la Croupière IA a
        bluffé sur les coordonnées). Reviens au Hall d’entrée ou tente ta chance à la Table des
        Souvenirs !
      </p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.25rem', flexWrap: 'wrap' }}>
        <button type="button" className="btn btn-primary" onClick={onGoHall}>
          🚪 Retour au Hall
        </button>
        <button type="button" className="btn btn-gold" onClick={onGoCasino}>
          🎰 Aller à la Table IA
        </button>
      </div>
    </section>
  );
}

