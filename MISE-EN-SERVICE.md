# Mettre une version en service

*Récrit par Claude Code le 23 décembre 2026 (PROCHAINE-TRANCHE.md § 4) : court et général, pour toute mise en
ligne, sans nom de branche. Claude Code ne met rien en ligne : c'est Jérôme qui le fait, sur le serveur,
quand il l'a décidé. Le détail de la disposition du serveur est dans `UN-SEUL-DEPOT.md` § 6 ; l'ancienne
version de ce fichier, propre à la séance commune, est dans l'historique : `git show 77a0a47:MISE-EN-SERVICE.md`.*

Les commandes se tapent **sur le serveur** (`ssh scw-zealous-molina`), dans une session `root` (`sudo -i`).

## 0. Avant

- La PR est fusionnée dans `main`, sur GitHub.
- Noter le `main` en service (pour un retour arrière) : `curl -s https://algebre.etabl-ia.fr/api/etat` donne
  son commit.

## 1. Node pour la session

`sudo npm` ne trouve pas Node sur le serveur : il est installé par nvm, pour `molina`. Dans la session `root`,
on le met d'abord dans le chemin, puis on lance `npm` **sans `sudo`** :

    export PATH=/home/molina/.nvm/versions/node/v24.12.0/bin:$PATH
    node --version

Si `node --version` ne répond pas, la version installée a changé : `ls /home/molina/.nvm/versions/node/`
donne le bon dossier.

## 2. Mettre de côté ce qui tourne

Les données (lisibles par root seul) et l'image du conteneur en service, au nom de ce qu'on met en ligne :

    nom=avant-$(date +%F-%H%M)
    cp -a /opt/algebre/data "/root/algebre-data-$nom" && chmod 700 "/root/algebre-data-$nom"
    docker tag algebre-algebre:latest "algebre-algebre:$nom"

## 3. Le clone, puis le jeu, puis le conteneur (dans cet ordre)

Le conteneur lit le jeu construit (`jeu-physique/dist/`) et vérifie à son démarrage que la copie hors ligne
s'accorde avec l'appli : **le jeu d'abord, le conteneur ensuite**, chaque fois que `olympiade/` ou `commun/`
a changé. Si seul le jeu a changé, les étapes 3a et 3b suffisent.

    cd /home/molina/APK_math_physique
    sudo -u molina git pull --ff-only origin main                       # 3a
    cd jeu-physique && npm ci && npm test && npm run build               # 3b
    chown -R molina:molina dist node_modules                             # rendre à molina ce que root a écrit
    cd ../olympiade && docker compose up -d --build                      # 3c

La dernière ligne du build dit `dist/sw.js : la copie hors ligne, … fichiers`.

## 4. Vérifier

    docker compose ps                                                    # « healthy »
    docker compose logs --tail 20 algebre | grep "Copie hors ligne"      # « le jeu et l'appli s'accordent »
    curl -s https://algebre.etabl-ia.fr/api/etat                         # le commit mis en ligne

Puis, sur un appareil, **avec le compte `test`, jamais celui d'un enfant** : fermer toutes les pages du jeu,
le rouvrir (un appareil garde l'ancienne version tant qu'une page est ouverte), et essayer ce que la PR a
changé. Le journal de la tranche dit quoi regarder.

## 5. Revenir en arrière

Vers le commit noté à l'étape 0 et l'image de l'étape 2 (même fenêtre : `$nom` est encore là ; sinon
`docker images algebre-algebre` et `ls /root` donnent les noms). Les trois blocs sont indépendants.

1. Le jeu d'avant :

       cd /home/molina/APK_math_physique && sudo -u molina git switch --detach <commit d'avant>
       cd jeu-physique && npm ci && npm run build && chown -R molina:molina dist node_modules

2. Le conteneur d'avant :

       cd ../olympiade && docker tag "algebre-algebre:$nom" algebre-algebre:latest && docker compose up -d --no-build

3. Les données d'avant, seulement si elles sont en cause :

       docker compose stop && rsync -a --delete "/root/algebre-data-$nom"/ /opt/algebre/data/ && docker compose start

Revenir ensuite sur `main` dans le clone (`sudo -u molina git switch main`) quand la correction est en ligne.
