# Spécification v1 · PronoLeague

> Reprendre ici les user stories et critères d'acceptation de la spécification v1 (TD2), adaptés à la stack NestJS + React.
> La v0 (TD1) va dans `docs/specification-v0.md`, telle quelle.

## Traçabilité règles → tests

| Règle | Énoncé | Tests unitaires | Tests d'intégration / triche |
|---|---|---|---|
| R1 | Score exact : 3 points | `apps/api/src/scoring/domain/scoring.spec.ts` : « R1 · … » (computePoints, isExactScore, constantes) | *à venir (routes de saisie)* |
| R2 | Bonne issue sans score exact : 1 point | `scoring.spec.ts` : « R2 · … » (computePoints, cas 2-1/3-0, 0-2/1-3, 1-1/2-2, 2-0/2-1, 1-2/0-2) | *à venir (routes de saisie)* |
| R3 | Mauvaise issue : 0 point | `scoring.spec.ts` : « R3 · … » (computePoints, cas 2-1/1-2, 1-0/1-1, 0-0/1-0) | *à venir (routes de saisie)* |
| R4 | Pronostic strictement avant le coup d'envoi (UTC) | *à écrire* | *à écrire* |
| R5 | Un seul pronostic par match, modifiable jusqu'au coup d'envoi | *à écrire* | *à écrire* |
| R6 | Seuls les membres voient le classement | — | *à écrire* |
| R7 | Pronostics des autres visibles après le coup d'envoi | *à écrire* | *à écrire* |
| R8 | Égalité : le plus de scores exacts passe devant | *à écrire* | *à écrire* |
