# L'appli installable partout (et la synchro, déjà faite)

*20/12/2026, Claude Code, sur le serveur. Branche `installable-partout`, partie de `main` à `e8df7d5`.
Le brief : `PROCHAINE-TRANCHE.md` (claude.ai, 20/12, collé par Jérôme), en deux parties.*

## Le point de départ

Jérôme, sur son téléphone Android, compte parent, le jeu ouvert : « installation pas possible ».

Le brief a été écrit sur `main` à `e314020`. **Sa partie 2, la synchro pour un serveur intermittent,
était déjà faite et en ligne** quand il est arrivé (PR #98, le 20/12 vers 17 h 15 ;
`2026-12-20-synchro-serveur-intermittent.md`). Elle n'est pas refaite. Ce qu'elle demande y est
(`/api/etat`, la sonde et son recul, la pause en arrière-plan, la synchro et la version, la ligne
« Synchronisé le… », la limite assumée), et Jérôme a tranché ses deux questions le 20/12 (plus bas).
Cette branche ne fait donc que la partie 1.

## Le diagnostic, vérifié et précisé

Le brief a raison sur le fond : la copie (le service worker dont le navigateur a besoin pour
installer l'appli) était enfermée dans l'entrée d'un enfant. Deux conditions la tenaient :

1. **l'adresse de retour** (`retour !== null` dans `hors-ligne.svelte.js`) ;
2. **un enfant rattaché** (`doitGarder` exigeait un `joueur`).

Pour Jérôme, c'est **la seconde** qui bloquait, pas la première. Le serveur ajoute lui-même
`?retour=/exercices` à un `/jeu-physique/` ouvert sans retour (`olympiade/serveur.js`, la ligne de
`app.get('/jeu-physique/'…)`), et le lien « Jouer » de la page du parent porte cette adresse. Son
jeu avait donc une adresse de retour, mais pas d'enfant rattaché : `doitGarder` disait non, et la page
**désinscrivait** le service worker (`oublier`). Les deux conditions sont levées.

## Ce qui ne dépend plus du retour ni du compte

- **`doitGarder({ developpement, possible, chemin })`** (`hors-ligne/regles.js`) : la copie se prépare
  sur **tout appareil où le site sert le jeu**, rattaché ou non, compte parent compris. Plus de
  `retour`, plus de `joueur`.
- **`horsLigne.accorder()`** est appelé une fois, au montage d'`App.svelte` ; il ne suit plus
  `depot.vue.joueur`. Il inscrit le service worker, qui prépare ou complète sa copie.
- **L'offre d'installer** (`beforeinstallprompt`) est gardée sur toute page du jeu servie par le site.
- **« Ce n'est pas mon appareil » n'efface plus la copie** : il détache l'appareil, et c'est tout.
  `oublier` (désinscrire, effacer) n'a plus d'appelant et disparaît. Le service worker d'arrêt
  (`npm run hors-ligne:arret`) reste le moyen de tout retirer, partout.

## Ce qui reste rattaché, sans changement

- **Le bouton « ← Revenir aux exercices »** suit l'adresse de retour : un jeu ouvert seul
  (`/jeu-physique/index.html`) n'en a pas.
- **La donnée** : « Cet appareil est-il à toi ? », et les faits sans nom qui n'entrent dans le compte
  d'un enfant qu'après « Oui » (`aDeposer`, `lib/depot.js`) ; « Ma séance » et la page des exercices
  hors ligne au nom du propriétaire. Rien n'a été touché.
- **Le service worker lui-même** (`hors-ligne/sw.js`) ne change pas : ni l'API, ni la connexion, ni la
  page du parent, ni l'aperçu. La copie ne contient que du code et des images, les mêmes pour tous.

## Une condition gardée, que le brief ne disait pas

Le brief proposait `possible && !developpement`. Cela ne suffit pas : **l'APK** (Capacitor, la page à
`https://localhost/`) a un service worker dans sa WebView, mais pas de `sw.js` (`npm run android` ne le
fabrique pas). Elle aurait tenté l'inscription et affiché « La préparation pour jouer sans réseau
s'est arrêtée ». Même chose sous `vite preview` (pas d'en-tête de portée). L'adresse de retour les
écartait jusque-là. Désormais, c'est **le chemin de la page** : la copie ne se prépare que sous
`/jeu-physique/`, le seul endroit où le serveur sert `sw.js` avec `Service-Worker-Allowed: /`.

## La portée de l'installation, vérifiée dans Chrome

