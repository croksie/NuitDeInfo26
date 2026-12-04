import { useEffect, useRef, useState } from 'react';
import type { CasinoCard, CasinoGuessResult, CasinoRoundPublic, EraId } from '../types.ts';
import { sound } from '../utils/sound.ts';

interface CasinoMemoryTableProps {
  tokens: number;
  cards: CasinoCard[];
  onTokensDelta: (delta: number) => void;
  onUnlockCard: (card: CasinoCard) => void;
  onJumpYear: (year: number) => void;
}

function getPlayerRank(cardsCount: number, tokens: number): string {
  if (cardsCount >= 8 || tokens >= 400) return '👑 Grand Conservateur All-In';
  if (cardsCount >= 4 || tokens >= 220) return '🎩 As de la Mémoire';
  if (cardsCount >= 1) return '🃏 Explorateur Chanceux';
  return '🪙 Visiteur Débutant';
}

export default function CasinoMemoryTable({
  tokens,
  cards,
  onTokensDelta,
  onUnlockCard,
  onJumpYear
}: CasinoMemoryTableProps) {
  const [round, setRound] = useState<CasinoRoundPublic | null>(null);
  const [result, setResult] = useState<CasinoGuessResult | null>(null);
  const [bet, setBet] = useState<number>(15);
  const [streak, setStreak] = useState<number>(0);
  const [preferredEra, setPreferredEra] = useState<EraId | ''>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const spinRoulette = async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    sound.spin();
    setLoading(true);
    setError('');
    setResult(null);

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
      if (!res.ok) throw new Error('Impossible de faire tourner la roulette.');
      const data = (await res.json()) as { round: CasinoRoundPublic };
      setRound(data.round);
      if (tokens > 0 && bet > tokens) {
        setBet(Math.max(5, Math.min(tokens, 25)));
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('La roulette temporelle a eu un hoquet. Réessaie !');
      }
    } finally {
      setLoading(false);
    }
  };

  const submitGuess = async (guessReal: boolean) => {
    if (!round || loading) return;
    const effectiveBet = tokens >= 5 ? Math.min(bet, tokens) : 5;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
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
        if (data.result.cardWon) {
          onUnlockCard(data.result.cardWon);
        }
      } else {
        sound.lose();
        setStreak(0);
      }
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('Impossible de valider ton pari. Relance un tirage.');
      }
    } finally {
      setLoading(false);
    }
  };

  const betChoices = [10, 25, 50];

  return (
    <section aria-label="La Table des Souvenirs — Casino et IA">
      <div className="casino-grid">
        <div className="panel-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.35rem' }}>
                🎰 La Table des Souvenirs (Casino + IA)
              </h1>
              <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Mise tes Jetons de Mémoire (zéro argent réel) et déjoue le bluff de la Croupière IA !
              </p>
            </div>
            <span className="pill pill-gold">Série : {streak} 🔥</span>
          </div>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.6rem',
              alignItems: 'center',
              marginTop: '1rem'
            }}
          >
            <label style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span>Ère ciblée :</span>
              <select
                value={preferredEra}
                onChange={(e) => setPreferredEra(e.target.value as EraId | '')}
                style={{
                  background: 'rgba(4,10,22,0.8)',
                  color: 'var(--text-main)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '8px',
                  padding: '0.35rem 0.55rem'
                }}
              >
                <option value="">Toutes les ères (2006–2046)</option>
                <option value="web2">2006–2012 · Web 2.0</option>
                <option value="memes">2013–2022 · Mèmes</option>
                <option value="ai">2023–2032 · IA & Spatial</option>
                <option value="solarpunk">2033–2046 · Solarpunk</option>
              </select>
            </label>

            <button
              type="button"
              className="btn btn-gold"
              disabled={loading}
              onClick={spinRoulette}
            >
              {loading ? 'Tirage en cours...' : round && !result ? '🔄 Relancer la Roulette' : '🎡 Lancer la Roulette Temporelle'}
            </button>
          </div>

          {error && <p style={{ color: '#fda4af', marginTop: '0.75rem' }}>{error}</p>}

          {!round && (
            <div className="curator-bubble" style={{ marginTop: '1rem' }}>
              <strong>Croupière IA :</strong> « Tes souvenirs de 2046 s’effilochent... Tire une carte à la roulette et devine si c’est une <em>vraie réussite humaine</em> ou une <em>hallucination de mon cru</em> ! »
            </div>
          )}

          {round && (
            <div
              style={{
                marginTop: '1rem',
                padding: '1rem',
                borderRadius: '14px',
                border: '1px solid var(--border-color)',
                background: 'rgba(6, 13, 28, 0.7)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="rarity-tag rarity-rare">
                  Année {round.year} · Cote ×{round.multiplier}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Humeur IA : <strong>{round.bluffMood}</strong>{' '}
                  {round.aiPowered ? '(Gemini Live)' : '(Moteur Bluff Local)'}
                </span>
              </div>

              <h2 style={{ margin: '0.6rem 0 0.35rem', fontSize: '1.15rem' }}>{round.title}</h2>
              <p style={{ lineHeight: 1.5, margin: 0 }}>{round.claim}</p>

              <div className="curator-bubble">
                <strong>Indice de la Croupière IA :</strong> « {round.curatorHint} »
              </div>

              {!result ? (
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Ta mise :</span>
                    {betChoices.map((amt) => (
                      <button
                        key={amt}
                        type="button"
                        className={`era-tab ${bet === amt ? 'active' : ''}`}
                        onClick={() => setBet(amt)}
                      >
                        {amt} jetons
                      </button>
                    ))}
                    <button
                      type="button"
                      className={`era-tab ${bet === Math.max(5, tokens) ? 'active' : ''}`}
                      onClick={() => setBet(Math.max(5, Math.min(500, tokens)))}
                    >
                      All-In ({Math.max(5, Math.min(500, tokens))})
                    </button>
                  </div>

                  {tokens < 5 && (
                    <p style={{ fontSize: '0.8rem', color: '#fde68a', marginBottom: '0.6rem' }}>
                      Cagnotte basse : mise gratuite de secours (5 jetons) offerte par le musée !
                    </p>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={loading}
                      onClick={() => submitGuess(true)}
                    >
                      ✅ Vrai Souvenir du Musée
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      disabled={loading}
                      onClick={() => submitGuess(false)}
                    >
                      🌀 Hallucination de l'IA
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    marginTop: '0.85rem',
                    padding: '0.85rem',
                    borderRadius: '10px',
                    background: result.correct ? 'rgba(16, 185, 129, 0.16)' : 'rgba(244, 63, 94, 0.16)',
                    border: `1px solid ${result.correct ? '#34d399' : '#fb7185'}`
                  }}
                >
                  <strong>
                    {result.correct
                      ? `🎉 Gagné ! +${result.tokensDelta} jetons`
                      : `💥 Perdu ! ${result.tokensDelta} jetons`}
                  </strong>
                  <p style={{ margin: '0.35rem 0' }}>{result.curatorReply}</p>
                  <p style={{ margin: '0.35rem 0', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    {result.explanation}
                  </p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.6rem' }}>
                    <button type="button" className="btn btn-gold" onClick={spinRoulette}>
                      🎡 Rejouer
                    </button>
                    {result.isReal && (
                      <button type="button" className="btn" onClick={() => onJumpYear(round.year)}>
                        🚪 Visiter l'année {round.year}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <aside className="panel-box">
          <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.1rem' }}>🃏 Album Collector TCG</h2>
          <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Rang actuel : <strong>{getPlayerRank(cards.length, tokens)}</strong>
          </p>
          <p style={{ margin: '0.25rem 0 0.75rem', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
            Solde : <strong style={{ color: '#fde68a' }}>{tokens} jetons</strong> · {cards.length} carte(s)
          </p>

          {cards.length === 0 ? (
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Remporte une manche à la Roulette Temporelle pour débloquer ta première carte collector !
            </p>
          ) : (
            <div className="tcg-grid">
              {cards.map((card) => (
                <div key={card.id} className="tcg-card">
                  <span className={`rarity-tag rarity-${card.rarity}`}>{card.year}</span>
                  <div style={{ fontWeight: 700, marginTop: '0.35rem' }}>{card.title}</div>
                  <div style={{ color: 'var(--text-muted)', marginTop: '0.25rem', fontSize: '0.75rem' }}>
                    {card.flavor}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </section>
  );
}

