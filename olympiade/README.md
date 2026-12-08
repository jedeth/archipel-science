# Algèbre — exerciseur de calcul algébrique

Développer, factoriser, sans jamais rien perdre. Pour un élève de 2nde, sur téléphone.
Depuis les tranches 8 et 9, les cinq gestes de la chute libre (isoler, manier un carré, prendre une racine, lire une loi affine, convertir des unités) s'entraînent dans l'onglet Gestes.
Depuis la tranche 10, l'onglet Physique propose des exercices de chute libre en étapes (lire le modèle, puis faire le geste), avec la fiche du modèle.

## Lancer les tests

    npm test

## Chemin de lecture conseillé

1. `client/js/hasard.js` — le générateur aléatoire à graine
2. `client/js/moteur.js` — les polynômes et leur affichage
3. `client/js/gabarits.js` — les exercices et leurs erreurs connues
   — puis `client/donnees/gestes.js` (le registre des gestes : une donnée) et
   `client/js/graphe.js` (sa lecture, et la réunion des gabarits de toutes les familles)
4. `client/js/natures.js` — les natures de réponse (polynôme, forme, solutions, forme canonique ;
   et, pour la physique, une variable isolée ou un nombre, qui se jugent elles-mêmes)
   — puis `client/js/formules.js` (racines et fractions dessinées en HTML/CSS, nombres à la
   française), `client/js/graphes.js` (tableaux de valeurs et graphes SVG, en pur) et
   `client/js/gabarits-physique.js` (les gabarits des cinq gestes de physique, nus et
   habillés, même moule que l'algèbre)
5. `client/js/erreurs.js` — le diagnostic
   — puis `client/js/migration.js` (la progression d'hier lue par l'application
   d'aujourd'hui : version 2), que l'engin et le stockage utilisent
6. `client/js/adaptatif.js` — qui choisit l'exercice suivant
7. `client/js/stockage.js` — où va la progression
8. `client/js/distracteurs.js` — les réponses fausses candidates (table d'erreurs et formes voisines)
9. `client/js/trous.js`, `client/js/tuiles.js`, `client/js/chasse.js` — les trois modes de saisie
10. `client/js/creature.js` — le dragon : ses stades et son dessin
11. `client/js/saisie.js` — ce que les deux écrans de jeu partagent (consignes, saisie, retour)
12. `client/js/defi.js` — le mode défi : règles, scène du monstre, cycle
13. `client/js/physique.js` — un exercice de physique en étapes : tiré, rejouable, jugé, déroulé
   — puis `client/js/asteroides.js` (la partie bonus : ses règles, puis sa scène)
   et `client/donnees/chute_libre.js` (le modèle : fiche, situations, exercices, en données),
   `client/js/fiche.js` (la fiche en HTML), `client/js/routage.js` (le détour par l'atelier et le
   retour, en machine à états) et `client/js/ecran-physique.js` (l'onglet Physique à l'écran)
14. `client/js/suivi.js` — le calcul du suivi (page parent)
15. `client/js/devoirs.js` — l'avancement d'un devoir
16. `client/js/interface.js` — la page de jeu
17. `client/js/parent.js` — la page parent
18. `outils/securite.js` — le second facteur : TOTP, codes, signature du cookie d'appareil
19. `serveur.js` — ce que fait le serveur (presque rien)

## Arborescence

- `client/` — tout le jeu, servi tel quel : `index.html`, `connexion.html`, `style.css`, `js/` (un module par couche : hasard, moteur, gabarits, graphe, natures, formules, graphes, gabarits-physique, erreurs, distracteurs, trous, tuiles, chasse, adaptatif, migration, creature, saisie, defi, physique, routage, fiche, ecran-physique, suivi, devoirs, stockage, porte, interface, parent) et `donnees/` (les données pédagogiques, en modules qui n'exportent qu'un objet : `gestes.js`, le registre des gestes ; `chute_libre.js`, le modèle de la chute libre)
- `prive/parent.html` — la page parent, hors du dossier servi : seul le rôle `parent` la reçoit
- `serveur.js` — connexion, gardes (session et rôle), progression, devoirs, réinitialisation
- `outils/` — `compte.js` (comptes, second facteur), `securite.js` (TOTP, codes, signatures), `sauvegarde.sh` (copies de `data/`)
- `data/` — `comptes.json` et `appareils.json` (hors git), `progression/<compte>.json` et `devoirs/<compte>.json`, `avant-remise-a-neuf/` (hors git : les progressions gardées par une remise à neuf)
- `test/` — un fichier par module, `npm test` ; `test/fixtures/` : deux progressions réelles anonymisées, pour la migration
- `docs/` — le brief, les conceptions, les plans, et
  `documentation-plateforme.md` : où on en est, tranche par tranche

## Installer sur le serveur

1. Créer l'enregistrement DNS `algebre.etabl-ia.fr` vers le serveur.
2. Dans ce dossier (`olympiade/`) : `cp .env.example .env`, puis remplir `SESSION_SECRET` et
   `OLYMPIADE_DATA`, le dossier où vivent les données (voir les commentaires du fichier).
3. `docker compose up -d --build`, toujours depuis ce dossier. L'image se fabrique à partir de
   la racine du dépôt, parce qu'elle contient aussi `../commun/` : voir `../UN-SEUL-DEPOT.md`.
4. Créer les comptes : un par enfant (rôle `eleve`) et un pour le parent :
   `docker compose exec algebre node outils/compte.js creer come eleve`
   `docker compose exec algebre node outils/compte.js creer saul eleve`
   `docker compose exec algebre node outils/compte.js creer lelio eleve`
   `docker compose exec algebre node outils/compte.js creer jerome parent`
   Le mot de passe est demandé deux fois, sans écho. Sans terminal (script,
   Claude Code), on peut le passer par un tube, une ligne par saisie :
   `printf 'mdp\nmdp\n' | docker compose exec -T algebre node outils/compte.js creer <identifiant> eleve`
5. Ouvrir https://algebre.etabl-ia.fr et se connecter.

La session dure une heure sans activité, puis la page de connexion revient
d'elle-même ; l'en-tête montre le compte connecté et « Se déconnecter ».
Depuis le 08/12/2026, le serveur le vérifie lui-même à chaque requête (âge de la
session, compte, appareil) : un cookie copié ne vaut pas plus d'une heure après son
dernier usage, et retirer un appareil ou supprimer un compte coupe sa session.
**Changer un mot de passe, en revanche, ne coupe rien** : pour fermer un accès tout de
suite, retirer l'appareil (page du parent, ou `compte.js revoquer`). `compte.js` n'a pas de
commande pour supprimer un compte : cela se fait à la main dans `data/comptes.json`.

**Le jeu de sciences** (tranches 16 et 17) : le dossier voisin, `../jeu-physique/`
(une carte d'îles : le ressort, la mesure, la vague, l'eau, le laboratoire, les parenthèses ;
en Svelte).
L'appli sert son dossier assemblé `dist/` sous `/jeu-physique/`, derrière sa connexion ;
l'onglet « Jeu de sciences », montré à toutes les classes, l'ouvre dans sa propre page. `docker-compose.yml` relie le projet du jeu en lecture seule
(`JEU_PHYSIQUE_PROJET`, par défaut le dossier voisin) : pour mettre le jeu à jour,
relancer `npm run build` dans `../jeu-physique/`, sans reconstruire l'appli.

Le compte parent peut voir l'écran d'un enfant : « Voir l'écran de come » sur
sa page ouvre l'Archipel-science comme l'enfant le voit (`/jeu-physique/?retour=/apercu/come/`, depuis le 07/12/2026), puis « ← Exercices » mène à `/exercices?apercu=come`, la page des exercices avec la progression de l'enfant
et un bandeau jaune. On peut tout essayer : rien n'est enregistré, ni sur le
serveur ni dans le navigateur, et la progression de l'enfant ne bouge pas.

Le compte parent arrive sur `/parent` : un onglet par enfant, le suivi
(taux par compétence, erreurs par type, temps médian, courbe de maîtrise,
sessions, records), les devoirs et la réinitialisation. Un devoir est un
quota d'exercices dans un périmètre (niveaux, et au besoin compétences)
avant une date ; l'enfant le voit en haut de l'écran Jouer et peut le
travailler, son avancement se calcule depuis son historique.

Sept niveaux, du niveau 1 au bonus (forme canonique), ce dernier ouvert par
les niveaux 4 et 5. Dans Réglages → Mode de saisie, on peut forcer un mode
(trous, tuiles, chasse l'erreur) sur l'appareil ; un gabarit qui n'admet pas
le mode forcé reçoit le mode admis le plus proche. « L'engin choisit » lui
rend la main.

**Plus de verrou en algèbre** (tranche 18). Les niveaux ne règlent plus que le mélange de
l'onglet Jouer. L'onglet Gestes laisse s'entraîner sur toute compétence, même d'un niveau
pas encore ouvert ; l'onglet Carte dit « plus loin sur le sentier », plus « verrouillé ».
Une compétence maîtrisée une fois est notée dans le champ `validees` de la progression
(son code, la date) : elle reste « dorée » quoi qu'il arrive ensuite, réinitialisation
comprise. Quand deux copies de la progression se rencontrent (cet appareil et le serveur,
un conflit entre deux onglets, un fichier importé), leurs étapes dorées sont mises en
commun (`reunirValidees`) : aucune ne se perd.

**La porte de la carte** (`client/js/porte.js`). L'adresse
`/exercices?geste=DIST&retour=/jeu-physique/%23carte` ouvre une série sur cette seule compétence,
avec un bandeau « Étape de la carte » et un bouton « Revenir à la carte ». Le bouton
attend la fin de la sauvegarde avant de partir. L'adresse de retour n'est gardée que si
elle reste sous `/jeu-physique/`, sur ce site ; sinon la série s'ouvre sans retour. Un
geste inconnu donne l'écran ordinaire. En aperçu du parent, la porte ne fait rien. Dès
qu'on quitte l'étape, l'adresse oublie la porte : recharger la page ne la rouvre pas. C'est
par là qu'entre l'île « Les parenthèses » du jeu de sciences (livraison 2, en ligne depuis
le 28/11) : sur la fiche d'une de ses onze étapes, le bouton « Jouer » ou « Rejouer » ouvre
cette adresse.

**La note du jeu** (`client/js/note-du-jeu.js`). Pour dorer les étapes de l'île, le jeu lit
`validees` dans la progression du compte, puis en garde une note dans le navigateur (clé
`jeu-physique:hote:v1`). Cette note ne dit pas à qui elle est. Sur un appareil partagé,
l'appli l'efface donc à chaque connexion (`client/connexion.html`) et à chaque
déconnexion, élève ou parent. Rien ne se perd : ce n'est qu'une copie, le jeu relit le
compte dès que sa carte s'affiche. Le parcours du jeu et les cartes du Chimiodex, eux,
restent sur l'appareil et ne sont jamais touchés.

**Une page, un compte** (`client/js/compte-de-la-page.js`). Sur un appareil partagé, l'écran
d'un enfant peut rester affiché alors qu'un autre s'est connecté : deux onglets, ou la
« page précédente » du navigateur. Cet écran enregistrait alors dans le compte de l'autre.
Deux gardes l'empêchent. Chaque enregistrement annonce son compte (en-tête
`X-Progression-Compte`, obligatoire depuis le 08/12/2026 : 400 sans lui) et le serveur
refuse celui qui n'est pas le compte connecté
(403, `autre-compte`) sans rien écrire. Et la page, dès qu'on y revient, demande au serveur
qui est connecté : si ce n'est plus son compte, elle se recharge. La dernière réponse
donnée sur l'écran périmé reste sur l'appareil, sous la clé de son propre compte.

L'onglet **Problèmes** (l'ancien onglet Physique, tranche 15) liste les modèles de la
classe de l'élève : la chute libre (2nde) et **Pythagore** (4e : l'hypoténuse, un côté
de l'angle droit, la réciproque, un problème à deux triangles, rédigés en étapes comme
une copie, `client/donnees/pythagore.js`, `client/js/problemes-pythagore.js`).
La chute libre propose une session de quatre exercices
(temps de chute, vitesse à l'arrivée, hauteur, vitesse après une durée puis
en km/h), chacun en étapes : quelle loi, quelle grandeur, isoler, calculer,
quelle unité. La fiche du modèle s'ouvre d'office la première fois, à
l'endroit utile après une erreur de lecture, et à la demande. Les étapes de
geste comptent dans la maîtrise des gestes, comme l'atelier. Une étape de geste
ratée sur un geste pas encore maîtrisé propose un détour : quelques items à
l'atelier de ce geste (retour après trois réussites d'affilée dont une avec des
grandeurs physiques, ou après huit items quand même), puis la même étape, avec
les mêmes valeurs. Un détour survit à la fermeture de l'application : un
bandeau « Reprendre » l'attend sur Jouer. Les textes, les
situations et les options vivent dans `client/donnees/chute_libre.js`, à
modifier comme un JSON.

