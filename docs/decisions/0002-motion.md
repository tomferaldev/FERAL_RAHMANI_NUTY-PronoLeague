# 0002 · Animations du front : paquet `motion` plutôt que `framer-motion`

- **Statut** : acceptée
- **Date** : 2026-12-18
- **Issue** : #11

## Contexte
La fiche 0001 prévoit « Framer Motion » pour les animations du jeu. Vérification sur le registre npm (`npm view <pkg> version repository.url maintainers peerDependencies`) le 2026-12-18 :

| Paquet | Version | Dépôt | Mainteneurs | React |
|---|---|---|---|---|
| `motion` | 15.0.3 | github.com/motiondivision/motion | popmotion (Matt Perry), motionone | `^18 \|\| ^19` |
| `framer-motion` | 15.0.3 | github.com/motiondivision/motion (même dépôt) | nvh, popmotion (Matt Perry) | `^18 \|\| ^19` |

Le README officiel indique : « Framer Motion is now Motion. Import from `motion/react` instead of `framer-motion` ». `motion` dépend lui-même de `framer-motion` à la même version.

## Décision
Installer **`motion`** dans `@pronoleague/web` et importer depuis `motion/react`. Les animations respectent `prefers-reduced-motion` via `<MotionConfig reducedMotion="user">` (les animations de déplacement et d'échelle sont coupées, seule l'opacité reste).

## Alternatives écartées
- **`framer-motion`** : même code, mais nom historique ; la documentation actuelle utilise `motion/react`.
- **CSS seul** (`@keyframes`) : suffisant pour le compte à rebours, mais plus verbeux pour les chiffres qui défilent et les apparitions/disparitions (`AnimatePresence`).
