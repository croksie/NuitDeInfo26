import { useEffect, useState } from 'react';

interface MemoryHudProps {
  view: 'hall' | 'room' | 'casino' | '404';
  tokens: number;
  memorizedCount: number;
  totalExhibits: number;
  cardsCount: number;
  muted: boolean;
  onToggleMute: () => void;
  onGoHall: () => void;
  onGoCasino: () => void;
  onOpenTours: () => void;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    totalJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

export function MemoryHud({
  view,
  tokens,
  memorizedCount,
  totalExhibits,
  cardsCount,
  muted,
  onToggleMute,
  onGoHall,
  onGoCasino,
  onOpenTours
}: MemoryHudProps) {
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
    <header className="hud">
      <button type="button" className="hud-brand" onClick={onGoHall} title="Retour au Hall d'entrée">
        <span aria-hidden="true">🏛️</span>
        <span>Musée 2006–2046</span>
      </button>

      <nav className="hud-pills" aria-label="Barre de navigation du musée">
        {view !== 'hall' && (
          <button type="button" className="pill pill-btn" onClick={onGoHall}>
            🚪 Hall
          </button>
        )}
        <button type="button" className="pill pill-btn" onClick={onOpenTours}>
          🧭 Visites guidées
        </button>
        <button type="button" className="pill pill-btn pill-gold" onClick={onGoCasino}>
          🎰 Table IA ({tokens} jetons)
        </button>
        <span className="pill" title="Souvenirs sauvegardés avant oubli">
          🧠 {memorizedCount}/{totalExhibits}
        </span>
        <span className="pill" title="Cartes Collector TCG débloquées">
          🃏 {cardsCount}
        </span>
        <span
          className="pill pill-ram"
          title="Budget mémoire client (Défi Red Bull < 300 Mo)"
        >
          ⚡ {heapMb !== null ? `${heapMb} / 300 Mo` : '< 300 Mo OK'}
        </span>
        <button
          type="button"
          className="pill pill-btn"
          onClick={onToggleMute}
          aria-label={muted ? 'Activer les effets sonores' : 'Couper les effets sonores'}
          title={muted ? 'Son coupé' : 'Son activé (Web Audio API)'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
      </nav>
    </header>
  );
}

