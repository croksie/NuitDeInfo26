import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  addExhibit,
  createCustomTour,
  ERA_METADATA,
  hasSuspiciousPayload,
  listExhibits,
  listTours
} from '../store.js';
import { createCasinoRound } from '../services/aiCurator.js';
import type { EraId, ExhibitCategory } from '../types.js';

export function createMuseumMcpServer(): McpServer {
  const server = new McpServer({
    name: 'musee-humanite-2026',
    version: '1.0.0'
  });

  // 1. Lecture : lister et filtrer les découvertes du musée
  server.registerTool(
    'list_exhibits',
    {
      title: 'Lister les découvertes du musée (2006–2046)',
      description:
        "Recherche et liste les inventions, faits insolites et souvenirs du futur exposés dans le Musée des réussites de l'Humanité (2006 à 2046). Permet de filtrer par année, ère (web2, memes, ai, solarpunk), catégorie ou mot-clé.",
      inputSchema: {
        year: z.number().int().min(2006).max(2046).optional().describe('Année précise entre 2006 et 2046'),
        era: z
          .enum(['web2', 'memes', 'ai', 'solarpunk'])
          .optional()
          .describe("Ère du musée : web2 (2006-2012), memes (2013-2022), ai (2023-2032), solarpunk (2033-2046)"),
        category: z
          .enum(['tech', 'insolite', 'culture', 'ecologie', 'sante', 'humain'])
          .optional()
          .describe('Catégorie thématique'),
        search: z.string().max(80).optional().describe('Mot-clé de recherche dans le titre ou la description')
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false
      }
    },
    async (args) => {
      const exhibits = await listExhibits({
        year: args.year,
        era: args.era as EraId | undefined,
        category: args.category as ExhibitCategory | undefined,
        search: args.search
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                count: exhibits.length,
                exhibits: exhibits.map((e) => ({
                  id: e.id,
                  year: e.year,
                  era: e.era,
                  title: e.title,
                  subtitle: e.subtitle,
                  category: e.category,
                  rarity: e.rarity,
                  votes: e.votes,
                  source: e.source
                }))
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  // 2. Lecture : résumé d'une ère et parcours existants
  server.registerTool(
    'get_museum_era_summary',
    {
      title: "Résumer une ère du musée et ses décors",
      description:
        "Retourne l'ambiance visuelle du décor, la période et les œuvres phares d'une des 4 ères du musée (web2, memes, ai, solarpunk), ainsi que les visites guidées disponibles.",
      inputSchema: {
        era: z
          .enum(['web2', 'memes', 'ai', 'solarpunk'])
          .describe('Identifiant de l’ère à résumer')
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false
      }
    },
    async ({ era }) => {
      const meta = ERA_METADATA[era];
      const exhibits = await listExhibits({ era });
      const tours = await listTours();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                era,
                ...meta,
                exhibitsCount: exhibits.length,
                highlights: exhibits.slice(0, 6).map((e) => `${e.year} — ${e.title} (${e.icon})`),
                availableTours: tours.map((t) => ({ id: t.id, title: t.title, theme: t.theme }))
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  // 3. Action : ajouter une découverte directement dans le musée en ligne
  server.registerTool(
    'add_exhibit',
    {
      title: 'Ajouter une découverte au musée',
      description:
        "Ajoute une nouvelle invention, découverte insolite ou souvenir du futur (2006–2046) directement dans la base du musée. L'objet devient immédiatement cliquable dans la salle de son année sur le site web.",
      inputSchema: {
        year: z.number().int().min(2006).max(2046).describe('Année de la découverte (2006 à 2046)'),
        title: z.string().min(3).max(90).describe("Titre court de l'exposition"),
        subtitle: z.string().min(3).max(120).describe('Accroche ou sous-titre'),
        description: z.string().min(10).max(450).describe('Description claire de la réussite humaine'),
        anecdote: z.string().max(260).optional().describe('Anecdote amusante ou historique'),
        category: z
          .enum(['tech', 'insolite', 'culture', 'ecologie', 'sante', 'humain'])
          .describe('Catégorie de la découverte'),
        rarity: z
          .enum(['commune', 'rare', 'legendaire'])
          .optional()
          .describe('Rareté dans le musée (défaut: rare)'),
        icon: z.string().max(8).optional().describe('Un emoji représentant l’objet (ex: 🚀, 🧠, 🌿)')
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false
      }
    },
    async (args) => {
      const joined = `${args.title} ${args.subtitle} ${args.description} ${args.anecdote ?? ''}`;
      if (hasSuspiciousPayload(joined)) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: "Rejeté par le pare-feu du conservateur : contenu suspect détecté (balise script ou tentative d'injection)."
            }
          ]
        };
      }

      const created = await addExhibit({ ...args, source: 'mcp' });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Œuvre ajoutée en direct au musée dans la salle ${created.year} (${created.era}) !`,
                exhibit: created,
                directUrl: `http://localhost:3001/#year=${created.year}&exhibit=${created.id}`
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  // 4. Action : lancer un tirage de la Roulette Temporelle (Défi Casino + IA)
  server.registerTool(
    'play_memory_roulette',
    {
      title: 'Jouer à la Roulette Temporelle du Musée',
      description:
        "Fait tourner la Roulette des Souvenirs (défi Casino + IA). Retourne une affirmation issue des archives 2006–2046 ou une hallucination fabriquée, avec l'indice bluffant de la Croupière IA. L'utilisateur peut ensuite deviner si c'est vrai ou faux !",
      inputSchema: {
        preferredEra: z
          .enum(['web2', 'memes', 'ai', 'solarpunk'])
          .optional()
          .describe("Optionnel : cibler une ère spécifique pour le tirage")
      },
      annotations: {
        readOnlyHint: false,
        openWorldHint: false
      }
    },
    async ({ preferredEra }) => {
      const round = await createCasinoRound({ preferredEra });
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: 'Les jeux sont faits ! Souvenir authentique ou hallucination temporelle ?',
                round,
                instruction:
                  "Demande à l'utilisateur s'il mise sur VRAI SOUVENIR ou HALLUCINATION, ou invite-le sur la Table des Souvenirs du site web."
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  // 5. Action : composer et enregistrer une visite guidée sur mesure
  server.registerTool(
    'curate_guided_tour',
    {
      title: 'Composer une visite guidée personnalisée',
      description:
        "Crée et enregistre une nouvelle visite guidée thématique dans le musée à partir d'un mot-clé ou thème, puis retourne la liste des étapes et un lien direct.",
      inputSchema: {
        title: z.string().min(3).max(80).describe('Titre de la visite guidée'),
        theme: z.string().min(2).max(40).describe('Mot-clé du thème (ex: insolite, ecologie, 2046, tech)'),
        maxStops: z.number().int().min(2).max(8).optional().describe("Nombre d'étapes (défaut: 4)")
      },
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        openWorldHint: false
      }
    },
    async ({ title, theme, maxStops }) => {
      if (hasSuspiciousPayload(`${title} ${theme}`)) {
        return {
          isError: true,
          content: [{ type: 'text', text: 'Rejeté : texte suspect dans le titre ou le thème.' }]
        };
      }

      const all = await listExhibits();
      const q = theme.toLowerCase();
      let matching = all.filter(
        (e) =>
          e.category.toLowerCase().includes(q) ||
          e.era.toLowerCase().includes(q) ||
          e.title.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q) ||
          String(e.year).includes(q)
      );

      if (matching.length < 2) {
        matching = all.slice(0, maxStops ?? 4);
      } else {
        matching = matching.slice(0, maxStops ?? 4);
      }

      const tour = await createCustomTour({
        title,
        theme,
        description: `Parcours généré via MCP sur le thème « ${theme} » (${matching.length} étapes).`,
        exhibitIds: matching.map((e) => e.id)
      });

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Visite guidée "${tour.title}" enregistrée dans le musée !`,
                tour,
                stops: matching.map((e) => `${e.year} — ${e.title} (#year=${e.year}&exhibit=${e.id})`)
              },
              null,
              2
            )
          }
        ]
      };
    }
  );

  return server;
}

