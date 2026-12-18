# 0001 · Choix de la stack

- **Statut** : acceptée
- **Date** : 2026-12-18

## Contexte
Le projet final (énoncé DEVE561) impose, en plus du parcours fonctionnel :
- des **tests d'intégration** qui attaquent l'API directement (401, 403, 400) ;
- une **horloge paramétrable** pour tester avant/après le coup d'envoi (R4, R7) ;
- au moins trois **mutations** consignées dans `docs/audit.md` ;
- une **installation reproductible** à partir du seul README, testée par un autre groupe ;
- un **linter sans erreur ni avertissement**.

Le groupe veut aussi une interface **ludique** (animations, révélation des résultats, badges) et travaille à **3 personnes avec plusieurs agents IA en parallèle**.

## Décision

| Besoin | Choix | Pourquoi |
|---|---|---|
| API | **NestJS 12** (TypeScript, ESM) | Guards pour 401/403 (auth, admin, membre de ligue), `ValidationPipe` + DTO pour les 400, `whitelist` qui supprime un `userId` envoyé par un tricheur, injection de dépendances pour remplacer l'horloge dans les tests. Modules séparés par fonctionnalité → issues travaillées en parallèle. |
| Base | **SQLite + Prisma 7** (adaptateur `@prisma/adapter-libsql`) | Aucun serveur à installer (un fichier). Schéma déclaratif + migrations versionnées. Contraintes d'unicité pour R5 et le code d'invitation. L'adaptateur libSQL est livré précompilé : pas de compilation native (contrairement à `better-sqlite3`, qui demande node-gyp, risqué sous Windows). |
| Tests | **Vitest + Supertest** | Outils fournis par `nest new` (NestJS 12 est en ESM, Vitest est le choix par défaut). Supertest appelle l'application réelle sans ouvrir de port. |
| Front | **React 19 + Vite** (+ Framer Motion pour les animations du jeu, paquet `motion` : voir 0002) | Composants réutilisables pour la couche jeu ; proxy Vite `/api` → pas de CORS. |
| Lint | **oxlint** (`--deny-warnings`) + Prettier | Outils générés par `nest new` et `create vite` : une seule configuration de lint pour les deux applications. |
| Monorepo | **npm workspaces** | Une seule commande d'installation, de test et de lancement à la racine. |

## Alternatives écartées
- **Python / Django + PostgreSQL** (stack des premiers TD) : PostgreSQL via Docker alourdit l'installation pour un relecteur extérieur ; les templates Django se prêtent moins à une interface de jeu animée.
- **Express seul** : plus simple, mais guards, validation et injection de l'horloge seraient à coder à la main → plus de risques de failles.
- **Java Spring Boot** : excellent pour les tests (PIT pour les mutations) mais plus lourd, et un front séparé reste nécessaire.
- **`better-sqlite3`** : compilation native à l'installation.

## Conséquences
- Il faut **npm ≥ 11** (fourni avec Node 24 LTS) : npm 10 plante sur l'arbre de dépendances de Vitest 4 (`Cannot read properties of null (reading 'edgesOut')`).
- NestJS 12, Prisma 7 et Vite 8 sont récents : les agents IA doivent lire la doc officielle ou les skills fournis plutôt que de se fier à leur mémoire (règle dans `AGENTS.md`).
- Tout le code qui a besoin de « maintenant » passe par `ClockService`.
