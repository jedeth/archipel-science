# Jour 1 — Test de Giac dans la WebView Android

Consigne pour Claude Code, à lire après `CADRAGE.md` (même dossier du projet).
Rédigée le 15 novembre 2026. Rien de ce qui suit n'a encore été exécuté : c'est précisément l'objet de cette journée.

---

## 1. Pourquoi ce test

Tout le POC repose sur une hypothèse non vérifiée : Giac, compilé en WebAssembly, fonctionne dans la WebView d'une APK Android, sans réseau. Si elle est fausse, l'architecture change. On le vérifie donc avant d'écrire la moindre ligne de l'épisode 1.

## 2. Les cinq questions auxquelles répondre

1. Giac se charge-t-il dans la WebView d'une APK Capacitor, téléphone en mode avion ?
2. En combien de temps, et pour quel poids d'APK ?
3. KaTeX affiche-t-il correctement le LaTeX produit par Giac ?
4. Un symbole étiqueté avec `\htmlData` est-il touchable au doigt, et sait-on lequel a été touché ?
5. Giac calcule-t-il avec des unités dans cette version ?

## 3. Ce qu'on ne fait pas aujourd'hui

Pas d'épisode, pas d'arbre d'expression, pas de graphique, pas de mise en forme soignée, pas de Play Store. Un seul écran d'essai, laid mais lisible.

## 4. Règles de travail

- **Code exhaustivement commenté, en français, pour un débutant.** Jérôme apprend à coder en lisant ce code.
- **Expliquer chaque commande à Jérôme avant de la lancer**, en une phrase.
- **JavaScript simple, sans framework ni outil d'assemblage.** Le choix d'un cadre de développement n'est pas tranché.
- **Aucune ressource chargée depuis Internet à l'exécution.** Pas de lien vers un CDN. Tout est copié dans le dossier `www/`.
- **Ne pas contourner seul un blocage.** S'arrêter, noter le message d'erreur exact, proposer des pistes à Jérôme.
- **Licence** : Giac est sous GPL3. Noter la version embarquée et l'adresse de l'archive utilisée, et copier le texte de la licence dans le projet.

## 5. Étapes

### 5.1 Vérifier l'environnement

- `node -v` : la version stable actuelle de Capacitor (la 8, au 15 novembre 2026) demande Node 22 ou plus.
- Android Studio 2025.2.1 ou plus récent. Le JDK nécessaire est fourni avec Android Studio.
- Téléphone branché, débogage USB activé : `adb devices` doit l'afficher.
- Vérifier la dernière version **stable** de Capacitor avec `npm view @capacitor/core version` et relire ses prérequis sur la documentation officielle. Ne pas installer de préversion : Capacitor 9 est documenté en avance et demande Node 24 et un Android Studio plus récent.

### 5.2 Créer le projet

Structure visée :

```
jeu-physique/
  www/                  ← tout ce que la WebView affichera
    index.html
    css/essai.css
    js/essai.js
    vendor/giac/        ← les fichiers de Giac
    vendor/katex/       ← KaTeX et ses polices
  LICENCES/             ← textes des licences (GPL3 de Giac, MIT de KaTeX)
  package.json
  capacitor.config.json
  android/              ← projet Android, créé par Capacitor
```

Commandes (à expliquer une par une) :

```
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init
npx cap add android
```

Pendant `npx cap init`, indiquer `www` comme dossier web.

**Décision à demander à Jérôme avant `npx cap init` : l'identifiant de l'application** (de la forme `fr.undomaine.jeuphysique`). Une fois l'application publiée sur le Play Store, cet identifiant ne peut plus changer.

### 5.3 Embarquer Giac

- Télécharger l'archive officielle : https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs.tar.gz
- Lister son contenu et le montrer à Jérôme.
- Étudier la page d'exemple minimale de B. Parisse pour voir comment le module est chargé et appelé : https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs/simple.html
- Copier dans `www/vendor/giac/` les seuls fichiers nécessaires. On s'attend à `giacwasm.js` et `giacwasm.wasm` : **à confirmer en lisant l'archive**, ces noms ne figurent pas sur la page officielle.
- Noter la version (le site annonce la version stable 2.0.0-21, mise à jour de février 2026).

Points d'attention connus :