Le dragon évolue avec les compétences maîtrisées et ne régresse jamais ;
son nom se change dans les réglages. Le défi (un monstre qui avance, un
record par niveau) se lance depuis la Carte sur un niveau dont toutes les
compétences sont maîtrisées ; ses réglages sont dans `CONFIG` (`DEFI_*`).

Depuis la tranche 13, une **partie bonus** : à 15 réponses justes d'affilée (puis 30,
45…), l'écran propose une pluie d'astéroïdes. Un développement s'affiche avec sa
réponse à trous ; chaque astéroïde porte un morceau (« 6x », « −15 ») ; on touche le
bon pour chaque trou, dans l'ordre. Les pièges sont tirés des erreurs connues et
nommés quand on les touche. Arcade : la vitesse monte, trois pièges finissent la
partie, seul un record monte (`client/js/asteroides.js`, réglages `BONUS_SERIE` et
`ASTEROIDES_*` dans `CONFIG`). Elle ne compte pas dans la maîtrise. On peut aussi la
lancer à la demande, dans les Réglages. Après deux exercices résolus dans une partie,
un **vaisseau** arrive (tranche 14) : on le fait glisser en bas du ciel (ou avec les
flèches) et on tire (bouton « Feu », toucher le ciel, barre d'espace) sur le bon morceau.

Depuis la tranche 12, une troisième famille de gestes, la **géométrie** (pour la 4e) :
les carrés et racines carrées ; avec le théorème de Pythagore, l'hypoténuse, un côté
de l'angle droit (des entiers d'abord, des longueurs à arrondir au dixième après
quatre réussites) et la réciproque ; sur une figure codée dessinée en SVG (`client/js/figures.js`,
`client/js/gabarits-geometrie.js`). Elle s'entraîne dans l'onglet Gestes.