Le manifeste dit `id`, `start_url` et `scope` = « / ». Le service worker est servi sous
`/jeu-physique/sw.js`, mais inscrit avec la portée « / » (l'en-tête du serveur, depuis H1). Il couvre
donc l'adresse de départ, le jeu et la page des exercices. **Il n'y avait rien à changer** au
manifeste ni au serveur. Ce que le banc a vu, dans un vrai Chrome, avec un vrai profil :

- la portée de l'inscription est `http://127.0.0.1:4178/` ; le jeu et la page des exercices sont
  contrôlés par le service worker ;
- les outils de Chrome (`Page.getAppManifest`, `Page.getInstallabilityErrors`) : le manifeste sans
  erreur, et **aucune erreur d'installabilité** pour le parent, le jeu ouvert seul, une élève depuis
  l'exerciseur, et un élève qui a répondu « Non » ;
- sans réseau, « / » (l'adresse que l'icône installée ouvre) mène au jeu de la copie.

**En ligne, l'icône du parent ouvre sa page** : le serveur envoie un parent de « / » vers
`/parent`. Sans réseau, elle ouvre le jeu. Pour un enfant, elle ouvre le jeu dans les deux cas.

## Ce que ça change aussi, à savoir

- **Hors ligne, sans mot de passe, sur tout appareil qui a la copie** (D3 de la route A, élargie par
  la force des choses). Sur un appareil non rattaché, la page des exercices montre alors le dernier
  compte vu, comme le prévoyait déjà § 5.8 de la conception. Dans la famille, cela ne change rien ;
  sur un PC partagé, c'est à savoir.
- **Environ 10 Mo** par appareil où le jeu s'ouvre une fois, y compris un PC de passage (la raison
  de D2, le 15/12).
- La conception de la route A le dit à D2 et au § 7
  (`olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md`).

## La vérification

- **Le banc neuf `essais/installable_partout.py`**, dans Chrome, avec trois profils (32 sur 32) :
  - **le parent** : « / » le mène à sa page ; « Jouer » ; « Prêt à jouer sans réseau. », copie
    complète (278 fichiers), portée « / », bouton de retour ; Chrome : installable ; le bouton
    « Installer le jeu sur cet appareil » ;
  - **le jeu ouvert seul** (`/jeu-physique/index.html`, sans retour) : « Prêt », pas de bouton de
    retour, page contrôlée, installable, le bouton ; la page des exercices contrôlée ; sans réseau, le
    manifeste, les icônes et le jeu viennent de la copie ;
  - **une élève depuis l'exerciseur** (« Oui, c'est le mien ») : tout comme avant, rattachée, bouton
    de retour, installable, le bouton ; sans réseau, pareil ;
  - **un élève qui répond « Non »** : la copie et l'installation, mais l'appareil reste sans
    propriétaire.
  - Deux photos dans `essais/captures/` (non suivies par git) : `installable-direct.png` (le parent,
    le jeu ouvert seul) et `installable-exerciseur.png` (zoe).
- **`jouer_hors_ligne.py`, l'étape D2 réécrite** : « Ce n'est pas mon appareil » détache, mais la copie
  et le service worker restent ; un appareil non rattaché reçoit la copie. Jusque-là, elle vérifiait
  l'inverse.
- **Les autres bancs, sur le jeu compilé de la branche** : `pre-version.py` 72/72, `installer.py` 22/22,
  `jouer_hors_ligne.py` 57/57 (avec D2 réécrite), `revision_hors_ligne.py` 23/23, `mon-album.py` tout
  vrai, `serveur_intermittent.py` 15/15.
- **`npm test` à la racine, vert** : 58, 840, 4 470 (159 fichiers). `doitGarder` a ses essais neufs :
  l'APK (« / »), `vite preview`, `/jeu-physique` sans barre.

## La partie 2 : décidé par Jérôme le 20/12

« On garde la reconnexion, la ligne reste en bas » :

1. **la session d'une heure reste** : chaque enfant se reconnecte une fois, le jour où le serveur
   est allumé ; pas de jeton d'appareil ;
2. **la ligne « Synchronisé le… »** reste tout en bas de « Ta séance ».

C'est ce qui est en ligne depuis 17 h 15 : rien à changer.

## Les questions pour Jérôme, et ses réponses du 20/12

1. **La portée de la copie** (la question du brief) : tout appareil où le jeu s'ouvre, compte parent
   compris (fait ainsi, c'est la recommandation du brief et ton objectif de diffusion) ; ou bien les
   seuls appareils des enfants ? — **Jérôme : « tout appareil ».** Ce qui est en ligne reste.
2. **Installer depuis ta page de parent ?** Elle n'annonce pas le manifeste : Chrome ne propose
   « Installer l'application » que depuis le jeu ou la page des exercices. Faut-il l'ajouter à
   `/parent` ? — **Jérôme : « oui le manifeste sur la page du parent ».** Fait sur la branche
   suivante : `2026-12-20-manifeste-page-parent.md`.
3. **L'essai sur ton téléphone**, une fois en ligne : compte parent, « Jouer », attendre « Prêt à
   jouer sans réseau. » en bas de la liste des épisodes, puis ⋮ → « Installer l'application ».
   Toujours ouvert.

*(PR #99 fusionnée (`21bd4bc`), **en ligne le 20/12 vers 18 h 15** : l'image d'avant
`avant-installable-partout`, les données d'avant dans
`/root/algebre-data-avant-installable-partout-2026-12-20-1813`, le retour vers `e8df7d5`. Les
chiffres des bancs ci-dessus sont arrivés après la fusion (`ca4aaaa`) : ils entrent dans `main` avec
la branche `manifeste-page-parent`, comme cette note.)*
