# API REST

Préfixe : `/api`. Corps et réponses en JSON. Authentification : en-tête `Authorization: Bearer <jeton>` (ajoutée par l'issue #1).

Erreurs : `{ "statusCode": 400, "message": "…", "error": "Bad Request" }`.

| Méthode | Route | Auth | Corps | Réponses | Issue |
|---|---|---|---|---|---|
| GET | `/api/health` | non | — | 200 `{ "status": "ok" }` | socle |

*Chaque PR qui crée une route l'ajoute ici.*
