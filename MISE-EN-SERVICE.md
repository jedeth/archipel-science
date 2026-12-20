# Mettre la pré-version V2 en service, pour le test des garçons

*Écrit par Claude Code le 20 décembre 2026, avec la branche `pre-version-v2` (`PROCHAINE-TRANCHE.md`
du 20/12, partie E ; le bilan : `journal/2026-12-20-pre-version-v2.md`). C'est la suite des gestes
que Jérôme fera, dans l'ordre. **Rien de ceci n'a été exécuté** : Claude Code ne met rien en ligne
sans l'accord de Jérôme, et ne touche pas les comptes des enfants.*

Les commandes se tapent **sur le serveur** (`ssh scw-zealous-molina`), telles quelles.

## 0. Où on en est

- **Ce qui est en ligne depuis le 20/12** : `main` à `b8f6875`. La route A y est déjà, avec H1
  (la copie pour jouer sans réseau) et H3 (jouer sans réseau, et tout part au retour). Le brief
  disait « rien n'était en ligne » : ce n'est plus vrai depuis ce matin-là.
- **Ce que la pré-version ajoute** : l'icône et le manifeste d'installation (H2), et le bouton
  « Installer le jeu sur cet appareil ». La case « Repartir de zéro » de la page du parent. Deux
  corrections trouvées en préparant le test : un vieux téléphone ne fait plus revenir un parcours
  effacé, et « Aujourd'hui » attend la classe de l'enfant avant de choisir sa découverte.
- **Avant tout** : la PR de `pre-version-v2` fusionnée dans `main` par Jérôme, sur GitHub.

## 1. Mettre de côté ce qui tourne

Les données, lisibles par root seul, et l'image du conteneur en service :

    copie=/root/algebre-data-avant-pre-version-$(date +%F-%H%M)
    sudo cp -a /opt/algebre/data "$copie" && sudo chmod 700 "$copie" && echo "copie faite dans $copie"
    sudo docker tag algebre-algebre:latest algebre-algebre:avant-pre-version

## 2. Le clone servi, puis le jeu, puis le conteneur (dans cet ordre)

Le jeu d'abord : le conteneur lit le jeu construit (`jeu-physique/dist/`, monté en lecture seule)
et vérifie, au démarrage, que la copie hors ligne s'accorde avec l'appli.

    cd /home/molina/APK_math_physique
    sudo -u molina git pull --ff-only origin main
    cd jeu-physique && sudo npm ci && sudo npm run build
    cd ../olympiade && sudo docker compose up -d --build

La dernière ligne du build doit dire `dist/sw.js : la copie hors ligne, 277 fichiers` (276 ou 278
si `main` a bougé : le nombre n'importe pas, la phrase oui).

## 3. Vérifier que l'appli tourne

    sudo docker compose ps                                         # « healthy »
    sudo docker compose logs --tail 20 algebre | grep "Copie hors ligne"
    curl -s https://algebre.etabl-ia.fr/jeu-physique/manifest.webmanifest | head -c 120; echo

- la deuxième ligne doit dire « Copie hors ligne : le jeu et l'appli s'accordent » ;
- la troisième doit afficher le début du manifeste, `{"id":"/","name":"Archipel science"…`, sans
  connexion.

## 4. Donner sa classe à Côme

**Côme n'a pas de classe sur le serveur** (relevé le 20/12 par `lister` : `saul 4e`, `lelio CM2`,
`come` sans rien). Sans classe, « Aujourd'hui » lui propose la suite de la carte au lieu du parcours
de seconde. Les deux commandes suivantes donnent sa classe à Côme, puis affichent les comptes :

    sudo docker compose exec algebre node outils/compte.js classe come 2nde
    sudo docker compose exec algebre node outils/compte.js lister

## 5. Remettre chaque enfant à zéro

Une fois par enfant : Côme, Saul et Lélio. Deux façons, au choix ; elles font **la même chose**.

- **Par la page du parent** : l'onglet de l'enfant, « Tout le détail », la case « Repartir de
  zéro ». Taper son nom (`come`, `saul`, `lelio` : les majuscules et les accents ne comptent pas),
  puis le bouton.
- **Par la commande**. Elle pose une question : retaper l'identifiant.

      sudo docker compose exec algebre node outils/compte.js remettre-a-neuf come

