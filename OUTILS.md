# Inventaire des outils

Dernière vérification complète : **18 novembre 2026** (rapport `veille/2026-11.md`).

Ce fichier dit, pour chaque outil du projet : à quoi il sert, quelle version est en place, sous quelle licence, pourquoi il a été choisi et ce qui a été écarté. C'est la mémoire de la veille : on ne peut pas juger s'il existe mieux sans savoir pourquoi on a choisi.

Règle reprise du cadrage : **toute affirmation a une origine.** Une version est lue dans un fichier ou rendue par une commande. Une raison de choix renvoie au document où elle a été décidée. Quand la raison n'a pas été consignée, c'est écrit tel quel, sans l'inventer après coup.

## Trois repères avant de lire

**Livré ou non.** Certains outils partent dans l'APK, sur le téléphone du joueur (Svelte, KaTeX, Giac). D'autres restent sur l'ordinateur et ne servent qu'à fabriquer l'application (Vite, Vitest). Une faille dans un outil livré concerne les joueurs ; une faille dans un outil de fabrication ne concerne que le poste de développement. C'est la première question à poser devant une alerte.

**La licence.** Le projet est publié sous GPL, version 3 ou ultérieure, parce qu'il embarque Giac (`CADRAGE.md`). Toute bibliothèque livrée doit avoir une licence compatible avec la GPL 3 : MIT, BSD et Apache 2.0 le sont. Une bibliothèque sans licence déclarée est à écarter.

**Trois portes d'entrée.** Un outil entre dans le projet de trois façons, et la surveillance n'est pas la même :

- par **npm** (fichier `jeu-physique/package.json`) : surveillé par Dependabot et par la commande `npm audit` ;
- par **copie à la main** (Giac) : aucun outil automatique ne le voit, seule la veille mensuelle le regarde ;
- **imposé par un autre outil** (la chaîne Android, fixée par Capacitor) : il ne se met pas à jour seul, il suit Capacitor.

## Vue d'ensemble

Versions lues le 18 novembre 2026 dans `package-lock.json` (branche `main`), sauf mention contraire.

| Outil | Rôle | Version en place | Livré | Entre par | Licence |
|---|---|---|---|---|---|
| Svelte | dessine l'écran | 5.57.3 | oui | npm | MIT |
| KaTeX | dessine les formules | 0.19.1 | oui | npm | MIT |
| Giac | calcule, avec les unités | 1.9.0 (fichier du 22 octobre 2025) | oui | copie à la main | GPL 3 |
| Capacitor (core, android) | emballe en application Android | 8.6.2 | oui | npm | MIT |
| three.js | dessine en 3D | 0.187.0, **à l'essai** (branche `essai-3d`) | oui, sur cette branche | npm | MIT |
| Vite | assemble les fichiers | 8.3.8 | non | npm | MIT |
| vite-plugin-svelte | apprend Svelte à Vite | 7.3.1 | non | npm | MIT |
| Vitest | lance les tests | 5.1.0 | non | npm | MIT |
| Capacitor CLI | fournit la commande `cap` | 8.6.2 | non | npm | MIT |
| yaml | lit les cartes du Chimiodex pendant l'assemblage | 2.9.1 (lue le 26 novembre 2026) | non | npm | ISC |
| Bangers, Atkinson Hyperlegible | les deux polices des cartes du Chimiodex | fichiers des paquets `@fontsource` 5.3.0 (comparés le 26 novembre 2026) | oui | copie à la main | SIL OFL 1.1 |
| Chaîne Android | fabrique l'APK | plugin Android Gradle 8.13.0, Gradle 8.14.3, JDK 21 | en partie | imposée par Capacitor 8 | Apache 2.0 (non relu ce jour) |

Les licences « MIT » et « ISC » ont été lues dans le fichier `package.json` de chaque bibliothèque installée. Celle de Giac est dans `jeu-physique/LICENCES/Giac-GPL-3.0.txt`, celles des deux polices dans `Bangers-OFL-1.1.txt` et `Atkinson-Hyperlegible-OFL-1.1.txt`, au même endroit.

## Les fiches

### Svelte

