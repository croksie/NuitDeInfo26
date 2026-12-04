import { useEffect, useRef, useState } from 'react';
import {
  CASINO_AVATARS,
  isAvatarUnlocked,
  type AvatarId,
  type CasinoCard,
  type CasinoGuessResult,
  type CasinoRoundPublic,
  type EraId
} from '../types.ts';
import { sound } from '../utils/sound.ts';
import { findClosestPocketIndex, ROULETTE_POCKETS, TemporalRoulette } from './TemporalRoulette.tsx';

interface CasinoMemoryTableProps {
  tokens: number;
  cards: CasinoCard[];
  avatarId: AvatarId;
  jackpotUnlocked: boolean;
  onSelectAvatar: (id: AvatarId) => void;
  onTokensDelta: (delta: number) => void;
  onUnlockCard: (card: CasinoCard) => void;
  onJumpYear: (year: number) => void;
}

const SPIN_DURATION_MS = 2400;

const CONFETTI_ITEMS = Array.from({ length: 16 }, (_, idx) => ({
  left: `${8 + ((idx * 17) % 84)}%`,
  delay: `${(idx % 5) * 0.07}s`,
  dur: `${1.15 + (idx % 4) * 0.16}s`,
  color: ['#fbbf24', '#38bdf8', '#f472b6', '#34d399'][idx % 4],
  rot: `${(idx * 47) % 360}deg`
}));

function getPlayerRank(cardsCount: number, tokens: number): string {
  if (cardsCount >= 8 || tokens >= 400) return '👑 Grand Conservateur';
  if (cardsCount >= 4 || tokens >= 220) return '🎩 As de la Mémoire';
  if (cardsCount >= 1) return '🃏 Explorateur Chanceux';
  return '🪙 Visiteur';
}

