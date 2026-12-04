import { useEffect, useState } from 'react';
import type { Exhibit, GuidedTour } from '../types.ts';

interface GuidedTourModalProps {
  exhibits: Exhibit[];
  onJumpToExhibit: (exhibit: Exhibit) => void;
  onStartTour: (tour: GuidedTour) => void;
  onClose: () => void;
}

export default function GuidedTourModal({
  exhibits,
  onJumpToExhibit,
  onStartTour,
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
      <div className="comic-modal" onClick={(e) => e.stopPropagation()}>
        <div className="comic-modal-banner">
          <div>
            <h2
              id="tours-modal-title"
              style={{ margin: 0, fontFamily: 'var(--font-title)', color: 'var(--ink)' }}
            >
              🧭 Visites Guidées
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontWeight: 700, fontSize: '0.86rem', color: 'var(--ink)' }}>
              Clique sur une étape pour t'y téléporter.
            </p>
          </div>
          <button type="button" className="comic-btn" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </div>

        <div className="comic-modal-body">
          {loading ? (
            <p style={{ fontWeight: 700 }}>Chargement des parcours...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {tours.map((tour) => (
                <article
                  key={tour.id}
                  style={{
                    padding: '0.85rem',
                    borderRadius: '14px',
                    border: '2.5px solid var(--ink)',
                    background: '#ffffff',
                    boxShadow: '3px 3px 0 var(--ink)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="rarity-pill">{tour.theme}</span>
                    <button
                      type="button"
                      className="comic-btn comic-btn--gold"
                      style={{ padding: '0.28rem 0.72rem', fontSize: '0.82rem' }}
                      onClick={() => onStartTour(tour)}
                    >
                      ▶ Lancer la visite ({tour.exhibitIds.length} étapes)
                    </button>
                  </div>
                  <h3 style={{ margin: '0.35rem 0 0.2rem', fontFamily: 'var(--font-title)' }}>
                    {tour.title}
                  </h3>
                  <p style={{ margin: '0 0 0.6rem', fontSize: '0.86rem', fontWeight: 600 }}>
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
                          className="comic-btn"
                          style={{ padding: '0.3rem 0.65rem', fontSize: '0.8rem' }}
                          onClick={() => onJumpToExhibit(ex)}
                        >
                          {ex.icon} {ex.year} · {ex.title.slice(0, 22)}
                          {ex.title.length > 22 ? '…' : ''}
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
    </div>
  );
}
