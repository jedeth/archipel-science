# Jeu de physique — POC, épisode 1

Application Android (APK) pour apprendre la physique en jouant. Ce dépôt contient le POC : l'épisode 1, « Le ressort de Hooke ». Le cadrage complet est dans `../CADRAGE.md`.

État au 17 novembre 2026 : **les cinq tranches de l'épisode 1 sont écrites.** L'épisode se joue d'un bout à l'autre, de l'accroche à la porte.

| Où | Contenu |
|---|---|
| branche `main` | tranche 1 (dispositif et scène 1), essayée sur le téléphone |
| branche `tranche-2` | + tranche 2 (scène 2) |
| branche `tranches-3-5` | + tranches 3, 4 et 5 : l'épisode complet |

Les tranches 2 à 5 ont été vérifiées **sur ordinateur seulement** : tests, assemblage web, et épisode joué en entier par script dans Chrome au format du téléphone (384 × 750, toucher émulé). **Aucune n'a encore été construite en APK ni essayée sur le téléphone.**

Ce qui manque encore : l'image de la carte souvenir (voir `CREDITS-IMAGES.md`), l'enregistrement de la progression sur l'appareil, et la mesure de la durée réelle de l'épisode (le cadrage demande dix minutes au plus).

## Comment c'est fait

- **Svelte 5** dessine l'écran, **Vite 8** assemble les fichiers, **Capacitor 8** emballe le tout dans une application Android.
- **Giac** (le moteur de calcul de Xcas, GPL3) fait les calculs avec unités. Il est embarqué : `public/vendor/giac/giacwasm.js`.
- **KaTeX** dessine les formules.
- Rien n'est chargé depuis Internet pendant l'utilisation.

## Décisions de conception (Jérôme, 17 novembre 2026)

- **Cadre web** : un framework léger. Svelte 5 avec Vite a été retenu pour sa lisibilité.
- **Allongement** : il n'est pas lu directement. Le joueur fait deux lectures sur la règle, puis une soustraction ; l'allongement est une valeur calculée.
- **Valeur de g** (scène 3, à venir) : 10 N/kg par défaut, avec un commentaire sur l'arrondi, qui sert à apprendre à manier les ordres de grandeur. Un réglage permet de revenir à 9,81 N/kg.
- **Le monde simulé n'arrondit pas** : le ressort obéit toujours à g = 9,81 N/kg (`src/lib/ressort.js`). L'arrondi ne concerne que les calculs du joueur.
- **Lectures sans hasard** : la règle se lit au millimètre, sans dispersion. La place des incertitudes de mesure reste à décider.
- **Identifiant de l'application** : `fr.jeuphysique.essaigiac` est provisoire. Il devra être fixé avant toute publication sur le Play Store.

## Scène 2 : ce qui est décidé, ce qui reste à valider

Décision de Jérôme (17 novembre 2026) :

