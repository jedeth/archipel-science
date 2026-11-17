# Jour 1 — Résultats du test de Giac dans la WebView Android

Compte rendu de la consigne `JOUR-1-TEST-GIAC.md`.
État au 17 novembre 2026, en fin de séance : **le test est concluant.** Giac en WebAssembly se charge et calcule dans la WebView de l'APK, hors ligne, sur le téléphone de Jérôme. Les six critères de réussite sont remplis ; Giac se charge en 354 ms à froid, en mode avion. Les sections 2, 3 et 6 ci-dessous datent d'avant l'arrivée de Giac : la section 8 les complète et fait foi.

---

## 1. Versions

| Élément | Version | Vérifié comment |
|---|---|---|
| Node | 24.12.0 | `node -v` |
| npm | 11.6.2 | `npm -v` |
| Capacitor (core, cli, android) | 8.6.2 | `npm ls` |
| KaTeX | 0.19.1 | `npm ls`, et affiché par la page |
| Android Studio | 2026.2.2 (build AI-262.10968.63.2622.16730706) | `product-info.json` |
| Java intégré à Android Studio | 25.0.4 (JetBrains) | fichier `jbr\release` |
| Gradle imposé par Capacitor 8 | 8.14.3 | `gradle-wrapper.properties` |
| Cibles Android du projet | minSdk 24, compileSdk 36, targetSdk 36 | `android/variables.gradle` |
| Giac | **non relevée** | archive pas encore téléchargée |
| JDK utilisé pour construire | 21.0.11 (JetBrains, `.jdks\jbr-21.0.11`) | fichier `release` |
| Téléphone | Samsung Galaxy S24 Ultra (SM-S928B) | `adb shell getprop` |
| Android du téléphone | 17 (API 37) | `adb shell getprop` |
| WebView du téléphone | com.google.android.webview 157.0.8103.38 | `adb shell dumpsys webviewupdate` |
| APK de débogage, **sans Giac** | 4,88 Mo (5 118 656 octets) | taille du fichier `app-debug.apk` |

Android Studio est installé dans `C:\Users\jde-thesut\Downloads\android-studio-rabbit2-windows\android-studio`. Le SDK Android est dans `C:\Users\jde-thesut\AppData\Local\Android\Sdk` ; `adb` s'y trouve mais n'est pas dans le PATH.

## 2. Les cinq questions

| Question | Réponse au 17 novembre |
|---|---|
| 1. Giac se charge-t-il dans la WebView, en mode avion ? | **Pas encore testé** |
| 2. En combien de temps, pour quel poids d'APK ? | **Pas encore mesuré** |
| 3. KaTeX affiche-t-il le LaTeX produit par Giac ? | **Pas encore testé** (KaTeX seul fonctionne dans Chrome, avec ses polices embarquées) |
| 4. Un symbole étiqueté avec `\htmlData` est-il touchable ? | **Oui dans Chrome sur l'ordinateur**, en émulation de téléphone ; pas encore testé au doigt sur le téléphone |
| 5. Giac calcule-t-il avec des unités ? | **Pas encore testé** |

Détail de la question 4, dans Chrome (fenêtre de 400 px de large, écran tactile émulé) : avec les options `trust: true` et `strict: false`, KaTeX produit bien des balises portant `data-noeud`, et un toucher affiche « Tu as touché : F », « k » ou « x ». Zones sensibles mesurées, formule en 44 px avec une marge intérieure ajoutée : F 72 × 82 px, k 45 × 82 px, x 46 × 82 px. La largeur de k et de x est un peu sous le repère de 48 px d'Android.

## 3. Réponses exactes de Giac aux exemples d'unités

Aucune pour l'instant : `10_m/2_s`, `mksa(3_J)` et `1_m+1_s` restent à essayer.

## 4. Ce qui est fait

- Projet créé dans `jeu-physique/` : `package.json`, `capacitor.config.json` (identifiant provisoire `fr.jeuphysique.essaigiac`, nom « Essai Giac », dossier web `www`), projet Android dans `android/`.
- KaTeX copié dans `www/vendor/katex/` : `katex.min.js` (273 ko), `katex.min.css` (25 ko), 60 fichiers de polices (1,03 Mo).
- Licences dans `LICENCES/` : texte de la GPL3 (pour Giac), licence MIT de KaTeX.
- Écran d'essai écrit et commenté : `www/index.html`, `www/css/essai.css`, `www/js/essai.js`, avec les cinq blocs A à E.
- Vérifié dans Chrome : la page s'affiche sans défilement horizontal à 400 px, KaTeX se charge, le bloc D répond, et l'absence de Giac est signalée par un message rouge au lieu d'un écran figé.

La partie de `essai.js` qui charge Giac suit l'esquisse de la consigne. Elle n'a pas été confrontée aux vrais fichiers de Giac.

