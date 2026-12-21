# Mettre la séance commune en service

*Écrit par Claude Code le 20 décembre 2026, avec la branche `seance-commune` (le bilan :
`journal/2026-12-20-seance-commune.md`). C'est la suite des gestes que Jérôme fera, dans l'ordre.
**Rien de ceci n'a été exécuté** : Claude Code ne met rien en ligne sans l'accord de Jérôme, et ne
touche pas les comptes des enfants. (La version précédente de ce fichier, pour la pré-version V2,
est dans l'historique : `git show 73df1e7:MISE-EN-SERVICE.md`.)*

Les commandes se tapent **sur le serveur** (`ssh scw-zealous-molina`), telles quelles.

> **Fait le 20/12, vers 15 h 15**, à la demande de Jérôme (PR #95, `33e567e`) ; Lélio est en CE2.
> **Les branches suivantes** : `ce2-au-cm` (le CM1 et le CM2), en ligne le 20/12 vers 15 h 30 ;
> `course-aux-maths` (le nom), en ligne le 20/12 vers 15 h 40 ; `synchro-serveur-intermittent` (la
> sonde du serveur), en ligne le 20/12 vers 17 h 15 ; `installable-partout` (la copie, et donc
> l'installation, sur tout appareil), en ligne le 20/12 vers 18 h 15 ; `manifeste-page-parent`
> (installer depuis la page du parent), en ligne le 20/12 vers 19 h 37, essayée par Jérôme sur son
> téléphone. Pour une telle branche : les étapes 1, 2, 3
> et 5, telles quelles, en nommant l'image d'avant d'après la branche
> (`avant-manifeste-page-parent`) ; pas l'étape 4 ; le retour (étape 7) se fait vers le `main`
> d'avant (`e314020` pour `synchro-serveur-intermittent`, `e8df7d5` pour `installable-partout`,
> `21bd4bc` pour `manifeste-page-parent`). Après l'étape 5 :
> `curl -s https://algebre.etabl-ia.fr/api/etat` répond `{"enLigne":true,"version":{"date":…,"commit":…}}`,
> le commit étant celui du `main` mis en ligne. Pour `installable-partout`, l'essai se fait sur le
> téléphone, compte parent : « Jouer », attendre « Prêt à jouer sans réseau. » en bas de la liste
> des épisodes, puis ⋮ → « Installer l'application » (ou le bouton « Installer le jeu sur cet
> appareil »). Après un retour arrière, l'ancien jeu efface de lui-même, à la visite suivante,
> la copie d'un appareil non rattaché ou d'un parent (il désinscrit son service worker, comme avant).
> Pour `manifeste-page-parent`, l'essai se fait aussi sur le téléphone, compte parent : sur la page
> du parent, sans ouvrir le jeu, ⋮ → « Installer l'application ».

## 0. Où on en est

- **Ce qui est en ligne depuis le 20/12, vers 13 h** : `main` à `73df1e7`, la pré-version V2.
- **Les trois garçons ont été remis à zéro le 20/12, vers 13 h 20**, à la demande de Jérôme. Ce
  n'est pas à refaire.
- **Les classes sur le serveur** : `come 2nde`, `saul 4e`, `lelio CM2`. Lélio passe en CE2 à
  l'étape 4.
- **Ce que la séance commune ajoute** :
  - le même écran pour les trois, « Ta séance » : découvrir, s'entraîner, revoir ; puis « L'océan
    est à toi » ;
  - une découverte à leur hauteur ;
  - des exercices pour la 4e et pour le CE2 ;
  - l'appli connaît le CP, le CE1 et le CE2.
- **Avant tout** : la PR de `seance-commune` fusionnée dans `main`, sur GitHub.

## 1. Mettre de côté ce qui tourne

Les données, lisibles par root seul, et l'image du conteneur en service :

    copie=/root/algebre-data-avant-seance-commune-$(date +%F-%H%M)
    sudo cp -a /opt/algebre/data "$copie" && sudo chmod 700 "$copie" && echo "copie faite dans $copie"
    sudo docker tag algebre-algebre:latest algebre-algebre:avant-seance-commune

## 2. Le clone servi, puis le jeu, puis le conteneur (dans cet ordre)

Le jeu d'abord : le conteneur lit le jeu construit (`jeu-physique/dist/`, monté en lecture seule)
et vérifie, au démarrage, que la copie hors ligne s'accorde avec l'appli.

    cd /home/molina/APK_math_physique
    sudo -u molina git pull --ff-only origin main
    cd jeu-physique && sudo npm ci && sudo npm run build
    cd ../olympiade && sudo docker compose up -d --build

La dernière ligne du build doit dire `dist/sw.js : la copie hors ligne, 277 fichiers` (un nombre
voisin si `main` a bougé : le nombre n'importe pas, la phrase oui).

## 3. Vérifier que l'appli tourne

    sudo docker compose ps                                         # « healthy »
    sudo docker compose logs --tail 20 algebre | grep "Copie hors ligne"

La seconde ligne doit dire « Copie hors ligne : le jeu et l'appli s'accordent ».

## 4. Passer Lélio en CE2

Toujours dans `/home/molina/APK_math_physique/olympiade`. La première commande change sa classe ; la
seconde affiche les comptes, pour vérifier (`come 2nde`, `saul 4e`, `lelio CE2`) :

    sudo docker compose exec algebre node outils/compte.js classe lelio CE2
    sudo docker compose exec algebre node outils/compte.js lister

## 5. Sur chaque appareil : relancer le jeu une fois

**Fermer toutes les pages du jeu, puis le rouvrir** (depuis l'icône « Archipel » s'il est installé).
Un appareil où le jeu était ouvert garde l'ancienne version tant qu'une page est ouverte ; au
lancement suivant, il passe à la nouvelle.

## 6. Vérifier l'écran de chaque enfant

L'enfant se connecte. Il arrive sur **« Ta séance »** : trois étapes numérotées (1 Découvrir,
2 S'entraîner, 3 Revoir), la première en avant.

- **Côme (2nde)** :
  - « Découvrir » : par exemple « Le nombre qui ne finit pas » (maths) ou « Solide, liquide, gaz »
    (physique-chimie), selon le jour ;
  - « S'entraîner » : « Ma séance », sur les vecteurs.
- **Saul (4e)** :
  - « Découvrir » : par exemple « Le miroir du zéro », ou une première étape de physique-chimie ;
  - « S'entraîner » : « Ma séance », sur le calcul de 4e (puissances, calcul littéral et
    équations, Pythagore et proportions).
- **Lélio (CE2)** :
  - « Découvrir » : une étape des parcours de 6e, jamais au-dessus du cycle 3 ; par exemple « Le
    sondage de la cantine » ;
  - « S'entraîner » : « Ma séance — La course aux maths » (la même au CM1 et au CM2), avec un pavé
    de chiffres seuls.

Quand les trois étapes sont faites, ou quand rien n'est prévu, « L'océan est à toi » s'affiche sous
le titre, avec « Explorer l'océan ». Si « Découvrir » montre d'abord autre chose, il se corrige en un
instant, dès que la classe arrive du serveur.

Sur la page du parent, « Ma séance » montre un titre par programme commencé (« Les vecteurs », « Le
calcul de 4e », « La course aux maths »).

## 7. Revenir en arrière

Le retour se fait vers `73df1e7`, la version d'avant. Les trois blocs de commandes suivants sont
indépendants.

1. Le jeu d'avant :

       cd /home/molina/APK_math_physique && sudo -u molina git switch --detach 73df1e7
       cd jeu-physique && sudo npm ci && sudo npm run build

2. Le conteneur d'avant :

       cd ../olympiade && sudo docker tag algebre-algebre:avant-seance-commune algebre-algebre:latest && sudo docker compose up -d --no-build

3. Les données d'avant, seulement si elles sont en cause (`$copie` vient de l'étape 1, dans la
   même fenêtre). Sinon, prendre son nom avec `sudo ls /root`.

       sudo docker compose stop && sudo rsync -a --delete "$copie"/ /opt/algebre/data/ && sudo docker compose start

L'appli d'avant ne connaît pas le CE2 : après un retour, repasser Lélio en CM2
(`sudo docker compose exec algebre node outils/compte.js classe lelio CM2`).
