# AGENTS.md · PronoLeague

Instructions pour **tous les agents IA** (Claude Code, Codex, Cursor, Copilot…) **et pour l'équipe** qui travaillent sur ce dépôt. Elles priment sur les habitudes par défaut de l'assistant. `CLAUDE.md` ne fait qu'importer ce fichier : on ne maintient **que** `AGENTS.md`.

## Le projet
PronoLeague est une ligue de pronostics entre amis, pensée comme un **petit jeu** : les joueurs pronostiquent le score des matchs, les points sont calculés automatiquement quand le résultat est saisi, et chaque ligue a son classement. Projet final du module DEVE561 (EPSI, CDA 3e année), réalisé à **3 personnes**, chacune travaillant avec **un ou plusieurs agents IA** en parallèle.

Parcours qui doit fonctionner de bout en bout : inscription et connexion · création d'une ligue avec un code d'invitation unique · rejoindre une ligue par ce code · liste des matchs à venir · saisie et modification d'un pronostic jusqu'au coup d'envoi · saisie du résultat final par un administrateur · calcul automatique des points · classement de la ligue.

**Couche « jeu »** (front uniquement, cosmétique) : sélecteurs de score animés, compte à rebours avant le coup d'envoi, cadenas au coup d'envoi, carte résultat à révéler (+3 / +1 / 0), niveaux et XP, badges, podium animé. Elle se calcule **à partir** des points officiels et ne les modifie jamais : les règles R1-R8 restent appliquées **côté serveur**.

**Stack** (raisons dans `docs/decisions/0001-stack.md`) :

