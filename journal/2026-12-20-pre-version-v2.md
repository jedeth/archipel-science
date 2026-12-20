# La pré-version V2 pour le test des garçons

*20 décembre 2026. Branche `pre-version-v2`, partie de `main` à `b8f6875`, mis en ligne le matin même.
Brief : `PROCHAINE-TRANCHE.md` du 20/12, écrit par claude.ai (Côme en 2nde, Saul en 4e, Lélio en CM2).
Construite **sur le serveur**, par décision de Jérôme pour cette tranche. Pas en ligne, et aucun compte
des enfants n'a été touché.*

## Ce que Jérôme a décidé

- **Où construire** : ici, sur le serveur (une exception au travail sur le PC, pour cette tranche).
- **La partie C** : oui, la case « Repartir de zéro » sur la page du parent.
- **A5** : la lanterne reste éteinte pour ce premier test. Une révision réussie n'allume rien ;
  `pre-version.py` le vérifie. La question reste ouverte pour après le test.

## Partie A : H2, l'icône et l'installation

- **Les images.** `jeu-physique/outils/icone/tirer_les_png.py` dessine les PNG dans Chromium,
  depuis les deux SVG de l'icône B, et les range dans `public/icones/` :
  - 32, 192 et 512, tirées d'`icone-b.svg`, transparentes hors du cadre ;
  - la découpable 192 et 512 (`maskable`) et l'apple-touch 180, tirées d'`icone-b-decoupable.svg`,
    opaques ;
  - une copie du SVG pour les onglets.
  Les PNG sont gardés dans git : le build n'a pas besoin de Chromium.
- **Le manifeste**, `public/manifest.webmanifest` :
  - « Archipel science », et « Archipel » sous l'icône ;
  - `id`, `start_url` et `scope` à `/` : l'appli entière, comme la portée du service worker.
    L'icône ouvre `/`, qui mène l'enfant au jeu ;
  - `standalone` ;
  - le fond et le thème `#f7f5ef`, la couleur `--fond` du jeu.
  `src/hors-ligne/manifeste.test.js` (5 essais) relit tout cela, et lit dans chaque PNG sa taille
  exacte et s'il est opaque.
- **Les liens** : dans `jeu-physique/index.html` et `olympiade/client/index.html` (le manifeste,
  l'icône SVG et 32, l'apple-touch, `theme-color`). Le titre de l'onglet du jeu devient « Archipel
  science ». Le grand titre de l'accueil du monde dit encore « Jeu de physique » (question 3).
- **L'appli sert le manifeste et les icônes sans connexion** (`serveur.js`) : le navigateur les
  demande sans cookie. Le reste du jeu reste derrière la garde ; deux essais le vérifient dans
  `serveur.test.js`, et `docs/routes.md` le dit.
- **La copie hors ligne** les prend d'elle-même : `fabriquer.mjs` y met tout `dist/`. Elle passe
  de 268 à 277 fichiers : les 8 de H2, et `js/repartir-de-zero.js` de la partie C.
- **Le bouton « Installer le jeu sur cet appareil »**, dans « Le monde » (l'accueil d'avant),
  sous « Prêt à jouer sans réseau. ». Il n'est pas sur « Aujourd'hui », qui garde ses trois blocs
  (question 2). Il ne paraît que sur un appareil rattaché, dont la copie est prête, quand le
  navigateur offre l'installation et que le jeu n'est pas déjà ouvert en application
  (`proposerDInstaller`, `regles.js`, 4 essais). Une fois installé, le jeu demande au navigateur de
  garder sa copie (`navigator.storage.persist`). Safari n'offre pas d'installer par un bouton :
  `MISE-EN-SERVICE.md` dit le geste.
- **Le banc `essais/installer.py`** (22 vérifications) :
  - le manifeste et les icônes sans connexion, le reste gardé ;
  - Chrome lit le manifeste sans aucune erreur d'installabilité, et a offert l'installation de
    lui-même ;
  - le bouton, puis la phrase de l'installation ;
  - sans réseau, le manifeste et les icônes viennent de la copie.
  Deux photos dans `essais/captures/` : `installer-bouton.png`, et `installer-ecran-d-accueil.png`
  (un écran d'accueil simulé, avec les découpes d'Android et la zone sûre). **Pas de vrai téléphone
  ici** : la photo sur un Android reste à faire par Jérôme.