## 5. Problèmes rencontrés

### 5.1 Le serveur de l'Institut Fourier ne répond plus (non réglé)

`www-fourier.univ-grenoble-alpes.fr` a répondu en début de séance, puis a cessé d'accepter les connexions : `curl: (28) Failed to connect to www-fourier.univ-grenoble-alpes.fr port 443 after 21 s`. Le reste d'Internet répond, y compris `xcas.univ-grenoble-alpes.fr`, dont tous les liens de téléchargement renvoient vers le serveur muet. Cause inconnue : panne passagère, ou blocage temporaire après plusieurs lectures partielles rapprochées de ma part.

Aucune autre source de Giac n'a été cherchée. Une tentative de téléchargement est relancée toutes les cinq minutes, une requête à la fois.

Ce qui a pu être relevé avant la coupure :

- l'archive `giacjs.tar.gz` pèse 11 528 633 octets et porte la date du 22 octobre 2025 (la consigne annonçait une mise à jour de février 2026) ;
- `giacjs/giacwasm.js` pèse 19 016 229 octets ; `giacjs/giacwasm.wasm` n'existe pas (erreur 404). Le WebAssembly est donc probablement inclus dans le fichier JavaScript, ce qui reste à confirmer en ouvrant l'archive ;
- la page `simple.html` charge `giacsimple.js` et appelle `UI.eval_input`, sans `Module.cwrap("caseval", …)` apparent.

### 5.2 Pas de JDK compatible pour construire l'APK (en cours, par Jérôme)

Capacitor 8 impose Gradle 8.14.3, qui demande un JDK de 21 à 24.

- Avec le Java 25 d'Android Studio : `BUG! exception in phase 'semantic analysis' in source unit '_BuildScript_' Unsupported class file major version 69`.
- Avec le Java 17 présent dans `.jdks\ms-17.0.18` : la construction avance jusqu'à la compilation, puis `error: invalid source release: 21` (tâche `:capacitor-android:compileDebugJavaWithJavac`).

Décision de Jérôme : installer le JDK 21 depuis Android Studio (Settings > Build, Execution, Deployment > Build Tools > Gradle > Gradle JDK > Download JDK… > 21).

**Réglé le 17 novembre** : JDK 21.0.11 téléchargé par Android Studio dans `.jdks\jbr-21.0.11`. La construction en ligne de commande l'utilise par la variable `JAVA_HOME`.

Précision sur 5.1 : d'après Jérôme, le serveur de l'Institut Fourier est inaccessible depuis le VPN du rectorat. Les tentatives de téléchargement ont été arrêtées ; Giac sera récupéré hors VPN.

### 5.3 Aucun téléphone détecté (réglé)

Le téléphone est maintenant vu par `adb devices`.

### 5.4 Android Studio a mis le projet à niveau vers des outils trop récents (réglé)

À l'ouverture du projet, l'assistant de mise à niveau d'Android Studio a réécrit trois fichiers : plugin Android Gradle 8.13.0 → 9.5.1 (`android/build.gradle`), Gradle 8.14.3 → 9.6.0 (`gradle-wrapper.properties`), et dix réglages de compatibilité ajoutés à `gradle.properties`. La construction échouait alors avec : `getDefaultProguardFile('proguard-android.txt') is no longer supported`.

Réglé en restaurant ces trois fichiers depuis le modèle d'origine de Capacitor 8 (`node_modules/@capacitor/cli/assets/android-template.tar.gz`). Android Studio a aussi ajouté le plugin `foojay-resolver-convention` à `settings.gradle` ; il sert à télécharger des JDK et a été laissé en place.

**À retenir : refuser la mise à niveau du plugin Android Gradle quand Android Studio la propose.** Capacitor 8 est prévu pour la génération 8 de ces outils.

### 5.5 Première APK installée, affichage non vérifié

`gradlew assembleDebug` réussit (BUILD SUCCESSFUL), `adb install` rend `Success` et l'application est lancée. Le téléphone étant verrouillé au moment de la capture d'écran, l'affichage sur le téléphone n'a pas été vu par Claude : à confirmer par Jérôme.

## 6. Ce qui reste incertain

- Tout ce qui concerne Giac : fichiers nécessaires, nom de la fonction d'entrée, mode de chargement, temps de chargement, poids ajouté à l'APK, comportement dans la WebView hors ligne, calcul avec unités.
- L'écart entre la date de l'archive (octobre 2025) et la version annoncée par la consigne (2.0.0-21, février 2026).
- La taille des cibles tactiles sur le vrai téléphone, dont la densité d'écran diffère de l'émulation.
- Le champ `license` de `package.json` vaut encore `ISC`, valeur par défaut de npm. Il devra porter la licence choisie par Jérôme, compatible avec la GPL3 de Giac.

