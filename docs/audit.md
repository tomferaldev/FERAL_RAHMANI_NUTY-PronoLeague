# Audit de sécurité et tests de mutation

## 1. Tentatives de triche (énoncé § 2.1)

Chaque tentative est couverte par un test d'intégration qui appelle l'API directement.

| Tentative | Règle | Réponse attendue | Test | Statut |
|---|---|---|---|---|
| Appeler une route sans être identifié | — | 401 | *à écrire* | ⬜ |
| Voir le classement d'une ligue dont on n'est pas membre | R6 | 403 | `apps/api/test/security/r6-classement-non-membre.e2e-spec.ts` (non-membre : 403 ; propriétaire : 200) | ✅ |
| Lire les pronostics des autres avant le coup d'envoi | R7 | seul son propre pronostic | `apps/api/test/security/r7-pronostics-des-autres.e2e-spec.ts` (Alice ne reçoit que le sien, `?userId=` de Bob ignoré) | ✅ |
| Pronostiquer après le coup d'envoi | R4 | 403 | `apps/api/test/security/r4-pronostic-apres-coup-envoi.e2e-spec.ts` (1 h après, pile au coup d'envoi, modification après coup : 403 et base inchangée) | ✅ |
| Modifier le pronostic d'un autre joueur en envoyant son identifiant | R5 | pronostic de l'autre inchangé | `apps/api/test/security/r5-pronostic-d-un-autre.e2e-spec.ts` (`userId` d'Alice dans le corps ou la query, `id`/`matchId` dans le corps : celui d'Alice inchangé en base, seul celui de Bob écrit) | ✅ |
| Saisir un résultat sans être administrateur | — | 403 | `apps/api/test/security/resultat-non-admin.e2e-spec.ts` | ✅ |
| Envoyer un score négatif ou non entier | — | 400 | *à écrire* | ⬜ |

## 2. Failles trouvées

| Date | Faille | Comment elle a été trouvée | Test rouge | Correction (côté serveur) |
|---|---|---|---|---|

## 3. Mutations

Une mutation à la fois, annulée avec `git restore <fichier>`, jamais commitée. Au moins une sur les règles de points et une sur le contrôle d'accès.

| # | Mutation | Fichier:ligne | Test qui échoue | Résultat | Nouveau test si elle survivait |
|---|---|---|---|---|---|
| 1 | R7 : retirer le filtre `userId` de la requête avant le coup d'envoi (`...(revealed ? {} : { userId })` → `...({})`) | `apps/api/src/league-predictions/league-predictions.service.ts` | 4 tests e2e (`league-predictions.e2e-spec.ts` ×2, `r7-pronostics-des-autres.e2e-spec.ts` ×2) | tuée | — |

## 4. Secrets

| Vérification | Commande | Résultat |
|---|---|---|
| Aucun secret dans le code | `git grep -n -i -E "password\|secret\|api[_-]?key\|token"` | *à faire avant le rendu* |
| Aucun secret dans l'historique | `git log -p \| grep -i -E "password=\|secret=\|api[_-]?key="` | *à faire avant le rendu* |
| `.env` ignoré | `git check-ignore .env` | *à faire avant le rendu* |
