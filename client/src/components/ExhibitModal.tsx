import type { Exhibit } from '../types.ts';

interface ExhibitModalProps {
  exhibit: Exhibit;
  isMemorized: boolean;
  onMemorize: (exhibit: Exhibit) => void;
  onVote: (exhibitId: string) => void;
  onClose: () => void;
}

export default function ExhibitModal({
  exhibit,
  isMemorized,
  onMemorize,
  onVote,
  onClose
}: ExhibitModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exhibit-modal-title"
      onClick={onClose}
    >
      <article className="comic-modal" onClick={(e) => e.stopPropagation()}>
        <header className="comic-modal-banner">
          <div>
            <span className="rarity-pill">
              {exhibit.year} · {exhibit.category} · {exhibit.rarity}
            </span>
            <h2
              id="exhibit-modal-title"
              style={{
                margin: '0.45rem 0 0',
                fontFamily: 'var(--font-title)',
                fontSize: '1.35rem',
                color: 'var(--ink)'
              }}
            >
              <span aria-hidden="true">{exhibit.icon} </span>
              {exhibit.title}
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontWeight: 700, fontSize: '0.9rem', color: '#0f172a' }}>
              {exhibit.subtitle}
            </p>
          </div>
          <button type="button" className="comic-btn" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </header>

        <div className="comic-modal-body">
          <p style={{ lineHeight: 1.55, marginTop: 0, fontWeight: 600 }}>{exhibit.description}</p>

          <div className="comic-speech">
            <strong>💬 Archive :</strong> {exhibit.anecdote}
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.6rem',
              marginTop: '1rem'
            }}
          >
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="comic-btn comic-btn--gold"
                disabled={isMemorized}
                onClick={() => onMemorize(exhibit)}
              >
                {isMemorized ? '✓ Sauvegardé' : '🧠 Sauvegarder (+15 🪙)'}
              </button>

              <button
                type="button"
                className="comic-btn comic-btn--cyan"
                onClick={() => onVote(exhibit.id)}
              >
                👏 {exhibit.votes}
              </button>
            </div>

            <span style={{ fontSize: '0.78rem', fontWeight: 700, opacity: 0.7 }}>
              Source : {exhibit.source}
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
