import { ERA_INFO, yearToEra, type EraId } from '../types.ts';

interface TimelineControlProps {
  mode: 'hall' | 'room';
  year: number;
  hoveredAction: string | null;
  rolling: boolean;
  onChangeYear: (year: number) => void;
  onPullLever: () => void;
  onOpenTours: () => void;
  onOpenAdd: () => void;
}

const ERAS: Array<{ id: EraId; color: string }> = [
  { id: 'web2', color: '#22d3ee' },
  { id: 'memes', color: '#f472b6' },
  { id: 'ai', color: '#818cf8' },
  { id: 'solarpunk', color: '#34d399' }
];

export function TimelineControl({
  mode,
  year,
  hoveredAction,
  rolling,
  onChangeYear,
  onPullLever,
  onOpenTours,
  onOpenAdd
}: TimelineControlProps) {
  const currentEra = yearToEra(year);

  return (
    <div className="bottom-dock-wrap">
      {hoveredAction && (
        <div className="action-verb-pill" role="status" aria-live="polite">
          {hoveredAction}
        </div>
      )}

      <nav className="chrono-dock" aria-label="Dock de navigation temporelle">
        <div className="dock-year-group">
          <button
            type="button"
            className="dock-icon-btn"
            aria-label="Année précédente"
            disabled={year <= 2006}
            onClick={() => onChangeYear(Math.max(2006, year - 1))}
            title="Année précédente"
          >
            ◀
          </button>
          <span className="dock-year-display">{mode === 'hall' ? '2006–46' : year}</span>
          <button
            type="button"
            className="dock-icon-btn"
            aria-label="Année suivante"
            disabled={year >= 2046}
            onClick={() => onChangeYear(Math.min(2046, year + 1))}
            title="Année suivante"
          >
            ▶
          </button>
        </div>

        <input
          className="dock-slider"
          type="range"
          min={2006}
          max={2046}
          value={year}
          aria-label="Voyager entre 2006 et 2046"
          onChange={(e) => onChangeYear(Number(e.target.value))}
        />

        <div className="era-dots" aria-label="Saut rapide par ère">
          {ERAS.map(({ id, color }) => {
            const info = ERA_INFO[id];
            return (
              <button
                key={id}
                type="button"
                className={`era-dot ${mode === 'room' && currentEra === id ? 'active' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => onChangeYear(info.defaultYear)}
                title={`${info.years} · ${info.label}`}
                aria-label={`Aller à ${info.label}`}
              />
            );
          })}
        </div>

        <button
          type="button"
          className="dock-icon-btn dock-icon-btn--gold"
          disabled={rolling}
          onClick={onPullLever}
          title="Tirer le levier (année surprise)"
          aria-label="Tirer le levier pour sauter à une année au hasard"
        >
          {rolling ? '⏳' : '🎰'}
        </button>

        <button
          type="button"
          className="dock-icon-btn"
          onClick={onOpenTours}
          title="Visites guidées"
          aria-label="Visites guidées"
        >
          🧭
        </button>

        <button
          type="button"
          className="dock-icon-btn"
          onClick={onOpenAdd}
          title="Ajouter une découverte"
          aria-label="Ajouter une découverte"
        >
          ＋
        </button>
      </nav>
    </div>
  );
}
