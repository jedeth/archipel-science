# Tranche 7 — le graphe des gestes et la migration — registre d'exécution

> Exécutée le 03/11/2026 sur la branche `tranche-7-graphe`, d'après
> `2026-11-03-tranche-7-graphe-et-migration.md`. Conception :
> `../specs/2026-11-03-tranche-7-graphe-et-migration-design.md`.

## Ce qui a été fait

| Tâche | Commit | Tests |
|---|---|---|
| 1. Registre et graphe | `24b0d88` | `test/graphe.test.js` (10) |
| 2. Migration | avec la 3 | `test/migration.test.js` (11), fixtures réelles anonymisées |
| 3. Client branché, seize gestes | `ac9eab7` | `creature`, `suivi`, `stockage`, `adaptatif`, `defi` adaptés |
| 4. Serveur | `ea1864d` | `serveur.test.js` : réinitialisation en version 2, geste sans gabarit accepté |
| 5. L'algèbre à l'identique | — | script Playwright hors dépôt, avant / après, captures lues |
| 6. Documentation | ce commit | — |

`npm test` : 289 → **312** tests, verts à chaque commit.

## Les écarts avec le plan

- **Tâches 2 et 3 fusionnées dans un commit** : le test de la migration
  demande un profil vierge en version 2 et un catalogue de seize gestes, donc
  `creerProgression` et `creature.js` ont dû bouger avec `migration.js`.
- **`creerProgression` porte désormais `niveauxOuverts` et `defis`** dès la
  naissance (le plan ne le disait pas) : sans cela, un profil neuf migré
  n'était pas identique à un profil neuf, et l'idempotence ne tenait pas.
  Aucun module ne s'en plaint : chacun les créait déjà s'ils manquaient.
- **Le faux serveur de `stockage.test.js` ne regarde plus la version** : il
  refusait une base périmée seulement « si `version === 1` », ce que le vrai
  serveur ne fait pas. Un test double qui connaissait trop la structure.
- **La vérification à l'identique passe par le changement de nom** dans les
  réglages pour faire écrire la progression : répondre juste à un item tiré
  au hasard n'est pas automatisable proprement, et ce n'est pas ce qu'on
  vérifie.

## L'algèbre à l'identique : ce qui a été comparé

Même profil réel (celui de Jérôme, le plus riche : 7 fenêtres, 91 items,
stade 3, un record), même compte d'essai, même dossier de données jetable,
`main` d'avant la tranche sur le port 3456 et la branche sur le 3457, à 390 px :

| | avant | après |
|---|---|---|
| en-tête (nom, série, dragon) | identique | identique |
| consigne et mode de l'item | identique (le tirage, lui, change : hasard non injectable) | |
| Carte : niveaux, verrous, défis, états des compétences | identique | identique |
| Carte : « Encore N compétences avant le stade suivant » | 6 | **10** |
| erreurs de console | aucune | aucune |
| fichier réécrit : version | 1 | 2 |
| fenêtres et historique, hors `forme` | identiques | |
| créature, défis, niveaux ouverts | identiques | |
| `physique`, `routage_en_cours` | absents | `{}`, `null` |

La seule différence visible est la phrase du stade suivant : le catalogue
compte seize gestes, le stade 4 demande 14 maîtrisés au lieu de 10. C'est
l'option A validée à l'étape 0 (question 7), à dire à Côme.

## Les « Minor » consignés

- `TOTAL_CATALOGUE` et la phrase « Encore N compétences » parlent de
  compétences alors que le catalogue compte des gestes de physique : le mot
  « geste » n'arrive à l'écran qu'à l'étape 2.
- Le script de vérification à l'identique vit hors dépôt (scratchpad), comme
  les précédents rituels de capture. À verser dans `outils/` le jour où il
  sert trois fois.
- `creerProgression` et `migrerProgression` tiennent leurs valeurs par défaut
  chacun de leur côté ; un test (profil vierge idempotent) les tient d'accord.
- `suivi.js` importe encore `GABARITS` pour `competencesVoisines` : exact tant
  que les voisines sont une notion d'algèbre.

## Relecture

_À compléter après le rapport du relecteur neuf._