- **Trois flèches** : le poids, la force du ressort et leur somme. Sur un ressort vertical chargé, la flèche du ressort ne se retourne pas quand on soulève les masses : tant que le ressort est étiré, il tire vers le haut. C'est la somme des deux forces qui se retourne. `CADRAGE.md` a été corrigé en ce sens.

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep1/donnees.js`) :

- **Deux masses suspendues** pendant la scène, et non quatre : il reste autant de place pour tirer que pour soulever.
- **Aucun nombre affiché** : les forces ne sont que des flèches. Leur valeur en newtons demande $g$, qui n'arrive qu'à la scène 3. La règle « toute valeur affichée a une origine » n'a donc rien à porter ici.
- **Deux limites au déplacement** : vers le haut, la position à vide (le ressort n'y tire plus ; on ne le comprime pas) ; vers le bas, la position mesurée avec quatre masses (au-delà, la scène 1 n'a rien mesuré).
- **Un anneau sous les masses** sert de poignée : le doigt qui le tient ne cache ni les masses ni les flèches.
- **Deux questions** : la longueur de la flèche du ressort au repos (une mauvaise réponse est montrée par sa conséquence, sans dire « faux ») ; puis une prévision avant de soulever les masses.
- **Le graphique de la scène 1 reste affiché**, avec un curseur qui suit le ressort : c'est lui qui justifie la longueur de la flèche du ressort.
- **Le joueur avance à son rythme** : aucune phase ne se termine toute seule.
- **Ce qui est admis** est listé dans un bloc repliable, sous le graphique (`ADMIS_SCENE_2`).
- **Les noms** « force de rappel » et « raideur » ne sont pas prononcés : ils attendent la trouvaille.

À regarder en priorité sur le téléphone :

- l'anneau se saisit-il bien, et le doigt laisse-t-il voir les trois flèches ?
- la consigne, en haut, se lit-elle pendant qu'on retient les masses ?
- les flèches et leurs noms sont-ils assez gros ?
- sur un écran moins haut que le Galaxy S24 Ultra, les boutons du bas demandent-ils de faire défiler ?

## Découpage de l'épisode 1

| Tranche | Contenu | État |
|---|---|---|
| 1 | Socle, dispositif, scène 1 (suspendre, graphique, pari) | livrée le 17 novembre 2026 |
| 2 | Scène 2 : les flèches (poids, force du ressort et leur somme) | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 3 | Scène 3 : la formule en tuiles, isoler $k$, réglage de g | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 4 | Scène 4 : le défi, peser un objet inconnu, surcharge | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 5 | Accroche, échauffement, trouvaille, carte souvenir, porte | écrite le 17 novembre 2026, image de la carte ajoutée le 18 |

## Tranches 3 à 5 : ce qui reste à valider

Ces tranches ont été écrites par Claude le soir du 17 novembre 2026, sans Jérôme, à partir du cadrage.

**Validé par Jérôme le 18 novembre 2026**, après avoir joué tout l'épisode sur son téléphone : les gestes algébriques, le signe moins avec les mêmes lettres, les mesures « faites pour le joueur », les réglages du défi (250 g, écart d'un gramme, limite à 420 g), le titre en deux temps, le « vrai ou légende ? » et la légende de l'image. **Deux points modifiés à sa demande** : la valeur de $k$ gardée (la pente, lue au triangle) et la pastille « élastique » (les deux étages du mot grec). Le triangle de pente reste **à essayer sur le téléphone**.

Scène 3, la formule :

- **Sept phases** : la loi en mots, le poids et $g$, les tuiles, isoler $k$, calculer $k$, la pente, le signe moins.
- **Les tuiles** traduisent une phrase affichée (« F vaut k fois x ») : c'est la réponse au point fragile « l'assemblage peut tourner au tâtonnement ». Une formule différente est relue en mots, sans dire « faux ». Giac accepte aussi $F = x\,k$.
- **Les gestes algébriques** offerts : diviser ou multiplier les deux membres par la lettre touchée, simplifier, échanger les membres, annuler. Chaque geste est vérifié par Giac avant d'être appliqué. Le cadrage range le choix des gestes parmi les décisions à ne pas trancher sans Jérôme : ceux-ci sont le minimum pour isoler $k$.
- **Diviser par $x$** : la scène rappelle que c'est permis parce que $x$ n'est pas nul.
- **$k$ est calculé ligne par ligne**, puis **lu comme une pente** : c'est la pente qui est gardée pour la suite (décision de Jérôme, 18 novembre 2026).
- **La pente** se lit sur un nouveau graphique, la force en fonction de l'allongement, avec un **triangle de pente** : le joueur touche deux de ses points, et Giac divise l'écart de force par l'écart d'allongement. Les mesures du second ressort (40 N/m) sont « faites pour le joueur », et la scène le dit.
- **Le signe moins** : la scène dit en toutes lettres que l'on change de point de départ ($x$ devient l'écart à la position de repos, $F$ la somme des deux forces), mais elle garde les mêmes lettres, comme le cadrage.

Scène 4, le défi :

- **L'objet inconnu** pèse 250 g ; il est dessiné comme une masse marquée « ? ».
- **Multiplier la force par $g$** au lieu de la diviser : c'est Giac qui refuse, à cause des unités.
- **La balance** donne 250 g, le ressort 251 g : l'écart est commenté.
- **La surcharge** : limite d'élasticité à 420 g, puis un supplément d'allongement qui grandit comme le carré du dépassement (`src/lib/ressort.js`). Les mesures à 500, 600 et 700 g sont faites pour le joueur, parce que la règle du montage est trop courte.

Tranche 5 :

- **Le titre** de l'épisode ne nomme Hooke qu'à partir de la trouvaille ; avant, il affiche « Le message codé ».
- **L'échauffement** : une erreur ouvre un détour d'une ou deux phrases, puis le joueur réessaie.
- **Les pastilles étymologiques** : ressort, élastique, force, vecteur, vérifiées dans le Dictionnaire de l'Académie française (9e édition). Celle d'« élastique » a été recoupée le 18 novembre 2026 avec le Trésor de la langue française : le grec *elastos* veut dire « étiré, ductile », et vient du verbe *elaunô*, « pousser ». La pastille donne les deux étages, et l'inventaire du projet a été corrigé.
- **Le « vrai ou légende ? »** porte sur le rôle prêté à Newton dans la disparition du portrait de Hooke.
- **L'image de la carte** : la planche des ressorts du livre de 1678, choisie par Jérôme et intégrée le 18 novembre 2026 (voir `CREDITS-IMAGES.md`). Sa légende est une proposition.
- **Les sources** de l'anecdote sont rangées dans `src/episodes/ep1/histoire.js` et affichées sur la carte.

## Où est quoi

```
index.html                 la page d'entrée, presque vide
src/main.js                le point de départ du programme
src/App.svelte             le composant principal : en-tête, étape en cours, chargement de Giac,
                           passage de la scène 1 à la scène 2
