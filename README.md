# Algèbre — exerciseur de calcul algébrique

Développer, factoriser, sans jamais rien perdre. Pour un élève de 2nde, sur téléphone.

## Lancer les tests

    npm test

## Chemin de lecture conseillé

1. `client/js/hasard.js` — le générateur aléatoire à graine
2. `client/js/moteur.js` — les polynômes et leur affichage
3. `client/js/gabarits.js` — les exercices et leurs erreurs connues
4. `client/js/erreurs.js` — le diagnostic
5. `client/js/adaptatif.js` — qui choisit l'exercice suivant
6. `client/js/stockage.js` — où va la progression
7. `client/js/distracteurs.js` — les réponses fausses candidates (table d'erreurs et formes voisines)
8. `client/js/trous.js`, `client/js/tuiles.js`, `client/js/chasse.js` — les trois modes de saisie
9. `client/js/creature.js` — le dragon : ses stades et son dessin
10. `client/js/interface.js` — la page
11. `serveur.js` — ce que fait le serveur (presque rien)

## Arborescence

- `client/` — tout le jeu, servi tel quel : `index.html`, `connexion.html`, `style.css`, `js/` (un module par couche : hasard, moteur, gabarits, erreurs, distracteurs, trous, tuiles, chasse, adaptatif, creature, stockage, interface)
- `serveur.js` — connexion, garde, lecture et écriture de la progression
- `outils/` — `compte.js` (comptes), `sauvegarde.sh` (copies de `data/`)
- `data/` — `comptes.json` (hors git) et `progression/<compte>.json`
- `test/` — un fichier par module, `npm test`
- `docs/` — le brief, les conceptions, les plans

## Installer sur le serveur

1. Créer l'enregistrement DNS `algebre.etabl-ia.fr` vers le serveur.
2. `cp .env.example .env`, puis remplir `SESSION_SECRET` (voir le commentaire du fichier).
3. `docker compose up -d --build`
4. Créer les comptes :
   `docker compose exec algebre node outils/compte.js creer <identifiant> eleve`
   `docker compose exec algebre node outils/compte.js creer <identifiant> parent`
   Le mot de passe est demandé deux fois, sans écho. Sans terminal (script,
   Claude Code), on peut le passer par un tube, une ligne par saisie :
   `printf 'mdp\nmdp\n' | docker compose exec -T algebre node outils/compte.js creer <identifiant> eleve`
5. Ouvrir https://algebre.etabl-ia.fr et se connecter.

Dans Réglages → Mode de saisie, on peut forcer un mode (trous, tuiles,
chasse l'erreur) sur l'appareil ; « L'engin choisit » lui rend la main.
Le dragon évolue avec les compétences maîtrisées et ne régresse jamais ;
son nom se change dans les réglages.

Mot de passe oublié : `docker compose exec algebre node outils/compte.js mot-de-passe <identifiant>`.

## Sauvegarder

`data/progression/` est suivi par git : un `git add data/progression && git commit` quand on veut.
En plus, `outils/sauvegarde.sh` copie `data/` dans `sauvegardes/<date>/` ; ligne de cron proposée dans le script.

## Lancer en local

    SESSION_SECRET=dev node serveur.js

puis http://localhost:3000/connexion, après avoir créé un compte avec `node outils/compte.js creer …`.
