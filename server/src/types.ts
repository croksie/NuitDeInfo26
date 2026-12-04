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
  spotX: number; // Percentage 12..88 for Point & Click placement in room
  spotY: number; // Percentage 30..76 for Point & Click placement in room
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

export interface MuseumData {
  exhibits: Exhibit[];
  tours: GuidedTour[];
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

