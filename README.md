# Musée des Réussites de l'Humanité (2006–2046) — Nuit de l'Info 2026

> *« De retour de 2046 après avoir tapé n'importe quoi dans le prompt d'une obscure IA, consignez les grandes inventions, les hasards heureux et les souvenirs insolites avant qu'ils ne s'effacent ! »*

## Fonctionnalités principales

- **Hall d'entrée Point & Click illustré (style BD / jeu d'aventure)** (`HallScene`) : plein écran immersif (`100vw × 100vh`) avec parallaxe 2.5D, bulle d'intro narrative et médaillons animés vers l'Aile du Passé (`2006–2026`), l'Aile du Futur (`2027–2046`), les Visites Guidées, le Guichet des Archives et la Table des Souvenirs.
- **Décors évolutifs selon l'année (`2006–2046`)** (`EraRoomScene` + `TimelineControl`) :
  - **2006–2012 (Web 2.0 / Frutiger Aero)** : bulles aquatiques, Trois Piliers (2006), Béquilles (2007), Minecraft (2009), fin d'IPv4 (2011)…
  - **2013–2022 (Mèmes & Insolite)** : pop-art néon, Dogecoin (2013), DOOM sur test de grossesse (2020), RatRoyal (2022)…
  - **2023–2032 (IA, Spatial & Éveil Sobre)** : 3D Gaussian Splatting (2023), protocole MCP (2024), 20e Nuit de l'Info (2026)…
  - **2033–2046 (Solarpunk & Futur Joyeux)** : mycélium vivant, frigo thermo-acoustique de concours Lépine, santé photonique, Pacte de Sobriété Joyeuse (2046).
- **Souvenirs qui s'effacent & Visite Guidée pas-à-pas** : les souvenirs non sauvegardés vacillent doucement jusqu'à leur sauvegarde, et le mode visite guidée permet de naviguer étape par étape (`◀ ▶`) avec un ruban flottant.
- **Accessibilité clavier** : `←` / `→` pour changer d'année, `Échap` pour fermer les modales, plus un **Mode Éco** coupant les animations et particules.

---

## Intégration des 4 Défis Secondaires

### 1. Optimisation mémoire < 300 Mo — « Prends tes ailes ! » (Red Bull)
- Décors BD compressés (`1,34 Mo` au total pour les 5 scènes), zéro librairie 3D, zéro fichier audio (synthèse Web Audio API).
- `React.lazy` sur toutes les modales/écrans secondaires (`index.js` ~76 Ko gzip), zéro re-render sur la parallaxe souris (`requestAnimationFrame`), **Mode Éco** (`🌿`) et suivi live `performance.memory` dans le popover `📊`.

### 2. Gamification Casino + IA — « All in sur l'expérience utilisateur » (CGI)
- **Roulette Temporelle BD animée** (`TemporalRoulette`) : 12 tranches temporelles, bille d'ivoire à décélération et rebond, 16 ampoules chenillard, cliquet et clics Web Audio synchronisés.
- **Jeu de bluff « Vrai Souvenir ou Hallucination ? »** (`CasinoMemoryTable`) : Croupière IA (Gemini Live si `GEMINI_API_KEY` est défini, ou moteur bluff local), jetons de poker (aucun argent réel), carte à retournement 3D, **Quitte ou Double**, **Album TCG**, **Avatars déblocables**, **Easter Egg `777`** (taper `777` au clavier ou 3 clics rapides sur le compteur de jetons) et page **404 casino**.

### 3. Serveur MCP — « IA qu'à demander » (Cyberg)
Le serveur Express expose un serveur **Model Context Protocol** branché sur la même base `server/data/museum.json` + un flux **SSE temps réel (`/api/events`)** : lorsqu'une IA appelle `add_exhibit`, la découverte apparaît en direct sur le site avec une notification animée (sans recharger la page) !
- **Transport HTTP Streamable** : `http://localhost:3001/mcp` (protection optionnelle par `MCP_AUTH_TOKEN`).
- **Transport `stdio` local** : `npm run mcp:stdio`.
- **5 tools exposés** (Zod + pare-feu anti-XSS/prompt-injection) : `list_exhibits`, `get_museum_era_summary`, `add_exhibit`, `play_memory_roulette`, `curate_guided_tour`.

#### Connecter un client MCP (Claude Desktop / Cursor / Windsurf)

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
- Skill dans [`.claude/skills/greenskill/SKILL.md`](.claude/skills/greenskill/SKILL.md) et [`checklist.md`](.claude/skills/greenskill/checklist.md) (`/greenskill-analyser`).
- Rapport d'audit chiffré appliqué à ce dépôt : [`GREENSKILL_AUDIT.md`](GREENSKILL_AUDIT.md).

---

## Démarrage & Déploiement

```bash
# Installation
npm install
npm run install:all

# Développement (API/MCP :3001 + client Vite :5173)
npm run dev

# Production (tout servi sur http://localhost:3001)
npm run build
npm start
```

### Déploiement en ligne (Docker / Render)
- **Docker** : `docker build -t musee-2026 . && docker run -p 3001:3001 musee-2026`
- **Render** : le fichier [`render.yaml`](render.yaml) est prêt pour un déploiement en 1 clic (site web + API + `/mcp` HTTP).
