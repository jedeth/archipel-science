# Plan — tranche E2, « Ma séance »

> Conception : `../specs/2026-12-10-e2-seance-vecteurs-design.md`, validée le 10/12/2026.
> Dossier de travail `/home/molina/archipel-e2`, branche `e2-seance-vecteurs`.
> Chaque tâche en TDD : l'essai d'abord, le voir échouer, puis le code. Commentaires en français,
> pour un débutant (en-tête de fichier, « Reçoit / Renvoie » pour chaque fonction).
> Essais : `npm test` à la racine (commun, appli, jeu). Rien n'est assemblé dans le clone servi.

## Tâche 1 — Le moule de l'Olympiade

`jeu-physique/src/olympiade/gabarits.js` :
- `fabriquerItem` garde les nombres tirés : `item.coefficients`.
- `lireUnEcart(texte)` : le nombre que Giac a rendu, ou `null` s'il n'en a pas rendu un (vide,
  symbole, `undef`, `infinity`, message d'erreur). `ecartNul` s'appuie dessus (un texte vide ne
  compte plus pour un écart nul).
- `jugerUneSaisie(item, saisie, interroger)` : la correction sortie de `Olympiade.svelte`.
  `saisie` = `{ x, y }` pour un couple, `{ n }` pour un nombre ; `interroger(commande)` rend le
  texte de Giac. Renvoie `{ verdict: "juste" | "faux" | "illisible" | "panne", erreur }`.
  Illisible : un des écarts avec l'attendu n'est pas un nombre. Panne : `interroger` lève.

`Olympiade.svelte` s'en sert ; illisible et panne y restent comptés « faux, sans erreur nommée »,
comme aujourd'hui : rien ne change à l'écran.

Essais (`gabarits.test.js`) : les coefficients ; les quatre verdicts avec un faux Giac ; une
erreur connue nommée ; une erreur d'une autre sorte ignorée.

## Tâche 2 — La séance, logique pure

`jeu-physique/src/seance/seance.js`, qui importe `../../../commun/adaptatif.js` :
- `COMPETENCES_DE_LA_SEANCE` : les neuf noms, figés ; `GABARITS_DE_LA_SEANCE` : leurs gabarits.
- `progressionNeuve()` : `{ version: 2, modifieLe: null, serie: 0, competences: {}, historique: [] }`.
- `estLisible(p)` : version 2, `competences` un objet, `historique` une liste d'objets, `serie`
  un entier (ou absente), et chacune des neuf compétences absente ou `{ tentatives: [...] }`.
- `tirerUnItem(p, hasard, maintenant)` : espacement, poids, `tirerPondere`, puis jusqu'à trente
  items pour éviter `dejaTire`. Toujours en saisie.
- `ranger(p, item, verdict, tempsMs, date)` : `enregistrerTentative` avec
  `{ gabarit, coefficients, competences: [gabarit], mode: "trous" }` et le code `CALCUL` pour une
  erreur inconnue ; `serie` posée à 0 si elle manque. Refuse un verdict illisible ou panne.
- `gesteARetravailler(resultats, p, maintenant)` : parmi les gestes ratés de la séance, celui que
  l'engin poussera le plus (le poids le plus fort) ; `null` sans erreur.

Essais (`seance.test.js`) : neuf compétences, toutes en saisie ; une graine donne la même séance ;
le mélange (pas deux fois le même geste dans cinq items de suite) ; une compétence fragile revient
plus souvent qu'une maîtrisée ; le rangement au format de l'appli (fenêtre, historique, série,
`mode: "trous"`, `CALCUL`) ; `estLisible` sur des formes abîmées ; le geste à retravailler.

## Tâche 3 — Chez l'hôte

`jeu-physique/src/seance/chez-l-hote.js`, réseau et carnet passés en argument :
`creerLaSeanceChezLHote({ chercher, carnet, retour, horloge })` →
- `ouvrir()` : sans hôte → `sans-hote` ; `api/compte` : 401 → `personne`, parent → `parent` ;
  élève → lit `api/progression` : `{}` → progression neuve, lisible → la garde comme base,
  autre chose → `illisible` (on joue, on n'écrit pas). Reprend les réponses en attente du compte
  dans le carnet (`jeu-physique:seance:v1:<compte>`) et les renvoie.
- `vue()` : la base, plus les réponses en attente (une réponse déjà dans l'historique de la base,
  même date et même gabarit, n'est pas rangée deux fois).
- `ranger(reponse)` : l'ajoute aux réponses en attente, les écrit dans le carnet, envoie.
  Les envois partent l'un après l'autre. 200 → la base devient ce qui est parti ; 409 → la
  version du serveur devient la base, on renvoie (trois essais) ; panne → on garde, on renverra ;
  403 `autre-compte`, 401, version illisible → on cesse d'écrire, on garde.
- `etat` : ce que l'écran doit dire.

Essais (`chez-l-hote.test.js`), avec un faux serveur : chaque ligne du tableau du § 5 de la
conception ; le 409 qui ne perd ni la réponse du jeu ni celle de l'appli ; la réponse envoyée
dont l'accusé s'est perdu, pas rangée deux fois ; deux réponses rapprochées, un seul envoi en vol ;
les en-têtes `X-Progression-Compte` et `X-Progression-Base`.

## Tâche 4 — L'écran et la porte

- `jeu-physique/src/seance/Seance.svelte` : l'écran (énoncé, petit repère, cases, verdict, bilan,
  messages de l'état) ; le temps de réponse mesuré, jamais affiché.
- `Portes.svelte` : la porte « Ma séance », en premier ; `App.svelte` : l'écran `seance`, rangé
  parmi les outils (le pion de la carte ne bouge pas) ; `#seance` l'ouvre.
- `lib/hote.js` : l'en-tête dit que la séance écrit la progression (voir `seance/chez-l-hote.js`).

## Tâche 5 — L'appli lit ce que le jeu écrit

`olympiade/test/progression-du-jeu.test.js` : une progression écrite par le jeu (neuve, et une
complète de l'appli plus des réponses `vec-…`) passe par le chargement de l'appli (`creerStockage`
avec un faux serveur), la migration, les étapes dorées, le dragon, le tirage d'un item, le
résumé du parent et le bilan d'une compétence, sans erreur ; le dragon n'en compte rien.

## Tâche 6 — Le banc dans le navigateur

Le vrai serveur de l'appli (`creerApplication`, données jetables) devant le jeu assemblé dans le
dossier de travail. Captures 390 px, clair et sombre, chacune lue : la porte ; un exercice ; une
erreur nommée ; une réponse illisible ; le bilan ; la séance en parent ; sans hôte. Une séance
entière, puis le fichier de progression lu ; l'appli et la page du parent ouvertes dessus ; une
séance pendant que l'appli enregistre dans un autre onglet (409).

## Tâche 7 — Relecture, registre, arrêt

Relecteur neuf ; chaque Important reproduit par un essai avant correction, chaque Minor consigné.
Registre `2026-12-10-e2-seance-vecteurs-registre-execution.md`. Mise à jour de `commun/LISEZ-MOI.md`
(le jeu lit le cœur), `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, `ETAT-DE-LA-PLATEFORME.md`,
`COLLEGE-ET-LYCEE.md`, `REPRISE.md`. Arrêt : branche à pousser, fusion et mise en ligne avec
l'accord de Jérôme.
