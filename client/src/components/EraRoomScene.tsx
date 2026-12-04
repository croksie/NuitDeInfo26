import { ERA_INFO, yearToEra, type EraId, type Exhibit } from '../types.ts';
import { AtmosphereOverlay } from './AtmosphereOverlay.tsx';

interface EraRoomSceneProps {
  year: number;
  exhibits: Exhibit[];
  memorizedIds: Set<string>;
  ecoMode: boolean;
  onSelectExhibit: (exhibit: Exhibit) => void;
  onHoverAction: (label: string | null) => void;
}

const ERA_SCENE_IMG: Record<EraId, string> = {
  web2: '/scenes/era-web2.jpg',
  memes: '/scenes/era-memes.jpg',
  ai: '/scenes/era-ai.jpg',
  solarpunk: '/scenes/era-solarpunk.jpg'
};

export function EraRoomScene({
  year,
  exhibits,
  memorizedIds,
  ecoMode,
  onSelectExhibit,
  onHoverAction
}: EraRoomSceneProps) {
  const era = yearToEra(year);
  const info = ERA_INFO[era];

  const exactYearExhibits = exhibits.filter((e) => e.year === year);
  const eraExhibits = exhibits.filter((e) => e.era === era);
  const displayExhibits = exactYearExhibits.length > 0 ? exactYearExhibits : eraExhibits.slice(0, 4);

  return (
    <section
      key={era}
      className="scene-viewport"
      aria-label={`Salle de l'année ${year} — ${info.label}`}
    >
      <div
        className="scene-bg-layer"
        style={{ backgroundImage: `url('${ERA_SCENE_IMG[era]}')` }}
      />
      <div className="scene-vignette" />
      {!ecoMode && <AtmosphereOverlay mode={era} />}

      {/* Tampon BD animé qui annonce l'année puis s'efface */}
      <div key={year} className="year-stamp-overlay" aria-hidden="true">
        <div className="year-stamp-number">{year}</div>
        <div className="year-stamp-era">{info.label}</div>
      </div>

      {exactYearExhibits.length === 0 && (
        <div className="sparse-year-hint">
          Aperçu de l'ère {info.years} (aucune archive exacte en {year} — clique ＋ pour en ajouter)
        </div>
      )}

      {displayExhibits.map((ex, idx) => {
        const visited = memorizedIds.has(ex.id);
        const left = exactYearExhibits.length > 0 ? ex.spotX : 20 + idx * 20;
        const top = exactYearExhibits.length > 0 ? ex.spotY : 52 + (idx % 2 === 0 ? -6 : 8);
        const verb = `🔍 Examiner (${ex.year}) : ${ex.title}`;

        const fadingClass = visited
          ? 'hotspot-medallion--visited'
          : ex.year >= 2027
            ? 'hotspot-medallion--fading-future'
            : 'hotspot-medallion--fading';

        return (
          <button
            key={ex.id}
            type="button"
            className={`hotspot-medallion ${fadingClass}`}
            style={
              {
                left: `${left}%`,
                top: `${top}%`,
                '--bob-delay': `${idx * 0.45}s`
              } as React.CSSProperties
            }
            onClick={() => onSelectExhibit(ex)}
            onMouseEnter={() => onHoverAction(verb)}
            onMouseLeave={() => onHoverAction(null)}
            onFocus={() => onHoverAction(verb)}
            onBlur={() => onHoverAction(null)}
            aria-label={verb}
          >
            <span className="hotspot-emoji" aria-hidden="true">
              {ex.icon}
            </span>
            {visited && (
              <span className="hotspot-badge-check" aria-hidden="true">
                ✓
              </span>
            )}
            {ex.rarity === 'legendaire' && (
              <span className="hotspot-badge-legend" aria-hidden="true">
                ★
              </span>
            )}
            <span className="hotspot-tooltip">
              {ex.year} · {ex.title}
            </span>
          </button>
        );
      })}
    </section>
  );
}
