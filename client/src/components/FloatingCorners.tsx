import { useEffect, useState } from 'react';

interface FloatingCornersProps {
  view: 'hall' | 'room' | 'casino' | '404';
  year: number;
  tokens: number;
  memorizedCount: number;
  totalExhibits: number;
  cardsCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onGoHall: () => void;
  onGoCasino: () => void;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
  };
}

export function FloatingCorners({
  view,
  year,
  tokens,
  memorizedCount,
  totalExhibits,
  cardsCount,
  muted,
  onToggleMute,
  onGoHall,
  onGoCasino
}: FloatingCornersProps) {
  const [showStats, setShowStats] = useState(false);
  const [heapMb, setHeapMb] = useState<number | null>(null);

  useEffect(() => {
    const updateMemory = () => {
      const perf = performance as PerformanceWithMemory;
      if (perf.memory?.usedJSHeapSize) {
        setHeapMb(Math.round((perf.memory.usedJSHeapSize / (1024 * 1024)) * 10) / 10);
      }
    };
    updateMemory();
    const timer = window.setInterval(updateMemory, 4000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      <div className="corner-top-left">
        {view === 'hall' ? (
          <span className="comic-pill">🏛️ Hall · 2006–2046</span>
        ) : (
          <button
            type="button"
            className="comic-pill"
            onClick={onGoHall}
            title="Retour au Hall d'entrée"
          >
            ← Hall {view === 'room' ? `· ${year}` : view === 'casino' ? '· Casino' : ''}
          </button>
        )}
      </div>

      <div className="corner-top-right">
        <button
          type="button"
          className="comic-pill comic-pill--gold"
          onClick={onGoCasino}
          title="Ouvrir la Table des Souvenirs (Casino + IA)"
        >
          🪙 {tokens}
        </button>

        <button
          type="button"
          className="comic-pill"
          onClick={onToggleMute}
          aria-label={muted ? 'Activer le son' : 'Couper le son'}
          title={muted ? 'Son coupé' : 'Son activé'}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        <button
          type="button"
          className="comic-pill"
          onClick={() => setShowStats((s) => !s)}
          aria-expanded={showStats}
          aria-label="Infos et mémoire du musée"
          title="Progression & budget mémoire"
        >
          📊
        </button>
      </div>

      {showStats && (
        <aside className="stats-popover" aria-label="Statistiques du visiteur">
          <div className="stats-row">
            <span>🧠 Souvenirs sauvés</span>
            <strong>
              {memorizedCount}/{totalExhibits}
            </strong>
          </div>
          <div className="stats-row">
            <span>🃏 Cartes TCG</span>
            <strong>{cardsCount}</strong>
          </div>
          <div className="stats-row">
            <span>⚡ Mémoire JS</span>
            <strong>{heapMb !== null ? `${heapMb} / 300 Mo` : '< 300 Mo OK'}</strong>
          </div>
        </aside>
      )}
    </>
  );
}

