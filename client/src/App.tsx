import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EraRoomScene } from './components/EraRoomScene.tsx';
import { FloatingCorners } from './components/FloatingCorners.tsx';
import { HallScene } from './components/HallScene.tsx';
import { TimelineControl } from './components/TimelineControl.tsx';
import {
  CASINO_AVATARS,
  yearToEra,
  type AvatarId,
  type CasinoCard,
  type Exhibit,
  type GuidedTour
} from './types.ts';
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
  cards: 'musee2026_cards',
  avatar: 'musee2026_avatar',
  jackpot: 'musee2026_jackpot777',
  introSeen: 'musee2026_intro_seen',
  ecoMode: 'musee2026_eco'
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

function readInitialAvatar(): AvatarId {
  const raw = localStorage.getItem(STORAGE_KEYS.avatar);
  if (raw === 'hat' || raw === 'spade' || raw === 'crown' || raw === 'star') return raw;
  return 'hat';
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
  const [rolling, setRolling] = useState<boolean>(false);
  const [hoveredAction, setHoveredAction] = useState<string | null>(null);

  const [tokens, setTokens] = useState<number>(readInitialTokens);
  const [memorizedList, setMemorizedList] = useState<string[]>(readInitialMemorized);
  const [cards, setCards] = useState<CasinoCard[]>(readInitialCards);
  const [avatarId, setAvatarId] = useState<AvatarId>(readInitialAvatar);
  const [jackpotUnlocked, setJackpotUnlocked] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.jackpot) === '1'
  );
  const [introSeen, setIntroSeen] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.introSeen) === '1'
  );
  const [ecoMode, setEcoMode] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEYS.ecoMode) === '1'
  );

  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);
  const [showTours, setShowTours] = useState<boolean>(false);
  const [showAdd, setShowAdd] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(isSoundMuted);
  const [activeTour, setActiveTour] = useState<{ tour: GuidedTour; stepIndex: number } | null>(
    null
  );
  const [mcpToast, setMcpToast] = useState<Exhibit | null>(null);
  const [jackpotBanner, setJackpotBanner] = useState<string | null>(null);

  const shellRef = useRef<HTMLDivElement | null>(null);
  const rollTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const jackpotTimerRef = useRef<number | null>(null);
  const keyBufferRef = useRef<string>('');
  const memorizedIds = useMemo(() => new Set(memorizedList), [memorizedList]);
  const exhibitMap = useMemo(() => new Map(exhibits.map((e) => [e.id, e])), [exhibits]);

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
    localStorage.setItem(STORAGE_KEYS.avatar, avatarId);
  }, [avatarId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.jackpot, jackpotUnlocked ? '1' : '0');
  }, [jackpotUnlocked]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.introSeen, introSeen ? '1' : '0');
  }, [introSeen]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ecoMode, ecoMode ? '1' : '0');
  }, [ecoMode]);

  useEffect(() => {
    return () => {
      if (rollTimerRef.current !== null) window.clearTimeout(rollTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (jackpotTimerRef.current !== null) window.clearTimeout(jackpotTimerRef.current);
    };
  }, []);

  // Parallaxe 2.5D fluide sans aucun re-render React (coupée en Mode Éco)
  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    if (ecoMode) {
      el.style.setProperty('--px', '0');
      el.style.setProperty('--py', '0');
      return;
    }

    let rafId = 0;
    let nextPx = 0;
    let nextPy = 0;

    const onPointerMove = (e: PointerEvent) => {
      nextPx = (e.clientX / window.innerWidth - 0.5) * 2;
      nextPy = (e.clientY / window.innerHeight - 0.5) * 2;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        el.style.setProperty('--px', nextPx.toFixed(3));
        el.style.setProperty('--py', nextPy.toFixed(3));
        rafId = 0;
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [ecoMode]);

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

  // Flux temps réel SSE pour voir immédiatement les ajouts faits via MCP
  useEffect(() => {
    const es = new EventSource('/api/events');
    es.addEventListener('exhibit_added', (evt) => {
      try {
        const parsed = JSON.parse((evt as MessageEvent).data) as { exhibit: Exhibit };
        const incoming = parsed.exhibit;
        setExhibits((prev) => {
          if (prev.some((e) => e.id === incoming.id)) return prev;
          return [...prev, incoming].sort((a, b) => a.year - b.year);
        });
        if (incoming.source === 'mcp') {
          sound.token();
          setMcpToast(incoming);
          if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
          toastTimerRef.current = window.setTimeout(() => setMcpToast(null), 6500);
        }
      } catch {
        // Ignore malformed SSE payload
      }
    });

    return () => es.close();
  }, []);

  // Support des liens profonds (#year=2023&exhibit=ex-2023-gaussian)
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

  const handleUnlockCard = useCallback((card: CasinoCard) => {
    setCards((prev) => (prev.some((c) => c.id === card.id) ? prev : [card, ...prev]));
  }, []);

  const triggerJackpot777 = useCallback(() => {
    sound.win();
    const bonus = jackpotUnlocked ? 7 : 77;
    setTokens((t) => t + bonus);
    if (!jackpotUnlocked) {
      setJackpotUnlocked(true);
      setAvatarId('star');
      handleUnlockCard({
        id: 'card-777-jackpot',
        title: 'Le 777 du Croupier Temporel',
        year: 2046,
        era: 'solarpunk',
        rarity: 'legendaire',
        flavor: 'Easter Egg Casino débloqué !'
      });
    }
    setJackpotBanner(`🎰 JACKPOT 777 ! +${bonus} 🪙 & Avatar 🌟`);
    if (jackpotTimerRef.current !== null) window.clearTimeout(jackpotTimerRef.current);
    jackpotTimerRef.current = window.setTimeout(() => setJackpotBanner(null), 2600);
  }, [handleUnlockCard, jackpotUnlocked]);

  // Accessibilité clavier (Échap, Flèches années, Easter egg 777)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        if (selectedExhibit) setSelectedExhibit(null);
        else if (showTours) setShowTours(false);
        else if (showAdd) setShowAdd(false);
        else if (!introSeen) setIntroSeen(true);
        return;
      }

      if (e.key === '7') {
        keyBufferRef.current = `${keyBufferRef.current}7`.slice(-3);
        if (keyBufferRef.current === '777') {
          keyBufferRef.current = '';
          triggerJackpot777();
        }
        return;
      }
      keyBufferRef.current = '';

      if (view === 'room' && !selectedExhibit && !showTours && !showAdd) {
        if (e.key === 'ArrowLeft') {
          setYear((y) => Math.max(2006, y - 1));
        } else if (e.key === 'ArrowRight') {
          setYear((y) => Math.min(2046, y + 1));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [introSeen, selectedExhibit, showAdd, showTours, triggerJackpot777, view]);

  const era = view === 'hall' ? 'hall' : yearToEra(year);
  const avatarEmoji = CASINO_AVATARS.find((a) => a.id === avatarId)?.emoji ?? '🎩';

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      setSoundMuted(next);
      return next;
    });
  }, []);

  const handleGoHall = useCallback(() => {
    sound.click();
    setHoveredAction(null);
    if (window.location.pathname !== '/') {
      window.history.replaceState(null, '', '/');
    }
    setView('hall');
  }, []);

  const handleEnterYear = useCallback((targetYear: number) => {
    sound.click();
    setHoveredAction(null);
    setYear(targetYear);
    setView('room');
  }, []);

  const handlePullLever = useCallback(() => {
    if (rolling) return;
    sound.spin();
    setRolling(true);
    setView('room');

    const yearsWithExhibits = Array.from(new Set(exhibits.map((e) => e.year)));
    const pool = yearsWithExhibits.length > 0 ? yearsWithExhibits : [2006, 2013, 2020, 2023, 2046];
    const finalYear = pool[Math.floor(Math.random() * pool.length)];

    let step = 0;
    const totalSteps = 6;
    const tick = () => {
      step += 1;
      if (step < totalSteps) {
        const preview = 2006 + Math.floor(Math.random() * 41);
        setYear(preview);
        rollTimerRef.current = window.setTimeout(tick, 85);
      } else {
        setYear(finalYear);
        setRolling(false);
        sound.token();
      }
    };
    rollTimerRef.current = window.setTimeout(tick, 85);
  }, [exhibits, rolling]);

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

  const handleCreatedExhibit = useCallback((exhibit: Exhibit) => {
    sound.win();
    setExhibits((prev) => {
      if (prev.some((e) => e.id === exhibit.id)) return prev;
      return [...prev, exhibit].sort((a, b) => a.year - b.year);
    });
    setTokens((t) => t + 20);
    setShowAdd(false);
    setYear(exhibit.year);
    setView('room');
    setSelectedExhibit(exhibit);
  }, []);

  const goToTourStep = useCallback(
    (tour: GuidedTour, stepIndex: number) => {
      const targetId = tour.exhibitIds[stepIndex];
      const ex = targetId ? exhibitMap.get(targetId) : undefined;
      setActiveTour({ tour, stepIndex });
      if (ex) {
        sound.click();
        setYear(ex.year);
        setView('room');
        setSelectedExhibit(ex);
      }
    },
    [exhibitMap]
  );

  const currentTourExhibit = activeTour
    ? exhibitMap.get(activeTour.tour.exhibitIds[activeTour.stepIndex]) ?? null
    : null;

  return (
    <div
      ref={shellRef}
      className="app-shell"
      data-era={era}
      data-eco={ecoMode ? 'true' : undefined}
    >
      <FloatingCorners
        view={view}
        year={year}
        tokens={tokens}
        avatarEmoji={avatarEmoji}
        memorizedCount={memorizedList.length}
        totalExhibits={exhibits.length}
        cardsCount={cards.length}
        muted={muted}
        ecoMode={ecoMode}
        onToggleMute={handleToggleMute}
        onToggleEco={() => setEcoMode((e) => !e)}
        onGoHall={handleGoHall}
        onGoCasino={() => {
          sound.click();
          setHoveredAction(null);
          setView('casino');
        }}
        onJackpotTrigger={triggerJackpot777}
      />

      {jackpotBanner && (
        <div className="jackpot-banner" role="status" aria-live="polite">
          {jackpotBanner}
        </div>
      )}

      {activeTour && (view === 'room' || view === 'hall') && (
        <div className="tour-stepper-bar" role="region" aria-label="Visite guidée en cours">
          <span>
            🧭 {activeTour.tour.title} ({activeTour.stepIndex + 1}/{activeTour.tour.exhibitIds.length})
          </span>
          <button
            type="button"
            className="dock-icon-btn"
            style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}
            disabled={activeTour.stepIndex <= 0}
            onClick={() => goToTourStep(activeTour.tour, activeTour.stepIndex - 1)}
            aria-label="Étape précédente"
          >
            ◀
          </button>
          <button
            type="button"
            className="dock-icon-btn"
            style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}
            disabled={activeTour.stepIndex >= activeTour.tour.exhibitIds.length - 1}
            onClick={() => goToTourStep(activeTour.tour, activeTour.stepIndex + 1)}
            aria-label="Étape suivante"
          >
            ▶
          </button>
          {currentTourExhibit && (
            <button
              type="button"
              className="dock-icon-btn dock-icon-btn--gold"
              style={{ width: '28px', height: '28px', fontSize: '0.8rem' }}
              onClick={() => {
                setYear(currentTourExhibit.year);
                setView('room');
                setSelectedExhibit(currentTourExhibit);
              }}
              title="Rouvrir la fiche de cette étape"
              aria-label="Ouvrir la fiche de l'étape"
            >
              👁️
            </button>
          )}
          <button
            type="button"
            className="dock-icon-btn"
            style={{ width: '28px', height: '28px', fontSize: '0.78rem' }}
            onClick={() => setActiveTour(null)}
            aria-label="Quitter la visite guidée"
          >
            ✕
          </button>
        </div>
      )}

      {mcpToast && (
        <div className="mcp-toast" role="status" aria-live="polite">
          <span>
            🤖 IA (MCP) a exposé <strong>{mcpToast.title}</strong> ({mcpToast.year}) !
          </span>
          <button
            type="button"
            className="comic-btn comic-btn--gold"
            style={{ padding: '0.22rem 0.6rem', fontSize: '0.78rem' }}
            onClick={() => {
              const ex = mcpToast;
              setMcpToast(null);
              setYear(ex.year);
              setView('room');
              setSelectedExhibit(ex);
            }}
          >
            Voir →
          </button>
        </div>
      )}

      {loading && exhibits.length === 0 ? (
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <span className="comic-pill">✨ Ouverture des portes du musée...</span>
        </div>
      ) : (
        <>
          {view === 'hall' && (
            <HallScene
              ecoMode={ecoMode}
              showIntro={!introSeen}
              onDismissIntro={() => {
                sound.click();
                setIntroSeen(true);
              }}
              onEnterEra={handleEnterYear}
              onOpenCasino={() => {
                sound.click();
                setHoveredAction(null);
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
              onHoverAction={setHoveredAction}
            />
          )}

          {view === 'room' && (
            <EraRoomScene
              year={year}
              exhibits={exhibits}
              memorizedIds={memorizedIds}
              ecoMode={ecoMode}
              onSelectExhibit={(ex) => {
                sound.click();
                setSelectedExhibit(ex);
              }}
              onHoverAction={setHoveredAction}
            />
          )}

          {view === 'casino' && (
            <Suspense
              fallback={
                <div className="casino-stage">
                  <span className="comic-pill">🎰 Installation de la table...</span>
                </div>
              }
            >
              <CasinoMemoryTable
                tokens={tokens}
                cards={cards}
                avatarId={avatarId}
                jackpotUnlocked={jackpotUnlocked}
                onSelectAvatar={setAvatarId}
                onTokensDelta={(delta) => setTokens((t) => Math.max(0, t + delta))}
                onUnlockCard={handleUnlockCard}
                onJumpYear={handleEnterYear}
              />
            </Suspense>
          )}

          {view === '404' && (
            <Suspense fallback={null}>
              <NotFound404
                onGoHall={handleGoHall}
                onGoCasino={() => {
                  sound.click();
                  setView('casino');
                }}
              />
            </Suspense>
          )}

          {(view === 'hall' || view === 'room') && (
            <TimelineControl
              mode={view}
              year={year}
              hoveredAction={hoveredAction}
              rolling={rolling}
              onChangeYear={handleEnterYear}
              onPullLever={handlePullLever}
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
        </>
      )}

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
            onStartTour={(tour) => {
              setShowTours(false);
              goToTourStep(tour, 0);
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