- **Rôle** : le cadre d'interface. On écrit des composants (`.svelte`), Svelte les transforme en JavaScript.
- **Pourquoi ce choix** : « un framework léger. Svelte 5 avec Vite a été retenu pour sa lisibilité » (décision de Jérôme, 17 novembre 2026, `jeu-physique/LISEZ-MOI.md`).
- **Écarté** : non consigné. Aucun autre cadre n'a été comparé par écrit.
- **À surveiller** : l'annonce d'une version 6 (la version 5 a changé la façon d'écrire l'état, avec les « runes » ; une nouvelle version majeure pourrait demander de réécrire des composants). Les versions mineures sortent souvent et se prennent sans risque particulier.

### Vite, vite-plugin-svelte, Vitest

- **Rôle** : Vite assemble les fichiers et sert l'application pendant le développement. Le plugin lui apprend à lire les fichiers `.svelte`. Vitest lance les tests.
- **Pourquoi ce choix** : retenus avec Svelte (même décision). Vitest partage les réglages de Vite (`vite.config.js`).
- **Écarté** : non consigné.
- **À surveiller** : ces trois outils **avancent ensemble**. Vitest et le plugin dépendent d'une version précise de Vite : monter l'un d'une version majeure sans les autres casse l'installation. Ils ne sont pas livrés : une alerte de sécurité sur eux touche le poste de développement, pas le joueur.

### Capacitor