Chaque élève peut avoir une **classe** : elle décide des modèles physiques montrés
(la chute libre est de 2nde ; l'onglet Physique disparaît pour un élève de 4e) :
`docker compose exec algebre node outils/compte.js classe saul 4e` (« aucune » l'enlève).

Mot de passe oublié : `docker compose exec algebre node outils/compte.js mot-de-passe <identifiant>`.

### Remettre un compte à neuf

Le compte `test` sert aux essais de Jérôme, pour ne pas salir les comptes des
enfants. Après un essai, une commande le fait repartir de zéro :

    docker compose exec algebre node outils/compte.js remettre-a-neuf test

Elle dit ce qu'elle va faire, puis demande de retaper l'identifiant. Une autre
réponse arrête tout : rien n'est touché.

| Repart de zéro | Ne bouge pas |
|---|---|
| les exercices et les niveaux | le mot de passe |
| les étapes dorées | les appareils de confiance |
| le compagnon, les défis, le nom donné à l'appli | les devoirs |
| le parcours du jeu de sciences (étapes, cartes) | tous les autres comptes |

Comment ça tient, alors que chaque appareil garde sa copie :

- la progression neuve porte la date de la remise à neuf, dans le champ
  `neuveDepuis`. Une page qui a gardé une copie d'avant ne la fait plus gagner,
  et n'en reprend pas les étapes dorées (`neuveDepuis` et `reunirValidees` dans
  `client/js/adaptatif.js`, `charger()` dans `client/js/stockage.js`). Un compte
  sans ce champ, c'est-à-dire tous ceux des enfants, se comporte comme avant ;
- le journal du jeu n'est pas vidé : la commande y ajoute un fait « parcours
  effacé », le même que le bouton « Tout effacer » du jeu. Chaque appareil le
  lit à son prochain dépôt et repart de zéro lui aussi ;
- l'ancienne progression est gardée dans `data/avant-remise-a-neuf/`, au cas où
  l'on se serait trompé de compte. Aucune commande ne la remet en place : c'est
  un geste à la main. Se déconnecter sur les appareils qui ont vu la remise à
  neuf (la déconnexion efface leur copie), puis recopier ce fichier sur
  `data/progression/<compte>.json`. Le parcours du jeu se rattrape moins bien :
  les faits sont toujours dans le journal, mais un appareil qui a déjà lu
  l'effacement a remis son laboratoire à zéro.

Trois limites. Un compte de parent est refusé. Un appareil qui a répondu « Non »
à « Cet appareil est-il à toi ? » ne dépose pas son journal : il ne reçoit pas
l'effacement, il faut y faire « Tout effacer » dans le jeu. Et la date vient de
l'horloge du serveur, celles des étapes de l'horloge de l'appareil : un appareil
dont l'heure est fausse de plusieurs minutes peut perdre une étape validée juste
après la remise à neuf.

## Le second facteur : appareils de confiance

Un mot de passe ne suffit pas depuis un appareil que le serveur ne connaît
pas. La première fois sur un téléphone ou un ordinateur, un code est demandé
après le mot de passe ; l'appareil est ensuite connu (cookie signé, sans
expiration) et le mot de passe suffit.

