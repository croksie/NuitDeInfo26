# Musée des Réussites de l'Humanité (2006–2046) — Nuit de l'Info 2026

> *« De retour de 2046 après avoir tapé n'importe quoi dans le prompt d'une obscure IA, consignez les grandes inventions, les hasards heureux et les souvenirs insolites avant qu'ils ne s'effacent ! »*

## Fonctionnalités principales

- **Hall d'entrée Point & Click** (`HallScene`) : navigation interactive vers l'Aile du Passé (2006–2026), l'Aile du Futur (2027–2046), les Visites Guidées, le Guichet des Archives et la Table des Souvenirs.
- **Décor évolutif selon l'année (2006–2046)** (`EraRoomScene` + `TimelineControl`) :
  - **2006–2012 (Web 2.0 / Frutiger Aero)** : verre glossy, lagon, Trois Piliers (2006), Béquilles (2007), Minecraft (2009), fin d'IPv4 (2011)…
  - **2013–2022 (Mèmes & Insolite)** : flat pop, Dogecoin (2013), DOOM sur test de grossesse (2020), RatRoyal (2022)…
  - **2023–2032 (IA, Spatial & Éveil Sobre)** : 3D Gaussian Splatting (2023), protocole MCP (2024), 20e Nuit de l'Info (2026)…
  - **2033–2046 (Solarpunk & Futur Joyeux)** : mycélium vivant, frigo thermo-acoustique de concours Lépine, santé photonique, Pacte de Sobriété Joyeuse (2046).
- **Contributions en direct** : les visiteurs (ou une IA via MCP) peuvent ajouter de nouvelles découvertes exposées instantanément dans la salle de leur année.

---

## Intégration des 4 Défis Secondaires

### 1. Optimisation mémoire < 300 Mo — « Prends tes ailes ! » (Red Bull)
- **Zéro librairie 3D ou media lourd** : décors 100 % SVG/CSS procéduraux.
- **Code splitting (`React.lazy`)** : les modales, la Table Casino IA, les visites guidées et la 404 ne sont chargées qu'à la demande (`index.js` ~76 Ko gzip).
- **Audio sans fichiers** : bruitages synthétisés à la volée via un unique `AudioContext` Web Audio API.
- **Zéro fuite mémoire** : nettoyage systématique des timers, listeners et `AbortController` sur les requêtes `fetch`.
- **Indicateur live dans le HUD** : affichage en temps réel du heap JS (`performance.memory`) par rapport au plafond de 300 Mo.

### 2. Gamification Casino + IA — « All in sur l'expérience utilisateur » (CGI)
- **La Table des Souvenirs** (`CasinoMemoryTable`) : roulette temporelle + jeu de bluff *« Vrai Souvenir ou Hallucination ? »* animé par la **Croupière IA** (compatible `GEMINI_API_KEY` avec moteur adaptatif local intégré sans dépendance réseau).
- **Jetons de Mémoire** (aucun argent réel), cotes (×2 / ×3), album de **cartes collector TCG**, rangs de joueur, bouton **« Tirer le levier »**, sons casino Web Audio et **page 404 thématisée** (`404 — Rien ne va plus !`).

### 3. Serveur MCP — « IA qu'à demander » (Cyberg)
Le backend Express expose un vrai serveur **Model Context Protocol** branché sur la même base `server/data/museum.json` que le site web :
- **Transport HTTP Streamable** : `http://localhost:3001/mcp` (protection optionnelle par `MCP_AUTH_TOKEN`).
- **Transport `stdio` local** : `npm run mcp:stdio`.
- **5 tools exposés** (avec validation Zod et pare-feu anti-injection/XSS) :
  1. `list_exhibits` *(lecture)* : filtrer par année, ère, catégorie ou mot-clé.
  2. `get_museum_era_summary` *(lecture)* : résumer une ère, son décor et ses visites guidées.
  3. `add_exhibit` *(action)* : exposer une nouvelle découverte en direct sur le site.
  4. `play_memory_roulette` *(action)* : tirer une carte « Vrai Souvenir ou Hallucination » avec la Croupière IA.
  5. `curate_guided_tour` *(action)* : composer et enregistrer une visite guidée sur mesure.

#### Comment connecter un client MCP (Claude Desktop / Cursor / Windsurf)

**Option A — Via HTTP (serveur démarré sur le port 3001) :**
```json
{
  "mcpServers": {
    "musee-humanite-2026": {
      "url": "http://localhost:3001/mcp"
    }
  }
}
```

**Option B — Via `stdio` local :**
```json
{
  "mcpServers": {
    "musee-humanite-2026": {
      "command": "npm",
      "args": ["--prefix", "c:/Users/serva/Desktop/NuitDeInfo26/server", "run", "mcp:stdio"]
    }
  }
}
```

### 4. Skill d'IA Éco-conception — « GreenSkill » (Salvia Développement)
- Situé dans [`.claude/skills/greenskill/SKILL.md`](.claude/skills/greenskill/SKILL.md) et [`checklist.md`](.claude/skills/greenskill/checklist.md).
- Activable en langage naturel (*« réduis la consommation mémoire de… »*) ou via `/greenskill-analyser`.
- Appliqué directement à ce projet (cache JSON + écritures atomiques, lookup `Map` O(1), `React.lazy`, `AudioContext` unique).

---

## Démarrage rapide

```bash
# 1. Installer les dépendances (racine, serveur, client)
npm install
npm run install:all

# 2. Lancer en développement (serveur API/MCP :3001 + client Vite :5173)
npm run dev

# 3. Ou compiler et lancer en production sur http://localhost:3001
npm run build
npm start
```

