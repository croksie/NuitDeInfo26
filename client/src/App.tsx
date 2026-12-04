import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { EraRoomScene } from './components/EraRoomScene.tsx';
import { HallScene } from './components/HallScene.tsx';
import { MemoryHud } from './components/MemoryHud.tsx';
import { TimelineControl } from './components/TimelineControl.tsx';
import { yearToEra, type CasinoCard, type Exhibit } from './types.ts';
import { isSoundMuted, setSoundMuted, sound } from './utils/sound.ts';

const ExhibitModal = lazy(() => import('./components/ExhibitModal.tsx'));
const CasinoMemoryTable = lazy(() => import('./components/CasinoMemoryTable.tsx'));
const GuidedTourModal = lazy(() => import('./components/GuidedTourModal.tsx'));
const AddExhibitModal = lazy(() => import('./components/AddExhibitModal.tsx'));
const NotFound404 = lazy(() => import('./components/NotFound404.tsx'));

type ViewMode = 'hall' | 'room' | 'casino' | '404';

const STORAGE_KEYS = {
  tokens: 'musee2026_tokens',
  memorized: 'musee2026_memorized',
  cards: 'musee2026_cards'
};

function readInitialTokens(): number {
  const raw = localStorage.getItem(STORAGE_KEYS.tokens);
  const parsed = raw ? Number(raw) : NaN;
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 60;
}

function readInitialMemorized(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.memorized);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function readInitialCards(): CasinoCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cards);
    return raw ? (JSON.parse(raw) as CasinoCard[]) : [];
  } catch {
    return [];
  }
}