- **Rôle** : emballe l'application web dans un projet Android. L'application tourne dans une WebView (un navigateur sans barre d'adresse).
- **Pourquoi ce choix** : « Coquille WebView avec Capacitor », pour écrire en technologies web et pouvoir servir plus tard le même code sur le web (`CADRAGE.md`).
- **Écarté** : le Kotlin natif pour l'interface (`CADRAGE.md`).
- **À surveiller** : la version 9, dont une version candidate (`9.0.0-rc.0`) est sur npm depuis le 12 novembre 2026. Un changement de version majeure se fait avec l'outil de migration de Capacitor, parce qu'il change aussi la chaîne Android (voir la fiche suivante). Les trois paquets `@capacitor/*` doivent rester à la même version.

### La chaîne Android

- **Ce qu'elle contient** : le plugin Android Gradle 8.13.0 (`android/build.gradle`), Gradle 8.14.3 (`gradle-wrapper.properties`), le JDK 21 sur le poste de Jérôme (`JOUR-1-RESULTATS.md`), les niveaux Android minSdk 24, compileSdk 36, targetSdk 36 et les versions des bibliothèques AndroidX (`android/variables.gradle`).
- **D'où viennent ces versions** : du modèle de projet fourni par Capacitor 8. Elles ne se choisissent pas une à une.
- **Piège déjà rencontré** : Android Studio propose de mettre à niveau le plugin Android Gradle ; l'accepter a cassé la construction (`JOUR-1-RESULTATS.md`). **Refuser cette mise à niveau.** C'est pour la même raison que Dependabot ne surveille pas Gradle dans ce dépôt.
- **À surveiller** : le niveau d'API cible exigé par le Play Store, relevé le 15 novembre 2026 dans `CADRAGE.md` et à revérifier avant toute publication.

### Giac

- **Rôle** : le moteur de calcul formel de Xcas, en WebAssembly. Il calcule avec les unités et vérifie chaque geste algébrique du joueur.
- **Version en place** : le fichier `jeu-physique/public/vendor/giac/giacwasm.js` se déclare `giac 1.9.0`. Il vient de l'archive `giacjs.tar.gz` de l'Institut Fourier, datée du 22 octobre 2025. Taille et empreinte SHA-256 : `JOUR-1-RESULTATS.md`, section 8.
- **Pourquoi ce choix** : calcul formel embarqué, hors ligne, avec les unités ; Jérôme connaît bien Xcas (`CADRAGE.md`).
- **Écarté** (solutions de repli prévues si le test du premier jour avait échoué) : SymPy dans une application native avec Chaquopy ; Compute Engine en JavaScript, « plus léger mais moins complet » (`CADRAGE.md`).
- **À surveiller** : la date de l'archive. Le site de Xcas annonce une version stable 2.0.0-21 (février 2026) pour les versions de bureau, alors que le fichier embarqué se déclare 1.9.0 : l'archive JavaScript suit avec retard. **Aucun outil automatique ne surveille Giac.** Il n'existe pas, à notre connaissance, de liste d'avis de sécurité à interroger : la veille se limite à la date de l'archive et aux nouvelles du site.
- **Comment vérifier** : `curl -sI https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs.tar.gz` et lire la ligne `last-modified`, si le serveur la donne (commande non essayée depuis les sessions de Claude en ligne, qui n'atteignent pas ce serveur). Ce serveur est aussi inaccessible depuis le VPN du rectorat (`JOUR-1-RESULTATS.md`).

### KaTeX

- **Rôle** : dessine les formules écrites en LaTeX. Les symboles touchables portent une étiquette invisible (`\htmlData`).
- **Pourquoi ce choix** : « rendu KaTeX/LaTeX obligatoire » (`CADRAGE.md`).
- **Écarté** : non consigné.
- **À surveiller** : l'option `trust: true`, nécessaire pour `\htmlData`, autorise KaTeX à produire du HTML libre. C'est sans danger tant que les formules sont fabriquées par l'application elle-même. Si un jour le joueur tape une formule, ou si une formule arrive d'Internet, il faudra restreindre cette option.

### three.js (à l'essai)

- **Rôle** : moteur 3D général, essayé pour les modèles moléculaires.
- **État** : présent seulement sur la branche `essai-3d`. La décision se prendra après l'essai sur le téléphone (`JOUR-1-ESSAI-3D.md`, sur cette branche).
- **Pourquoi ce choix** : le jeu demande de **construire** une molécule (des trous à toucher, plus tard des liaisons à écarter au doigt), ce qu'un moteur général permet.
- **Écarté** (comparaison du 18 novembre 2026) : les bibliothèques de chimie 3Dmol.js, NGL et Mol*, faites pour afficher une molécule déjà construite ; Babylon.js, autre moteur général, nettement plus gros ; Kekule.js, sans licence déclarée sur npm. Threlte (three.js en composants Svelte 5) reste une option, non essayée.
- **Poids** : environ 560 Ko de JavaScript en plus (139 Ko compressé).
- **À surveiller** : three.js publie environ une version par mois, numérotée 0.187, 0.188… **Chaque numéro peut modifier des fonctions existantes** : avant de monter de version, lire son guide de migration. La contrainte `^0.187.0` de `package.json` bloque d'ailleurs npm sur la série 0.187.

### yaml

- **Rôle** : lit les fichiers `chimiodex/donnees/*.yaml`, les cartes du Chimiodex, et les donne au jeu comme des objets JavaScript. Le travail se fait **pendant l'assemblage**, par le petit greffon `lireLeYaml` de `vite.config.js` : le jeu livré contient les cartes déjà traduites, pas la bibliothèque.
- **Pourquoi ce choix** : les cartes ont une **source unique**, le YAML, qui sert aussi aux planches à imprimer (`chimiodex/LISEZ-MOI.md`). Les recopier en JavaScript ferait deux sources à tenir d'accord. `yaml` est la bibliothèque de référence pour ce format, sans dépendance.
- **Écarté** : non comparé par écrit. Un greffon Vite tout fait aurait rendu le même service ; la dizaine de lignes de `lireLeYaml` a été préférée parce qu'elle se lit en entier. Une copie des cartes en JSON rangée dans le dépôt a été écartée : elle redevient une deuxième source.
- **À surveiller** : presque rien. Elle n'est pas livrée et ne lit que les fichiers du dépôt. Une version majeure 3 pourrait changer la fonction `parse` : relire alors `lireLeYaml`.

### Les polices des cartes : Bangers et Atkinson Hyperlegible

- **Rôle** : les cartes du Chimiodex s'affichent avec les polices des cartes imprimées. Bangers écrit les noms et les titres, Atkinson Hyperlegible le texte. Quatre fichiers `.woff2` dans `jeu-physique/src/polices/`, 76 ko en tout, déclarés dans `polices-chimiodex.css`.
- **Pourquoi ce choix** : ce sont les polices choisies par Jérôme pour ses cartes. Les fichiers sont **dans le jeu** : rien n'est demandé à Internet, le jeu marche hors ligne et dans l'application Android.
- **D'où ils viennent** : des paquets `@fontsource/bangers` et `@fontsource/atkinson-hyperlegible`, version 5.3.0. Les quatre fichiers ont été comparés octet par octet à ceux des paquets le 26 novembre 2026. Les paquets ne sont pas installés : seuls ces fichiers sont copiés.
- **Écarté** : les polices servies par Google Fonts (une demande à Internet à chaque visite, impossible hors ligne). Les parties « latin-ext » et les autres graisses, inutiles au français.
- **À surveiller** : rien. Une police ne se met pas à jour. La licence demande que son texte accompagne les fichiers : il est dans `jeu-physique/LICENCES/`.

### Node.js et npm

- **Rôle** : Node.js fait tourner les outils de fabrication ; npm télécharge les bibliothèques.
- **Versions** : Node 24.12.0 sur le poste de Jérôme (`JOUR-1-RESULTATS.md`). Les sessions de Claude en ligne utilisent Node 22 et npm 10.9.
- **À savoir** : `package-lock.json` peut être réécrit quand deux versions différentes de npm passent dessus. C'est sans conséquence, mais cela explique des modifications inattendues de ce fichier.

## Ce qui ferait changer d'avis

Pour chaque domaine, le critère qui justifierait d'étudier un remplaçant. La veille ne signale une alternative que si elle remplit ce critère.

| Domaine | Outil en place | Une alternative mérite l'étude si… |
|---|---|---|
| Cadre d'interface | Svelte | elle est plus lisible pour un débutant, ou si Svelte cesse d'être maintenu |
| Emballage Android | Capacitor | elle garde le code web et allège nettement l'APK, ou si Capacitor cesse d'être maintenu |
| Calcul formel embarqué | Giac | elle calcule avec les unités, hors ligne, et pèse nettement moins que 19 Mo |
| Rendu des formules | KaTeX | elle sait rendre un symbole touchable sans l'option `trust` |
| 3D | three.js | elle permet de construire au doigt (toucher, écarter) et pèse nettement moins de 560 Ko |
| Assemblage et tests | Vite, Vitest | Svelte recommande officiellement autre chose |

Ces critères sont une première proposition, tirée des raisons consignées ci-dessus. **Ils restent à valider par Jérôme.**

## Pour la veille : particularités de ce dépôt

- Le dossier des bibliothèques npm est `jeu-physique/`.
- Les rapports mensuels sont dans `veille/`, un fichier par mois (`AAAA-MM.md`).
- La veille travaille sur la branche `veille`, jamais sur `main`.
- La branche `main` peut être en retard sur le travail en cours : regarder aussi les fichiers `package.json` des autres branches pour repérer une bibliothèque ajoutée.
- Ne jamais lancer `npm audit fix --force` : cette commande accepte des retours en arrière de versions majeures.
- Ne pas modifier la chaîne Android en dehors d'une migration de Capacitor.

Points de sécurité du code à repasser à chaque veille. Chaque commande se lance depuis la racine du dépôt ; l'état noté est celui du 18 novembre 2026.

1. **Du HTML inséré tel quel.** État : un seul endroit, `Formule.svelte`, pour la sortie de KaTeX.

   ```bash
   grep -rn -e "{@html" -e "innerHTML" jeu-physique/src
   ```

2. **Du texte évalué comme du code.** État : aucun. La fonction `caseval` qui apparaît est celle de Giac : elle calcule dans son bac à sable WebAssembly.

   ```bash
   grep -rn -e "eval(" -e "new Function" jeu-physique/src
   ```

3. **Des appels au réseau.** État : aucun.

   ```bash
   grep -rn -e "fetch(" -e "XMLHttpRequest" -e "WebSocket" jeu-physique/src
   ```

4. **Des fichiers sensibles suivis par Git** (mots de passe, clés de signature). État : aucun.

   ```bash
   git ls-files | grep -i -e "\.env" -e "keystore" -e "\.jks" -e "secret" -e "\.pem" -e "local\.properties"
   ```

5. **Les permissions Android.** État : `INTERNET` seule, posée par le modèle de Capacitor.

   ```bash
   grep -n "uses-permission" jeu-physique/android/app/src/main/AndroidManifest.xml
   ```

6. **Les réglages de la WebView.** État : aucun réglage de serveur, aucune adresse extérieure.

   ```bash
   cat jeu-physique/capacitor.config.json
   ```
