---
name: greenskill
description: Audit et optimisation éco-conception du code (RAM, CPU, DOM, réseau et E/S). À utiliser lorsqu'on demande de réduire la consommation mémoire/CPU/énergie d'un fichier ou composant, d'auditer l'empreinte écologique du code, ou via la commande /greenskill-analyser.
---

# GreenSkill — Audit & Optimisation Éco-conception

Skill d'éco-conception conçu pour le projet **Musée des réussites de l'Humanité (2006–2046)** (Défi Salvia Développement + budget < 300 Mo Défi Red Bull).

## Déclenchement

- En langage naturel : *« réduis la consommation de [fichier/fonction] »*, *« audite l'éco-conception de… »*, *« optimise la mémoire de… »*
- Par commande explicite : `/greenskill-analyser [cible]`

## Workflow d'audit en 4 étapes

1. **Inspection ciblée** : lire les fichiers visés (ou l'ensemble de `client/src` et `server/src`) en vérifiant la checklist [`checklist.md`](./checklist.md).
2. **Détection des anti-patterns énergivores** :
   - **Mémoire (RAM)** : fuites sur `setInterval` / `addEventListener` / `AbortController` manquants, duplication d'états volumineux, `AudioContext` recréé à chaque son, assets médias non lazy-loadés.
   - **CPU & DOM** : re-renders React en cascade (absence de `useMemo`/`useCallback`), animations CSS non composites, concaténation de chaînes en boucle (`+=` répété), boucles imbriquées O(n²) sur des listes d'expositions.
   - **Entrées/Sorties & Réseau** : appels `fetch` non annulés au démontage, écritures disque non sérialisées, absence de cache lecture sur `museum.json`, payloads JSON non bornés.
3. **Correction concrète** : appliquer les correctifs les plus impactants sans casser la lisibilité ni les contrats d'API.
4. **Rapport & Preuve** : résumer chaque point corrigé avec l'impact estimé (RAM, CPU, I/O) et lancer la vérification (`npm run build`).

## Exemple appliqué sur ce dépôt

Lors de l'implémentation du musée, `GreenSkill` a guidé 4 optimisations directes :
- **Cache mémoire + file d'écriture atomique** dans `server/src/store.ts` (évite de relire/parser `museum.json` à chaque requête `GET /api/exhibits` tout en sécurisant les écritures).
- **Synthèse Web Audio réutilisant un unique `AudioContext`** dans `client/src/utils/sound.ts` (0 fichier MP3/WAV chargé en mémoire).
- **Découpage paresseux (`React.lazy`)** dans `client/src/App.tsx` pour les modales, la table casino et la page 404.
- **Indexation `Map` O(1)** dans `client/src/components/GuidedTourModal.tsx` (`new Map(exhibits.map(...))`) au lieu d'un `.find()` imbriqué O(n·m) pour chaque étape de visite.