- **Nom de la fonction d'entrée.** Les exemples récents appellent `caseval` ; d'anciens exemples utilisent le nom interne `_ZN4giac7casevalEPKc`. Vérifier ce que cette version exporte.
- **Emplacement du fichier `.wasm`.** Le fichier JavaScript doit savoir où le trouver (réglage `locateFile` de l'objet `Module`, si nécessaire).
- **Type du fichier `.wasm`.** Le chargement « en flux » (`WebAssembly.instantiateStreaming`) exige que le fichier soit servi avec le type `application/wasm`. Si la WebView ne le fait pas, le chargement classique (lire le fichier en entier, puis `WebAssembly.instantiate`) fonctionne quel que soit le type. Vérifier lequel des deux est utilisé, et que le repli existe.
- **Ne pas activer le plugin CapacitorHttp.** Il remplace la fonction `fetch` du navigateur et a déjà posé des problèmes de chargement de fichiers WebAssembly.
- **Charger Giac après le premier affichage**, avec un message d'état à l'écran, et chronométrer avec `performance.now()`.

Esquisse de l'appel, à adapter (non testée) :

```js
// "caseval" est la porte d'entrée de Giac : on lui donne une commande sous forme de texte,
// et il rend le résultat sous forme de texte.
// "Module" est l'objet créé par le fichier JavaScript de Giac une fois chargé.
const caseval = Module.cwrap("caseval", "string", ["string"]);

// Exemple : on demande une factorisation, enveloppée dans latex()
// pour recevoir directement du code LaTeX.
let reponse = caseval("latex(factor(x^4-1))");

// Giac rend le LaTeX entouré de guillemets : on les retire s'ils sont présents.
if (reponse.startsWith('"') && reponse.endsWith('"')) {
  reponse = reponse.slice(1, -1);
}
```

### 5.4 Embarquer KaTeX

- `npm install katex`
- Copier depuis `node_modules/katex/dist/` vers `www/vendor/katex/` : `katex.min.js`, `katex.min.css` et le dossier `fonts/` en entier (sans les polices, les formules s'affichent mal).

### 5.5 L'écran d'essai

Un seul écran, cinq blocs :

- **A. État** : « Giac : chargement… », puis « Giac prêt en N ms ».
- **B. Calcul** : un champ prérempli avec `factor(x^4-1)` et un bouton « Calculer ». Afficher le résultat brut de Giac, puis le même résultat passé par `latex()` et dessiné par KaTeX.
- **C. Unités** : trois boutons d'exemple, `10_m/2_s`, `mksa(3_J)` et `1_m+1_s`. Afficher la réponse exacte de Giac pour chacun, y compris le message d'erreur du troisième (on additionne des mètres et des secondes).
- **D. Toucher** : la formule $F = k\,x$ dont chaque symbole est étiqueté. Quand on touche un symbole, afficher « Tu as touché : k ». Vérifier que la cible est assez grande pour un doigt.
- **E. Mesures** : temps de chargement de Giac, durée du premier calcul, durée d'un deuxième calcul.

Esquisse du bloc D, à adapter (non testée) :

```js
// Le texte LaTeX à afficher. Chaque symbole est enveloppé dans \htmlData{noeud=...}{...} :
// KaTeX fabriquera pour lui une balise <span data-noeud="..."> que l'on retrouvera au toucher.
// Attention : dans une chaîne JavaScript, la barre oblique inverse s'écrit en double (\\).
const formule = "\\htmlData{noeud=F}{F} = \\htmlData{noeud=k}{k}\\,\\htmlData{noeud=x}{x}";

// On récupère dans la page la boîte où la formule doit apparaître.
const boite = document.getElementById("formule");

// On demande à KaTeX de dessiner la formule dans cette boîte.
katex.render(formule, boite, {
  trust: true,         // autorise les commandes \html..., refusées par défaut par sécurité
  strict: false,       // accepte ces commandes, qui ne font pas partie du LaTeX standard
  throwOnError: false  // en cas d'erreur, affiche le texte en rouge au lieu d'arrêter le programme
});

// On écoute les touchers (ou les clics) n'importe où dans la boîte.
boite.addEventListener("click", function (evenement) {
  // On remonte depuis l'élément touché jusqu'au premier parent qui porte l'étiquette data-noeud.
  const morceau = evenement.target.closest("[data-noeud]");
  // Si le doigt est tombé à côté d'un symbole étiqueté, on ne fait rien.
  if (morceau === null) { return; }
  // Sinon, on affiche le nom du nœud touché, lu dans l'étiquette.
  document.getElementById("touche").textContent = "Tu as touché : " + morceau.dataset.noeud;
});
```

### 5.6 Essayer d'abord dans le navigateur de l'ordinateur

Servir le dossier `www/` avec un petit serveur local et l'ouvrir dans Chrome. Si Giac ne marche pas ici, le problème ne vient pas d'Android : inutile d'aller plus loin avant de l'avoir réglé.

### 5.7 Construire et installer l'APK

```
npx cap sync android
npx cap open android
```

Dans Android Studio, lancer l'application sur le téléphone. Pour obtenir le fichier APK lui-même : dans le dossier `android/`, la commande `gradlew assembleDebug` le produit dans `android/app/build/outputs/apk/debug/`.

Pour voir la console de la WebView pendant que l'application tourne sur le téléphone : ouvrir `chrome://inspect` dans Chrome sur l'ordinateur.

### 5.8 Le test hors ligne

1. Passer le téléphone en mode avion (Wi-Fi coupé aussi).
2. Fermer complètement l'application, puis la rouvrir : c'est le démarrage « à froid ».
3. Dérouler les blocs A à E et noter les résultats.
4. Fermer et rouvrir une seconde fois, pour comparer les temps.

## 6. Critères de réussite

- [ ] L'APK s'installe et s'ouvre en mode avion.
- [ ] `factor(x^4-1)` renvoie une forme factorisée, dessinée par KaTeX avec ses polices.
- [ ] Au moins un calcul avec unités aboutit.
- [ ] Toucher $k$ affiche « Tu as touché : k ».
- [ ] Le temps de chargement de Giac à froid est mesuré. Repère proposé, à discuter avec Jérôme : moins de 5 secondes.
- [ ] La taille de l'APK est notée.

## 7. Compte rendu attendu

Un fichier `JOUR-1-RESULTATS.md` à la racine du projet, avec :

- les versions : Node, Capacitor, Android Studio, Android du téléphone, WebView du téléphone, Giac, KaTeX ;
- les réponses aux cinq questions de la section 2, avec les mesures ;
- les réponses exactes de Giac aux trois exemples d'unités ;
- les problèmes rencontrés et la façon dont ils ont été réglés ;
- ce qui reste incertain.

Jérôme reportera ce compte rendu dans le projet pour la suite de la discussion.

## 8. Si le test échoue

- **Giac ne se charge pas** : relever l'erreur exacte dans la console. Vérifier le repli de chargement décrit en 5.3. Si l'archive contient aussi une version JavaScript sans WebAssembly, l'essayer et comparer.
- **Giac se charge mais c'est trop lent ou trop lourd** : noter les chiffres et revenir vers Jérôme.
- **Dans tous les cas, ne pas changer de moteur de calcul seul.** Les replis à discuter avec Jérôme sont SymPy dans une application native (Chaquopy) et Compute Engine en JavaScript.

## 9. Ce qui est vérifié, ce qui ne l'est pas

Relevé dans la documentation le 15 novembre 2026 :

- l'adresse de l'archive Giac, la page d'exemple et le numéro de version ;
- l'appel par `caseval` (texte en entrée, texte en sortie) et la sortie LaTeX par `latex()` ;
- les commandes `\htmlData` et `\htmlId` de KaTeX et les options `trust` et `strict` ;
- les prérequis de Capacitor 8.

Non vérifié :

- que Giac en WebAssembly fonctionne dans la WebView Android (c'est le test) ;
- les noms exacts des fichiers dans l'archive ;
- les réponses exactes de Giac aux exemples d'unités ;
- les deux esquisses de code, qui n'ont pas été exécutées.

## 10. Références

- Xcas, site officiel : https://xcas.univ-grenoble-alpes.fr/en.html
- Appeler Giac depuis JavaScript : https://xcas.univ-grenoble-alpes.fr/forum/viewtopic.php?t=1266 et https://xcas.univ-grenoble-alpes.fr/forum/viewtopic.php?t=2787
- Unités dans Giac : https://www-fourier.univ-grenoble-alpes.fr/%7eparisse/giac/doc/en/cascmd_en/cascmd_en690.html
- KaTeX, fonctions prises en charge et options : https://katex.org/docs/supported et https://katex.org/docs/options
- Capacitor, passage à la version 9 (pour savoir ce qu'il ne faut pas installer par mégarde) : https://capacitorjs.com/docs/next/updating/9-0
- Chargement d'un fichier WebAssembly avec CapacitorHttp, problème connu : https://github.com/ionic-team/capacitor/issues/6123
