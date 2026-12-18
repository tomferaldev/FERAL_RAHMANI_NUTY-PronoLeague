# API REST

Préfixe : `/api`. Corps et réponses en JSON. Authentification : en-tête `Authorization: Bearer <jeton>` (issue #1). Le jeton est un JWT HS256 signé avec `AUTH_SECRET`, valable 24 h, sans jeton de rafraîchissement (on se reconnecte). **Toute route exige un jeton**, sauf celles marquées « non » dans la colonne Auth.

Sans jeton ou avec un jeton invalide, expiré, ou d'un compte supprimé : `401` (corps produit par `@nestjs/authentication`, ex. `{ "message": "Unauthorized", "statusCode": 401, "errorCode": "missing_credentials" }`, en-tête `WWW-Authenticate: Bearer`).

`AuthUser` (forme renvoyée pour un utilisateur, jamais de mot de passe ni de hash) : `{ "id": 1, "username": "alice", "isAdmin": false }`.

Routes **admin** : colonne Auth « admin ». Elles portent le décorateur `@AdminOnly()` (`apps/api/src/admin/admin-only.decorator.ts`), à poser sur une route ou sur tout un controller (`@AdminOnly() @Controller('admin/matches')`). Le guard lit `isAdmin` sur l'utilisateur relu en base à chaque requête (jamais dans le jeton ni dans la requête) : `401` sans jeton valide, `403` pour un joueur. Les routes admin vivent sous `/api/admin/...`.

Erreurs : `{ "statusCode": 400, "message": "…", "error": "Bad Request" }`.

| Méthode | Route | Auth | Corps | Réponses | Issue |
|---|---|---|---|---|---|
| GET | `/api/health` | non | — | 200 `{ "status": "ok" }` | socle |
| POST | `/api/auth/register` | non | `{ "username", "password" }` : pseudo 3-20 caractères `[a-zA-Z0-9_-]`, mot de passe 8-128 caractères | 201 `{ "token", "user": AuthUser }` · 400 entrée invalide · 409 « Ce pseudo est déjà pris » | #1 |
| POST | `/api/auth/login` | non | `{ "username", "password" }` | 200 `{ "token", "user": AuthUser }` · 400 champ manquant · 401 « Pseudo ou mot de passe incorrect » (même réponse que le pseudo existe ou non) | #1 |
| GET | `/api/me` | oui | — | 200 `AuthUser` (relu en base à chaque requête) · 401 | #1 |
| GET | `/api/admin/ping` | admin | — | 200 `{ "status": "ok" }` · 401 · 403 « Cette action est réservée aux administrateurs » | #2 |
| POST | `/api/leagues` | oui | `{ "name" }` : 1-40 caractères après suppression des espaces autour | 201 `{ "id", "name", "inviteCode", "ownerId", "createdAt" }` (le créateur est propriétaire et membre ; code de 6 caractères parmi `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, unique) · 400 · 401 | #7 |
| POST | `/api/leagues/join` | oui | `{ "inviteCode" }` (insensible à la casse et aux espaces autour) | 200 ligue `{ "id", "name", "inviteCode", "ownerId", "createdAt" }` (idempotent : déjà membre = 200, pas de doublon) · 400 · 401 · 404 « Aucune ligue ne correspond à ce code d'invitation » | #7 |
| GET | `/api/leagues` | oui | — | 200 mes ligues : liste de `{ …ligue, "memberCount" }` · 401 | #7 |
| GET | `/api/leagues/:id` | oui | — | 200 `{ …ligue, "members": [{ "id", "username" }] }` · 400 id non numérique · 401 · 403 non-membre · 404 ligue inexistante | #7 |
| POST | `/api/admin/matches` | admin | `{ "homeTeam", "awayTeam", "kickoffAt" }` : équipes 1-40 caractères (espaces autour retirés, différentes sans tenir compte de la casse) ; `kickoffAt` ISO 8601 avec fuseau explicite (`Z` ou `±hh:mm`), stocké en UTC | 201 `{ "id", "homeTeam", "awayTeam", "kickoffAt", "homeScore": null, "awayScore": null }` · 400 (date sans fuseau ou invalide, équipes vides, trop longues ou identiques) · 401 · 403 | #4 |
| GET | `/api/matches` | oui | — | 200 tableau trié par `kickoffAt` puis `id` de `{ "id", "homeTeam", "awayTeam", "kickoffAt", "status": "upcoming" \| "locked" \| "finished", "result": { "homeScore", "awayScore" } \| null, "myPrediction": { "homeScore", "awayScore" } \| null, "myPoints": nombre \| null }` (seul le pronostic du joueur connecté est renvoyé, R7 ; `myPoints` seulement si le match est terminé et pronostiqué) · 401 | #4 |
| GET | `/api/matches/:id` | oui | — | 200 même forme qu'un élément de la liste · 400 id non numérique · 401 · 404 « Match introuvable » | #4 |
| PUT | `/api/matches/:matchId/prediction` | oui | `{ "homeScore", "awayScore" }` : entiers de 0 à 99 (pas de conversion : `"2"`, `1.5`, `-1`, `null` ou champ manquant → 400) ; tout autre champ (`userId`, `id`, `matchId`…) est ignoré, le joueur est celui du jeton | 200 (création comme modification) la vue du match pour le joueur, même forme que `GET /api/matches/:id`, avec `myPrediction` à jour · 400 entrée invalide ou id non numérique · 401 · 403 « Le coup d'envoi est passé : les pronostics sont fermés » (à partir de l'instant exact du coup d'envoi, R4 ; rien n'est écrit) · 404 « Match introuvable ». Un seul pronostic par joueur et par match (R5) : un nouvel envoi remplace le précédent | #5 |
| PUT | `/api/admin/matches/:id/result` | admin | `{ "homeScore", "awayScore" }` : entiers de 0 à 99 (un nombre sous forme de chaîne est refusé) ; saisie ou correction, réservée après le coup d'envoi | 200 le match `{ "id", "homeTeam", "awayTeam", "kickoffAt", "homeScore", "awayScore" }` · 400 score négatif, non entier, trop grand ou champ manquant · 401 · 403 · 404 « Match introuvable » · 409 « Le match n'a pas encore commencé » (rien n'est écrit) | #6 |
| GET | `/api/leagues/:id/matches/:matchId/predictions` | oui | — | 200 `{ "matchId", "revealed": booléen, "result": { "homeScore", "awayScore" } \| null, "predictions": [{ "userId", "username", "homeScore", "awayScore", "points": nombre \| null }] }` triés par `userId`. **Avant** le coup d'envoi (instant strictement antérieur, UTC) : `revealed: false` et seul le pronostic du demandeur (liste vide s'il n'a pas pronostiqué), filtré dans la requête en base. **À partir** du coup d'envoi : `revealed: true` et les pronostics de tous les membres de la ligue (jamais ceux des non-membres) ; `points` (3/1/0) seulement si le résultat est saisi, sinon `null` · 400 id non numérique · 401 · 403 non-membre · 404 ligue ou match inexistant | #9 |

*Chaque PR qui crée une route l'ajoute ici.*