src/app.css                couleurs et réglages communs
src/lib/                   la logique pure, sans affichage
  valeurs.js                 une valeur et son origine (lue, calculée, admise)
  ressort.js                 le modèle du ressort : « le monde » de l'épisode (allongement et forces)
  giac.js                    charger Giac et lui parler
  arbre.js                   l'arbre d'expression : une formule, ses deux écritures, ses gestes
  fiche.svelte.js            quelle fiche d'origine est ouverte
  *.test.js                  les tests
src/composants/            les morceaux d'écran réutilisables
  Formule.svelte             une formule dessinée par KaTeX
  ValeurAffichee.svelte      un nombre que l'on peut toucher
  FicheOrigine.svelte        le panneau « d'où vient ce nombre ? »
  Montage.svelte             le dessin : ressort, règle, loupe, masses ; pour la scène 2,
                             les masses que l'on déplace et les flèches
  Fleche.svelte              une flèche de force
  Choix.svelte               une question à choix
  Graphique.svelte           le graphique, le pari, et le curseur de la scène 2
src/episodes/ep1/          l'épisode 1
  donnees.js                 la déclaration du concepteur : quelles valeurs, quelles origines
  Dispositif.svelte          la présentation du montage
  Scene1Suspendre.svelte     la scène 1
  Scene2Fleches.svelte       la scène 2
  Scene3Formule.svelte       la scène 3, avec ses quatre fichiers Scene3Tuiles, Scene3Isoler,
                             Scene3Pente et Scene3Signe
  Scene4Defi.svelte          la scène 4
  Accroche.svelte, Echauffement.svelte, Trouvaille.svelte, CarteSouvenir.svelte, Porte.svelte
                             les étapes qui encadrent les scènes
  histoire.js                l'anecdote, les pastilles étymologiques et leurs sources
