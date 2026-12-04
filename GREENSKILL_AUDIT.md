# Rapport d'Audit Éco-conception — GreenSkill (Salvia & Red Bull)

Audit généré et appliqué via le skill [`greenskill`](.claude/skills/greenskill/SKILL.md) sur le projet **Musée des réussites de l'Humanité (2006–2046)**.

## Résumé des gains mesurés

| Axe | Avant / Naïf | Après optimisation GreenSkill | Gain |
| :--- | :--- | :--- | :--- |
| **Décors illustrés (5 scènes)** | `4 949,8 Ko` (`~4,8 Mo`) en haute résolution brute | `1 347,8 Ko` (`~1,32 Mo`) redimensionnés à `1440px` Q82 | **-72,8 %** de bande passante et RAM texture |
| **Audio casino & UI** | Fichiers MP3/WAV externes | Synthèse temps réel Web Audio API (`AudioContext` unique) | **0 octet** téléchargé / stocké |
| **Code splitting client** | Monolithique | `React.lazy` sur Modales, Casino, Visites, Formulaire et 404 | Bundle initial `~76 Ko` gzip |
| **Lookup des étapes de visite** | `.find()` dans boucle `O(n·m)` | `new Map(...)` mémorisé `O(1)` | Complexité linéaire |
| **E/S Disque (`museum.json`)** | Lecture + parsing JSON à chaque requête | Cache mémoire `ensureLoaded()` + file d'écriture atomique | **1 seule lecture disque** au démarrage |
| **Parallaxe souris 2.5D** | `setState` React sur `mousemove` | Variables CSS `--px`/`--py` via `requestAnimationFrame` | **0 re-render React** au mouvement |
| **Mode Éco utilisateur** | Animations continues forcées | Bouton `🌿 Mode Éco` (`data-eco="true"`) | Coupe particules, parallaxe et animations |

## Hygiène mémoire (< 300 Mo — Défi Red Bull)
- Tous les timers (`setTimeout`, `setInterval`), `AbortController`, `EventSource` SSE, `keydown` et `pointermove` sont systématiquement nettoyés au démontage (`useEffect` cleanup).
- Le flux SSE (`/api/events`) évite tout polling périodique côté client (`0` requête répétitive en boucle).
- Le badge live dans `📊` (`performance.memory.usedJSHeapSize`) permet de vérifier à tout moment en live le maintien largement sous le seuil de **300 Mo**.

