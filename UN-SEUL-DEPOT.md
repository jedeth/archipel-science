# Un seul dépôt

Chantier 4 de la plateforme archipel-science, mené le 4 décembre 2026 sur la branche `un-seul-depot`.
Plan d'ensemble : https://claude.ai/artifact/Hj26TXbfmGkgNFUvjz9BG9

**État : en ligne depuis le 4 décembre 2026.** La branche a été fusionnée (PR #45), puis la bascule du § 6 a été faite le même jour, avec l'accord de Jérôme : le serveur tourne depuis `olympiade/`, sur les mêmes données. L'ancienne disposition, dans `/opt/algebre`, ne sert plus que de retour arrière. Le compte rendu de la bascule est à la fin du § 10.

**Le 8 décembre 2026**, le dépôt a été renommé sur GitHub : `jedeth/APK_math_physique` s'appelle désormais `jedeth/archipel-science`. GitHub redirige l'ancienne adresse. Le clone du serveur pointe sur la nouvelle et garde son dossier, `/home/molina/APK_math_physique`. Plus bas, « le dépôt `APK_math_physique` » désigne ce même dépôt.

---

## 1. Ce qui change, en une page

Avant, il y avait deux dépôts : celui du jeu et celui de l'appli de la famille. Ils se parlaient par le réseau, et trois règles étaient écrites en double ou en triple.

Maintenant il y en a un. Celui du jeu accueille l'appli, entière, dans le dossier `olympiade/`.

| | Avant | Maintenant |
|---|---|---|
| Le jeu | dépôt `APK_math_physique`, dossier `jeu-physique/` | même dépôt, même dossier : **rien ne bouge** |
| L'appli de la famille | dépôt `assistant-pedago-famille`, cloné dans `/opt/algebre` | dossier `olympiade/` de ce dépôt |
| Les règles du journal | écrites trois fois : jeu, serveur, page du parent | écrites une fois, dans `commun/journal.js` |
| Les titres des étapes | connus du jeu seul ; la page du parent montrait `air1` | écrits par le jeu dans `commun/titres-du-jeu.js` ; la page du parent montre « Le verre retourné » |
| Lancer tous les essais | deux dossiers, deux commandes, deux versions de Node à ne pas confondre | `npm test` à la racine |
| Les bibliothèques surveillées par Dependabot | celles du jeu | celles du jeu et celles de l'appli |

Ce qui **ne change pas** : l'adresse https://algebre.etabl-ia.fr, le nom du conteneur, les comptes, les données des enfants, l'APK, la façon de mettre le jeu en ligne.

## 2. Comment la réunion a été faite

Par une **fusion de sous-arbre**. C'est une fusion ordinaire de Git, à une différence près : tous les fichiers de l'appli arrivent rangés dans un dossier, `olympiade/`, au lieu de se mélanger à ceux du jeu.

Ce que cela garde :

- **Toute l'histoire de l'appli**, ses 204 commits, avec leurs numéros d'origine. Les numéros que citent les registres de l'appli restent bons.
- **Qui a écrit chaque ligne** : `git blame olympiade/serveur.js` remonte jusqu'aux commits d'octobre.

Un piège à connaître : pour Git, `serveur.js` s'appelait `serveur.js` avant la réunion, et `olympiade/serveur.js` après. Pour lire toute l'histoire d'un fichier de l'appli, on donne **les deux noms** :

    git log -- serveur.js olympiade/serveur.js

La branche réunie part de deux branches du chantier 3, qu'elle contient donc en entier :

| Côté | Branche | Dernier commit |
|---|---|---|
| le jeu | `depot-du-journal` | `109797f` |
| l'appli | `chantier-3-journal-du-jeu` | `2efece8` |

**Si une branche de l'ancien dépôt de l'appli doit encore entrer** (il reste `tranche-18-l3-registre`), on la fusionne avec la même option, pour que ses fichiers aillent eux aussi dans `olympiade/` :

    git fetch <l'ancien dépôt> tranche-18-l3-registre
    git merge -X subtree=olympiade FETCH_HEAD

La même recette vaut pour **toute correction faite dans l'ancien dépôt** après le 4 décembre : elle n'arrive pas ici toute seule.

## 3. Le dossier commun

Un tiroir neuf, à la racine : `commun/`. Son mode d'emploi complet est dans `commun/LISEZ-MOI.md`. L'essentiel :

- Le serveur n'envoie au navigateur que les fichiers `.js` de ce tiroir, sans les essais, et seulement à qui est connecté.
- `journal.js` dit ce qu'est un fait bien formé, comment on range les faits, et ce qui compte après un « Tout effacer ». Le jeu, le serveur et la page du parent l'importent tous les trois.
- Le serveur **garde ses plafonds à lui** par-dessus la règle commune : une année en quatre chiffres, un nom de 80 signes au plus, pas de signe invisible, un poids limité.
- `titres-du-jeu.js` est **écrit par un outil**. On ne le modifie pas à la main.

Ce tiroir n'était pas dans le plan d'ensemble, qui parlait de deux dossiers. Il s'est imposé pour une raison de construction : sur le serveur, le dossier du jeu n'est pas **dans** l'image Docker de l'appli, il y est seulement branché. Un serveur qui lirait ses règles dans un dossier branché ne démarrerait plus le jour où ce dossier manque.

### Les titres : la marche à suivre

Quand un titre d'étape ou de carte change dans le jeu, ou qu'une île arrive :

    cd jeu-physique
    npm run titres      # réécrit commun/titres-du-jeu.js
    npm test            # l'essai « commun/titres-du-jeu.js est à jour » repasse au vert

Si on oublie, cet essai échoue et dit quelle commande lancer. Attention : rien ne lance les essais tout seul sur GitHub. Le garde-fou ne vaut que si on lance `npm test` avant de fusionner.

### Un nom que le jeu ne connaît pas

Le serveur range ce qu'on lui dépose sans savoir ce qu'est une étape. C'était une limite relevée à la relecture du chantier 3. Elle n'est pas levée par un refus : un téléphone dont le jeu est plus récent que la liste se verrait refuser ses étapes, et un enfant ne doit jamais rien perdre. Elle est levée par un **signalement** : la page du parent écrit, sous les cartes, « 1 nom que le jeu ne connaît pas : … ».

## 4. Les essais

| Suite | Commande, à la racine | Résultat le 4 décembre |
|---|---|---|
| le dossier commun | `npm run test:commun` | 8 sur 8 |
| l'appli | `npm run test:olympiade` | 664 sur 664 |
| le jeu | `npm run test:jeu` | 1738 sur 1738, dans 84 fichiers |
| les trois | `npm test` | tout vert |

La racine n'installe aucune bibliothèque : son `package.json` ne fait qu'appeler les commandes des deux dossiers. Chacun garde les siennes, et sa propre version de Node si besoin.

## 5. Docker

L'image de l'appli se fabrique maintenant **à partir de la racine du dépôt**, parce qu'elle doit contenir `commun/`. Trois fichiers portent ce changement, et chacun l'explique dans ses commentaires :

| Fichier | Ce qui a changé |
|---|---|
| `olympiade/Dockerfile` | L'image reproduit la disposition du dépôt : `/app/olympiade` et `/app/commun`. Une adresse comme `../../commun/journal.js` désigne ainsi le même fichier sur le PC, dans les essais et dans le conteneur. |
| `.dockerignore` | Écrit à l'envers : on refuse tout, puis on rouvre ce que l'image copie. Les bibliothèques du jeu, le projet Android et les secrets ne sont jamais envoyés à Docker. |
| `olympiade/docker-compose.yml` | Trois choses, détaillées ci-dessous. |

**Le nom du projet.** La ligne `name: algebre` dit à Docker que c'est la même appli que celle lancée depuis `/opt/algebre`. Sans elle, il croirait à une deuxième appli et refuserait de démarrer, le nom du conteneur étant pris. Avec elle, il remplace l'ancien conteneur par le nouveau, et l'inverse marche aussi : c'est ce qui rend le retour arrière simple.

**Les données.** Leur dossier est donné par `OLYMPIADE_DATA`, dans `olympiade/.env`, et cette variable est **obligatoire**. Si elle manque, Docker s'arrête avec un message qui dit quoi écrire. Un dossier par défaut serait un piège : lancée depuis un clone tout neuf, l'appli démarrerait sans compte ni progression, comme si tout avait été perdu.

**Le jeu.** Par défaut, l'appli sert le jeu du dossier voisin, `../jeu-physique`. Plus besoin d'écrire un chemin complet.

## 6. Passer le serveur à la nouvelle disposition

> **Ceci est un mode d'emploi. Il n'a pas été exécuté.** Le conteneur en service n'a pas été touché.

### Avant de commencer

Il faut que la branche `un-seul-depot` soit fusionnée dans `main` par Jérôme. Elle contient le chantier 3 des deux côtés.

**L'ordre conseillé : deux petites marches plutôt qu'une grande.**

1. **D'abord le chantier 3, dans l'ancienne disposition.** Fusionner `depot-du-journal` dans le jeu et `chantier-3-journal-du-jeu` dans l'ancien dépôt de l'appli, puis mettre en ligne comme d'habitude. C'est là que les enfants voient du neuf : la question « Cet appareil est-il à toi ? ». Mieux vaut l'essayer seule.
2. **Ensuite le chantier 4.** Fusionner `un-seul-depot`, puis suivre les étapes ci-dessous. Les enfants ne voient aucune différence ; le parent voit les titres.

Cet ordre a un second avantage : si on revient en arrière à l'étape 2, on retombe sur une appli qui connaît déjà le journal du jeu.

**Une précaution pour la première marche : fusionner par une fusion ordinaire**, le bouton « Create a merge commit » de GitHub, pas « Squash and merge ». La branche `un-seul-depot` contient les commits de ces deux branches. Si GitHub les écrase en un seul, Git ne les reconnaît plus et la seconde marche peut annoncer des conflits sur des fichiers que personne n'a changés.

### Les étapes

Tout se passe sur le serveur. Le clone servi du jeu est `/home/molina/APK_math_physique` : après la fusion, il contient aussi `olympiade/` et `commun/`.

**1. Mettre le clone à jour et reconstruire le jeu**, comme pour toute mise en ligne du jeu. Le jeu reconstruit est en ligne aussitôt, avant même la bascule : l'appli en service lit déjà ce dossier.

    cd /home/molina/APK_math_physique
    git pull --ff-only origin main
    cd jeu-physique && npm test && npm run build

**2. Mettre les données de côté**, par précaution. La copie n'est lisible que par root :

    copie=/root/algebre-data-avant-bascule-$(date +%F-%H%M)
    sudo cp -a /opt/algebre/data "$copie" && sudo chmod 700 "$copie" && echo "copie faite dans $copie"

L'heure est dans le nom : si on refait cette étape, on obtient une seconde copie, pas un mélange.

**3. Donner ses réglages à la nouvelle disposition.** On recopie le fichier de secrets sans l'afficher, puis on y ajoute le dossier des données :

    sudo install -m 600 -o molina -g molina /opt/algebre/.env /home/molina/APK_math_physique/olympiade/.env
    printf '\nOLYMPIADE_DATA=/opt/algebre/data\n' | sudo tee -a /home/molina/APK_math_physique/olympiade/.env > /dev/null

Le `\n` du début passe à la ligne avant d'écrire : la nouvelle ligne ne peut pas se coller à la précédente. Refaire cette étape en entier est sans risque, la première commande réécrit le fichier.

Ce fichier n'est pas suivi par Git : `olympiade/.gitignore` l'écarte.

**4. Vérifier sans rien lancer.** Cette commande lit le fichier et s'arrête à la première erreur :

    cd /home/molina/APK_math_physique/olympiade
    sudo docker compose config --quiet && echo "réglages lisibles"

**5. Basculer.** L'appli s'arrête quelques secondes. Les sessions ouvertes restent ouvertes : le secret qui les signe n'a pas changé.

    sudo docker compose up -d --build

**6. Vérifier.**

    sudo docker compose ps                                           # doit afficher « healthy »
    sudo docker compose exec algebre node outils/compte.js lister    # les comptes sont là

Puis, dans le navigateur : se connecter, ouvrir la page du parent, lire la section « Jeu de sciences ». Les étapes y portent leur titre.

### Revenir en arrière

Une commande, depuis l'ancien dossier. Elle remet l'ancien conteneur à la place du nouveau :

    cd /opt/algebre && sudo docker compose up -d --build

Les données n'ont pas bougé : les deux dispositions lisent le même dossier, `/opt/algebre/data`. Le chantier 4 ne change la forme d'aucun fichier de données.

Ce retour tient à une chose : les deux dispositions portent le même nom de projet Docker, `algebre`. L'ancienne le tient du nom de son dossier, la nouvelle de la ligne `name: algebre`. Vérifié le 4 décembre : rien dans les réglages de l'ancienne ne change ce nom. Ne pas renommer le dossier `/opt/algebre` tant qu'il sert de retour arrière.

### Ce qui reste dans `/opt/algebre` après la bascule

- **Les données**, dans `data/`. Les déplacer vers un endroit au nom plus juste est une décision à part : il suffira alors de changer `OLYMPIADE_DATA`.
- **L'ancien code**, qui sert de retour arrière.
- **Des dossiers de Jérôme que Git ne suit pas** : `docs/Chimiodex/`, `docs/generateur-chimiodex/`, `docs/Hyperphysics/`. La réunion ne les a pas touchés ni copiés.

### La sauvegarde des données

`olympiade/outils/sauvegarde.sh` copiait le dossier `data/` voisin. Dans le clone, ce dossier est vide : le script aurait annoncé « Sauvegarde faite » en ayant copié du vide. Il a été corrigé, et il a maintenant ses essais. Il **refuse** un dossier sans `comptes.json`, il refuse de ranger les copies dans les données, et son ménage ne retire que des dossiers au nom de date. On lui donne le bon dossier par `DATA` :

    sudo DATA=/opt/algebre/data SAUVEGARDES=/root/sauvegardes-olympiade /home/molina/APK_math_physique/olympiade/outils/sauvegarde.sh

Rappel du chantier 3 : **aucune tâche planifiée ne lance cette sauvegarde aujourd'hui.** Les données des enfants ne sont protégées que par le snapshot hebdomadaire du disque.

## 7. Ce qui n'a pas été fait, et pourquoi

| Sujet | Pourquoi pas | Ce qu'il faut pour le faire |
|---|---|---|
| La bascule du serveur | **Faite le 4 décembre 2026**, avec l'accord de Jérôme. | Plus rien. Le retour arrière du § 6 reste possible tant que `/opt/algebre` existe. |
| L'île de l'Olympiade sur la carte, et le jeu comme porte d'entrée | C'est un changement de ce que voient les enfants : il se décide sur un scénario. | Un scénario à proposer, puis à valider. |
| Le nouveau nom visible de l'appli | Rien à coder : le nom montré avant que l'enfant choisisse le sien est déjà un réglage. | Écrire `NOM_APP_PROVISOIRE=…` dans `olympiade/.env`, puis relancer. |
| Renommer le dépôt en `archipel-science` | C'est un geste sur GitHub. | Jérôme, dans les réglages du dépôt. GitHub redirige l'ancienne adresse ; on met ensuite à jour l'adresse dans les clones. |
| Archiver l'ancien dépôt de l'appli | Même raison, et il sert encore de retour arrière. | Après quelques semaines sans retour arrière. |
| Le nom du paquet (`algebre`), du conteneur et de l'adresse | Les changer casserait des liens et des habitudes pour rien de visible. | Une décision à part, avec un nouvel enregistrement DNS. |

## 8. Les choix à confirmer

Ils ont été faits sans l'avis de Jérôme, comme convenu. Chacun peut être repris.

1. **Le dépôt du jeu est l'hôte**, l'appli y entre. L'inverse était possible ; le jeu a le plus de branches ouvertes et le clone servi, il valait mieux ne pas le déplacer.
2. **Le dossier s'appelle `olympiade/`**, du nom que l'appli portera sur la carte.
3. **Un troisième tiroir, `commun/`**, que le plan ne prévoyait pas. Raison au § 3.
4. **La liste des titres est un fichier écrit par un outil et enregistré dans Git**, avec un essai qui le surveille.
5. **Un nom inconnu est signalé au parent, pas refusé par le serveur.**
6. **Les données restent dans `/opt/algebre/data`**, et leur dossier doit être donné explicitement.
7. **La licence du jeu (GPL-3.0-or-later) couvre maintenant aussi l'appli**, qui n'en déclarait aucune. Sans conséquence tant que le dépôt est privé ; à savoir s'il devient public un jour.
8. **L'ensemble porte la version 0.4.0** : quatre chantiers menés. Le jeu et l'appli gardent chacun leur propre numéro.
9. **L'ordre de mise en ligne conseillé** : le chantier 3 d'abord, dans l'ancienne disposition.

## 9. Vu en passant, hors du chantier

- **`/opt/algebre/data/comptes.json` et `appareils.json` sont lisibles par tous les comptes du serveur** (droits 644). Ils contiennent des mots de passe hachés et le secret du second facteur du parent. Rien ne l'exploite, mais 600 serait plus juste. Non modifié : ce dossier ne se touche pas à la main sans accord.
- **La sauvegarde n'est pas planifiée**, déjà dit plus haut.

## 10. Registre d'exécution

### Ce qui a été essayé, le 4 décembre

| Essai | Résultat |
|---|---|
| Les trois suites, à la racine | commun 8, appli 664, jeu 1738 : tout vert |
| Le jeu assemblé par Vite dans un dossier jetable | réussi ; le tiroir commun est bien embarqué |
| Les réglages Docker lus par `docker compose config` | lisibles ; sans `OLYMPIADE_DATA`, arrêt avec le message prévu |
| Une image fabriquée depuis la racine, lancée dans un conteneur jetable sur un port local, avec des données et un compte d'essai | connexion, tiroir commun refusé sans connexion puis servi, essais non servis, jeu servi, un fait déposé et rangé au nouveau chemin, un fait daté de l'an 10 000 refusé, état « healthy » ; conteneur et image retirés ensuite |
| Un parcours de bout en bout dans un vrai navigateur, sur l'arbre réuni | 23 vérifications sur 23, dont les titres et le nom inconnu signalé sur la page du parent |

Le conteneur en service n'a été ni arrêté, ni reconstruit, ni interrogé autrement qu'en lecture.

L'essai en conteneur a été fait **avant** la dernière retouche du serveur, celle qui ne sert plus que les `.js` du tiroir commun. Cette retouche est couverte par les essais de l'appli, pas par un second conteneur.

### La relecture

Une relecture neuve a été faite sur le diff entier, par un relecteur qui n'avait pas suivi le chantier. Aucun défaut dans le code partagé, les adresses d'import ni l'image. Ce qu'elle a trouvé :

| Constat | Suite donnée |
|---|---|
| Le ménage de `sauvegarde.sh` aurait supprimé **tout** vieux dossier du dossier des copies, quel que soit son nom. | Corrigé, essai d'abord : seuls les dossiers au nom de date partent. |
| Ranger les copies dans les données faisait échouer la copie au milieu. | Corrigé, essai d'abord : refus avant de commencer. |
| Un chemin relatif dans `DATA` était lu depuis le dossier de l'appli, pas depuis celui de l'appelant. | Corrigé, essai d'abord. |
| `node_modules/` dans les `.gitignore` n'écartait pas un **lien** de ce nom. Un `git add` large aurait enregistré un lien vers le dossier de production. | Corrigé : `node_modules`, sans barre. |
| Le tiroir commun servait aussi son mode d'emploi et son `package.json`. | Corrigé, essai d'abord : seuls les `.js` sortent, sans les essais. |
| L'essai des titres compare signe à signe : sous Windows, Git peut changer les fins de ligne et le faire échouer à tort. | Un fichier `.gitattributes` fixe les fins de ligne de ce fichier. Non essayé sous Windows. |
| `npm run test:commun` comptait sur le terminal pour trouver les fichiers d'essai. | Le motif est maintenant entre guillemets : c'est Node qui cherche. Non essayé sous Windows. |
| Le mode d'emploi de la bascule : une copie de sûreté rejouée se rangeait au mauvais endroit ; la ligne ajoutée au fichier de réglages pouvait se coller à la précédente ; fusion par écrasement non prévue. | Corrigé dans le § 6. |
| Le message des noms inconnus oubliait une cause : une étape retirée du jeu depuis. | Ajoutée au message. |

### Ce qui reste sans essai

- **Le message des noms inconnus sur la page du parent** : le calcul est essayé, l'affichage a été vu dans un navigateur, mais aucun essai automatique ne le rejoue.
- **L'outil `npm run titres`** lui-même : c'est son résultat qui est surveillé, pas lui.
- **La disposition de l'image Docker** : essayée à la main une fois, pas à chaque changement.
- **Windows** : rien de ce chantier n'a tourné sous Windows.
- Pendant la relecture, **un essai du jeu sur 1738 a échoué une fois**, sur une machine chargée, sans qu'on sache lequel. Tous les autres passages complets faits ce jour-là sont verts. À surveiller : si cela revient, noter le nom de l'essai.

### La bascule, le 4 décembre

Faite à 13 h 01, heure du serveur, en suivant le § 6 sans écart.

| Vérifié après la bascule | Résultat |
|---|---|
| Le conteneur | sain, lancé depuis `olympiade/` |
| Les données | le même dossier qu'avant, `/opt/algebre/data`, monté sur `/app/olympiade/data` |
| Les comptes | les quatre comptes retrouvés |
| Sans connexion | page de connexion servie ; `api/compte` refusé ; `/commun` et le jeu renvoient à la connexion |
| Avec un compte élève | connexion, second facteur, `api/compte`, `api/progression`, dépôt du journal accepté |
| Dépôt au nom d'un autre compte | refusé (`autre-compte`) |
| Le dossier commun | les deux modules sortent ; ni `package.json` ni les essais |
| Une route du parent, avec un compte élève | refusée |

Trois choses à savoir pour la suite.

- **Un compte `test` existe**, élève sans classe, créé ce jour-là pour les essais de Jérôme. Les vérifications ci-dessus ont été faites avec lui : aucun compte d'enfant n'a servi. Son mot de passe est dans `/root/algebre-compte-test.txt`, lisible par root seul. Il repart de zéro par `compte.js remettre-a-neuf test` (voir `olympiade/README.md`, « Remettre un compte à neuf »).
- **Les essais de l'appli, dans le clone servi, demandent ses bibliothèques** : `cd olympiade && npm ci`, une fois. Sans cela deux fichiers d'essais échouent (`bcryptjs` introuvable). La production n'en dépend pas : l'image installe les siennes.
- **Les deux copies de sûreté des données** faites dans `/root` avant le chantier 3 et avant la bascule ont été supprimées le 4 décembre, une fois la nouvelle disposition vérifiée. Elles contenaient des secrets. Le retour arrière reste `/opt/algebre`.