## Partie B : le filet de la remise à zéro, et un vrai défaut

`jeu-physique/src/lib/remise-a-zero.test.js` (5 essais) charge les vrais modules du jeu et la vraie
`remettreANeuf` de `compte.js`. Le décor : Côme a traversé six étapes de 2nde, gagné deux cartes du
labo, révisé une carte. Après la remise à neuf :
- son appareil de tous les jours repart de zéro : la première découverte, l'album à 0, la boîte
  vide ; le carnet, le Chimiodex et l'atelier sont réalignés, et rien n'est re-poussé ;
- un **vieux téléphone** ne fait rien revenir. Son journal est vide, mais son ancien carnet et son
  Chimiodex sont pleins ;
- ce qu'il joue ensuite compte de nouveau ;
- les clés de l'écran survivent sans rien faire revenir.

**Le défaut** (l'essai du vieux téléphone échouait d'abord). Le brief l'assurait : « même les vieux
téléphones repartent de zéro, sans re-pousser ». C'était faux. Un appareil au journal vide fait sa
**reprise** : il tire des faits de sa mémoire d'avant le journal (le carnet, le Chimiodex), **datés
du jour**. Ces faits tombaient donc *après* l'effacement : les six étapes revenaient et repartaient
au serveur.
- **La correction** : `depuisLeDernierEffacement` (`commun/journal.js`) ignore une reprise qui
  suit le dernier effacement. Ces souvenirs sont forcément d'avant. `leLaboRepart` (`depot.js`)
  suit la même règle, sans quoi le Chimiodex revenait.
- **L'effet** : partout (le jeu, la page du parent, le tableau de bord), une reprise après un
  effacement ne compte plus. Sans effacement, rien ne change. Un essai de plus dans
  `commun/journal.test.js`.
- **Le cas limite accepté** : un appareil qui perdrait son journal *après* une remise, en gardant
  un carnet rempli depuis, ne reprendrait pas ces étapes. Elles sont déjà au serveur s'il a
  synchronisé.

