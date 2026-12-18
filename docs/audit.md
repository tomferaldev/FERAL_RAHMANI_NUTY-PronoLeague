# Audit de sécurité et tests de mutation

## 1. Tentatives de triche (énoncé § 2.1)

Chaque tentative est couverte par un test d'intégration qui appelle l'API directement.

| Tentative | Règle | Réponse attendue | Test | Statut |
|---|---|---|---|---|
| Appeler une route sans être identifié | — | 401 | *à écrire* | ⬜ |
| Voir le classement d'une ligue dont on n'est pas membre | R6 | 403 | *à écrire* | ⬜ |
| Lire les pronostics des autres avant le coup d'envoi | R7 | seul son propre pronostic | *à écrire* | ⬜ |
| Pronostiquer après le coup d'envoi | R4 | 403 | *à écrire* | ⬜ |
| Modifier le pronostic d'un autre joueur en envoyant son identifiant | R5 | pronostic de l'autre inchangé | *à écrire* | ⬜ |
| Saisir un résultat sans être administrateur | — | 403 | `apps/api/test/security/resultat-non-admin.e2e-spec.ts` | ✅ |
| Envoyer un score négatif ou non entier | — | 400 | *à écrire* | ⬜ |

## 2. Failles trouvées

| Date | Faille | Comment elle a été trouvée | Test rouge | Correction (côté serveur) |
|---|---|---|---|---|

## 3. Mutations

Une mutation à la fois, annulée avec `git restore <fichier>`, jamais commitée. Au moins une sur les règles de points et une sur le contrôle d'accès.

| # | Mutation | Fichier:ligne | Test qui échoue | Résultat | Nouveau test si elle survivait |
|---|---|---|---|---|---|

## 4. Secrets

| Vérification | Commande | Résultat |
|---|---|---|
| Aucun secret dans le code | `git grep -n -i -E "password\|secret\|api[_-]?key\|token"` | *à faire avant le rendu* |
| Aucun secret dans l'historique | `git log -p \| grep -i -E "password=\|secret=\|api[_-]?key="` | *à faire avant le rendu* |
| `.env` ignoré | `git check-ignore .env` | *à faire avant le rendu* |
