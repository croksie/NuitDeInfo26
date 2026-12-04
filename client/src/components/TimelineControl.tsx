import { ERA_INFO, yearToEra, type EraId } from '../types.ts';

interface TimelineControlProps {
  year: number;
  onChangeYear: (year: number) => void;
  onPullLever: () => void;
}

const ERAS: EraId[] = ['web2', 'memes', 'ai', 'solarpunk'];

export function TimelineControl({ year, onChangeYear, onPullLever }: TimelineControlProps) {
  const currentEra = yearToEra(year);

  return (
    <section className="timeline-panel" aria-label="Contrôle temporel 2006 à 2046">
      <div className="timeline-top">
        <div className="era-tabs" role="tablist" aria-label="Ères du musée">
          {ERAS.map((eraId) => {
            const info = ERA_INFO[eraId];
            return (
              <button
                key={eraId}
                type="button"
                role="tab"
                aria-selected={currentEra === eraId}
                className={`era-tab ${currentEra === eraId ? 'active' : ''}`}
                onClick={() => onChangeYear(info.defaultYear)}
              >
                {info.years} · {info.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="btn btn-gold"
          onClick={onPullLever}
          title="Tirer le levier casino pour sauter vers une année aléatoire"
        >
          🎰 Tirer le levier (Hasard)
        </button>
      </div>

      <div className="timeline-slider-row">
        <button
          type="button"
          className="btn"
          aria-label="Année précédente"
          disabled={year <= 2006}
          onClick={() => onChangeYear(Math.max(2006, year - 1))}
        >
          ◀
        </button>

        <input
          type="range"
          min={2006}
          max={2046}
          value={year}
          aria-label="Curseur des années de 2006 à 2046"
          onChange={(e) => onChangeYear(Number(e.target.value))}
        />

        <span className="year-badge">{year}</span>

        <button
          type="button"
          className="btn"
          aria-label="Année suivante"
          disabled={year >= 2046}
          onClick={() => onChangeYear(Math.min(2046, year + 1))}
        >
          ▶
        </button>
      </div>
    </section>
  );
}