Ce qui repart de zéro :
- dans le jeu, ses étapes, ses cartes gagnées et ses révisions, sur tous ses appareils ;
- dans les exercices, ses tentatives, ses étapes dorées, son compagnon, ses défis et le nom donné à
  l'appli ;
- ses deux réglages de la page du parent : l'en-tête des cartes, les étapes en préparation.

Ne bougent pas : son mot de passe, ses appareils de confiance, ses devoirs, et les autres comptes.

**L'ancienne progression des exercices est gardée** dans
`/opt/algebre/data/avant-remise-a-neuf/<enfant>-<date>.json`. **L'effacement du jeu, lui, ne se
défait pas simplement** : il part sur les appareils de l'enfant dès leur prochaine ouverture avec le
réseau.

Un appareil où l'enfant a répondu « Non » à « Cet appareil est-il à toi ? » ne reçoit pas
l'effacement : y faire « Tout effacer » dans le jeu.

## 6. Installer le jeu sur chaque appareil

Sur chaque appareil, l'enfant fait ces gestes, dans l'ordre :

1. Ouvrir https://algebre.etabl-ia.fr, se connecter, répondre « Oui, c'est le mien ».
2. Attendre « Prêt à jouer sans réseau. » (dans « Le monde », l'ancien accueil).
3. Installer :
   - **Android (Chrome)** et **PC (Chrome, Edge)** : le bouton « Installer le jeu sur cet
     appareil », dans « Le monde ». Sans le bouton, passer par le menu de Chrome (⋮) puis
     « Installer l'application » ou « Ajouter à l'écran d'accueil ». Sur PC, il y a aussi l'icône à
     droite de la barre d'adresse.
   - **iPhone, iPad (Safari)** : pas de bouton. Passer par « Partager », puis « Sur l'écran
     d'accueil ».
4. Vérifier : l'icône « Archipel » (l'île à l'étoile) sur l'écran d'accueil.
5. **Fermer toutes les pages du jeu, puis le relancer une fois** depuis l'icône. Un appareil où le
   jeu était déjà ouvert garde l'ancienne version tant qu'une page est ouverte ; au lancement
   suivant, il passe à la nouvelle.

## 7. Vérifier que chaque enfant part d'une page vierge

L'enfant se connecte, puis on regarde :
- il arrive sur **« Aujourd'hui »** ;
- dans « Découvrir », **une première étape** :
  - pour Côme (2nde), « Le nombre qui ne finit pas » (maths) ou « Solide, liquide, gaz »
    (physique-chimie), selon le jour ;
  - pour Saul (4e), « Le miroir du zéro » ou la première de physique-chimie ;
  - pour Lélio (CM2), qui n'a pas de parcours, la suite de la carte ;
- pas de bloc « Revoir » ;
- **« Mon album »** : « Ton album est vide pour l'instant. » ;
- sur la page du parent, son onglet : plus rien dans « Jeu de sciences ».

Rien ne doit se mettre à jour à la main. Si « Découvrir » montre d'abord autre chose, il se
corrige en un instant, quand la classe arrive du serveur.

## 8. Revenir en arrière

Le retour se fait vers `b8f6875`, la version d'avant, qui a déjà la route A : pas de
`hors-ligne:arret`. Les trois blocs de commandes suivants sont indépendants.

1. Le jeu d'avant :

       cd /home/molina/APK_math_physique && sudo -u molina git switch --detach b8f6875
       cd jeu-physique && sudo npm ci && sudo npm run build

2. Le conteneur d'avant :

       cd ../olympiade && sudo docker tag algebre-algebre:avant-pre-version algebre-algebre:latest && sudo docker compose up -d --no-build

3. Les données d'avant, seulement si elles sont en cause (`$copie` vient de l'étape 1, dans la
   même fenêtre). Sinon, prendre son nom avec `sudo ls /root`.

       sudo docker compose stop && sudo rsync -a --delete "$copie"/ /opt/algebre/data/ && sudo docker compose start

Une remise à zéro déjà reçue par un appareil y reste, même avec les données d'avant. Pour rendre ses
exercices à un enfant, il suffit de recopier son fichier de `data/avant-remise-a-neuf/` à la place
de `data/progression/<enfant>.json`.
