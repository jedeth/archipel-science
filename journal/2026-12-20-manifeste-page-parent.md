# Installer depuis la page du parent

*20/12/2026, Claude Code, sur le serveur. Branche `manifeste-page-parent`, partie de `main` à
`21bd4bc` (l'appli installable partout, en ligne vers 18 h 15).*

## La décision

Les deux questions de `2026-12-20-installable-et-synchro.md`, tranchées par Jérôme le 20/12 :
« tout appareil, et oui le manifeste sur la page du parent ».

1. **La copie reste pour tout appareil** où le site sert le jeu, compte parent compris. C'est ce qui
   est en ligne depuis 18 h 15 : rien à changer.
2. **La page du parent nomme le manifeste.** Avant, Chrome ne proposait « Installer l'application »
   que depuis le jeu ou la page des exercices ; le parent, qui arrive sur sa page, ne la voyait pas.

## Ce qui change

- **`olympiade/prive/parent.html`** : dans l'en-tête, les quatre lignes de la page des exercices
  (`client/index.html`) : le manifeste du jeu (`/jeu-physique/manifest.webmanifest`), l'icône,
  l'icône Apple, la couleur du thème. C'est **la même appli** (son identité et son adresse de départ
  sont « / ») : installée depuis la page du parent, depuis le jeu ou depuis les exercices, une seule
  icône.
- Rien d'autre. Pas de bouton sur la page du parent : le menu de Chrome suffit (⋮ → « Installer
  l'application »). Le bouton « Installer le jeu sur cet appareil » reste dans le jeu.

## Ce qui ne change pas

- **La page du parent n'est jamais dans la copie** : `/parent` reste une adresse interdite au service
  worker (`hors-ligne/regles.js`). Ses fichiers viennent du réseau, même quand le service worker la
  contrôle (`estUnePageDeJeu`, relecture de H1, point 5).
- **L'icône installée** ouvre « / » : en ligne, le serveur y mène le parent à sa page (et, sa session
  d'une heure finie, à la connexion) ; sans réseau, la copie ouvre le jeu. C'était déjà vrai d'une
  icône installée depuis le jeu.
- Le manifeste et les icônes sont toujours servis sans connexion, et seuls eux (§ 5.5 de la
  conception, complété d'une note).

## Ce que Chrome en pense, vérifié

Sur un téléphone neuf (un profil Chrome vide), la page du parent ouverte **avant** le jeu, donc sans
aucun service worker : Chrome lit le manifeste sans erreur et juge le site installable. Le service
worker n'est donc pas une condition pour installer depuis cette page ; il ne l'est que pour jouer
sans réseau. Puis, la copie prête, la page du parent revue : toujours installable, servie par le
serveur, et absente de la copie.

## La vérification

- **`essais/installable_partout.py`, 39/39** (32 avant) : la page du parent sur un profil neuf,
  avant le jeu (pas de service worker, manifeste lu sans erreur, installable) ; puis, la copie prête,
  revue (servie par le serveur, installable, aucune adresse `/parent` dans la copie). Une première
  version du banc faisait partir la vérification sans réseau de la page du parent : elle échouait,
  comme la conception le veut (cette page reçoit ses fichiers du réseau) ; elle part de nouveau de la
  page des exercices.
- **Un essai neuf de l'appli** (`olympiade/test/serveur.test.js`) : la page du parent et celle des
  exercices nomment le même manifeste (sur `main`, la page du parent ne le nommait pas).
- **Les autres bancs** : `pre-version.py` 72/72, `installer.py` 22/22, `jouer_hors_ligne.py` 57/57,
  `revision_hors_ligne.py` 23/23, `mon-album.py` tout vrai, `serveur_intermittent.py` 15/15,
  `tableau_de_bord.py` tout vrai (il ouvre la page du parent).
- **`npm test` à la racine, vert** : 58, 841, 4 470 (159 fichiers).

## La question pour Jérôme, et sa réponse

**L'essai sur ton téléphone**, une fois en ligne : compte parent, sur ta page, sans ouvrir le jeu,
⋮ → « Installer l'application ». Puis l'icône : en ligne, ta page ; serveur éteint, le jeu.
— **Jérôme, le 20/12 au soir : « c'est bon, ça marche sur mon téléphone ».** Question close.

*(PR #100 fusionnée par Jérôme à 19 h 35 (`74b84a8`), puis, à sa demande, **en ligne le 20/12 vers
19 h 37** : l'image d'avant `avant-manifeste-page-parent`, les données d'avant dans
`/root/algebre-data-avant-manifeste-page-parent-2026-12-20-1936`, le retour vers `21bd4bc`. Le
serveur annonce `74b84a8` ; la branche est supprimée depuis : `2026-12-20-menage-des-branches.md`.)*
