# Checklist Éco-conception GreenSkill

## 1. Mémoire (RAM)
- [ ] Chaque `setInterval` / `setTimeout` / `addEventListener` possède un cleanup dans le `return` de `useEffect`.
- [ ] Les appels `fetch` côté client utilisent un `AbortController` annulé au démontage ou lors d'un nouvel appel.
- [ ] Pas d'images bitmap/vidéos lourdes embarquées : privilégier SVG vectoriel léger et CSS.
- [ ] Les écrans secondaires (modales, mini-jeux, 404) sont chargés via `React.lazy`.
- [ ] Un seul `AudioContext` est partagé pour les effets sonores.

## 2. CPU & Complexité
- [ ] Remplacer les `.find()` répétés dans des boucles (O(n²)) par un `Set` ou une `Map` (O(1)).
- [ ] Éviter les concaténations de chaînes `str += ...` dans de grandes boucles ; préférer `array.push(...)` + `.join('')`.
- [ ] Mémoriser les structures dérivées (`useMemo`) utilisées dans les rendus de scènes interactives.
- [ ] Respecter `@media (prefers-reduced-motion: reduce)` pour couper les animations inutiles.

## 3. Entrées / Sorties & Réseau
- [ ] Mettre en cache en mémoire les lectures JSON fréquentes côté serveur (`ensureLoaded()`), avec invalidation à l'écriture.
- [ ] Éviter les appels réseau dans une boucle (`for ... await fetch(...)`) ; regrouper en une requête batch.
- [ ] Borner la taille des corps JSON entrants (`express.json({ limit: '100kb' })`) et la durée des appels LLM externes via `AbortController`.