export function App() {
  const isUnknownPath =
    typeof window !== 'undefined' &&
    window.location.pathname !== '/' &&
    window.location.pathname !== '/index.html';

  const [view, setView] = useState<ViewMode>(isUnknownPath ? '404' : 'hall');
  const [year, setYear] = useState<number>(2026);
  const [exhibits, setExhibits] = useState<Exhibit[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [tokens, setTokens] = useState<number>(readInitialTokens);
  const [memorizedList, setMemorizedList] = useState<string[]>(readInitialMemorized);
  const [cards, setCards] = useState<CasinoCard[]>(readInitialCards);

  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [showTours, setShowTours] = useState<boolean>(false);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(isSoundMuted);

  const memorizedIds = useMemo(() => new Set(memorizedList), [memorizedList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tokens, String(tokens));
  }, [tokens]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.memorized, JSON.stringify(memorizedList));
  }, [memorizedList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cards, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/exhibits', { signal: controller.signal })
      .then((res) => res.json())
      .then((data: { exhibits: Exhibit[] }) => {
        setExhibits(data.exhibits);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  // Support des liens profonds (#year=2023&exhibit=ex-2023-gaussian) générés par le serveur MCP
  useEffect(() => {
    if (exhibits.length === 0 || !window.location.hash) return;
    const params = new URLSearchParams(window.location.hash.slice(1));
    const y = Number(params.get('year'));
    const exId = params.get('exhibit');
    if (y >= 2006 && y <= 2046) {
      setYear(y);
      setView('room');
    }
    if (exId) {
      const found = exhibits.find((e) => e.id === exId);
      if (found) {
        setYear(found.year);
        setView('room');
        setSelectedExhibit(found);
      }
    }
  }, [exhibits]);

  const era = view === 'hall' ? 'ai' : yearToEra(year);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      return next;
    });
  }, []);

  const handleGoHall = useCallback(() => {
    sound.click();
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
    setView('hall');
  }, []);

  const handleEnterYear = useCallback((targetYear: number) => {
    sound.click();
    setYear(targetYear);
    setView('room');
  }, []);

  const handlePullLever = useCallback(() => {
    sound.spin();
    const yearsWithExhibits = Array.from(new Set(exhibits.map((e) => e.year)));
    const pool = yearsWithExhibits.length > 0 ? yearsWithExhibits : [2006, 2013, 2020, 2023, 2046];
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setYear(picked);
    setView('room');
  }, [exhibits]);

  const handleMemorize = useCallback(
    (exhibit: Exhibit) => {
      if (memorizedIds.has(exhibit.id)) return;
      sound.token();
      setMemorizedList((prev) => [...prev, exhibit.id]);
      setTokens((t) => t + 15);
    },
    [memorizedIds]
  );

  const handleVote = useCallback(async (exhibitId: string) => {
    sound.click();
    try {
      const res = await fetch(`/api/exhibits/${encodeURIComponent(exhibitId)}/vote`, {
        method: 'POST'
      });
      if (!res.ok) return;
      const data = (await res.json()) as { exhibit: Exhibit };
      setExhibits((prev) => prev.map((e) => (e.id === exhibitId ? data.exhibit : e)));
      setSelectedExhibit((cur) => (cur?.id === exhibitId ? data.exhibit : cur));
    } catch {
      // Ignore network hiccup
    }
  }, []);

  const handleUnlockCard = useCallback((card: CasinoCard) => {
    setCards((prev) => (prev.some((c) => c.id === card.id) ? prev : [card, ...prev]));
  }, []);

  const handleCreatedExhibit = useCallback((exhibit: Exhibit) => {
    sound.win();
    setExhibits((prev) => [...prev, exhibit].sort((a, b) => a.year - b.year));
    setTokens((t) => t + 20);
    setShowAdd(false);
    setYear(exhibit.year);
    setView('room');
    setSelectedExhibit(exhibit);
  }, []);

  return (
    <div className="app-shell" data-era={era}>
      <MemoryHud
        view={view}
        tokens={tokens}
        memorizedCount={memorizedList.length}
        totalExhibits={exhibits.length}
        cardsCount={cards.length}
        muted={muted}
        onToggleMute={handleToggleMute}
        onGoHall={handleGoHall}
        onGoCasino={() => {
          sound.click();
          setView('casino');
        }}
        onOpenTours={() => {
          sound.click();
          setShowTours(true);
        }}
      />

      <main className="stage-container">
        {loading && exhibits.length === 0 ? (
          <div className="panel-box">Chargement des archives temporelles 2006–2046...</div>
        ) : (
          <>
            {view === 'hall' && (
              <HallScene
                exhibitsCount={exhibits.length}
                onEnterEra={handleEnterYear}
                onOpenCasino={() => {
                  sound.click();
                  setView('casino');
                }}
                onOpenTours={() => {
                  sound.click();
                  setShowTours(true);
                }}
                onOpenAdd={() => {
                  sound.click();
                  setShowAdd(true);
                }}
              />
            )}

            {view === 'room' && (
              <>
                <EraRoomScene
                  year={year}
                  exhibits={exhibits}
                  memorizedIds={memorizedIds}
                  onSelectExhibit={(ex) => {
                    sound.click();
                    setSelectedExhibit(ex);
                  }}
                  onJumpYear={handleEnterYear}
                  onOpenAdd={() => {
                    sound.click();
                    setShowAdd(true);
                  }}
                />
                <TimelineControl
                  year={year}
                  onChangeYear={handleEnterYear}
                  onPullLever={handlePullLever}
                />
              </>
            )}

            {view === 'casino' && (
              <Suspense fallback={<div className="panel-box">Ouverture de la Table IA...</div>}>
                <CasinoMemoryTable
                  tokens={tokens}
                  cards={cards}
                  onTokensDelta={(delta) => setTokens((t) => Math.max(0, t + delta))}
                  onUnlockCard={handleUnlockCard}
                  onJumpYear={handleEnterYear}
                />
              </Suspense>
            )}

            {view === '404' && (
              <Suspense fallback={<div className="panel-box">Chargement...</div>}>
                <NotFound404
                  onGoHall={handleGoHall}
                  onGoCasino={() => {
                    sound.click();
                    setView('casino');
                  }}
                />
              </Suspense>
            )}
          </>
        )}
      </main>

      <Suspense fallback={null}>
        {selectedExhibit && (
          <ExhibitModal
            exhibit={selectedExhibit}
            isMemorized={memorizedIds.has(selectedExhibit.id)}
            onMemorize={handleMemorize}
            onVote={handleVote}
            onClose={() => setSelectedExhibit(null)}
          />
        )}

        {showTours && (
          <GuidedTourModal
            exhibits={exhibits}
            onJumpToExhibit={(ex) => {
              sound.click();
              setShowTours(false);
              setYear(ex.year);
              setView('room');
              setSelectedExhibit(ex);
            }}
            onClose={() => setShowTours(false)}
          />
        )}

        {showAdd && (
          <AddExhibitModal
            defaultYear={year}
            onCreated={handleCreatedExhibit}
            onClose={() => setShowAdd(false)}
          />
        )}
      </Suspense>
    </div>
  );
}