**Les clés de l'interface, une à une** (la question du brief) :
- `jeu-physique:aujourd-hui:v1` ne garde que `{ jour, discipline }`. Le même jour, la discipline
  reste (l'essai le montre : la physique-chimie, sa première étape). Ni carte ni révision.
- `jeu-physique:accueil` (le choix de l'accueil) survit, sans effet.
- `chimiodex:v1` et `atelier-formules:v1` sont réalignés par `accorderLeLaboratoire` : sans carte
  gagnée depuis l'effacement, retour aux cartes de départ et au rang 0.
- `jeu-physique:parcours:v1` (le carnet) a ses étapes réalignées, mais **son `dernier` survit**
  (`avecCesTraverses` ne touche qu'aux étapes). C'est un pointeur d'écran, ni carte ni révision.
  Pour Lélio, qui n'a pas de parcours, « Aujourd'hui » reprendra pourtant la suite de la carte
  depuis sa dernière île, et la carte s'y ouvrira (question 1).
- Les progressions de l'appli des exercices suivent `neuveDepuis`, déjà essayé côté appli. Les
  autres clés du carnet du navigateur n'ont pas été passées une à une.

## Partie C : « Repartir de zéro » sur la page du parent

- **Une seule fonction** : l'écriture de la commande `remettre-a-neuf` sort de `principal()` et
  devient `ecrireLaRemiseANeuf` (`outils/compte.js`). Elle relit les fichiers, appelle
  `remettreANeuf`, puis écrit dans l'ordre :
  1. la copie de l'ancienne progression dans `data/avant-remise-a-neuf/` ;
  2. le fait « parcours effacé » au bout du journal ;
  3. la progression neuve.
  La commande et la route s'en servent toutes les deux.
- **La route** `POST /api/parent/remettre-a-neuf/:eleve`, réservée au parent. Le corps porte
  `confirmation`, le nom de l'enfant retapé : 400 sinon, et 409 si le journal est plein, sans rien
  écrire.
- **La règle de confirmation** (`client/js/repartir-de-zero.js`) est lue par la page et par le
  serveur. Les majuscules, les accents et les espaces autour ne comptent pas : « Côme » redit
  `come`. Le même fichier porte les deux listes, ce qui repart et ce qui reste ; la commande les
  lit aussi. Elles disent maintenant une chose que la commande taisait : **les deux réglages de la
  page du parent** (l'en-tête des cartes, les étapes en préparation) sont dans la progression, et
  repartent eux aussi.
- **La case** : dans « Tout le détail », sous « Réinitialiser ». Elle dit ce qui part et ce qui
  reste ; le bouton rouge reste éteint tant que le nom n'est pas retapé. Après la remise, la page se
  relit et dit que les appareils repartiront à leur prochaine ouverture avec le réseau.
- **Essais** : `olympiade/test/repartir-de-zero.test.js` (4). Il essaie :
  - la règle de confirmation ;
  - le refus sans le bon nom ;
  - le refus à un élève, à un inconnu, au parent lui-même, et sans session ;
  - la remise entière, et les autres comptes qui ne bougent pas.
  Les essais de la commande passent sans changement.

## Partie D : l'essai de fumée, et un second défaut

`jeu-physique/essais/pre-version.py` (46 vérifications) tourne sur le vrai serveur de l'appli
(`serveur_hors_ligne.mjs`). Ce serveur a désormais une élève de CM2, noe, pour jouer Lélio. Le banc
joue les étapes suivantes :
1. zoe, en 2nde (comme Côme), rattache son appareil : la copie est prête.
2. « Aujourd'hui » propose la première étape de 2nde, et « Commencer » l'ouvre. Ce qui est attendu
   est calculé par le jeu lui-même, sous Node.
3. « Ma séance » s'ouvre, et une réponse arrive au serveur.
4. La carte est gagnée et paraît dans « Mon album ».
5. Le lendemain, réglé par l'horloge de Playwright : « Revoir », « Je savais », puis l'autre
   discipline.
6. Une étape est traversée sans réseau, puis part au retour (H3).
7. Le parent fait « Repartir de zéro ». L'appareil de zoe repart de zéro : la même première
   découverte, rien à revoir, l'album vide, rien redéposé.
8. leo (4e) et noe (CM2) ont leur première découverte, et « S'entraîner » les mène aux séries.
   Aucune étape de première ne paraît dans la liste, pour aucun des trois.

**Le défaut** (le premier passage du banc). « Aujourd'hui » composait la journée **une seule
fois**, à l'ouverture. C'était **avant** la première synchronisation, alors que la classe de
l'enfant n'arrive qu'avec elle. Un élève de 2nde recevait donc la journée d'un enfant sans classe :
la suite de la carte, « Le lustre de Pise ». Il la gardait jusqu'à sa visite suivante, et
« Commencer » ouvrait cette étape-là. Un effacement reçu du serveur ne se voyait pas non plus avant
la visite suivante. **C'est en ligne depuis ce matin** (V2-C est dans `b8f6875`) : Saul le
verrait aujourd'hui.
- **La correction** (`Aujourd-hui.svelte`) : la journée est un `$derived` de la classe, des
  étapes, du journal et des comptes. L'heure et la veille sont lues une fois : le même jour, la
  discipline ne change pas.
- **La vérification** : aucun essai ne monte de composant Svelte dans ce dépôt, c'est donc le banc
  qui l'essaie. Il ouvre l'écran une fois et attend qu'il se recompose seul.

**Aussi** :
- un essai neuf dans `aujourdhui.test.js` : 2nde et 4e lisent un parcours montré, le CM2 n'en a
  pas ; sur quarante jours, aucune étape cachée n'est proposée ;
- **Côme n'a pas de classe sur le serveur** (`lister` : `saul 4e`, `lelio CM2`, `come` sans
  rien). C'est l'étape 4 de `MISE-EN-SERVICE.md`. Claude Code ne l'a pas posée : c'est le compte
  d'un enfant.

Ce que le banc ne fait pas :
- il ne joue pas une étape en entier : il saute au moment de la carte (`#racine5-carte`), et
  `jouer_moule.py` joue les étapes ;
- il n'essaie pas la page des exercices : `jouer_hors_ligne.py` le fait.

## Partie E : `MISE-EN-SERVICE.md`

Les gestes de Jérôme, dans l'ordre, chacun avec des commandes complètes :
1. mettre de côté les données et l'image ;
2. le clone servi, le build du jeu, puis le conteneur ;
3. vérifier ;
4. donner sa classe à Côme ;
5. remettre chaque enfant à zéro (la case ou la commande) ;
6. installer sur chaque appareil (Android, PC, iPhone), puis relancer une fois ;
7. vérifier la page vierge ;
8. revenir en arrière.
Sur le brief, quatre corrections :
- le retour se fait vers `b8f6875`, qui a déjà la route A : pas de `hors-ligne:arret` ;
- un effacement reçu par un appareil n'est pas défait par les données d'avant ;
- un appareil « Non » doit faire « Tout effacer » lui-même ;
- la classe de Côme.

## Ce que le brief disait, et qui ne tenait pas

1. « Même les vieux téléphones… sans re-pousser » : faux avant la correction de la partie B.
2. « Rien n'était en ligne » : H1 et H3 le sont depuis le 20/12 au matin.
3. « Leur classe pointe sur un parcours en service » : vrai pour la 2nde et la 4e. Le CM2 n'a pas
   de parcours : « Aujourd'hui » suit la suite de la carte. C'est prévu (`aujourdhui.test.js`,
   « une classe sans parcours (le primaire) »), et sans étape cachée.
4. « L'APK (route Capacitor, abandonnée) » : le journal disait « L'APK, plus tard ». La question
   reste dans l'index.

## Les essais

- `npm test` à la racine (Node 24.12, comme la CI) : commun 58, olympiade 835, jeu 4 298, tout vert.
  Les essais de l'appli passent aussi sous Node 20, celui du conteneur.
- Les bancs Playwright sur le serveur, après le dernier build :
  - `pre-version.py` 46/46 et `installer.py` 22/22 ;
  - `jouer_hors_ligne.py` 57/57, `revision_hors_ligne.py` 23/23, `mon-album.py` 20/20 et
    `revision.py` 66/66.
- **Trois bancs réparés au passage**, sans que le jeu soit en cause :
  - `jouer_hors_ligne.py` et `pre-version.py` : une touche du pavé pressée dans la même
    milliseconde que le clic sur une case écrivait dans la case d'avant. Selon l'exercice tiré,
    « Valider » restait éteint. Une sonde l'a montré : jamais avec 300 ms entre les deux, un temps
    qu'aucun doigt ne bat ;
  - `jouer_hors_ligne.py`, étape R3 : il attendait le bouton « Ma séance… » des portes, alors
    qu'un enfant arrive sur « Aujourd'hui » depuis le 18/12 (« Lancer ma séance ») ;
  - `revision_hors_ligne.py` : la ligne « Révisions » de la page du parent est dans « Tout le
    détail », replié depuis le 19/12. Le banc lisait un texte caché, donc vide ; il ouvre le pli.
- **Une leçon** : un fichier de l'appli changé après le build fait échouer l'installation de la
  copie, car son empreinte ne s'accorde plus (273 fichiers sur 277). C'est la règle connue : appli
  changée, build du jeu d'abord.

## Questions ouvertes

1. **`dernier` après une remise à zéro** : faut-il le remettre à `null`, pour que Lélio reparte
   du début de la carte ? Aujourd'hui, il reprend à sa dernière île. Ce serait une ligne dans
   l'accord du carnet, quand le journal dit un effacement.
2. **Le bouton « Installer »** : seulement dans « Le monde », ou aussi sur « Aujourd'hui » ?
3. **Le grand titre de l'accueil du monde**, « Jeu de physique » : devient-il « Archipel science »,
   comme l'onglet et l'icône ?
4. **A5**, après le test : une révision réussie allume-t-elle la lanterne ?
5. **Lélio, sans parcours de CM2** : est-ce bien voulu, la suite de la carte pour le primaire ?
6. **La photo sur un vrai Android** (l'icône découpée, l'écran de lancement), à faire par Jérôme.
