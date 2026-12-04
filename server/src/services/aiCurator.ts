import { randomUUID } from 'node:crypto';
import type {
  CasinoCard,
  CasinoGuessResult,
  CasinoRoundPublic,
  EraId,
  Exhibit
} from '../types.js';
import { listExhibits, yearToEra } from '../store.js';

interface InternalRound {
  roundId: string;
  year: number;
  era: EraId;
  title: string;
  claim: string;
  isReal: boolean;
  curatorHint: string;
  bluffMood: 'serieux' | 'malicieux' | 'enigmatique';
  multiplier: number;
  explanation: string;
  aiPowered: boolean;
  createdAt: number;
}

interface HallucinationTemplate {
  year: number;
  title: string;
  claim: string;
  explanation: string;
  bluffHint: string;
  honestHint: string;
}

const HALLUCINATIONS: HallucinationTemplate[] = [
  {
    year: 2010,
    title: 'Le Protocole Café-IPv5',
    claim:
      "En 2010, l'IETF aurait réservé le protocole IPv5 uniquement pour piloter les cafetières connectées des salles serveurs universitaires.",
    explanation:
      "Hallucination ! IPv5 a existé comme protocole expérimental de streaming (ST), jamais pour les cafetières (même si HTCPCP existe depuis 1998 pour le 1er avril).",
    bluffHint: "Je te jure, j'ai vu la cafetière exposée à côté de Minecraft !",
    honestHint: "Méfie-toi : quand une histoire mélange IETF et caféine en 2010, l'archive sonne un peu trop belle..."
  },
  {
    year: 2015,
    title: 'Le Bug du Correcteur Émoji Royal',
    claim:
      "En 2015, une mise à jour majeure d'Unicode aurait temporairement remplacé tous les points-virgules par l'émoji rat couronné.",
    explanation:
      'Hallucination ! RatRoyal est un trésor de 2022 dans nos archives, et aucun point-virgule innocent n’a été transformé en rongeur par Unicode.',
    bluffHint: 'Les développeurs JavaScript avaient adoré ne plus voir de points-virgules, mise tout !',
    honestHint: 'Attention aux mélanges temporels : certains symboles de 2022 essaient de se glisser en 2015.'
  },
  {
    year: 2019,
    title: 'DOOM compilé sur une feuille de laitue',
    claim:
      'En 2019, un chercheur aurait réussi à faire tourner DOOM à 12 FPS sur la conductivité électrique d’une laitue romaine.',
    explanation:
      'Hallucination ! En 2020, DOOM a bien tourné sur un test de grossesse numérique, mais pas encore sur une salade verte.',
    bluffHint: '12 FPS en salade bio, c’est du certifié 100 % archive de musée !',
    honestHint: 'DOOM adore les objets insolites, mais il faut quand même un microcontrôleur et un écran...'
  },
  {
    year: 2024,
    title: 'Les Trois Piliers inscrits au CAC 40',
    claim:
      'En 2024, Gautier, Bernard et Guillaume auraient coté leur premier fichier README en bourse pour financer des pizzas éternelles.',
    explanation:
      'Hallucination ! Les Trois Piliers sont nés en 2006 et restent fidèles au code libre plutôt qu’au CAC 40.',
    bluffHint: 'L’action PIZZ-3P a fait +400 % à l’ouverture, fais-moi confiance !',
    honestHint: 'Nos Trois Piliers préfèrent les commits de 3h du matin aux marchés financiers.'
  },
  {
    year: 2034,
    title: 'Les Nuages Wi-Fi à Propulsion Solaire',
    claim:
      'En 2034, des dirigeables en mycélium remplis d’hélium vert distribueraient la fibre optique par pluie fine sur les campagnes.',
    explanation:
      'Hallucination ! En 2035 le mycélium sert bien à bâtir des murs vivants, et le réseau citoyen de 2043 repose sur des toits solaires mesh, pas sur de la pluie Wi-Fi.',
    bluffHint: 'Prends un parapluie RJ45, c’est dans le catalogue Solarpunk !',
    honestHint: 'La technologie 2033–2046 est poétique, mais la fibre optique ne tombe pas encore en gouttelettes.'
  },
  {
    year: 2041,
    title: 'Le Compilateur Télépathique Sans Clavier',
    claim:
      'En 2041, une startup aurait remplacé tous les claviers par des bonnets à ondes cérébrales qui écrivent du Rust rien qu’en clignant des yeux.',
    explanation:
      'Hallucination ! Les souvenirs de 2046 montrent des lunettes accessibles pour la langue des signes (2030) et des outils frugaux, pas des compilateurs télépathiques.',
    bluffHint: 'Double clignement gauche = `unwrap()`, promis juré !',
    honestHint: 'Le futur de 2046 privilégie la sobriété et l’accessibilité réelle, pas les gadgets de science-fiction.'
  }
];

const rounds = new Map<string, InternalRound>();

function cleanupOldRounds(): void {
  const now = Date.now();
  for (const [id, r] of rounds.entries()) {
    if (now - r.createdAt > 1000 * 60 * 30) {
      rounds.delete(id);
    }
  }
  if (rounds.size > 200) {
    const oldestKey = rounds.keys().next().value;
    if (oldestKey) rounds.delete(oldestKey);
  }
}

