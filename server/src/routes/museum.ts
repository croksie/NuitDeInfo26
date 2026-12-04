import { Router } from 'express';
import { z } from 'zod';
import {
  addExhibit,
  ERA_METADATA,
  getExhibitById,
  hasSuspiciousPayload,
  listExhibits,
  listTours,
  voteExhibit
} from '../store.js';
import { createCasinoRound, resolveCasinoGuess } from '../services/aiCurator.js';
import { subscribeSse } from '../events.js';
import type { EraId, ExhibitCategory } from '../types.js';

export const museumRouter = Router();

const eraSchema = z.enum(['web2', 'memes', 'ai', 'solarpunk']);
const categorySchema = z.enum(['tech', 'insolite', 'culture', 'ecologie', 'sante', 'humain']);
const raritySchema = z.enum(['commune', 'rare', 'legendaire']);

const addExhibitSchema = z.object({
  year: z.number().int().min(2006).max(2046),
  title: z.string().min(3).max(90),
  subtitle: z.string().min(3).max(120),
  description: z.string().min(10).max(450),
  anecdote: z.string().max(260).optional(),
  category: categorySchema,
  rarity: raritySchema.optional(),
  icon: z.string().max(8).optional()
});

museumRouter.get('/events', subscribeSse);

museumRouter.get('/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'musee-humanite-2026',
    timestamp: new Date().toISOString()
  });
});

museumRouter.get('/eras', (_req, res) => {
  res.json({ eras: ERA_METADATA });
});

museumRouter.get('/exhibits', async (req, res, next) => {
  try {
    const yearRaw = req.query.year;
    const eraRaw = req.query.era;
    const categoryRaw = req.query.category;
    const searchRaw = req.query.search;

    const year = typeof yearRaw === 'string' && /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : undefined;
    const era =
      typeof eraRaw === 'string' && eraSchema.safeParse(eraRaw).success
        ? (eraRaw as EraId)
        : undefined;
    const category =
      typeof categoryRaw === 'string' && categorySchema.safeParse(categoryRaw).success
        ? (categoryRaw as ExhibitCategory)
        : undefined;
    const search = typeof searchRaw === 'string' ? searchRaw.slice(0, 80) : undefined;

    const exhibits = await listExhibits({ year, era, category, search });
    res.json({ exhibits });
  } catch (err) {
    next(err);
  }
});

museumRouter.get('/exhibits/:id', async (req, res, next) => {
  try {
    const exhibit = await getExhibitById(req.params.id);
    if (!exhibit) {
      res.status(404).json({ error: 'Découverte introuvable dans les archives.' });
      return;
    }
    res.json({ exhibit });
  } catch (err) {
    next(err);
  }
});

museumRouter.post('/exhibits', async (req, res, next) => {
  try {
    const parsed = addExhibitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Données invalides', details: parsed.error.flatten() });
      return;
    }

    const joined = `${parsed.data.title} ${parsed.data.subtitle} ${parsed.data.description} ${parsed.data.anecdote ?? ''}`;
    if (hasSuspiciousPayload(joined)) {
      res.status(400).json({ error: 'Contenu rejeté par le filtre de sécurité.' });
      return;
    }

    const exhibit = await addExhibit({ ...parsed.data, source: 'visiteur' });
    res.status(201).json({ exhibit });
  } catch (err) {
    next(err);
  }
});

museumRouter.post('/exhibits/:id/vote', async (req, res, next) => {
  try {
    const exhibit = await voteExhibit(req.params.id);
    if (!exhibit) {
      res.status(404).json({ error: 'Découverte introuvable.' });
      return;
    }
    res.json({ exhibit });
  } catch (err) {
    next(err);
  }
});

museumRouter.get('/tours', async (_req, res, next) => {
  try {
    const tours = await listTours();
    res.json({ tours });
  } catch (err) {
    next(err);
  }
});

const casinoRoundSchema = z.object({
  streak: z.number().int().min(0).max(100).optional(),
  preferredEra: eraSchema.optional()
});

museumRouter.post('/casino/round', async (req, res, next) => {
  try {
    const parsed = casinoRoundSchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      res.status(400).json({ error: 'Paramètres de tirage invalides.' });
      return;
    }
    const round = await createCasinoRound(parsed.data);
    res.json({ round });
  } catch (err) {
    next(err);
  }
});

const casinoGuessSchema = z.object({
  roundId: z.string().min(4).max(80),
  bet: z.number().int().min(5).max(500),
  guessReal: z.boolean()
});

museumRouter.post('/casino/guess', (req, res) => {
  const parsed = casinoGuessSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Pari invalide.' });
    return;
  }
  const result = resolveCasinoGuess(parsed.data);
  if (!result) {
    res.status(404).json({ error: 'Manche expirée ou introuvable. Relance la roulette !' });
    return;
  }
  res.json({ result });
});

