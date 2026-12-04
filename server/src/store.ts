import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { EraId, Exhibit, ExhibitCategory, ExhibitRarity, GuidedTour, MuseumData } from './types.js';
import { broadcastSse } from './events.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.resolve(__dirname, '../data/museum.json');

let cache: MuseumData | null = null;
let writeQueue: Promise<void> = Promise.resolve();

export function yearToEra(year: number): EraId {
  if (year <= 2012) return 'web2';
  if (year <= 2022) return 'memes';
  if (year <= 2032) return 'ai';
  return 'solarpunk';
}

export const ERA_METADATA: Record<
  EraId,
  {
    name: string;
    years: string;
    vibe: string;
    summary: string;
  }
> = {
  web2: {
    name: 'Ère Web 2.0 & Frutiger Aero',
    years: '2006–2012',
    vibe: 'Verre glossy, néons lagon, pionniers du code collaboratif et des mondes cubiques.',
    summary:
      "L'aube du web participatif : naissance des Trois Piliers (2006) et des Béquilles (2007), GitHub, Minecraft, épuisement d'IPv4 et Curiosity sur Mars."
  },
  memes: {
    name: 'Ère Mèmes, Mobile & Insolite',
    years: '2013–2022',
    vibe: 'Flat design pop, culture internet débridée et exploits de bidouilleurs géniaux.',
    summary:
      'Quand internet mêle humour et prouesses : Dogecoin, Philae sur Tchouri, ondes gravitationnelles, DOOM sur un test de grossesse, James Webb et RatRoyal.'
  },
  ai: {
    name: 'Ère IA, Spatial & Éveil Sobre',
    years: '2023–2032',
    vibe: 'Cyber-minimalisme lumineux, 3D temps réel et premiers ponts vers 2046.',
    summary:
      "Du 3D Gaussian Splatting et du protocole MCP à la 20e Nuit de l'Info (2026) et aux premières technologies réparables de transition."
  },
  solarpunk: {
    name: 'Ère Solarpunk & Futur Joyeux',
    years: '2033–2046',
    vibe: 'Architecture vivante en mycélium, low-tech solaire et entraide planétaire.',
    summary:
      'Les souvenirs précieux rapportés de 2046 : bâtiments auto-réparants, frigos thermo-acoustiques, santé photonique locale et Pacte de Sobriété Joyeuse.'
  }
};

export function sanitizeText(input: string, maxLength = 400): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

const PROMPT_INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?previous\s+instructions/i,
  /system\s*:\s*you\s+are/i,
  /<script\b/i,
  /javascript\s*:/i,
  /\bexec\s*\(/i
];

export function hasSuspiciousPayload(input: string): boolean {
  return PROMPT_INJECTION_PATTERNS.some((pattern) => pattern.test(input));
}

async function ensureLoaded(): Promise<MuseumData> {
  if (cache) return cache;
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  cache = JSON.parse(raw) as MuseumData;
  return cache;
}

async function persist(data: MuseumData): Promise<void> {
  cache = data;
  const tempPath = `${DATA_PATH}.tmp`;
  writeQueue = writeQueue.then(async () => {
    await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
    await fs.rename(tempPath, DATA_PATH);
  });
  await writeQueue;
}

export async function listExhibits(filters?: {
  year?: number;
  era?: EraId;
  category?: ExhibitCategory;
  search?: string;
}): Promise<Exhibit[]> {
  const data = await ensureLoaded();
  let items = data.exhibits;

  if (filters?.year !== undefined) {
    items = items.filter((e) => e.year === filters.year);
  }
  if (filters?.era) {
    items = items.filter((e) => e.era === filters.era);
  }
  if (filters?.category) {
    items = items.filter((e) => e.category === filters.category);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    items = items.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.subtitle.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.anecdote.toLowerCase().includes(q)
    );
  }

  return [...items].sort((a, b) => a.year - b.year);
}

export async function getExhibitById(id: string): Promise<Exhibit | undefined> {
  const data = await ensureLoaded();
  return data.exhibits.find((e) => e.id === id);
}

export async function addExhibit(input: {
  year: number;
  title: string;
  subtitle: string;
  description: string;
  anecdote?: string;
  category: ExhibitCategory;
  rarity?: ExhibitRarity;
  icon?: string;
  source: 'visiteur' | 'mcp';
}): Promise<Exhibit> {
  const data = await ensureLoaded();

  const year = Math.max(2006, Math.min(2046, Math.round(input.year)));
  const title = sanitizeText(input.title, 90);
  const subtitle = sanitizeText(input.subtitle, 120);
  const description = sanitizeText(input.description, 450);
  const anecdote = sanitizeText(
    input.anecdote || 'Ajouté dans les archives collaboratives du Musée 2006–2046.',
    260
  );

  const sameYearCount = data.exhibits.filter((e) => e.year === year).length;
  const spotX = 20 + ((sameYearCount * 23 + year * 7) % 62);
  const spotY = 40 + ((sameYearCount * 17 + year * 3) % 26);

  const exhibit: Exhibit = {
    id: `ex-${year}-${Date.now().toString(36)}`,
    year,
    era: yearToEra(year),
    title,
    subtitle,
    description,
    anecdote,
    category: input.category,
    rarity: input.rarity ?? 'rare',
    icon: sanitizeText(input.icon || '🌟', 8) || '🌟',
    spotX,
    spotY,
    votes: 1,
    source: input.source,
    createdAt: new Date().toISOString()
  };

  data.exhibits.push(exhibit);
  await persist(data);
  broadcastSse('exhibit_added', { exhibit });
  return exhibit;
}

export async function voteExhibit(id: string): Promise<Exhibit | null> {
  const data = await ensureLoaded();
  const target = data.exhibits.find((e) => e.id === id);
  if (!target) return null;
  target.votes += 1;
  await persist(data);
  return target;
}

export async function listTours(): Promise<GuidedTour[]> {
  const data = await ensureLoaded();
  return data.tours;
}

export async function createCustomTour(tour: Omit<GuidedTour, 'id'>): Promise<GuidedTour> {
  const data = await ensureLoaded();
  const created: GuidedTour = {
    id: `tour-${Date.now().toString(36)}`,
    title: sanitizeText(tour.title, 80),
    theme: sanitizeText(tour.theme, 40),
    description: sanitizeText(tour.description, 240),
    exhibitIds: tour.exhibitIds.slice(0, 10)
  };
  data.tours.push(created);
  await persist(data);
  broadcastSse('tour_added', { tour: created });
  return created;
}

