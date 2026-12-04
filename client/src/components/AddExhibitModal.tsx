import { useState, type FormEvent } from 'react';
import type { Exhibit, ExhibitCategory } from '../types.ts';

interface AddExhibitModalProps {
  defaultYear: number;
  onCreated: (exhibit: Exhibit) => void;
  onClose: () => void;
}

export default function AddExhibitModal({
  defaultYear,
  onCreated,
  onClose
}: AddExhibitModalProps) {
  const [year, setYear] = useState(defaultYear);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [anecdote, setAnecdote] = useState('');
  const [category, setCategory] = useState<ExhibitCategory>('tech');
  const [icon, setIcon] = useState('💡');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/exhibits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          year,
          title,
          subtitle,
          description,
          anecdote: anecdote || undefined,
          category,
          icon
        })
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(body.error || 'Champs invalides');
      }
      const data = (await res.json()) as { exhibit: Exhibit };
      onCreated(data.exhibit);
    } catch (err) {
      setError((err as Error).message || 'Erreur lors de l’ajout');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-exhibit-title"
      onClick={onClose}
    >
      <div className="comic-modal" onClick={(e) => e.stopPropagation()}>
        <div className="comic-modal-banner">
          <div>
            <h2
              id="add-exhibit-title"
              style={{ margin: 0, fontFamily: 'var(--font-title)', color: 'var(--ink)' }}
            >
              ✍️ Consigner un Souvenir
            </h2>
            <p style={{ margin: '0.2rem 0 0', fontWeight: 700, fontSize: '0.85rem', color: 'var(--ink)' }}>
              Apparaît aussitôt comme objet cliquable dans sa salle !
            </p>
          </div>
          <button type="button" className="comic-btn" onClick={onClose} aria-label="Fermer">
            ✕
          </button>
        </div>

        <div className="comic-modal-body">
          <form className="comic-form" onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.55rem' }}>
              <label>
                Année
                <input
                  type="number"
                  min={2006}
                  max={2046}
                  required
                  value={year}
                  onChange={(e) => setYear(Number(e.target.value))}
                />
              </label>
              <label>
                Catégorie
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ExhibitCategory)}
                >
                  <option value="tech">Tech</option>
                  <option value="insolite">Insolite</option>
                  <option value="culture">Culture</option>
                  <option value="ecologie">Écologie</option>
                  <option value="sante">Santé</option>
                  <option value="humain">Humain</option>
                </select>
              </label>
              <label>
                Icône
                <input
                  type="text"
                  maxLength={6}
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                />
              </label>
            </div>

            <label>
              Titre
              <input
                type="text"
                required
                minLength={3}
                maxLength={90}
                placeholder="Ex: Le Compilateur Solaire"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>

            <label>
              Accroche courte
              <input
                type="text"
                required
                minLength={3}
                maxLength={120}
                placeholder="Ex: Une invention de concours Lépine"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
              />
            </label>

            <label>
              Description
              <textarea
                required
                minLength={10}
                maxLength={450}
                rows={3}
                placeholder="Raconte ce souvenir..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>

            <label>
              Anecdote (optionnelle)
              <input
                type="text"
                maxLength={260}
                placeholder="Un détail drôle à retenir"
                value={anecdote}
                onChange={(e) => setAnecdote(e.target.value)}
              />
            </label>

            {error && (
              <p style={{ color: '#be123c', fontWeight: 800, margin: 0 }}>{error}</p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
              <button type="button" className="comic-btn" onClick={onClose}>
                Annuler
              </button>
              <button type="submit" className="comic-btn comic-btn--gold" disabled={submitting}>
                {submitting ? 'Envoi...' : 'Exposer (+20 🪙)'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
