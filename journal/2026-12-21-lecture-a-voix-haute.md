# La lecture à voix haute (V2-J, pour Lélio)

*21/12/2026, Claude Code, sur le PC. Branche `lecture-a-voix-haute`, partie de `main` à `492ac2d`
(les PR #101 et #102 fusionnées). Brief de claude.ai du 21/12 (`PROCHAINE-TRANCHE.md`).*

## Ce que fait la tranche

Lélio (CM2) teste la pré-version et lit encore lentement. Quand le parent l'a demandé, un 🔊 discret
près d'une consigne la lui lit, avec **la voix de l'appareil** : rien ne passe par le réseau, et cela
marche hors ligne. **Rien n'est jamais imposé** : c'est un bouton, il n'y a pas de lecture
automatique.

## Le réglage par enfant : serveur → hôte → jeu

Il suit exactement le chemin de « montrer les étapes en préparation » (17/12).

- **Serveur** (`olympiade/serveur.js`) : `POST /api/parent/lecture-a-voix-haute/:eleve`, avec
  `{ lectureAVoixHaute: true | false }`. Vrai : la clé `lectureAVoixHaute: true` entre dans la
  progression de l'enfant. Faux : la clé disparaît. `modifieLe` est daté après l'ancien, pour que
  l'appareil reprenne la version du serveur. La route renvoie 400 pour un réglage abîmé, 403 à un
  élève, 409 avant la première partie. « Tout réinitialiser » garde la clé, comme l'en-tête des
  cartes et « en préparation ». Elle est dans `olympiade/docs/routes.md`.
- **Page du parent** (`prive/parent.html`, `client/js/parent.js`) : une case « Lire les consignes à
  voix haute », juste sous « Montrer les étapes en préparation » (dans « Tout le détail »), avec sa
  ligne d'état (« Enregistré : noe le verra à sa prochaine ouverture du jeu. »).
- **Jeu** (`lib/hote.js`) : la lecture de l'hôte porte le drapeau, comme `montrerEnPreparation`.
  Les deux passent désormais par une petite fonction, `reglagesDuParent`, qui ne garde un drapeau
  que s'il vaut `true`. `hote.svelte.js` l'expose sous le nom de **`hote.lectureAVoixHaute`**.
- **Hors ligne** : la lecture de l'hôte est déjà gardée dans le carnet de l'appareil
  (`garderLaLecture` / `derniereLecture`). Le drapeau y est donc aussi, relu et revérifié (une note
  retouchée qui dirait `"oui"` ne l'allume pas). Sans hôte (le jeu ouvert seul, l'APK), il n'y a pas
  de 🔊 : le réglage est par enfant.

## Le lecteur : `jeu-physique/src/lib/voix.js`

- `lire(texte, aLaFin)` coupe toute lecture en cours (une voix à la fois). Il lit ensuite avec une
  **voix française** (`fr-FR`, sinon une autre voix `fr-…`, même écrite `fr_BE` comme sur certains
  Android), à la vitesse **0,9**, un peu posée pour un lecteur débutant. `aLaFin` est appelée une
  seule fois, que la lecture se termine, échoue ou soit coupée. Chrome ne signale pas toujours une
  lecture coupée : le lecteur s'en charge lui-même.
- `arreter()` coupe la lecture, seulement si la voix parle : Chrome perd parfois une lecture lancée
  juste après un `cancel()` à vide.
- `disponible()` : il faut `speechSynthesis`, `SpeechSynthesisUtterance` et **au moins une voix de
  l'appareil**. `surveillerLesVoix` écoute `voiceschanged`, car les voix arrivent parfois après
  l'ouverture de la page.
- **Jamais une voix du réseau.** Certaines voix d'un navigateur passent par Internet ; elles le
  disent par `localService === false` (par exemple « Google français » dans Chrome sur un
  ordinateur). Elles sont écartées. Un appareil qui n'aurait que celles-là n'a pas de 🔊. C'est la
  règle « la voix vient du système, hors ligne » prise à la lettre (question 2).
- **Les formules : `texteALire(enonce)`.** L'énoncé est dit tel qu'on le lit, et les formules entre
  « $ » sont mises en mots. Les nombres et les signes `+ − × ÷ = < >` se disent en mots ; une
  fraction se dit « 3 sur 4 » ; une puissance « au carré », « au cube » ou « puissance n » ; on sait
  dire aussi les racines, les vecteurs (« vecteur A B ») et les pourcentages. Les majuscules collées
  sont épelées (« A B C »), et `10^{\ldots}` se dit « 10 puissance combien ». **Une formule qu'on ne
  sait pas dire est sautée** (`formuleEnMots` rend null) : le code LaTeX n'est jamais lu. Dans le
  texte, « 34 − 12 » se dit « 34 moins 12 ». Les énoncés ne portent pas de version « mot à mot » :
  c'est donc cette mise en mots qui en tient lieu.

## Le bouton : `jeu-physique/src/composants/BoutonLire.svelte`

Un rond clair de 44 px (la taille d'un doigt), bordé du trait des cartes, sans animation. Toucher
lit ; retoucher pendant la lecture arrête, et l'icône le montre (🔊 ↔ ⏹, « Lire à voix haute » ↔
« Arrêter la lecture », `aria-pressed`). Il ne paraît que si `hote.lectureAVoixHaute` **et**
`disponible()`. Quand l'exercice change ou que l'écran se ferme, la lecture en cours se tait.

**Où il est posé :**
1. **sur l'énoncé de « Ma séance »** (`seance/Seance.svelte`), à droite du texte. Il lit l'énoncé,
   puis la ligne « quoi faire » des tuiles et de la chasse quand il y en a une (« Touche les nombres
   de la réponse, dans l'ordre. ») ;
2. **sur la découverte de « Ta séance »** (`accueil/Aujourd-hui.svelte`), à droite du titre de
   l'étape. Il lit « Découvrir. Le sondage. Le sondage de la cantine. », c'est-à-dire l'île puis
   l'étape. La carte de la découverte n'a pas d'autre consigne que ce titre.

Plus tard, pas maintenant : les énoncés des cartes, les pastilles d'histoire, la consigne dans
l'étape elle-même.

## La vérification

- **`src/lib/voix.test.js`** (16 essais, avec une fausse synthèse vocale) :
  - `lire` parle, en français, lentement ; `arreter` coupe et signale la fin ;
  - une seule voix à la fois ; la fin n'est signalée qu'une fois ;
  - `disponible` est faux sans voix, sans synthèse, ou avec seulement des voix du réseau ;
  - les voix arrivées en retard sont prises en compte ;
  - une panne de la synthèse est absorbée ;
  - les formules mises en mots, et une formule illisible sautée.
- **`src/lib/hote.test.js`** (3 essais de plus) : le drapeau se lit seulement quand il vaut `true` ;
  il voyage à côté de « en préparation » sans y toucher ; il se garde dans le carnet.
- **`olympiade/test/serveur.test.js`** (1 essai) : la route (409, 400, 403, 200, rien d'autre n'est
  touché, gardée par « tout réinitialiser », décocher retire la clé).
- **Le banc `jeu-physique/essais/lecture_a_voix_haute.py`** : vrai serveur, données jetables, noe en
  CE2 comme Lélio. Dans Chrome sans écran, il n'y a souvent aucune voix : une fausse synthèse est donc
  posée avant le jeu, avec une voix française « de l'appareil », et elle note ce qu'on lui fait dire.
  **27/27** :
  - 409 avant la première partie ;
  - réglage éteint : pas de 🔊 ;
  - le parent coche **la vraie case de sa page** ;
  - le 🔊 paraît sur la découverte et sur l'énoncé, et rien n'est lu tout seul ;
  - un toucher lit, en `fr-FR` à 0,9, sans code ; ⏹ pendant la lecture, retoucher arrête ;
  - l'exercice suivant fait taire la lecture ;
  - **hors ligne**, le 🔊 est toujours là et lit ;
  - le parent décoche : le 🔊 disparaît ;
  - aucune erreur dans les pages.

  Captures (dans `essais/captures/`, que git ignore) : `lecture-0-page-du-parent.png`,
  `lecture-1-eteinte.png`, `lecture-2-ta-seance.png`, `lecture-3-ma-seance-en-lecture.png`,
  `lecture-4-ma-seance.png`, `lecture-5-hors-ligne.png`. Toutes regardées à 390 px.
- `npm test` à la racine : vert (58 ; 842 dont 7 sautés sous Windows ; 4 489).

## Un écart avec le brief

Le brief renvoie à « `V2-PLAN-DE-REFONTE.md` § 3.9 » et à un chantier « V2-J ». Le plan n'avait ni
l'un ni l'autre : ses sections s'arrêtent à 3.8, ses chantiers à V2-I. Je les ai ajoutés : un § 3.9
« La lecture à voix haute » et une ligne « V2-J », marquée faite.

## Questions

1. **L'essai sur le vrai téléphone de Lélio** (une fois en ligne) : cocher la case pour lui, ouvrir
   « Ma séance », toucher le 🔊. La voix française de son appareil est-elle là, et la vitesse 0,9
   lui convient-elle ? Sinon, 0,8 ou 1, cela se change en une ligne (`VITESSE`, `lib/voix.js`). —
   Jérôme.
2. **Les voix du réseau écartées.** Sur un ordinateur, Chrome propose parfois une voix « Google »
   plus naturelle, mais qui passe par Internet. On ne la prend jamais. S'il arrivait qu'un appareil
   n'ait **que** ces voix-là, Lélio n'aurait pas de 🔊. On garde la règle stricte ? (C'est ma
   recommandation : les téléphones Android ont une voix française locale.) — Jérôme.
3. **Où l'étendre ensuite** : la consigne dans l'étape même (l'atelier, le défi), les énoncés des
   cartes, les pastilles d'histoire, l'Olympiade ? — Jérôme et claude.ai.
4. **Rien n'est en ligne.** La mise en service demande le build du jeu et la reconstruction du
   conteneur (la route du serveur est neuve). — Jérôme.
