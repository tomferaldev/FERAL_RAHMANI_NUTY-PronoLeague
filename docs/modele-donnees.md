# Modèle de données

Source de vérité : `apps/api/prisma/schema.prisma`. Ce document est mis à jour **dans la même PR** que toute modification du schéma.

```mermaid
erDiagram
    User ||--o{ League : "possède"
    User ||--o{ LeagueMember : "est membre"
    League ||--o{ LeagueMember : "a pour membres"
    User ||--o{ Prediction : "pronostique"
    Match ||--o{ Prediction : "reçoit"

    User {
        int id PK
        string username UK
        string passwordHash
        boolean isAdmin
        datetime createdAt
    }
    League {
        int id PK
        string name
        string inviteCode UK
        int ownerId FK
        datetime createdAt
    }
    LeagueMember {
        int leagueId PK,FK
        int userId PK,FK
        datetime joinedAt
    }
    Match {
        int id PK
        string homeTeam
        string awayTeam
        datetime kickoffAt "UTC"
        int homeScore "null tant que non joué"
        int awayScore "null tant que non joué"
    }
    Prediction {
        int id PK
        int userId FK
        int matchId FK
        int homeScore
        int awayScore
        datetime updatedAt
    }
```

## Contraintes et règles portées par la base

| Contrainte | Où | Règle |
|---|---|---|
| `username` unique | `User` | un pseudo = un compte |
| `inviteCode` unique | `League` | un code d'invitation désigne une seule ligue |
| clé primaire `(leagueId, userId)` | `LeagueMember` | on ne rejoint pas deux fois la même ligue |
| `@@unique([userId, matchId])` | `Prediction` | **R5** : un seul pronostic par joueur et par match (la modification est un *upsert*) |
| `homeScore`/`awayScore` nuls | `Match` | un match sans résultat ne rapporte pas de points |
| suppression en cascade | `LeagueMember`, `Prediction` | supprimer un joueur ou un match supprime ses lignes liées |

## Choix
- **Les points ne sont pas stockés** : ils sont recalculés à partir des pronostics et des résultats (R1-R3). Pas de risque d'incohérence si un résultat est corrigé.
- **Les matchs sont communs à toutes les ligues** ; un pronostic appartient au joueur, et compte dans le classement de **chaque** ligue dont il est membre.
- **Dates en UTC** : `kickoffAt` est un instant absolu ; la comparaison avec « maintenant » (R4) se fait en millisecondes, via `ClockService`.
- Les scores positifs ou nuls sont garantis par la validation des DTO (SQLite + Prisma ne déclarent pas de `CHECK`).
