# ⚽ PronoLeague

Jeu de pronostics de football entre amis. Crée une ligue, invite tes amis avec un code, pronostique le score des matchs avant le coup d'envoi, puis révèle tes résultats et grimpe au classement : score exact **+3**, bonne issue **+1**.

Projet final du module **DEVE561 · Coder avec l'IA générative** (EPSI, CDA 3e année).
Groupe : **Feral · Rahmani · Nuty**.

> 🚧 **État** : le socle technique est en place (API, base, outillage de test, front). Les fonctionnalités sont suivies dans les [issues](https://github.com/tomferaldev/FERAL_RAHMANI_NUTY-PronoLeague/issues) ; voir [Avancement](#avancement).

## Sommaire
- [Stack](#stack)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [Tests et qualité](#tests-et-qualité)
- [Structure du dépôt](#structure-du-dépôt)
- [Utilisation de l'IA](#utilisation-de-lia)
- [Avancement](#avancement)

## Stack

| Couche | Techno |
|---|---|
| API REST | NestJS 12 (TypeScript) |
| Base de données | SQLite via Prisma 7 (un simple fichier, aucun serveur à installer) |
| Front / jeu | React 19 + Vite + Motion (animations) |
| Tests | Vitest (unitaires) + Supertest (intégration) |
| Qualité | oxlint, Prettier |

Le choix est justifié dans [`docs/decisions/0001-stack.md`](docs/decisions/0001-stack.md).

## Prérequis

- **Node.js 22.12 ou plus récent** — Node **24 LTS** recommandé : https://nodejs.org
  Vérifier : `node --version`
- **npm** (installé avec Node). Pour *installer* le projet, la version fournie suffit.
  Pour *ajouter une dépendance*, il faut **npm 11 ou plus** (fourni avec Node 24) : `npm --version`, sinon `npm install -g npm@11`.
- **Git**

Aucune base de données, aucun Docker, aucun outil de compilation à installer.

## Installation

```bash
git clone https://github.com/tomferaldev/FERAL_RAHMANI_NUTY-PronoLeague.git
```

```bash
cd FERAL_RAHMANI_NUTY-PronoLeague
```

```bash
npm install
```

`npm install` installe l'API et le front (npm workspaces) et génère le client Prisma.

## Configuration

Copier le modèle de configuration :

```bash
cp .env.example .env
```

(sous Windows PowerShell : `Copy-Item .env.example .env`)

Puis ouvrir `.env` et adapter :

| Variable | Rôle | Valeur par défaut |
|---|---|---|
| `PORT` | port de l'API | `3000` |
| `DATABASE_URL` | fichier SQLite (relatif à `apps/api`) | `file:./data/pronoleague.db` |
| `AUTH_SECRET` | secret de signature des jetons, **au moins 32 caractères aléatoires** | à générer (commande ci-dessous) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | compte administrateur créé à l'initialisation | `admin` / à choisir |

Générer un secret :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

L'API **refuse de démarrer** si `AUTH_SECRET` est absent ou fait moins de 32 octets (message explicite au lancement). Les tests e2e utilisent leur propre secret factice (`apps/api/vitest.config.e2e.ts`).

`.env` est ignoré par git : il ne doit **jamais** être commité.

Créer la base de données :

```bash
npm run setup
```

Cette commande applique les migrations puis lance le **seed** (`apps/api/prisma/seed.ts`) : il crée le compte administrateur (`ADMIN_USERNAME` / `ADMIN_PASSWORD` de `.env`) et 10 matchs de démo (équipes fictives : 3 terminés avec résultat, 2 commencés sans résultat, 5 à venir). Elle est **idempotente** : on peut la relancer sans rien dupliquer (un compte déjà existant garde son mot de passe, un match déjà présent n'est pas modifié). Les coups d'envoi des matchs « à venir » sont relatifs à la date du **premier** `npm run setup` (ils ne glissent pas aux relances). Si un compte du même pseudo existe déjà, il n'est promu administrateur que s'il a le même mot de passe que `ADMIN_PASSWORD` (sinon le seed échoue : choisir un autre `ADMIN_USERNAME`). Elle refuse de s'exécuter si `ADMIN_PASSWORD` est absent, vaut encore `change-me` ou ne respecte pas les règles de l'inscription (pseudo 3-20 caractères `[a-zA-Z0-9_-]`, mot de passe 8-128 caractères).

Pour se connecter en administrateur, utiliser le pseudo et le mot de passe de `ADMIN_USERNAME` / `ADMIN_PASSWORD`. Pour réinitialiser les matchs de démo, supprimer `apps/api/data/pronoleague.db` puis relancer `npm run setup`.

## Lancement

```bash
npm run dev
```

- Application : **http://localhost:5173**
- API : http://localhost:3000/api (santé : http://localhost:3000/api/health)

Le front redirige automatiquement `/api` vers l'API. Arrêter avec `Ctrl+C`.

## Tests et qualité

```bash
npm test
```

Lance les tests unitaires (`apps/api/src/**/*.spec.ts`) puis les tests d'intégration (`apps/api/test/**/*.e2e-spec.ts`). Les tests d'intégration démarrent la vraie API sur une base SQLite jetable, avec une **horloge fixe** : ils ne dépendent ni du jour ni de l'heure.

```bash
npm run lint
```

Doit afficher **0 erreur et 0 avertissement**.

```bash
npm run build
```

Compile l'API et le front.

## Structure du dépôt

```
apps/
  api/                  API NestJS
    prisma/             schéma de la base + migrations
    src/
      clock/            horloge injectable (« maintenant »)
      prisma/           accès base (PrismaService)
      health/           GET /api/health
      <fonctionnalité>/ un module par fonctionnalité (auth, leagues, matches…)
    test/               tests d'intégration (+ support/ : app de test, horloge fixe)
  web/                  front React (jeu)
docs/                   spécification, modèle de données, API, décisions, audit
AGENTS.md               règles de l'équipe et des agents IA (CLAUDE.md l'importe)
AVANCEMENT.md           grosses avancées de chaque membre
JOURNAL.md              journal des prompts
.claude/skills, .agents/skills   skills pour les agents IA
```

## Utilisation de l'IA

- **Outils** : Claude Code, *(compléter : autres agents utilisés par chaque membre)*.
- **Instructions** : [`AGENTS.md`](AGENTS.md), lu par tous les agents (Claude Code via `CLAUDE.md`).
- **Skill d'équipe** : `pronoleague-regle-et-triche` (règles R1-R8, tests de triche, mutations), plus les skills officiels NestJS.
- **Journal** : [`JOURNAL.md`](JOURNAL.md) — objectifs, prompts, verdicts, corrections.
- **Rapport réflexif** et **vidéo de démo** : *(à ajouter dans `docs/`)*.

## Avancement

- **Étapes de l'application** : [issues GitHub](https://github.com/tomferaldev/FERAL_RAHMANI_NUTY-PronoLeague/issues), numérotées dans l'ordre de réalisation (`1.1` → `5.5`) et labellisées par étape, complexité et domaine.
- **Grosses avancées de chaque membre** : [`AVANCEMENT.md`](AVANCEMENT.md).

| Étape | Issues | État |
|---|---|---|
| 0 · Socle | monorepo, Prisma + SQLite, horloge, outillage de test, front minimal | ✅ |
| 1 · Fondations | #1 authentification · #2 admin et seed | ⬜ |
| 2 · Métier | #3 points · #4 matchs · #5 pronostics · #6 résultats · #7 ligues · #8 classement · #9 pronostics révélés | ⬜ |
| 3 · Front & jeu | #10 connexion · #11 matchs · #12 ligues · #13 admin · #14 jeu | ⬜ |
| 4 · Qualité & sécurité | #15 erreurs · #16 triche · #17 mutations · #18 refactoring · #19 secrets | ⬜ |
| 5 · Rendu | #20 specs · #21 README testé · #22 rapport · #23 vidéo · #24 checklist | ⬜ |