public/vendor/giac/        Giac, copié tel quel dans l'application
android/                   le projet Android, créé par Capacitor
essai-jour-1/              l'écran d'essai du jour 1, gardé pour mémoire (hors application)
LICENCES/                  les textes des licences
CREDITS-IMAGES.md          le registre des crédits d'images
```

## Lire un fichier `.svelte`

Un composant est un morceau d'écran. Son fichier a trois parties :

1. `<script>` : le JavaScript, c'est-à-dire les données du composant et ce qu'il sait faire.
2. Le HTML : ce qui s'affiche. Les accolades `{ }` y glissent une donnée ; `{#if …}` affiche sous condition ; `{#each …}` répète.
3. `<style>` : l'apparence, qui ne s'applique qu'à ce composant.

Quatre mots de Svelte reviennent partout :

| Mot | Ce qu'il fait |
|---|---|
| `$props()` | reçoit les réglages donnés par le composant parent |
| `$state(…)` | une boîte surveillée : quand son contenu change, l'écran se met à jour |
| `$derived(…)` | une valeur recalculée toute seule à partir d'autres |
| `$effect(…)` | du code relancé chaque fois qu'une donnée qu'il utilise change |

Pour commencer la lecture : `src/lib/valeurs.js`, puis `src/episodes/ep1/donnees.js`, puis `src/episodes/ep1/Scene1Suspendre.svelte`.

Pour la scène 2 : la fin de `src/lib/ressort.js` (« LES FORCES »), puis `src/composants/Fleche.svelte`, puis `src/episodes/ep1/Scene2Fleches.svelte`.

## Les commandes

À lancer dans ce dossier.

| Commande | Effet |
|---|---|
| `npm install` | télécharge les bibliothèques (une fois, après avoir récupéré le projet) |
| `npm run dev` | sert l'application sur l'ordinateur ; l'adresse s'affiche, à ouvrir dans Chrome |
| `npm test` | lance les tests de la logique pure |
| `npm run build` | assemble l'application dans `dist/` |
| `npm run android` | assemble, puis recopie `dist/` dans le projet Android |

**Ouvrir directement une étape** pendant le développement : avec `npm run dev`, ajouter `#` et le nom de l'étape à la fin de l'adresse (par exemple `http://localhost:5173/#scene3`). L'étape s'ouvre avec un carnet rempli comme si les scènes précédentes avaient été jouées. Les noms : `accroche`, `dispositif`, `echauffement`, `scene1`, `scene2`, `scene3`, `scene4`, `trouvaille`, `carte`, `porte`. Ce raccourci n'a aucun effet dans l'application installée sur le téléphone.

## Fabriquer et installer l'APK

Sur la machine de Jérôme, dans PowerShell :

```powershell
npm run android
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\jbr-21.0.11"
cd android
.\gradlew.bat assembleDebug
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\debug\app-debug.apk
```

L'APK se trouve dans `android/app/build/outputs/apk/debug/app-debug.apk`.

Deux pièges connus (détails dans `../JOUR-1-RESULTATS.md`) :

- Capacitor 8 demande un **JDK 21**. Le Java 25 fourni avec Android Studio fait échouer la construction.
- **Refuser la mise à niveau du plugin Android Gradle** quand Android Studio la propose : Capacitor 8 est prévu pour la version 8.13 de ce plugin et Gradle 8.14.3.

## Licences

Le code de ce projet est publié sous licence GPL, version 3 ou ultérieure, comme l'exige l'embarquement de Giac.

- Giac / Xcas : B. Parisse et R. De Graeve, Institut Fourier, Université Grenoble Alpes. GPL3. Version embarquée : `giac 1.9.0`, fichier `giacwasm.js` de l'archive https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs.tar.gz (datée du 22 octobre 2025). Texte de la licence : `LICENCES/Giac-GPL-3.0.txt`.
- KaTeX : licence MIT, `LICENCES/KaTeX-MIT.txt`.
- Svelte, Vite, Capacitor : licence MIT.