## 7. Critères de réussite

- [x] L'APK s'installe et s'ouvre en mode avion. *(constaté par Jérôme)*
- [x] `factor(x^4-1)` renvoie une forme factorisée, dessinée par KaTeX avec ses polices. *(lu dans la page du téléphone)*
- [x] Au moins un calcul avec unités aboutit. *(lu dans la page du téléphone)*
- [x] Toucher $k$ affiche « Tu as touché : k ». *(constaté par Jérôme)*
- [x] Le temps de chargement de Giac à froid est mesuré : 354 ms, en mode avion. *(lu dans la page du téléphone, mode avion et redémarrage contrôlés par adb)*
- [x] La taille de l'APK est notée : 12,53 Mo.

## 8. Giac : ce qui a été établi après réception de l'archive

L'archive a été téléchargée par Jérôme hors VPN et déposée à côté de `CADRAGE.md`.

### 8.1 L'archive

- Adresse : https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs.tar.gz
- Taille : 11 528 633 octets. Empreinte SHA-256 : `822d86fb3662d52052a3d9d5d0b038a51ae49d6ec9b90d36a164afbb8266e9f7`.
- Contenu : `giacwasm.js` (19 016 229 octets, 22 octobre 2025), `giac.js` (19 867 481 octets, 2021, version sans WebAssembly), `giacsimple.js`, `simple.html`, `README.md`, `LICENSE` (GPL3, identique au texte de gnu.org), `package.json`, `package-lock.json`.
- **Version** : Giac se déclare lui-même `giac 1.9.0-xx` (commande `version()`). Le `package.json` de l'archive indique `1.6.0`. Aucun des deux ne correspond à la 2.0.0-21 annoncée par la consigne.

### 8.2 Ce qui est embarqué

Un seul fichier : `www/vendor/giac/giacwasm.js` (SHA-256 `a39869bb02000d0baaf8a24907a57552ab4b63f1944b53c222db8fba2840cb7c`), avec `LICENSE` à côté.

- **Pas de fichier `.wasm` séparé** : le WebAssembly est inclus en base64 dans `giacwasm.js`. Les points d'attention de la consigne sur l'emplacement du `.wasm` et le type `application/wasm` ne s'appliquent pas.
- **Porte d'entrée** : `caseval`, par `Module.cwrap("caseval", "string", ["string"])`. L'esquisse de la consigne était juste ; `essai.js` n'a pas eu à être modifié.
- `giacsimple.js` n'est pas embarqué : c'est l'interface de calculatrice de B. Parisse, et il charge MathJax depuis Internet.

### 8.3 Points à connaître

- **Le chargeur officiel évite le WebAssembly sur Chrome mobile.** Dans `giacsimple.js`, si le navigateur est Chrome et l'appareil un mobile, `giac.js` (sans WebAssembly) est chargé à la place de `giacwasm.js`. La raison n'est pas donnée dans le code. Notre page charge `giacwasm.js` directement : le test sur le téléphone dira si cette précaution nous concerne. En cas d'échec, `giac.js` est le repli prévu par la consigne (section 8).
- **Giac réserve 256 Mo de mémoire** au démarrage (`INITIAL_TOTAL_MEMORY = 268435456`).
- **`giacwasm.js` fait référence à un objet `UI` de la page** (`UI.disable3d`, `UI.add_evalf`, `UI.python_output`, etc.) pour les graphiques, le tableur et Python. Les calculs essayés s'en passent ; d'autres commandes pourraient échouer faute de cet objet.
- À chaque démarrage, Giac écrit dans la console : `WARNING: using emscripten GL emulation`. Sans effet constaté.

### 8.4 Résultats dans Chrome sur l'ordinateur (page servie en local, format téléphone émulé)

| Mesure | Valeur |
|---|---|
| Chargement de Giac | 636 ms |
| Premier calcul | 22 ms |
| Deuxième calcul | 2 ms |

Ces durées sont celles d'un ordinateur : elles ne disent rien du téléphone.

- `factor(x^4-1)` → `(x-1)*(x+1)*(x^2+1)`
- `latex(factor(x^4-1))` → `(x-1)\cdot (x+1) (x^{2}+1)`, dessiné par KaTeX sans erreur.

Réponses exactes aux exemples d'unités :

| Commande | Réponse de Giac |
|---|---|
| `10_m/2_s` | `5_(m*s^-1.0)` |
| `mksa(3_J)` | `3.0_(kg*m^2.0*s^-2.0)` |
| `1_m+1_s` | `GIAC_ERROR: Incompatible units Error: Bad Argument Value` |

À noter pour la suite : les exposants des unités sortent en nombres décimaux (`s^-1.0`, `m^2.0`), et `mksa` rend `3.0` au lieu de `3`.

### 8.5 Poids de l'APK