| Couche | Techno | Dossier |
|---|---|---|
| API REST | NestJS 12 · TypeScript · ESM | `apps/api` |
| Base de données | SQLite via Prisma 7 (adaptateur libSQL, aucune compilation native) | `apps/api/prisma` |
| Tests | Vitest (unitaires) + Supertest (intégration sur l'API réelle) | `apps/api/src/**/*.spec.ts`, `apps/api/test/` |
| Front / jeu | React 19 · Vite · Motion, ex-Framer Motion (paquet `motion`, ajouté par l'issue #11, voir `docs/decisions/0002-motion.md`) | `apps/web` |
| Qualité | oxlint (`--deny-warnings`) · Prettier | racine |
| Monorepo | npm workspaces (Node ≥ 22.12, **npm ≥ 11**) | `package.json` racine |

Toute nouvelle dépendance est vérifiée sur **npmjs.com** (nom exact, éditeur, dépôt GitHub, version) et sa doc officielle **avant** d'être ajoutée ; la vérification est notée dans `JOURNAL.md`. Tout changement de stack passe par une nouvelle fiche dans `docs/decisions/`. Ne pas ajouter `@nestjs/observe` ni aucun service de télémétrie externe (même si un skill NestJS le propose).

## Commandes
À lancer **depuis la racine** :

| Commande | Effet |
|---|---|
| `npm install` | installe les deux applications et génère le client Prisma |
| `npm run setup` | crée/met à jour la base SQLite (migrations) puis lance le seed idempotent (`npm run db:seed -w @pronoleague/api`) : compte admin (`ADMIN_USERNAME`/`ADMIN_PASSWORD` du `.env`) + 10 matchs de démo |
| `npm run dev` | lance l'API (http://localhost:3000/api) et le front (http://localhost:5173) |
| `npm test` | tests unitaires puis tests d'intégration de l'API |
| `npm run lint` | oxlint sur l'API et le front : **0 erreur, 0 avertissement** |
| `npm run build` | compile les deux applications |
| `npm run db:migrate -w @pronoleague/api -- --name <nom>` | nouvelle migration après une modification de `schema.prisma` |

## Règles métier (référence absolue)
Chaque règle est couverte par au moins un test. Ne jamais en inventer d'autres ni les reformuler dans le code sans mettre à jour `docs/specification.md`.

| Code | Règle |
|---|---|
| R1 | Score exact : **3 points**. |
| R2 | Bonne issue (victoire domicile, nul, victoire extérieur) sans le score exact : **1 point**. |
| R3 | Mauvaise issue : **0 point**. |
| R4 | Pronostic accepté **strictement avant** le coup d'envoi, instants comparés en **UTC**. |
| R5 | **Un seul** pronostic par joueur et par match, modifiable jusqu'au coup d'envoi. |
| R6 | Seuls les membres d'une ligue voient son classement. |
| R7 | Les pronostics des autres ne sont visibles **qu'après** le coup d'envoi. |
| R8 | Égalité de points : le joueur avec le plus de **scores exacts** passe devant. |

R5 et l'unicité du code d'invitation sont garanties **par le schéma de la base** (`@@unique([userId, matchId])`, `inviteCode @unique`), pas seulement par le code.

**Sécurité (non négociable)** : l'identité vient **uniquement** du jeton d'authentification (`@CurrentUser()`), jamais d'un `userId` envoyé dans le corps, l'URL ou la query. « Maintenant » vient **uniquement** de `ClockService`, jamais de `new Date()` dans le code métier.

## Organisation de l'équipe (3 personnes, plusieurs agents)

### Suivi du travail : les issues GitHub
Les étapes de l'application sont des **issues GitHub numérotées dans l'ordre de réalisation** (`1.1`, `1.2`, `2.1`…). Chaque issue indique les règles concernées, ses dépendances (`Dépend de #…`), une checklist et des critères d'acceptation. Les labels permettent de choisir quoi prendre :

| Famille | Labels | Usage |
|---|---|---|
| Ordre | `étape 1 · fondations` → `étape 5 · rendu` | finir une étape avant d'attaquer la suivante (sauf issues sans dépendance) |
| Complexité | `complexité · faible` / `moyenne` / `élevée` | équilibrer la charge, réserver les `élevée` à quelqu'un de disponible |
| Domaine | `api`, `front`, `jeu`, `tests`, `sécurité`, `documentation` | savoir où se situe le travail |

Pas de répartition figée : **on s'assigne une issue avant de la commencer** (assignee GitHub), on ne prend que des issues dont les dépendances sont fusionnées, et la PR la ferme (`Closes #N` dans sa description). Chaque membre doit pouvoir expliquer **tout** le code rendu : on relit les PR des autres pour ça. Les commits de chacun doivent apparaître dans l'historique (la note peut être individualisée).

### Grosses avancées de chaque membre : `AVANCEMENT.md`
`AVANCEMENT.md` garde une trace lisible de **ce que chaque membre a fait de significatif** (une fonctionnalité fusionnée, une faille trouvée et corrigée, un refactoring, une décision technique, un livrable). Ce n'est ni le journal de prompts (`JOURNAL.md`, détail prompt par prompt) ni l'historique git (détail commit par commit) : c'est la synthèse qui sert au rapport et à la restitution.
- Chaque membre écrit **uniquement dans sa propre section**, en ajoutant une ligne **en bas** de son tableau (évite les conflits de fusion).
- Une ligne par avancée **fusionnée sur `main`** (ou livrable terminé), avec l'issue et la PR.
- Un agent qui termine une issue propose la ligne correspondante dans la même PR, dans la section de l'auteur de la PR.

### Règles pour travailler à plusieurs agents en parallèle
- **Un agent = une issue = une branche = un dossier de travail.** Deux agents ne travaillent jamais sur la même branche ni dans le même dossier. Pour faire tourner plusieurs agents en même temps : `git worktree add ../pronoleague-<sujet> -b feature/<n°issue>-<sujet> main`.
- **Rester dans le périmètre de son issue.** Un agent ne modifie que ce que son issue demande. S'il doit toucher un module sur lequel une autre issue est en cours, il s'arrête et le signale à son humain, qui prévient la personne concernée.
- **Fichiers partagés** (`app.module.ts`, `schema.prisma`, `package.json`, `AGENTS.md`, `apps/web/src/App.tsx`, `test/support/`) : modifications minimales (ajouter une ligne, pas réorganiser), annoncées à l'équipe, et la PR est fusionnée vite pour limiter les conflits.
- **Schéma de base** : une seule PR qui touche `schema.prisma` à la fois. Rebaser sur `main` **avant** de générer la migration (`npm run db:migrate`), jamais de migration modifiée après fusion.
- **Avant de commencer** : `git switch main && git pull`, puis créer la branche. **Avant d'ouvrir la PR** : rebaser (ou fusionner) `main` dans la branche, relancer tests et lint.
- **Un agent ne fusionne jamais une PR, ne pousse jamais sur `main`, ne force jamais un push, ne ferme jamais une issue à la main.** La fusion est une décision humaine, après relecture.
- **Relecture croisée** : une PR est relue et approuvée par un **autre membre** que son auteur. Une revue par un agent IA est un plus, jamais un remplacement.
- Dans la description de la PR : `Closes #N`, agent(s)/outil(s) utilisé(s), lignes `JOURNAL.md` concernées, comment tester.

## Workflow Git (obligatoire)
- **Jamais de commit ni de push direct sur `main`** : c'est la prod. `main` est protégée, on fusionne uniquement par pull request.
- Tout travail se fait sur une branche dédiée, créée depuis `main` à jour : `feature/<n°issue>-<sujet>`, `fix/…`, `test/…`, `refactor/…`, `docs/…` (ex. `feature/5-pronostics`).
- Une issue = une branche = une PR, relue par un autre membre du groupe avant fusion. Le **refactoring** a sa propre PR, avec une description « avant / après », et **ne modifie aucun test**.
- Commits courts et ciblés, au format conventionnel : `feat:`, `fix:`, `test:`, `docs:`, `chore:`, `refactor:` (portée conseillée : `feat(leagues): …`).
- Avant d'ouvrir une PR, dans cet ordre :
  1. `npm test` → **tous verts** ;
  2. `npm run lint` → **aucune erreur ni avertissement** ;
  3. vérifier que la doc touchée par le changement est à jour ;
  4. vérifier que `JOURNAL.md` contient une ligne pour chaque prompt important de la branche.
  Si une de ces étapes échoue, on corrige avant la PR, on ne la contourne pas.
- Ne jamais committer de secrets (`.env`, clés, mots de passe) : `.env` est dans `.gitignore`, seul `.env.example` (valeurs factices) est commité. Vérifier avec `git grep -n -i -E "password|secret|api[_-]?key|token"`.

## Architecture : MVC avec NestJS
Le code suit une séparation stricte, avec une couche domaine pour le métier :

| Couche | Dans ce projet | Règle |
|---|---|---|
| **Model** | `PrismaService` + `schema.prisma` (entités, contraintes) | Accès aux données uniquement. Aucune logique HTTP. |
| **View** | le front React (`apps/web`) et la forme JSON des réponses | Aucune logique métier : le front affiche ce que l'API renvoie. |
| **Controller** | `*.controller.ts` + DTO validés (`class-validator`) | Reçoit la requête, valide l'entrée, appelle un service, choisit le code HTTP. Fin : pas de calcul métier. |
| **Service** | `*.service.ts` | Orchestre : lit/écrit via Prisma, appelle le domaine, lève les exceptions HTTP. |
| **Domaine** | `domain/*.ts` (ex. `computePoints`, `canSubmitPrediction`, `buildStandings`) | Règles R1-R8, fonctions **pures** sans Nest ni Prisma, testables isolément. |

Dépendances dans un seul sens : controller → service → (domaine, Prisma). Le front ne parle qu'à l'API, via `apps/web/src/api/client.ts`.

Un module NestJS par fonctionnalité : `apps/api/src/<fonctionnalité>/` contient `<f>.module.ts`, `<f>.controller.ts`, `<f>.service.ts`, `dto/`, `domain/` et les `*.spec.ts` à côté du code. Le module est ajouté aux `imports` de `app.module.ts`.

Structure du front (`apps/web/src/`) :
- `api/client.ts` : **seul** point d'accès à l'API (jeton, en-têtes, erreurs, 401).
- `auth/` : session (`AuthProvider`, hook `useAuth()` → `{ status, user, login, register, logout, retry }`).
- `components/` : UI réutilisable (`Button`, `Card`, `Field`, `ErrorMessage`, `Navbar`, `PlaceholderPage`).
- `pages/` : un écran par onglet (`MatchesPage`, `LeaguesPage`, `ProfilePage`, `AdminPage`) + `AuthPage`.
- `styles/theme.css` : variables du thème (couleurs, rayons, ombres), `ui.css` et `layout.css` : styles des composants et de la mise en page.

**Réutiliser ces composants et ces variables CSS plutôt que d'en recréer** ; un nouveau composant partagé va dans `components/`.

Codes HTTP cohérents : `400` entrée invalide (score négatif ou non entier, champ manquant) · `401` non authentifié · `403` authentifié mais interdit (non-membre, non-admin, coup d'envoi passé) · `404` ressource inexistante · `409` conflit (pseudo déjà pris). Messages d'erreur clairs, en français.

## Qualité du code (pas de code spaghetti)
- Une fonction = une responsabilité ; viser des fonctions courtes et lisibles. Découper dès qu'une fonction fait plusieurs choses.
- Pas de duplication : factoriser dans un service ou un utilitaire partagé.
- Noms explicites (variables, fonctions, fichiers) ; pas d'abréviations obscures ni de nombres magiques (les points 3/1/0 sont des constantes nommées).
- Pas d'imbrications profondes : préférer les retours anticipés.
- Valider les entrées à la frontière (DTO du controller) : scores entiers et positifs, dates ISO 8601 avec fuseau, converties en UTC.
- TypeScript strict : pas de `any`, pas de `@ts-ignore`.
- Gérer les erreurs explicitement, avec des messages clairs ; ne jamais les avaler silencieusement.
- Pas de code mort ni de code commenté laissé dans une PR.

## Tests
- **Tests d'abord** pour toute règle métier : lister les cas (normal, limite, erreur), calculer les attendus **à la main**, écrire les tests, les voir échouer, puis implémenter.
- **Unitaires** (`*.spec.ts` à côté du code) pour le domaine pur ; **intégration** (`apps/api/test/**/*.e2e-spec.ts`) pour les routes, via `createTestApp()` : vraie application, base SQLite jetable, horloge fixe.
- **L'heure est toujours fixée** dans les tests : `t.clock.set('2026-06-01T17:00:00Z')` pour être une heure avant un coup d'envoi à 18h UTC, puis une heure après. Aucun test ne dépend du jour où il tourne.
- Cas toujours couverts pour le calcul des points et la saisie : nul exact (3 pts) · bon vainqueur avec mauvais score · nul prédit avec un autre nul · mauvaise issue · score invalide (négatif, non entier) · pronostic pile au coup d'envoi (refusé) · pronostic dans un autre fuseau horaire que le coup d'envoi.
- **Tests de triche** (`apps/api/test/security/`), qui appellent l'API directement : route sans jeton → 401 · classement d'une ligue dont on n'est pas membre → 403 · pronostics des autres avant le coup d'envoi → seul le sien est renvoyé · pronostic après le coup d'envoi → 403 · modification du pronostic d'un autre en envoyant son identifiant → le sien reste inchangé · résultat saisi par un non-admin → 403 · score négatif ou non entier → 400.
- Toute faille trouvée est d'abord **prouvée par un test rouge**, puis corrigée **côté serveur**.
- Chaque route d'API a au moins un test (ex. `GET /api/health` → 200 `{"status":"ok"}`).
- Un bug corrigé = un test qui le reproduit, ajouté dans la même PR.
- Ne jamais modifier un test pour le faire passer sans que la règle elle-même ait changé.
- **Mutations** : une à la fois, annulée avec `git restore <fichier>`, **jamais commitée** ; résultat consigné dans `docs/audit.md` (mutation, fichier, test qui échoue, tuée/survit). Une mutation qui survit donne lieu à un nouveau test.

## Documentation toujours à jour
La doc fait partie du changement : une PR qui modifie un comportement met à jour la doc correspondante **dans la même PR**.

| Fichier | Contenu | Mis à jour quand… |
|---|---|---|
| `README.md` | présentation, stack, prérequis, installation, configuration, lancement, tests, outils d'IA utilisés | la stack, une commande ou l'installation change |
| `AGENTS.md` | ce fichier : règles pour l'équipe et les agents | une convention, la répartition ou une commande change |
| `docs/specification.md` | spécification v1 : user stories, critères d'acceptation, traçabilité R1-R8 → tests | une règle ou une fonctionnalité change |
| `docs/modele-donnees.md` | entités, relations, contraintes, diagramme Mermaid | `schema.prisma` change |
| `docs/api.md` | routes, corps attendus, codes de réponse | une route change |
| `docs/decisions/NNNN-*.md` | décisions d'architecture (contexte, décision, alternatives) | un choix technique structurant est fait |
| `docs/audit.md` | audit de sécurité et tableau des mutations | une faille ou une mutation est testée |
| `JOURNAL.md` | prompts importants (voir ci-dessous) | après chaque prompt important |
| `AVANCEMENT.md` | grosses avancées de chaque membre (voir « Organisation ») | à chaque avancée significative fusionnée |

`docs/specification-v0.md` est une trace historique du TD1 : ne pas la corriger.

## Journal de prompts (obligatoire)
Après chaque prompt important, l'agent ajoute **lui-même** une ligne dans `JOURNAL.md` (racine du dépôt), dans le même commit que le travail concerné. C'est la matière du rapport réflexif et de la restitution.

- **Prompt important** : choix technique, spécification, modèle de données, génération ou correction de code métier, tests, sécurité, refactoring, ou toute réponse de l'IA qui a dû être corrigée. Pas de ligne pour un simple échange de clarification.
- Une ligne par prompt important, pas par message, **ajoutée en bas du tableau** (jamais de réécriture des lignes existantes : à 3 personnes en parallèle, ça évite les conflits de fusion), au format :

| Date | Auteur | Issue | Objectif | Prompt (résumé) | Agent / outil | Résultat | Verdict | Correction apportée |
|---|---|---|---|---|---|---|---|---|

- **Auteur** : le membre du groupe qui a lancé le prompt. **Issue** : `#N` (ou `—` hors issue). **Agent / outil** : par ex. Claude Code, Codex, Cursor, ChatGPT.
- **Verdict** : `OK`, `Partiel` ou `Rejeté`.
- **Correction apportée** est la colonne la plus importante : ce que l'IA a raté, comment l'erreur a été repérée (test, doc officielle, relecture, exécution) et ce qui a été changé. Ne jamais embellir : une erreur de l'IA s'écrit telle quelle.
- Le résumé du prompt ne contient jamais de secret ni de donnée réelle.

## Travailler avec l'IA
- Avant toute tâche de plus de quelques lignes : reformuler, lister les hypothèses, poser les questions bloquantes, proposer un plan ; coder seulement après validation.
- Une demande = une étape vérifiable. Pas de génération massive d'un coup.
- Prompts structurés pour les tâches importantes : **Contexte · Problème · Décisions actées · Périmètre (fichiers autorisés, aucun test modifié…) · Rapport attendu · STOP**.
- Ne jamais inventer une librairie, une version ou une API : vérifier sur la doc officielle ou le registre npm. NestJS 12, Prisma 7 et Vite 8 sont plus récents que les connaissances de beaucoup de modèles : lire la doc (https://docs.nestjs.com/llms.txt, https://www.prisma.io/docs) ou les skills fournis plutôt que de deviner.
- Aucun secret, aucune donnée réelle, aucun code d'entreprise dans un prompt.
- Chaque ligne livrée doit pouvoir être expliquée par l'équipe : c'est ce qui est évalué.

## Skills disponibles
Les skills sont dans `.claude/skills/` (Claude Code) et `.agents/skills/` (autres agents) : mêmes fichiers.

| Skill | Quand l'utiliser |
|---|---|
| `pronoleague-regle-et-triche` | ajouter ou tester une règle R1-R8, écrire un test de triche, tester une mutation |
| `nestjs`, `nestjs-feature`, `nestjs-auth`, `nestjs-data`, `nestjs-testing`, `nestjs-production` | skills officiels NestJS : créer un module/une route, l'authentification, les tests… (ignorer leurs parties sur NestJS Observe) |