- **Un enfant** tape un code à six chiffres que le parent génère sur sa page,
  section « Appareils » (dix minutes, une seule fois, cinq essais).
- **Le parent** tape le code de son application d'authentification (TOTP :
  Google Authenticator, Aegis, FreeOTP…) ou un code de secours. À activer
  **après** la reconstruction qui met cette version en service (la commande
  vit dans l'image), puis à chaque téléphone perdu (tout est remplacé) :
  `docker compose exec algebre node outils/compte.js totp jerome`
  La clé s'affiche en groupes de quatre, à taper dans l'application, avec huit
  codes de secours à ranger. Tant que ce n'est pas fait, le parent entre avec
  le mot de passe seul et sa page le lui rappelle en rouge.
- La page parent liste les appareils de chaque compte et sait les retirer.
  En ligne de commande : `compte.js appareils [identifiant]`,
  `compte.js revoquer <id-court|tout> [identifiant]`, et `compte.js code <eleve>`
  pour un code sans passer par la page. `data/appareils.json` (hors git) garde
  les appareils et les hachages des codes vivants. Retirer un appareil coupe
  aussi la session ouverte dessus, à la requête suivante (08/12/2026).
- **La limite d'essais** (08/12/2026) : dix échecs (mot de passe ou code) en un
  quart d'heure depuis une même adresse, et cette adresse attend la fin du quart
  d'heure (« Trop d'essais depuis cette connexion »). Une connexion réussie efface
  les échecs de SON compte, pas ceux visant les autres : se connecter au sien entre
  deux salves ne permet pas d'essayer sans fin le mot de passe d'un frère. Toute la
  box est bloquée ensemble, parent compris (règle gardée le 08/12, malgré ce défaut,
  pour fermer cette porte-là). Le compteur vit en mémoire : redémarrer le conteneur
  l'efface, ce qui débloque aussi une famille qui se serait enfermée dehors.

## Sauvegarder

`outils/sauvegarde.sh` copie les données dans `sauvegardes/<date>/` et garde trente jours ; ligne de cron proposée dans le script.
Si les données ne sont pas dans `data/` (c'est le cas sur le serveur), lui donner leur dossier, et celui des copies :
`DATA=/opt/algebre/data SAUVEGARDES=/root/sauvegardes-olympiade outils/sauvegarde.sh`.
Il refuse de copier un dossier sans `comptes.json`, plutôt que d'annoncer une sauvegarde vide, et il ne retire
jamais que des dossiers au nom de date. Ses essais : `test/sauvegarde.test.js`.

## Lancer en local

    SESSION_SECRET=dev node serveur.js

puis http://localhost:3000/connexion, après avoir créé un compte avec `node outils/compte.js creer …`.
