export type EraId = 'web2' | 'memes' | 'ai' | 'solarpunk';

export type ExhibitCategory =
  | 'tech'
  | 'insolite'
  | 'culture'
  | 'ecologie'
  | 'sante'
  | 'humain';

export type ExhibitRarity = 'commune' | 'rare' | 'legendaire';

export interface Exhibit {
  id: string;
  year: number;
  era: EraId;
  title: string;
  subtitle: string;
  description: string;
  anecdote: string;
  category: ExhibitCategory;
  rarity: ExhibitRarity;
  icon: string;
  spotX: number;
  spotY: number;
  votes: number;
  source: 'archive' | 'equipe' | 'visiteur' | 'mcp';
  createdAt: string;
}

export interface GuidedTour {
  id: string;
  title: string;
  theme: string;
  description: string;
  exhibitIds: string[];
}

export interface CasinoCard {
  id: string;
  title: string;
  year: number;
  era: EraId;
  rarity: ExhibitRarity;
  flavor: string;
}

export interface CasinoRoundPublic {
  roundId: string;
  year: number;
  era: EraId;
  title: string;
  claim: string;
  curatorHint: string;
  bluffMood: 'serieux' | 'malicieux' | 'enigmatique';
  multiplier: number;
  aiPowered: boolean;
}

export interface CasinoGuessResult {
  correct: boolean;
  isReal: boolean;
  tokensDelta: number;
  curatorReply: string;
  cardWon?: CasinoCard;
  explanation: string;
}

export function yearToEra(year: number): EraId {
  if (year <= 2012) return 'web2';
  if (year <= 2022) return 'memes';
  if (year <= 2032) return 'ai';
  return 'solarpunk';
}

export const ERA_INFO: Record<
  EraId,
  { label: string; years: string; defaultYear: number; subtitle: string }
> = {
  web2: {
    label: 'Web 2.0 & Frutiger Aero',
    years: '2006–2012',
    defaultYear: 2006,
    subtitle: 'Verre brillant, pionniers collaboratifs et premiers mondes ouverts'
  },
  memes: {
    label: 'Mèmes & Exploits Insolites',
    years: '2013–2022',
    defaultYear: 2020,
    subtitle: 'Pop culture numérique, comètes et DOOM partout où il y a un écran'
  },
  ai: {
    label: 'IA, Spatial & Éveil Sobre',
    years: '2023–2032',
    defaultYear: 2026,
    subtitle: 'Gaussian Splatting, MCP, 20e Nuit de l’Info et pont vers le futur'
  },
  solarpunk: {
    label: 'Solarpunk & Futur Joyeux',
    years: '2033–2046',
    defaultYear: 2046,
    subtitle: 'Mycélium vivant, low-tech solaire et Pacte de Sobriété Joyeuse'
  }
};

export type AvatarId = 'hat' | 'spade' | 'crown' | 'star';

export interface CasinoAvatar {
  id: AvatarId;
  emoji: string;
  label: string;
  requirementText: string;
}

export const CASINO_AVATARS: CasinoAvatar[] = [
  { id: 'hat', emoji: '🎩', label: 'Visiteur Curieux', requirementText: 'Débloqué de base' },
  { id: 'spade', emoji: '🃏', label: 'As de Pique', requirementText: '1 carte TCG débloquée' },
  { id: 'crown', emoji: '👑', label: 'Roi des Béquilles 2007', requirementText: '3 cartes TCG ou 150 jetons' },
  { id: 'star', emoji: '🌟', label: 'Croupier Solarpunk 777', requirementText: 'Easter egg 777 ou 5 cartes TCG' }
];

export function isAvatarUnlocked(
  id: AvatarId,
  cardsCount: number,
  tokens: number,
  jackpotUnlocked: boolean
): boolean {
  if (id === 'hat') return true;
  if (id === 'spade') return cardsCount >= 1;
  if (id === 'crown') return cardsCount >= 3 || tokens >= 150;
  return jackpotUnlocked || cardsCount >= 5;
}

