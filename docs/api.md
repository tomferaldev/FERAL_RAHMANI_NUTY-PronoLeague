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

*Chaque PR qui crée une route l'ajoute ici.*
