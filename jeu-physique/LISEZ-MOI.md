# Jeu de physique — POC, épisode 1

Application Android (APK) pour apprendre la physique en jouant. Ce dépôt contient le POC : l'épisode 1, « Le ressort de Hooke ». Le cadrage complet est dans `../CADRAGE.md`.

État au 17 novembre 2026 : **tranche 1** (dispositif et scène 1). Les scènes 2 à 4, l'accroche, l'échauffement, la carte souvenir et la porte ne sont pas encore écrits.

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

## Découpage de l'épisode 1

| Tranche | Contenu | État |
|---|---|---|
| 1 | Socle, dispositif, scène 1 (suspendre, graphique, pari) | livrée le 17 novembre 2026 |
| 2 | Scène 2 : les flèches (poids et force du ressort) | à faire |
| 3 | Scène 3 : la formule en tuiles, isoler $k$, réglage de g | à faire |
| 4 | Scène 4 : le défi, peser un objet inconnu, surcharge | à faire |
| 5 | Accroche, échauffement, trouvaille, carte souvenir, porte | à faire |

## Où est quoi

```
index.html                 la page d'entrée, presque vide
src/main.js                le point de départ du programme
src/App.svelte             le composant principal : en-tête, étape en cours, chargement de Giac
src/app.css                couleurs et réglages communs
src/lib/                   la logique pure, sans affichage
  valeurs.js                 une valeur et son origine (lue, calculée, admise)
  ressort.js                 le modèle du ressort : « le monde » de l'épisode
  giac.js                    charger Giac et lui parler
  fiche.svelte.js            quelle fiche d'origine est ouverte
  *.test.js                  les tests
src/composants/            les morceaux d'écran réutilisables
  Formule.svelte             une formule dessinée par KaTeX
  ValeurAffichee.svelte      un nombre que l'on peut toucher
  FicheOrigine.svelte        le panneau « d'où vient ce nombre ? »
  Montage.svelte             le dessin : ressort, règle, loupe, masses
  Graphique.svelte           le graphique et le pari
src/episodes/ep1/          l'épisode 1
  donnees.js                 la déclaration du concepteur : quelles valeurs, quelles origines
  Dispositif.svelte          la présentation du montage
  Scene1Suspendre.svelte     la scène 1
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

## Les commandes

À lancer dans ce dossier.

| Commande | Effet |
|---|---|
| `npm install` | télécharge les bibliothèques (une fois, après avoir récupéré le projet) |
| `npm run dev` | sert l'application sur l'ordinateur ; l'adresse s'affiche, à ouvrir dans Chrome |
| `npm test` | lance les tests de la logique pure |
| `npm run build` | assemble l'application dans `dist/` |
| `npm run android` | assemble, puis recopie `dist/` dans le projet Android |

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