async function generateOptionalLlmHint(
  title: string,
  claim: string,
  isReal: boolean,
  streak: number
): Promise<{ hint: string; aiPowered: boolean } | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 3500);
      const prompt = `Tu es la Croupière IA malicieuse d'un musée 2006-2046.
En 1 seule phrase courte (max 25 mots) en français, donne un indice ambigu ou un léger bluff au joueur (série actuelle: ${streak}).
Ne révèle jamais directement si c'est vrai ou faux.
Titre: ${title}
Affirmation: ${claim}
Vérité cachée: ${isReal ? 'VRAI SOUVENIR' : 'HALLUCINATION'}`;

      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 80, temperature: 0.9 }
          }),
          signal: controller.signal
        }
      );
      clearTimeout(timeout);
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { hint: text, aiPowered: true };
      }
    } catch {
      // Fallback below
    }
  }
  return null;
}

export async function createCasinoRound(options?: {
  streak?: number;
  preferredEra?: EraId;
}): Promise<CasinoRoundPublic> {
  cleanupOldRounds();
  const streak = options?.streak ?? 0;
  const exhibits = await listExhibits(
    options?.preferredEra ? { era: options.preferredEra } : undefined
  );

  const pickReal = Math.random() < 0.54 && exhibits.length > 0;
  const bluffChance = Math.min(0.65, 0.25 + streak * 0.1);
  const shouldBluff = Math.random() < bluffChance;

  let year: number;
  let era: EraId;
  let title: string;
  let claim: string;
  let explanation: string;
  let curatorHint: string;
  let bluffMood: 'serieux' | 'malicieux' | 'enigmatique';
  let multiplier = 2;

  if (pickReal) {
    const ex: Exhibit = exhibits[Math.floor(Math.random() * exhibits.length)];
    year = ex.year;
    era = ex.era;
    title = ex.title;
    claim = `${ex.description} ${ex.anecdote}`;
    explanation = `Vrai souvenir authentifié (${ex.year}) : ${ex.subtitle}.`;
    multiplier = ex.rarity === 'legendaire' ? 3 : 2;

    if (shouldBluff) {
      bluffMood = 'malicieux';
      curatorHint = `Franchement en ${year}, ça ressemble à un délire d'IA mal réveillée... ou pas ?`;
    } else {
      bluffMood = 'serieux';
      curatorHint = `Mes capteurs d'archive vibrent sur l'ère ${era.toUpperCase()} : cette trace paraît solide.`;
    }
  } else {
    const candidates = options?.preferredEra
      ? HALLUCINATIONS.filter((h) => yearToEra(h.year) === options.preferredEra)
      : HALLUCINATIONS;
    const pool = candidates.length > 0 ? candidates : HALLUCINATIONS;
    const h = pool[Math.floor(Math.random() * pool.length)];

    year = h.year;
    era = yearToEra(h.year);
    title = h.title;
    claim = h.claim;
    explanation = h.explanation;
    multiplier = 2;

    if (shouldBluff) {
      bluffMood = 'malicieux';
      curatorHint = h.bluffHint;
    } else {
      bluffMood = 'enigmatique';
      curatorHint = h.honestHint;
    }
  }

  let aiPowered = false;
  const llmResult = await generateOptionalLlmHint(title, claim, pickReal, streak);
  if (llmResult) {
    curatorHint = llmResult.hint;
    aiPowered = llmResult.aiPowered;
  }

  const roundId = randomUUID();
  rounds.set(roundId, {
    roundId,
    year,
    era,
    title,
    claim,
    isReal: pickReal,
    curatorHint,
    bluffMood,
    multiplier,
    explanation,
    aiPowered,
    createdAt: Date.now()
  });

  return {
    roundId,
    year,
    era,
    title,
    claim,
    curatorHint,
    bluffMood,
    multiplier,
    aiPowered
  };
}

export function resolveCasinoGuess(input: {
  roundId: string;
  bet: number;
  guessReal: boolean;
}): CasinoGuessResult | null {
  const round = rounds.get(input.roundId);
  if (!round) return null;
  rounds.delete(input.roundId);

  const safeBet = Math.max(5, Math.min(500, Math.round(input.bet)));
  const correct = input.guessReal === round.isReal;
  const tokensDelta = correct ? safeBet * (round.multiplier - 1) : -safeBet;

  let curatorReply: string;
  if (correct && round.isReal) {
    curatorReply = `Bien joué ! Tu as démasqué mon bluff et sauvé un vrai souvenir de ${round.year} !`;
  } else if (correct && !round.isReal) {
    curatorReply = `Chapeau ! Tu n'es pas tombé dans le piège de cette hallucination temporelle.`;
  } else if (!correct && round.isReal) {
    curatorReply = `Rien ne va plus ! C'était pourtant un authentique trésor de ${round.year}.`;
  } else {
    curatorReply = `Banco pour moi ! C'était une hallucination fabriquée de toutes pièces.`;
  }

  let cardWon: CasinoCard | undefined;
  if (correct) {
    cardWon = {
      id: `card-${round.year}-${round.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)}`,
      title: round.title,
      year: round.year,
      era: round.era,
      rarity: round.multiplier >= 3 ? 'legendaire' : round.isReal ? 'rare' : 'commune',
      flavor: round.isReal
        ? `Archive certifiée de ${round.year}`
        : `Illusion déjouée (${round.year})`
    };
  }

  return {
    correct,
    isReal: round.isReal,
    tokensDelta,
    curatorReply,
    cardWon,
    explanation: round.explanation
  };
}