| APK de débogage | Taille |
|---|---|
| Sans Giac | 4,88 Mo (5 118 656 octets) |
| Avec Giac | 12,53 Mo (13 137 750 octets) |
| Poids ajouté par Giac | 7,65 Mo |

### 8.6 Résultats sur le téléphone (Galaxy S24 Ultra, Android 17, WebView 157.0.8103.38)

**Giac en WebAssembly se charge et calcule dans la WebView de l'APK Capacitor.** La précaution du chargeur officiel (pas de WebAssembly sur Chrome mobile) ne nous concerne pas sur cet appareil.

Deux sources, à ne pas confondre :

**a) Constaté par Jérôme sur le téléphone** : « Tout fonctionne, y compris le mode avion. » Les chiffres affichés en mode avion et au démarrage à froid n'ont pas été relevés.

**b) Lu par Claude dans la page de l'application**, par la prise de débogage de la WebView, lors d'une session où le mode avion était **désactivé** et dont on ne sait pas si c'était un démarrage à froid :

| Mesure | Valeur |
|---|---|
| Chargement de Giac | 377 ms |
| Premier calcul | 34 ms |
| Deuxième calcul | 2 ms |
| Porte d'entrée trouvée | `caseval` |

- `factor(x^4-1)` → `(x-1)*(x+1)*(x^2+1)` ; `latex(…)` → `(x-1)\cdot (x+1) (x^{2}+1)`, dessiné par KaTeX sans erreur, polices `KaTeX_Main` et `KaTeX_Math` chargées depuis l'APK.
- `10_m/2_s` → `5_(m*s^-1.0)`, identique à la réponse obtenue dans Chrome. Les deux autres boutons d'unités n'avaient pas été pressés dans cette session.
- Écran vu par la page : 384 × 750 px CSS, densité 1,875. Zones sensibles du bloc D : F 72 × 82, k 45 × 82, x 46 × 82 px CSS, comme dans Chrome.
- La page est servie à l'adresse interne `https://localhost/` (comportement normal de Capacitor), pas en `file://`.

**c) Démarrage à froid en mode avion**, lu par Claude et confirmé par Jérôme. Contrôlé par `adb` au moment de la lecture : mode avion activé, Wi-Fi coupé, et nouveau numéro de processus (5118 au lieu de 31617), donc l'application avait bien été fermée puis rouverte.

| Mesure | À froid, mode avion | Session précédente, en ligne |
|---|---|---|
| Chargement de Giac | 354 ms | 377 ms |
| Premier calcul | 25 ms | 34 ms |
| Deuxième calcul | 15 ms | 2 ms |

`factor(x^4-1)` et `10_m/2_s` rendent les mêmes réponses, KaTeX dessine sans erreur. Le réseau ne change rien, comme attendu : aucune ressource n'est chargée depuis Internet. Une seule mesure à froid a été relevée ; l'écart sur le deuxième calcul (15 ms contre 2 ms) n'est pas expliqué et reste dans l'ordre de grandeur du bruit.

Détail sans conséquence : la page annonce `navigator.onLine = true` même en mode avion. Cet indicateur n'est donc pas fiable pour savoir si l'appareil est hors ligne.

### 8.7 Réponses aux cinq questions

| Question | Réponse |
|---|---|
| 1. Giac se charge-t-il dans la WebView, en mode avion ? | **Oui** (mode avion constaté par Jérôme) |
| 2. En combien de temps, pour quel poids d'APK ? | **354 ms** à froid en mode avion (repère : moins de 5 s) ; APK de **12,53 Mo**, dont 7,65 Mo pour Giac |
| 3. KaTeX affiche-t-il le LaTeX produit par Giac ? | **Oui** pour `factor(x^4-1)` |
| 4. Un symbole étiqueté avec `\htmlData` est-il touchable ? | **Oui** (constaté par Jérôme) ; cibles k et x un peu étroites (45 px) |
| 5. Giac calcule-t-il avec des unités ? | **Oui**, et il refuse d'additionner des mètres et des secondes |

### 8.8 Ce qui reste incertain

- Le temps de chargement à froid repose sur une seule mesure (354 ms). Le second démarrage à froid prévu par la consigne, pour comparer, n'a pas été relevé.
- Le test n'a été fait que sur un téléphone haut de gamme récent. Rien n'est su d'un appareil modeste, où les 256 Mo réservés par Giac et les 19 Mo de JavaScript à lire pèseront davantage.
- La version exacte de Giac (`1.9.0-xx`) et son écart avec la 2.0.0-21 attendue.
- Les commandes de Giac qui dépendent de l'objet `UI` absent de notre page.
- Seul `factor(x^4-1)` a été passé de `latex()` à KaTeX : d'autres sorties LaTeX de Giac (unités, fractions, racines) peuvent contenir des commandes que KaTeX ne connaît pas.
