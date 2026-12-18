---
name: pronoleague-regle-et-triche
description: Ajouter ou tester une règle métier R1-R8 de PronoLeague, écrire un test de triche qui attaque l'API directement (401, 403, 400, pronostic d'un autre joueur), ou tester une mutation et la consigner dans docs/audit.md. À utiliser dès qu'une tâche touche au calcul des points, au coup d'envoi, aux pronostics, aux ligues, au classement, au contrôle d'accès ou à l'audit.
---

# Règles métier, tests de triche et mutations · PronoLeague

Référence : le tableau R1-R8 et la section « Tests » de `AGENTS.md`. Ce skill dit **comment** faire, dans l'ordre.

## 1. Ajouter ou modifier une règle (R1-R8)

1. **Lister les cas** dans la réponse avant tout code : normal, limite, erreur. Pour chacun, **calculer l'attendu à la main** et l'écrire (ex. « prono 2-1, résultat 3-2 → même issue, pas exact → 1 pt »).
2. **Écrire les tests unitaires** du domaine pur dans `apps/api/src/<module>/domain/<fichier>.spec.ts`, nommés avec la règle : `it('R2 · bon vainqueur, mauvais score → 1 point', …)`.
3. Lancer `npm test -w @pronoleague/api` → **les voir échouer** (rouge).
4. Implémenter la fonction **pure** dans `domain/` (aucun import de Nest ni de Prisma, aucune `new Date()` : l'instant est un paramètre). Constantes nommées pour les points.
5. Brancher dans le service, puis ajouter un test d'intégration de la route dans `apps/api/test/`.
6. Mettre à jour la traçabilité R1-R8 → tests dans `docs/specification.md`, et ajouter la ligne dans `JOURNAL.md`.

Cas obligatoires : nul exact (3) · bon vainqueur mauvais score (1) · nul prédit, autre nul (1) · mauvaise issue (0) · score négatif ou non entier (400) · pronostic **pile** au coup d'envoi (refusé) · coup d'envoi dans un autre fuseau (`2026-06-01T20:00:00+02:00` = `18:00Z`) · égalité de points départagée par les scores exacts (R8).

## 2. Écrire un test de triche (attaque directe de l'API)

Fichiers : `apps/api/test/security/<règle>.e2e-spec.ts`. Toujours la vraie application, jamais l'interface :

```ts
import request from 'supertest';
import { createTestApp, TestApp } from '../support/test-app.js';

describe('Triche · R4 · pronostiquer après le coup d\'envoi', () => {
  let t: TestApp;
  beforeAll(async () => { t = await createTestApp('2026-06-01T17:00:00Z'); }); // 1 h AVANT un coup d'envoi à 18:00Z
  afterAll(async () => { await t.close(); });

  it('refuse avec 403 un pronostic envoyé 1 h après le coup d\'envoi', async () => {
    // … créer un joueur et un match à 18:00Z (helpers de l'issue #1 : registerUser, makeAdmin)
    t.clock.set('2026-06-01T19:00:00Z'); // 1 h APRÈS
    await request(t.app.getHttpServer())
      .put(`/api/matches/${matchId}/prediction`)
      .set('Authorization', `Bearer ${token}`)
      .send({ homeScore: 1, awayScore: 0 })
      .expect(403);
    // et vérifier en base que rien n'a été enregistré
  });
});
```

Règles :
- Vérifier **le code HTTP ET l'état** : après une tentative refusée, relire la base (`t.prisma`) ou l'API pour prouver que rien n'a changé (ex. le pronostic de la victime est **inchangé**).
- L'heure est **toujours** fixée avec `t.clock.set(...)`. Jamais de `Date.now()` dans un test.
- Une faille trouvée : d'abord le test **rouge**, commit `test: …` ; puis la correction **côté serveur**, commit `fix: …` ; puis la ligne dans `docs/audit.md`.
- Les 7 tentatives obligatoires sont listées dans `AGENTS.md` > Tests.

## 3. Tester une mutation

1. Partir d'une branche propre, tests verts.
2. Introduire **une seule** mutation à la main (ex. `<` → `<=` dans le contrôle du coup d'envoi, `3` → `4` pour le score exact, `&&` → `||` dans la détection du score exact, retrait du contrôle d'appartenance à la ligue, retrait du critère « scores exacts » du tri R8).
3. Lancer `npm test`. Noter quel test échoue (mutation **tuée**) ou qu'aucun n'échoue (mutation **survivante**).
4. Annuler : `git restore <fichier>`. **Ne jamais commiter une mutation.** Vérifier avec `git status`.
5. Ajouter une ligne dans `docs/audit.md` : mutation, fichier:ligne, test qui échoue, tuée/survit.
6. Si elle survit : écrire le test manquant, vérifier qu'il tue la mutation (la réintroduire, voir le test rouge, `git restore`), commiter le test seul.

## À ne jamais faire
- Modifier un test existant pour le faire passer.
- Lire un `userId` dans le corps, l'URL ou la query pour savoir qui agit : seul `@CurrentUser()` fait foi.
- Faire confiance au front : chaque règle est vérifiée par l'API.
