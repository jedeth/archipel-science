# Chantier 3 — plan : le journal du jeu, de l'appareil à la page du parent

> Plan du 04/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-04-chantier-3-journal-du-jeu-design.md`. Deux dépôts, deux
> branches : ici `chantier-3-journal-du-jeu`, dans le jeu `depot-du-journal`. TDD partout,
> rien en ligne avant fusion et accord de Jérôme. Le registre d'exécution est à côté :
> `2026-12-04-chantier-3-registre-execution.md`.

## Ici, dans l'appli

| Tâche | Quoi | Où | Fini quand |
|---|---|---|---|
| 1 | Les règles de forme d'un fait, le rangement d'un envoi, la lecture depuis un rang | `outils/journal-du-jeu.js`, `test/journal-du-jeu.test.js` | un fait mal formé, trop lourd ou au nom d'un autre est refusé ; un doublon n'est pas rangé deux fois ; un fichier abîmé se lit quand même |
| 2 | `POST /api/journal` : élève seulement, en-tête `X-Journal-Compte`, 200 faits au plus | `serveur.js`, `test/serveur.test.js` | un enfant n'écrit que dans son journal ; un parent reçoit 403 ; une page qui a changé de compte reçoit `autre-compte` |
| 3 | `GET /api/parent/journal/:eleve` : parent seulement | `serveur.js`, `test/serveur.test.js` | la page reçoit les faits avec leur heure de réception et le compte des lignes illisibles |
| 4 | Le résumé et les phrases de la page du parent | `client/js/journal-du-jeu.js`, `test/journal-du-jeu-parent.test.js` | étapes, cartes, dernier dépôt, appareils, effacements, vingt derniers faits |
| 5 | La section « Jeu de sciences » | `prive/parent.html`, `client/js/parent.js` | regardée à 390 px, clair et sombre |
| 6 | `data/journal/` hors du dépôt | `.gitignore` | `git status` ne montre aucun journal |

## Dans le jeu

| Tâche | Quoi | Où | Fini quand |
|---|---|---|---|
| 7 | Une traversée par joueur ; trier ce qui arrive d'ailleurs | `src/lib/journal.js` | deux enfants sur un appareil ont chacun leur fait |
| 8 | Le journal vivant sait qui joue et reçoit des faits | `src/lib/journal.svelte.js` | un fait noté pendant qu'un compte est connecté porte son nom |
| 9 | L'accord des doubles : carnet, collection, rang du laboratoire | `progression.js`, `chimiodex-collection.js`, `carte/laboratoire.js` | un effacement venu d'ailleurs n'est pas défait au démarrage suivant |
| 10 | Le dépôt pur : adresses, page du dépôt, synchronisation, rattachement, phrases | `src/lib/depot.js`, `depot.test.js` | les sept états sont couverts avec un faux stockage et un faux réseau |
| 11 | Le dépôt vivant : file d'attente, question, surveillance de l'onglet | `src/lib/depot.svelte.js`, `depot-vivant.test.js` | une seule synchronisation à la fois ; un « Oui » périmé ne rattache personne |
| 12 | L'interface : le bandeau, l'état dans la liste, la collection lue dans le journal | `QuestionAppareil.svelte`, `App.svelte`, `Accueil.svelte`, `Carte.svelte`, `Ocean.svelte` | regardé à 390 px |

## Ensemble

| Tâche | Quoi | Fini quand |
|---|---|---|
| 13 | Banc de bout en bout : serveur jetable, jeu assemblé à part, trois appareils, trois comptes d'essai | dépôt, réception, effacement d'un appareil à l'autre, autre enfant, parent, refus : tous bons |
| 14 | Relecture par un relecteur neuf, sur les deux branches | chaque « Important » reproduit par un test, puis corrigé |
| 15 | Documents : conception retouchée, registre, `REPRISE.md` ; dans le jeu `REGISTRE-ET-JOURNAL.md` et `LISEZ-MOI.md` | à jour |
| 16 | Pousser les deux branches | rien en ligne ; Jérôme ouvre la PR du jeu et fusionne les deux |

## Mise en ligne, sur accord

L'ordre est libre. Appli : fusion, `git pull`, `sudo docker compose up -d --build`. Jeu :
fusion de la PR, puis dans le clone servi `git pull --ff-only origin main`, les essais,
`npm run build`. Tant que l'appli n'est pas reconstruite, le jeu dit « Pas de réseau » dans
sa liste et ne dépose rien : sans danger.