export default function CasinoMemoryTable({
  tokens,
  cards,
  avatarId,
  jackpotUnlocked,
  onSelectAvatar,
  onTokensDelta,
  onUnlockCard,
  onJumpYear
}: CasinoMemoryTableProps) {
  const [round, setRound] = useState<CasinoRoundPublic | null>(null);
  const [result, setResult] = useState<CasinoGuessResult | null>(null);
  const [bet, setBet] = useState<number>(10);
  const [streak, setStreak] = useState<number>(0);
  const [preferredEra, setPreferredEra] = useState<EraId | ''>('');
  const [spinning, setSpinning] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [wheelAngle, setWheelAngle] = useState<number>(0);
  const [winBurst, setWinBurst] = useState<boolean>(false);
  const [loseShake, setLoseShake] = useState<boolean>(false);
  const [tokenPop, setTokenPop] = useState<string | null>(null);
  const [showAlbum, setShowAlbum] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const abortRef = useRef<AbortController | null>(null);
  const spinTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    };
  }, []);

  const spinRoulette = async (overrideBet?: number) => {
    if (spinning || submitting) return;
    abortRef.current?.abort();
    if (spinTimerRef.current !== null) window.clearTimeout(spinTimerRef.current);

    if (overrideBet !== undefined) {
      setBet(overrideBet);
    }

    const controller = new AbortController();
    abortRef.current = controller;

    setError('');
    setResult(null);
    setRound(null);
    setWinBurst(false);
    setLoseShake(false);
    setTokenPop(null);
    setSpinning(true);
    sound.rouletteTicks(SPIN_DURATION_MS);

    try {
      const res = await fetch('/api/casino/round', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          streak,
          preferredEra: preferredEra || undefined
        }),
        signal: controller.signal
      });
      if (!res.ok) throw new Error('Tirage impossible');
      const data = (await res.json()) as { round: CasinoRoundPublic };

      // Calcul d'angle cumulatif vers la case correspondant à l'année tirée
      const pocketIdx = findClosestPocketIndex(data.round.year);
      const sliceDeg = 360 / ROULETTE_POCKETS.length;
      const desiredMod = (360 - pocketIdx * sliceDeg) % 360;
      setWheelAngle((prev) => {
        const currentMod = ((prev % 360) + 360) % 360;
        const delta = (desiredMod - currentMod + 360) % 360;
        return prev + 1800 + delta;
      });

      if (overrideBet === undefined && tokens > 0 && bet > tokens) {
        setBet(Math.max(5, Math.min(tokens, 25)));
      }

      spinTimerRef.current = window.setTimeout(() => {
        setRound(data.round);
        setSpinning(false);
        sound.token();
      }, SPIN_DURATION_MS);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setSpinning(false);
        setError('La roulette a glissé. Réessaie !');
      }
    }
  };

  const submitGuess = async (guessReal: boolean) => {
    if (!round || spinning || submitting) return;
    const effectiveBet = tokens >= 5 ? Math.min(bet, tokens) : 5;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/casino/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roundId: round.roundId,
          bet: effectiveBet,
          guessReal
        }),
        signal: controller.signal
      });
      if (!res.ok) throw new Error('Manche expirée.');
      const data = (await res.json()) as { result: CasinoGuessResult };
      setResult(data.result);
      onTokensDelta(data.result.tokensDelta);

      if (data.result.correct) {
        sound.win();
        setStreak((s) => s + 1);
        setWinBurst(true);
        setTokenPop(`+${data.result.tokensDelta} 🪙`);
        if (data.result.cardWon) onUnlockCard(data.result.cardWon);
        if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
        burstTimerRef.current = window.setTimeout(() => {
          setWinBurst(false);
          setTokenPop(null);
        }, 1600);
      } else {
        sound.lose();
        setStreak(0);
        setLoseShake(true);
        setTokenPop(`${data.result.tokensDelta} 🪙`);
        if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
        shakeTimerRef.current = window.setTimeout(() => {
          setLoseShake(false);
          setTokenPop(null);
        }, 1000);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('Relance un tour de roulette.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDoubleOrNothing = () => {
    sound.chip();
    const doubled = Math.max(10, Math.min(500, Math.min(Math.max(tokens, 10), bet * 2)));
    void spinRoulette(doubled);
  };

  const selectChip = (amount: number) => {
    sound.chip();
    setBet(amount);
  };

  const moodAvatar =
    round?.bluffMood === 'malicieux' ? '😼' : round?.bluffMood === 'enigmatique' ? '🦊' : '🦉';
  const allInAmount = Math.max(5, Math.min(500, tokens));

  return (
    <section className="casino-stage" aria-label="La Table des Souvenirs — Casino et IA">
      {winBurst && (
        <div className="confetti-layer" aria-hidden="true">
          {CONFETTI_ITEMS.map((c, idx) => (
            <span
              key={idx}
              className="confetti-piece"
              style={
                {
                  left: c.left,
                  backgroundColor: c.color,
                  '--dur': c.dur,
                  '--delay': c.delay,
                  '--rot': c.rot
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      <div className="casino-centerpiece">
        {/* Barre supérieure compacte */}
        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center' }}>
          <span className="comic-pill comic-pill--gold">🔥 Série {streak}</span>
          <span className="comic-pill">{getPlayerRank(cards.length, tokens)}</span>
          <button type="button" className="comic-pill" onClick={() => setShowAlbum(true)}>
            🃏 Album ({cards.length})
          </button>
          <select
            value={preferredEra}
            disabled={spinning}
            onChange={(e) => setPreferredEra(e.target.value as EraId | '')}
            aria-label="Filtrer la roulette par ère"
            className="comic-pill"
            style={{ cursor: 'pointer' }}
          >
            <option value="">Toutes ères (2006–46)</option>
            <option value="web2">2006–2012 · Web 2.0</option>
            <option value="memes">2013–2022 · Mèmes</option>
            <option value="ai">2023–2032 · IA</option>
            <option value="solarpunk">2033–2046 · Solarpunk</option>
          </select>
        </div>

        {error && (
          <div className="comic-pill" style={{ background: '#fda4af' }}>
            {error}
          </div>
        )}

        <div className="casino-table-layout">
          {/* Colonne gauche : La Roulette BD & les Jetons de poker */}
          <div className="casino-wheel-col">
            <TemporalRoulette
              spinning={spinning}
              wheelAngle={wheelAngle}
              winFlash={winBurst}
              targetYear={round?.year ?? null}
              onSpinClick={() => void spinRoulette()}
            />

            <button
              type="button"
              className="comic-btn comic-btn--gold"
              disabled={spinning || submitting}
              onClick={() => void spinRoulette()}
              style={{ fontSize: '1.02rem', padding: '0.62rem 1.3rem' }}
            >
              {spinning
                ? '✨ La bille tourne...'
                : round && !result
                  ? '🔄 Relancer la Roulette'
                  : '🎰 LANCER LA ROULETTE'}
            </button>

            <div className="poker-chip-row" role="group" aria-label="Choisir la mise en jetons">
              {[
                { label: '10', val: 10, bg: '#38bdf8' },
                { label: '25', val: 25, bg: '#f472b6' },
                { label: '50', val: 50, bg: '#fbbf24' },
                { label: 'MAX', val: allInAmount, bg: '#fb7185' }
              ].map((chip) => {
                const active = bet === chip.val;
                return (
                  <button
                    key={chip.label}
                    type="button"
                    disabled={spinning}
                    onClick={() => selectChip(chip.val)}
                    className={`poker-chip ${active ? 'poker-chip--active' : ''}`}
                    style={{ '--chip-bg': chip.bg } as React.CSSProperties}
                    title={`Miser ${chip.val} jetons`}
                  >
                    <span>{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colonne droite : La Croupière IA & la Carte à retournement 3D */}
          <div className="casino-deal-col" style={{ position: 'relative' }}>
            {tokenPop && (
              <div
                className={`token-float-pop ${tokenPop.startsWith('+') ? 'token-float-pop--win' : 'token-float-pop--lose'}`}
                aria-live="polite"
              >
                {tokenPop}
              </div>
            )}

            {spinning && (
              <div className="flip-face card-deal-in" style={{ textAlign: 'center', padding: '2rem 1.4rem' }}>
                <div style={{ fontSize: '2.8rem' }} aria-hidden="true">
                  🧐🎡✨
                </div>
                <h2 style={{ fontFamily: 'var(--font-title)', margin: '0.5rem 0 0.3rem' }}>
                  Les jeux sont faits…
                </h2>
                <p style={{ margin: 0, fontWeight: 700, opacity: 0.78 }}>
                  La Croupière IA prépare un souvenir (ou une belle hallucination) !
                </p>
              </div>
            )}

            {!spinning && !round && (
              <div className="flip-face" style={{ textAlign: 'center', padding: '1.8rem 1.4rem' }}>
                <div style={{ fontSize: '2.5rem' }} aria-hidden="true">
                  🦉🃏
                </div>
                <h1 style={{ margin: '0.45rem 0', fontFamily: 'var(--font-title)', fontSize: '1.45rem' }}>
                  Vrai Souvenir ou Hallucination ?
                </h1>
                <p style={{ margin: 0, fontWeight: 600, lineHeight: 1.5 }}>
                  Choisis ton jeton, clique sur <strong>Lancer la Roulette</strong> et démasque le
                  bluff de la Croupière IA pour gagner des cartes Collector !
                </p>
              </div>
            )}

            {!spinning && round && (
              <div className={`flip-scene card-deal-in ${loseShake ? 'comic-shake' : ''}`}>
                <div className={`flip-card ${result ? 'flip-card--flipped' : ''}`}>
                  {/* Recto */}
                  <div className="flip-face">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: '0.5rem',
                        flexWrap: 'wrap'
                      }}
                    >
                      <span className="rarity-pill">
                        {round.year} · Cote ×{round.multiplier}
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 800, opacity: 0.72 }}>
                        Mise : {tokens >= 5 ? Math.min(bet, tokens) : 5} 🪙
                      </span>
                    </div>

                    <h2
                      style={{
                        margin: '0.55rem 0 0.3rem',
                        fontFamily: 'var(--font-title)',
                        fontSize: '1.3rem'
                      }}
                    >
                      {round.title}
                    </h2>
                    <p style={{ margin: 0, lineHeight: 1.48, fontWeight: 600 }}>{round.claim}</p>

                    <div className="comic-speech">
                      <strong>{moodAvatar} Croupière IA :</strong> « {round.curatorHint} »
                    </div>

                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
                      <button
                        type="button"
                        className="comic-btn comic-btn--emerald"
                        disabled={submitting || Boolean(result)}
                        onClick={() => submitGuess(true)}
                      >
                        ✅ Vrai Souvenir
                      </button>
                      <button
                        type="button"
                        className="comic-btn comic-btn--rose"
                        disabled={submitting || Boolean(result)}
                        onClick={() => submitGuess(false)}
                      >
                        🌀 Hallucination
                      </button>
                    </div>
                  </div>

                  {/* Verso : Révélation 3D */}
                  {result && (
                    <div
                      className="flip-face flip-face--back"
                      style={{ background: result.correct ? '#ecfdf5' : '#fff1f2' }}
                    >
                      <div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span
                            className="rarity-pill"
                            style={{ background: result.correct ? '#6ee7b7' : '#fda4af' }}
                          >
                            {result.correct
                              ? `🎉 Gagné ! +${result.tokensDelta} 🪙`
                              : `💥 Perdu ! ${result.tokensDelta} 🪙`}
                          </span>
                          {result.cardWon && (
                            <span className="rarity-pill" style={{ background: '#fde047' }}>
                              🃏 Carte débloquée !
                            </span>
                          )}
                        </div>
                        <h2 style={{ margin: '0.6rem 0 0.35rem', fontFamily: 'var(--font-title)' }}>
                          {result.curatorReply}
                        </h2>
                        <p style={{ margin: 0, lineHeight: 1.5, fontWeight: 600 }}>
                          {result.explanation}
                        </p>
                      </div>

                      <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', marginTop: '1rem' }}>
                        {result.correct && (
                          <button
                            type="button"
                            className="comic-btn comic-btn--rose"
                            onClick={handleDoubleOrNothing}
                          >
                            🔥 Quitte ou Double ({Math.max(10, Math.min(500, Math.min(Math.max(tokens, 10), bet * 2)))} 🪙)
                          </button>
                        )}
                        <button
                          type="button"
                          className="comic-btn comic-btn--gold"
                          onClick={() => void spinRoulette()}
                        >
                          🎡 Rejouer
                        </button>
                        {result.isReal && (
                          <button
                            type="button"
                            className="comic-btn comic-btn--cyan"
                            onClick={() => onJumpYear(round.year)}
                          >
                            🚪 Voir l’année {round.year}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showAlbum && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setShowAlbum(false)}
        >
          <div className="comic-modal" onClick={(e) => e.stopPropagation()}>
            <div className="comic-modal-banner">
              <h2 style={{ margin: 0, fontFamily: 'var(--font-title)', color: 'var(--ink)' }}>
                🃏 Album Collector TCG ({cards.length})
              </h2>
              <button type="button" className="comic-btn" onClick={() => setShowAlbum(false)}>
                ✕
              </button>
            </div>
            <div className="comic-modal-body">
              <div style={{ marginBottom: '1rem' }}>
                <div style={{ fontFamily: 'var(--font-title)', fontWeight: 700, marginBottom: '0.45rem' }}>
                  🎭 Avatars du Casino
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: '0.5rem' }}>
                  {CASINO_AVATARS.map((av) => {
                    const unlocked = isAvatarUnlocked(av.id, cards.length, tokens, jackpotUnlocked);
                    const selected = avatarId === av.id;
                    return (
                      <button
                        key={av.id}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => {
                          sound.chip();
                          onSelectAvatar(av.id);
                        }}
                        style={{
                          border: '2.5px solid var(--ink)',
                          borderRadius: '12px',
                          padding: '0.45rem',
                          background: selected ? '#fde047' : unlocked ? '#ffffff' : '#e2e8f0',
                          opacity: unlocked ? 1 : 0.55,
                          textAlign: 'center',
                          fontFamily: 'var(--font-ui)'
                        }}
                        title={av.requirementText}
                      >
                        <div style={{ fontSize: '1.4rem' }}>{unlocked ? av.emoji : '🔒'}</div>
                        <div style={{ fontWeight: 800, fontSize: '0.76rem' }}>{av.label}</div>
                        <div style={{ fontSize: '0.68rem', opacity: 0.7 }}>{av.requirementText}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {cards.length === 0 ? (
                <p style={{ fontWeight: 700, margin: 0 }}>
                  Gagne une manche à la Roulette Temporelle pour débloquer ta première carte !
                </p>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
                    gap: '0.65rem'
                  }}
                >
                  {cards.map((card) => (
                    <div
                      key={card.id}
                      style={{
                        border: '2.5px solid var(--ink)',
                        borderRadius: '14px',
                        padding: '0.65rem',
                        background: '#ffffff',
                        boxShadow: '3px 3px 0 var(--ink)'
                      }}
                    >
                      <span className="rarity-pill">{card.year}</span>
                      <div style={{ fontWeight: 800, marginTop: '0.35rem', fontSize: '0.88rem' }}>
                        {card.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', opacity: 0.72, marginTop: '0.2rem' }}>
                        {card.flavor}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
