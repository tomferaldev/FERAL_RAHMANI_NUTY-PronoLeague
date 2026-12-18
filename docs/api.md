# API REST

Préfixe : `/api`. Corps et réponses en JSON. Authentification : en-tête `Authorization: Bearer <jeton>` (ajoutée par le lot A).

Erreurs : `{ "statusCode": 400, "message": "…", "error": "Bad Request" }`.

| Méthode | Route | Auth | Corps | Réponses | Lot |
|---|---|---|---|---|---|
| GET | `/api/health` | non | — | 200 `{ "status": "ok" }` | Socle |

*Chaque lot ajoute ici ses routes dans la PR qui les crée.*
