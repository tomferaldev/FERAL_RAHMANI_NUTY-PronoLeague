# Spécification v1 · PronoLeague

> Reprendre ici les user stories et critères d'acceptation de la spécification v1 (TD2), adaptés à la stack NestJS + React.
> La v0 (TD1) va dans `docs/specification-v0.md`, telle quelle.

## Traçabilité règles → tests

| Règle | Énoncé | Tests unitaires | Tests d'intégration / triche |
|---|---|---|---|
| R1 | Score exact : 3 points | `apps/api/src/scoring/domain/scoring.spec.ts` : « R1 · … » (computePoints, isExactScore, constantes) | *à venir (routes de saisie)* |
| R2 | Bonne issue sans score exact : 1 point | `scoring.spec.ts` : « R2 · … » (computePoints, cas 2-1/3-0, 0-2/1-3, 1-1/2-2, 2-0/2-1, 1-2/0-2) | *à venir (routes de saisie)* |
| R3 | Mauvaise issue : 0 point | `scoring.spec.ts` : « R3 · … » (computePoints, cas 2-1/1-2, 1-0/1-1, 0-0/1-0) | *à venir (routes de saisie)* |
| R4 | Pronostic strictement avant le coup d'envoi (UTC) | `apps/api/src/predictions/domain/can-submit-prediction.spec.ts` : « R4 · … » (1 ms avant, pile, 1 h après, coup d'envoi `20:00+02:00`) ; `apps/api/src/matches/domain/match-status.spec.ts` (`isBeforeKickoff`) | `apps/api/test/predictions.e2e-spec.ts` : « R4 · … » (1 ms avant accepté, pile et 1 h après → 403 sans écriture, fuseau `+02:00`) ; triche : `apps/api/test/security/r4-pronostic-apres-coup-envoi.e2e-spec.ts` |
| R5 | Un seul pronostic par match, modifiable jusqu'au coup d'envoi | — (garanti par `@@unique([userId, matchId])` et l'upsert du service) | `apps/api/test/predictions.e2e-spec.ts` : « R5 · … » (deux envois → un seul pronostic avec la 2e valeur, un pronostic par joueur) et « R4 + R5 · … » (plus de modification après le coup d'envoi) ; triche : `apps/api/test/security/r5-pronostic-d-un-autre.e2e-spec.ts` |
| R6 | Seuls les membres voient le classement | — | *à écrire* |
| R7 | Pronostics des autres visibles après le coup d'envoi | `apps/api/src/league-predictions/domain/prediction-visibility.spec.ts` : « R7 · arePredictionsRevealed » (1 h avant, 1 ms avant, pile, 1 h après, coup d'envoi `20:00+02:00`) | `apps/api/test/league-predictions.e2e-spec.ts` (même requête 1 h avant / pile / 1 h après, non-membre 403, 401, 404) ; triche : `apps/api/test/security/r7-pronostics-des-autres.e2e-spec.ts` ; liste des matchs : `apps/api/test/matches.e2e-spec.ts` |
| R8 | Égalité : le plus de scores exacts passe devant | *à écrire* | *à écrire* |
