import { useEffect, useState } from 'react';
import type { Exhibit, GuidedTour } from '../types.ts';

interface GuidedTourModalProps {
  exhibits: Exhibit[];
  onJumpToExhibit: (exhibit: Exhibit) => void;
  onClose: () => void;
}

export default function GuidedTourModal({
  exhibits,
  onJumpToExhibit,
  onClose
}: GuidedTourModalProps) {
  const [tours, setTours] = useState<GuidedTour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/tours', { signal: controller.signal })
      .then((r) => r.json())
      .then((data: { tours: GuidedTour[] }) => setTours(data.tours))
      .catch(() => {})
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, []);

  const exhibitMap = new Map(exhibits.map((e) => [e.id, e]));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tours-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="tours-modal-title">🧭 Visites Guidées du Musée</h2>
            <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Choisis une étape pour te téléporter directement dans la salle correspondante.
            </p>
          </div>
          <button type="button" className="btn" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </div>

        {loading ? (
          <p>Chargement des parcours...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {tours.map((tour) => (
              <article
                key={tour.id}
                style={{
                  padding: '0.9rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.04)'
                }}
              >
                <span className="rarity-tag rarity-rare">{tour.theme}</span>
                <h3 style={{ margin: '0.4rem 0 0.2rem' }}>{tour.title}</h3>
                <p style={{ margin: '0 0 0.65rem', fontSize: '0.86rem', color: 'var(--text-muted)' }}>
                  {tour.description}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {tour.exhibitIds.map((id) => {
                    const ex = exhibitMap.get(id);
                    if (!ex) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        className="era-tab"
                        onClick={() => onJumpToExhibit(ex)}
                      >
                        {ex.icon} {ex.year} · {ex.title.slice(0, 26)}
                        {ex.title.length > 26 ? '…' : ''}
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

