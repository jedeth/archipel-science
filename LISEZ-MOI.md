# archipel-science

Le jeu de sciences et l'appli de la famille, dans **un seul dépôt** depuis le 4 décembre 2026.
Écrit par Claude Code pour les trois enfants de Jérôme, qui lit le code pour apprendre : les commentaires sont en français et expliquent tout.

## Les tiroirs

| Dossier | Ce qu'il contient | Son mode d'emploi |
|---|---|---|
| `jeu-physique/` | Le jeu : la carte des îles, les étapes, le Chimiodex. Svelte, assemblé par Vite, emballé en APK par Capacitor. | `jeu-physique/LISEZ-MOI.md` |
| `olympiade/` | L'appli de la famille, qui s'appelait « algebre » : les comptes, les exercices de calcul, la page du parent, et le journal du jeu de chaque enfant. Un petit serveur Node dans Docker. | `olympiade/README.md`, `olympiade/REPRISE.md` |
| `commun/` | Ce que les deux lisent : les règles du journal, les titres des étapes. | `commun/LISEZ-MOI.md` |
| `chimiodex/` | Les données des cartes du Chimiodex, en YAML. | `chimiodex/LISEZ-MOI.md` |
| les `.md` de la racine | Les documents de conception du jeu. | `VUE-D-ENSEMBLE.md` en est la carte |
| `maquette-carte/` | La maquette de la carte des îles. | `maquette-carte/LISEZ-MOI.md` |
| `essai-scripts/`, `calculs-parcours-analytique/` | Des calculs en Python qui vérifient les nombres des scénarios. | les documents de conception qui les citent |
| `veille/` | Les rapports de la veille mensuelle sur les outils. | `OUTILS.md` |
| `.github/workflows/` | L'intégration continue : GitHub lance les trois suites d'essais sur une machine neuve, à chaque push sur `main` et à chaque demande de fusion. | les commentaires de `essais.yml` |

Comment les deux dépôts sont devenus un seul, et comment passer le serveur à cette nouvelle disposition : **`UN-SEUL-DEPOT.md`**.

## Les commandes de la racine

    npm test                # les trois suites d'essais, l'une après l'autre
    npm run test:commun     # le dossier commun
    npm run test:olympiade  # l'appli de la famille
    npm run test:jeu        # le jeu

Ces commandes ne font qu'appeler celles de chaque dossier. Les bibliothèques s'installent toujours **dans** chaque dossier : `npm install` dans `jeu-physique/`, puis dans `olympiade/`. La racine n'en installe aucune.

GitHub lance lui-même `npm test`, sur une machine neuve, à chaque push sur `main` et à chaque demande de fusion (`.github/workflows/essais.yml`, depuis le 10 décembre 2026). Le résultat s'affiche dans l'onglet « Actions » du dépôt, et sur chaque demande de fusion : une coche verte si tous les essais passent, une croix rouge sinon. Il ne met rien en ligne.

## Licence

GPL-3.0-or-later, voir `LICENSE`.
