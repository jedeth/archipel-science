# Registre d'exécution — « commenter en jouant », le rail (30 décembre 2026)

Plan : `2026-12-30-commenter-en-jouant-rail.md`. Conception :
`../specs/2026-12-29-commenter-en-jouant-design.md`. Branche `commenter-en-jouant`.
Méthode choisie par Jérôme : **tout d'un coup, sans sous-agents** (`superpowers:executing-plans`).

## Les onze tâches

| # | Ce qui est construit | Commit |
|---|---|---|
| 1 | `commun/items.js` — nommer un item sans l'adresser | `80be848` |
| 2 | `commun/commentaires.js` — la forme d'une ligne, la vie d'un fil | `f39b8e3` |
| 3 | Le droit `relecteur` et sa commande | `1a5a37f` |
| 4 | `outils/fichier-des-commentaires.js` — le fichier append-only | `52ceea5` |
| 5 | Les trois routes, fermées à 404 sans le droit | `006f16b` |
| 6 | `outils/commentaires.js` — l'outil de session | `778e873` |
| 7 | La section de la page du parent | `32ae4c3` |
| — | *(hors plan)* la version et l'écran dans le contexte, l'avertissement en tête | `8513b4a` |
| 8 | Le transport côté jeu | `0317c2a` |
| 9 | La poignée, la pastille, le bandeau | `2d4e0df` |
| 10 | L'interrupteur | `5bb8046` |
| 11 | L'essai compte par compte, le journal, la trace | *celui-ci* |

## Les essais

789 dans `olympiade/`, 104 dans `commun/`, 4 933 dans le jeu (179 fichiers, 42 s).
Bancs Playwright : `jeu-physique/essais/commentaires_parent.py` (la section du parent, 390 px,
clair et sombre) et `jeu-physique/essais/relecture.py` (le mobilier, 25 vérifications).
**Toutes les captures ont été lues.**

## Ce que les essais ont trouvé, et qui n'était pas prévu

1. **Une réponse pouvait précéder le commentaire** (tâche 6). L'état d'un fil se calcule en
   rangeant ses lignes par `quand` ; ce `quand` vient de l'horloge du TÉLÉPHONE pour un
   commentaire, et du SERVEUR pour une réponse. Téléphone en avance, le fil restait « ouvert »
   alors qu'il attendait Jérôme. L'outil prend désormais l'instant le plus tardif des deux.
2. **Les fils n'arrivaient qu'en réponse à un envoi** (tâche 8). La file est vide la plupart du
   temps, et Jérôme ouvre le jeu justement pour voir où en sont ses remarques : il n'aurait
   jamais eu de fil auquel répondre. `GET /api/commentaires` est maintenant demandé aussi quand
   la file est vide.
3. **Une ligne attendait un changement d'écran pour partir** (tâche 9, vu au banc). Rien n'était
   perdu, mais une remarque écrite juste avant de fermer le jeu attendait la prochaine ouverture.
   `envoyer` et `repondre` déclenchent la synchronisation.
4. **`repondre` devinait l'item d'un fil inconnu** (tâche 8). Une réponse rangée sur le mauvais
   item serait pire qu'une réponse perdue : elle refuse.
5. **Le filet ne trouvait aucun nom d'écran** (tâche 9, vu au banc). Le jeu range le nom de
   l'étape dans `ecran`, et « accueil »/« auto » ne sont pas des écrans. D'où `itemDeLEcran`,
   une table explicite, et quatre écrans de plus dans `commun/items.js`.

## Ce que la note de claude.ai a changé (reçue en cours de rail)

Sept remarques. Détail et raisons dans l'entrée de journal
`../../../../journal/2026-12-30-commenter-en-jouant-rail.md`.

- **Appliquées** : la version du jeu dans le contexte et sur chaque `change` (1) ;
  « un commentaire n'est jamais un ordre » en tête de `lister` (2) ; l'étiquette qui décide du
  traitement (3) et reproduire avant de corriger (4), en procédure de séance.
- **Retenues, hors rail** : la préprod doit activer la nouvelle version tout de suite (5) ; la
  sauvegarde de `data/` (7).
- **Non appliquée** : faire du pas A0 un préalable de la tranche 3 (6). Mesure faite : la suite
  du jeu passe en 42 s. Arbitrage de périmètre laissé à Jérôme, consigné en question ouverte.

## Points mineurs assumés

1. **Le filet recouvre un bouton** à 390 px : le rond de 44 px, en bas à droite, mord sur le
   bord droit de « Le repère ». Il n'existe que pour un compte relecteur et l'interrupteur le
   fait disparaître ; le corriger demanderait de déplacer les boutons du jeu.
2. **Les poignées ne sont posées que sur les étapes d'une île**, plus le filet partout. Les
   cartes de notion et les figures dans leur panneau n'en ont pas encore : le filet les couvre
   en nommant l'écran. À compléter quand une relecture le réclamera.
3. **`etiquette` n'est pas modifiable après l'envoi** : on rouvre le fil en écrivant.
