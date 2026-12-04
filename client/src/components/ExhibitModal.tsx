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
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span className={`rarity-tag rarity-${exhibit.rarity}`}>
              {exhibit.year} · {exhibit.category} · {exhibit.rarity}
            </span>
            <h2 id="exhibit-modal-title" style={{ marginTop: '0.45rem' }}>
              <span aria-hidden="true">{exhibit.icon} </span>
              {exhibit.title}
            </h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>{exhibit.subtitle}</p>
          </div>
          <button type="button" className="btn" onClick={onClose} aria-label="Fermer la fiche">
            ✕
          </button>
        </div>

        <p style={{ lineHeight: 1.55 }}>{exhibit.description}</p>

        <div className="curator-bubble">
          <strong>Archive du Conservateur :</strong> {exhibit.anecdote}
        </div>

        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Origine : <strong>{exhibit.source}</strong> · Applaudissements :{' '}
          <strong>{exhibit.votes}</strong>
        </p>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="btn btn-gold"
            disabled={isMemorized}
            onClick={() => onMemorize(exhibit)}
          >
            {isMemorized ? '✓ Souvenir sauvegardé' : '🧠 Sauvegarder (+15 jetons)'}
          </button>

          <button type="button" className="btn btn-primary" onClick={() => onVote(exhibit.id)}>
            👏 Applaudir ({exhibit.votes})
          </button>
        </div>
      </div>
    </div>
  );
}

