# Jeu de physique — POC, épisode 1

Application Android (APK) pour apprendre la physique en jouant. Ce dépôt contient le POC : l'épisode 1, « Le ressort de Hooke ». Le cadrage complet est dans `../CADRAGE.md`.

État au 17 novembre 2026 : **tranche 1** (dispositif et scène 1) livrée ; **tranche 2** (scène 2, les flèches) écrite sur la branche `tranche-2`, vérifiée sur ordinateur mais **pas encore essayée sur le téléphone**. Les scènes 3 et 4, l'accroche, l'échauffement, la carte souvenir et la porte ne sont pas encore écrits.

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
| 3 | Scène 3 : la formule en tuiles, isoler $k$, réglage de g | à faire |
| 4 | Scène 4 : le défi, peser un objet inconnu, surcharge | à faire |
| 5 | Accroche, échauffement, trouvaille, carte souvenir, porte | à faire |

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
  fiche.svelte.js            quelle fiche d'origine est ouverte
  *.test.js                  les tests
src/composants/            les morceaux d'écran réutilisables
  Formule.svelte             une formule dessinée par KaTeX
  ValeurAffichee.svelte      un nombre que l'on peut toucher
  FicheOrigine.svelte        le panneau « d'où vient ce nombre ? »
  Montage.svelte             le dessin : ressort, règle, loupe, masses ; pour la scène 2,
                             les masses que l'on déplace et les flèches
  Fleche.svelte              une flèche de force
  Graphique.svelte           le graphique, le pari, et le curseur de la scène 2
src/episodes/ep1/          l'épisode 1
  donnees.js                 la déclaration du concepteur : quelles valeurs, quelles origines
  Dispositif.svelte          la présentation du montage
  Scene1Suspendre.svelte     la scène 1
  Scene2Fleches.svelte       la scène 2
public/vendor/giac/        Giac, copié tel quel dans l'application
android/                   le projet Android, créé par Capacitor
essai-jour-1/              l'écran d'essai du jour 1, gardé pour mémoire (hors application)
LICENCES/                  les textes des licences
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

**Ouvrir directement la scène 2** pendant le développement : avec `npm run dev`, ajouter `#scene2` à la fin de l'adresse (par exemple `http://localhost:5173/#scene2`). La scène 2 s'ouvre avec les points qu'aurait donnés la scène 1. Ce raccourci n'a aucun effet dans l'application installée sur le téléphone.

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
