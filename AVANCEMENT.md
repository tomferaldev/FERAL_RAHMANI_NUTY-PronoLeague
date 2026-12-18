# Avancement · grosses avancées de chaque membre

Synthèse de **ce que chaque membre a fait de significatif** : fonctionnalité fusionnée, faille trouvée et corrigée, refactoring, décision technique, livrable. Pour le détail : `JOURNAL.md` (prompt par prompt) et l'historique git (commit par commit).

**Règles** (voir `AGENTS.md` > Organisation) : chacun écrit **uniquement dans sa section**, une ligne **ajoutée en bas** de son tableau, pour une avancée **fusionnée sur `main`** ou un livrable terminé.

Suivi global des étapes : [issues GitHub](https://github.com/tomferaldev/FERAL_RAHMANI_NUTY-PronoLeague/issues) (labels `étape`, `complexité`, domaine).

## Feral

| Date | Avancée | Issue | PR | IA utilisée (rôle) |
|---|---|---|---|---|
| 2026-12-18 | Choix de la stack (NestJS + Prisma/SQLite + React) et fiche `docs/decisions/0001-stack.md` | — | *(PR du socle)* | Claude Code (proposition, recadrée) |
| 2026-12-18 | Socle du projet : monorepo, API NestJS, base SQLite, horloge injectable, outillage de test, front minimal | — | *(PR du socle)* | Claude Code (génération, vérifiée sur clone neuf) |
| 2026-12-18 | Organisation : `AGENTS.md` pour 3 personnes et plusieurs agents, skill d'équipe, 24 issues ordonnées et labellisées | — | *(PR du socle)* | Claude Code |
| 2026-12-18 | Authentification : inscription, connexion, `GET /api/me`, guard global (401 par défaut, `@Public()`), `@CurrentUser()`, hash scrypt, secret vérifié au démarrage, helpers de test `registerUser`/`makeAdmin` | #1 | à venir | Claude Code (sous-agent Opus : tests d'abord puis implémentation) |
| 2026-12-18 | Calcul des points R1-R3 en domaine pur (`computePoints`, `outcomeOf`, `isExactScore`) avec tests unitaires | #3 | à venir | Claude Code (sous-agent Haiku) |
| 2026-12-18 | Rôle administrateur (`@AdminOnly()`, `GET /api/admin/ping`, 403 pour un non-admin) et seed idempotent (admin depuis `.env` + 10 matchs de démo fictifs) branché dans `npm run setup` | #2 | à venir | Claude Code (sous-agent Sonnet) |
| 2026-12-18 | Ligues : création avec code d'invitation unique (6 caractères sans ambiguïté, nouvelle tentative sur collision), rejoindre par code (idempotent), mes ligues, détail réservé aux membres, garde `assertMember` réutilisable | #7 | à venir | Claude Code (sous-agent Sonnet) |
| 2026-12-18 | Matchs : création par un administrateur (date avec fuseau obligatoire), liste et détail avec statut (`upcoming`/`locked`/`finished`), pronostic du joueur et points ; `isBeforeKickoff`, `matchStatus` et `MatchesService.findByIdOrThrow` réutilisables | #4 | à venir | Claude Code (sous-agent Sonnet : tests d'abord pour le domaine, puis implémentation) |
| 2026-12-18 | Front : inscription / connexion, jeton en localStorage géré par `api/client.ts`, `useAuth()`, retour à la connexion sur 401, navigation Matchs · Ligues · Profil · Admin (si admin), composants et thème « jeu » réutilisables | #10 | à venir | Claude Code (sous-agent Sonnet) |
| 2026-12-18 | Pronostics : `PUT /api/matches/:matchId/prediction` (création/modification, upsert sur `(userId, matchId)` avec l'utilisateur du jeton), refus 403 dès le coup d'envoi (`canSubmitPrediction`, R4), tests de triche R4 et R5 | #5 | à venir | Claude Code (sous-agent Opus : tests d'abord puis implémentation) |
| 2026-12-18 | Saisie du résultat par l'administrateur (`PUT /api/admin/matches/:id/result`), refusée avant le coup d'envoi (409), points recalculés à la lecture (1 point vérifié de bout en bout), test de triche « non-admin → 403 » | #6 | à venir | Claude Code (sous-agent Haiku : tests d'abord, puis implémentation) |
| 2026-12-18 | Classement de la ligue (`GET /api/leagues/:id/standings`) : points calculés à la lecture, départage par scores exacts (R8), ex aequo au même rang, réservé aux membres (R6, test de triche), module `standings` indépendant de `leagues` | #8 | à venir | Claude Code (sous-agent Sonnet) |
| 2026-12-18 | Pronostics des membres d'une ligue : `GET /api/leagues/:id/matches/:matchId/predictions`, seul le sien avant le coup d'envoi (filtre dans la requête), tous les membres + points après (R7), test de triche | #9 | à venir | Claude Code (sous-agent Sonnet) |
| 2026-12-18 | Front des matchs : cartes avec compte à rebours, sélecteur de score animé, cadenas au coup d'envoi sans rechargement, résultat et points ; ajout de `motion` (fiche 0002) | #11 | à venir | Claude Code (sous-agent Opus, vérifié dans Chromium avec Playwright) |
| 2026-12-18 | Espace administrateur du front : création de match et saisie du résultat (#13) | #13 | à venir | Claude Code (sous-agent Haiku) |
| 2026-12-18 | Front des ligues : créer (code copiable avec repli), rejoindre par code, classement avec podium animé (ex aequo au rang de l'API, joueur mis en évidence), pronostics par match révélés ou « 🔒 cachés » | #12 | à venir | Claude Code (sous-agent Sonnet, vérifié dans Chromium avec Playwright) |
| 2026-12-18 | Robustesse de l'API : format d'erreur unique en français (`HttpErrorFilter`), identifiants validés partout (`ParseIdPipe`, plus de 500 sur un identifiant trop grand), tableau des codes par route dans `docs/api.md` | #15 | à venir | Claude Code (sous-agent Haiku : tests d'abord, puis implémentation) |

## Rahmani

| Date | Avancée | Issue | PR | IA utilisée (rôle) |
|---|---|---|---|---|

## Nuty

| Date | Avancée | Issue | PR | IA utilisée (rôle) |
|---|---|---|---|---|
