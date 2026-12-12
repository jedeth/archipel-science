# Brief pour Claude Code — Exerciseur de calcul algébrique

## 0. Contexte et rôle

Tu construis un **exerciseur ludique de calcul algébrique** (développement, factorisation, identités remarquables) destiné d'abord à un élève de **2nde générale**, et accessoirement à son père (professeur de mathématiques, administrateur du serveur) qui veut suivre la progression et se mesurer à lui lors de petits défis.

Le propriétaire du projet est Jérôme. Il se définit comme « vibe-coder » : il construit des applications par dialogue avec une IA et **apprend le code en le lisant**. Il a un serveur Linux qui tourne 24 h/24 et qui héberge déjà un site de formation (slides, quiz). L'application devra y être installée, avec une petite authentification.

Ce brief est le résultat d'une longue réflexion pédagogique. Respecte-en l'esprit autant que la lettre. Quand un point n'est pas tranché, **pose la question** plutôt que de deviner.

---

## 1. Règles de travail impératives

1. **Commentaires exhaustifs, en français, pour un débutant.** Chaque fichier commence par un bloc expliquant son rôle. Chaque fonction a un en-tête : ce qu'elle fait, pourquoi elle existe, ce qu'elle reçoit, ce qu'elle renvoie. Toute ligne non triviale est commentée. Les choix (pourquoi cette structure de données, pourquoi cette boucle) sont expliqués. Le but est que Jérôme puisse **apprendre à coder en lisant ce code**. Un README explique l'arborescence et le chemin de lecture conseillé.
2. **Aucune IA à l'exécution.** Tout est précalculé ou calculé par du code déterministe. Pas d'appel à un LLM.
3. **Aucune dépendance externe côté client** : pas de CDN, pas de framework front, pas de MathJax/KaTeX. HTML, CSS, JavaScript et SVG purs. L'application doit fonctionner hors ligne une fois chargée. (Souveraineté des données et simplicité de lecture.)
4. **Côté serveur, le minimum** : le langage que le serveur sait déjà faire tourner, une centaine de lignes, pas de base de données (un fichier JSON par compte), pas de framework lourd.
5. **Travaille par étapes testables** (voir §12). Chaque étape produit quelque chose qui s'exécute, avec ses tests, et un commit. Ne saute pas d'étape.
6. **Avant toute écriture côté serveur**, inspecte ce qui existe (voir §13) et pose les questions listées. Ne crée pas une seconde authentification si le site existant en a déjà une exploitable.
7. **Aucune télémétrie, aucune analytique externe.** Les seules données collectées sont celles de la progression, stockées sur le serveur de Jérôme.
8. Interface **en français**, mobile d'abord (l'élève jouera souvent sur téléphone), clavier numérique déclenché sur les champs de saisie.

---

## 2. Principe pédagogique (à garder en tête à chaque décision)

- L'objectif est **l'automatisation** du calcul algébrique : la compréhension est supposée acquise en classe, on entraîne la fluidité. C'est de la « gamme », comme au piano.
- **Exactitude avant vitesse.** Le mode par défaut n'a **aucune horloge visible**. Le temps de réponse est mesuré **en silence**, stocké, et sert uniquement à l'engin adaptatif, à la page parent et au mode défi optionnel.
- **Aucune mécanique de perte.** On ne perd jamais de progression, de points, de créature. Une erreur gèle l'exercice et affiche la correction ; elle n'enlève rien.
- Les mécaniques compulsives (série, récompense immédiate, progression visible, sessions courtes) sont acceptées **parce qu'elles servent l'automatisation** ; les mécaniques anxiogènes (chrono, punition, perte) sont exclues du mode par défaut.
- L'erreur est **diagnostiquée par son type**, pas seulement comptée. L'application sait dire « tu as oublié le double produit », pas seulement « faux ».

---

## 3. Progression : niveaux, compétences, erreurs typiques

Chaque exercice est généré à partir d'un **gabarit** (template) qui porte : le niveau, la ou les compétences entraînées, les plages de coefficients, et la **table des erreurs connues** (réponse fausse → nom de l'erreur). Les coefficients sont des entiers, tirés aléatoirement dans les plages indiquées, avec les exclusions nécessaires (jamais 0 là où ça dégénère, jamais 1 là où ça rend l'exercice trivial). La variable est `x` ; une seconde lettre (`a`, `b`, `y`) peut apparaître aux niveaux élevés si le gabarit le prévoit.

Développement et factorisation sont **les deux sens d'une même carte** : à chaque niveau, on entraîne les deux sens, et l'engin alterne.

### Niveau 1 — Distributivité simple (4e)
- Développer `k(ax + b)`, avec `k ∈ [-9, 9] \ {0, 1}`, `a ∈ [1, 9]`, `b ∈ [-9, 9] \ {0}`.
- Sous-gabarit crucial : `-(ax - b)` et `-k(ax - b)` (le signe « mangé »).
- Compétences : `DIST`, `SIGNE`.
- Erreurs connues : `DIST_PARTIELLE` (k multiplie seulement le premier terme), `SIGNE_MANGE` (signe du second terme non changé).

### Niveau 2 — Double distributivité (3e)
- Développer `(ax + b)(cx + d)`, coefficients dans `[-6, 6]`, `a, c ≠ 0`.
- Compétences : `DOUBLE`, `SIGNE`.
- Erreurs connues : `DOUBLE_PARTIELLE` (ac x² + bd, termes croisés oubliés), `CROISE_SIGNE` (erreur de signe sur un terme croisé), `CROISE_SOMME` (ad + bc mal additionné).

### Niveau 3 — Facteur commun (3e)
- Factoriser `kax + kb` → `k(ax + b)` ; `ax² + bx` → `x(ax + b)` ; `kax² + kbx` → `kx(ax + b)`.
- Compétence : `FACT_COMMUN`.
- Erreurs connues : `FACT_INCOMPLETE` (facteur commun partiel, ex. 2 au lieu de 2x), `FACT_RESTE_FAUX` (le facteur restant est faux).

### Niveau 4 — Identités remarquables (3e/2nde)
- Les trois identités, dans les deux sens, d'abord avec `a = x`, puis `a = 2x, 3x`, puis avec une seconde lettre.
  - `(a + b)²`, compétence `IR_CARRE_PLUS`
  - `(a − b)²`, compétence `IR_CARRE_MOINS`
  - `(a + b)(a − b)`, compétence `IR_DIFF`
- Erreurs connues : `DP_OUBLIE` (a² + b², double produit oublié), `DP_MOITIE` (ab au lieu de 2ab), `SIGNE_CARRE` (−b² au lieu de +b² dans (a−b)²), `DIFF_SIGNE` (a² + b² au lieu de a² − b²), `CARRE_COEF` (2x au carré donne 2x² au lieu de 4x²).

### Niveau 5 — Reconnaissance (2nde)
- On donne une expression développée ; l'élève doit dire **laquelle des trois identités** s'applique, **ou aucune**, puis factoriser.
- Inclure systématiquement des pièges : `x² + 9` (aucune), `x² − 6x + 8` (aucune : ce n'est pas un carré parfait), `4x² − 9` (différence), `9x² + 6x + 1` (carré).
- Compétence : `RECO`.
- Erreurs connues : `RECO_FAUX_CARRE` (prend pour un carré parfait une expression qui n'en est pas un), `RECO_SOMME_CARRES` (croit factoriser a² + b²).

### Niveau 6 — Expressions composées et équation produit nul (2nde)
- `(2x + 1)² − (x − 3)²` → différence de deux carrés → produit de deux facteurs du premier degré.
- `(x + 2)(x − 5) + (x + 2)(3x − 1)` → facteur commun `(x + 2)`.
- Puis résoudre l'équation produit nul associée (saisie des deux solutions).
- Compétences : `COMPOSE`, `PRODUIT_NUL`.
- Erreurs connues : `COMPOSE_DEV_INUTILE` (a tout développé au lieu de factoriser — à détecter si la réponse est la forme développée correcte : ce n'est pas faux, c'est hors objectif, message dédié), `PRODUIT_NUL_SIGNE` (solution avec le signe inversé).

### Niveau BONUS — Forme canonique (1ère, en instance)
- `x² + bx + c = (x + b/2)² + (c − b²/4)`, avec `b` **pair** pour rester en entiers.
- Débloqué seulement après validation des niveaux 4 et 5.
- Compétence : `CANONIQUE`.
- Erreurs connues : `CANO_MOITIE` (oubli de diviser b par 2), `CANO_CARRE` (oubli de retrancher (b/2)²), `CANO_SIGNE`.

---

## 4. Modes de saisie

**Interdit : le QCM simple** (quatre réponses, on coche). On reconnaît sans produire ; ça ressemble à du loto.

Trois modes, tous disponibles dès le niveau 1, choisis par l'engin selon la compétence travaillée :

1. **À trous** (mode principal). La structure de la réponse est affichée, l'élève ne saisit que les **coefficients** : pour un développement, `[ ]x² + [ ]x + [ ]` ; pour une factorisation, l'élève **choisit d'abord la forme** par un bouton (`k(…)`, `(…)²`, `(…)(…)`, `(… + …)(… − …)`) puis remplit les trous. Les trous acceptent les nombres négatifs (le signe affiché est `+` par défaut, un `−` saisi le remplace). Le choix de la forme est lui-même évalué (une mauvaise forme déclenche une erreur de type `RECO_*`).
2. **Tuiles**. Un ensemble de termes (`x²`, `6x`, `−6x`, `9`, `−9`, `2x²`…) incluant des distracteurs issus de la table d'erreurs ; l'élève les assemble en tapant dessus pour former la réponse. Comparaison par **multi-ensemble de termes** (l'ordre n'importe pas).
3. **Chasse l'erreur**. Quatre développements ou factorisations proposés, **une seule est juste**, les trois autres sont fabriquées depuis la table d'erreurs du gabarit. L'élève touche la bonne. Après la réponse, **chaque mauvaise proposition est nommée** (« celle-ci a oublié le double produit »). C'est le mode le plus rapide, réservé aux compétences déjà en voie de maîtrise.

---

## 5. Moteur symbolique minimal

Un petit module autonome, **testé unitairement**, qui sait :
- représenter un polynôme en `x` de degré ≤ 2 (et, pour les gabarits à deux lettres, un polynôme en `x` et `y` de degré total ≤ 2) par ses coefficients entiers ;
- multiplier deux facteurs du premier degré, élever au carré, additionner, soustraire, multiplier par un entier ;
- **mettre sous forme canonique** (ordre des termes, coefficients nuls omis) pour comparer deux expressions par égalité des coefficients ;
- **afficher** une expression en HTML lisible (`x<sup>2</sup>`, signes corrects, `1x` → `x`, `+ -3` → `− 3`, `0x` omis) ;
- calculer, pour une factorisation attendue, le développement de la réponse de l'élève pour vérifier l'égalité **et** vérifier que la forme choisie est bien factorisée (pas seulement égale).

Cent à deux cents lignes commentées suffisent. Pas de parseur d'expressions tapées librement : les saisies sont structurées (trous, tuiles, choix).

---

## 6. Diagnostic d'erreurs

Pour chaque gabarit, une fonction `erreursConnues(item)` renvoie une liste `[{reponseFausse, codeErreur, message}]` calculée à partir des coefficients tirés. Quand la réponse de l'élève est fausse :
1. on la compare à chaque `reponseFausse` (forme canonique) ;
2. si elle correspond, l'erreur est nommée (`codeErreur`), son message pédagogique affiché, et le compteur de cette erreur incrémenté pour la compétence ;
3. sinon, l'erreur est classée `CALCUL` (erreur de calcul non identifiée) et la correction complète est affichée, étape par étape (le développement écrit ligne à ligne).

Les messages d'erreur sont **courts, bienveillants, précis** (« Tu as écrit a² + b² : il manque le double produit 2ab. Ici : 2 × x × 3 = 6x. »). Jamais de « Faux ! » sec.

---

## 7. Engin adaptatif (déterministe, réglable)

Tous les seuils vivent dans un objet `CONFIG` unique, commenté, en tête de fichier, pour que Jérôme puisse les régler.

- **Fenêtre glissante par compétence** : on garde les 10 dernières tentatives (réussite/échec, code d'erreur, temps de réponse, mode de saisie).
- **Maîtrise** : une compétence est maîtrisée quand `≥ 8/10` réussites **et** aucune occurrence de ses erreurs nommées sur les 5 dernières tentatives. Elle peut repasser non maîtrisée si la fenêtre se dégrade (sans que cela retire quoi que ce soit à l'élève : la créature n'évolue jamais en arrière, voir §8).
- **Déblocage** : un niveau se débloque quand toutes les compétences du niveau précédent sont maîtrisées. Le niveau BONUS exige les niveaux 4 et 5.
- **Tirage pondéré** : poids d'une compétence = `(1 − tauxRéussite) + 0,1` ; les compétences maîtrisées ont un poids de rappel faible (`0,1`) qui **croît avec le temps** sans pratique (ex. +0,1 par tranche de 3 jours, plafonné) — répétition espacée rudimentaire.
- **Espacement** : jamais le même gabarit dans les 5 derniers coups ; jamais les mêmes coefficients dans les 20 derniers.
- **Choix du mode de saisie** : compétence faible → à trous ; en progrès → tuiles ; proche de la maîtrise → chasse l'erreur ; mélange aléatoire ensuite.
- **Sessions courtes** : une session = 10 items par défaut. À la fin, bilan en une phrase et une seule suggestion (« la prochaine fois, on travaille le signe »).

---

## 8. Ludification

### Mode calme (par défaut)
- **Une créature en SVG** qui **grandit et évolue** par stades, chaque stade étant lié au nombre de compétences maîtrisées (par exemple : 0, 2, 4, 6, 8, toutes). L'élève la nomme au premier lancement. Elle **n'évolue jamais en arrière**. L'animation d'évolution est un moment : quelques secondes, quelque chose à montrer à ses frères.
- **Série** (réponses justes d'affilée) affichée discrètement, avec un petit effet visuel aux paliers (5, 10, 20). Une erreur remet la série à zéro mais ne retire rien d'autre.
- **Carte de progression** : les niveaux et compétences, avec leur état (verrouillé / en cours / maîtrisé), lisible en un coup d'œil.
- Pas d'horloge, pas de compte à rebours, pas de barre qui se vide.

### Mode défi (optionnel, à débloquer)
- Disponible **uniquement sur un niveau dont toutes les compétences sont maîtrisées** : la vitesse ne s'entraîne qu'une fois l'exactitude acquise.
- Thème au choix dans la config : **monstre** qui avance toutes les N secondes sans réponse et recule à chaque bonne réponse, ou **nuage** qui recouvre progressivement l'énoncé. Une **erreur gèle le temps** et affiche la correction ; elle ne fait pas avancer le monstre.
- Issue : un **record personnel** (nombre d'items avant que le monstre n'arrive, ou temps pour 10 items). Jamais de perte.
- Le défi est explicitement présenté comme un jeu bonus, jamais comme le cœur.

### Défi du prof (hebdomadaire)
- Chaque semaine, le serveur tire **une série de 10 items identiques** pour les deux comptes (élève et parent), au niveau courant de l'élève.
- Chacun la fait de son côté. Le tableau affiche les deux résultats : **exactitude d'abord, temps ensuite**.
- C'est la seule compétition prévue : contre quelqu'un qu'on connaît. Pas de classement public, pas d'inconnus.

---

## 9. Architecture en deux couches, bien séparées

### Couche 1 — Le jeu (page autonome)
- Un dossier `client/` : `index.html`, `style.css`, et des fichiers JS séparés par responsabilité (`moteur.js`, `gabarits.js`, `erreurs.js`, `adaptatif.js`, `interface.js`, `creature.js`, `defi.js`, `stockage.js`), chargés sans bundler. Si la simplicité le permet, prévoir un script qui concatène tout en **un seul fichier HTML** distribuable.
- **Fonctionne sans serveur** : la progression est sauvegardée dans `localStorage`, dans un objet JSON unique et lisible, avec un bouton d'export/import (fichier JSON) pour ne rien perdre.
- Si un serveur est détecté (voir couche 2), `stockage.js` bascule automatiquement sur le stockage serveur, le `localStorage` servant de cache hors ligne avec synchronisation au retour.

### Couche 2 — Le dos (service minimal)
- Dans le langage déjà présent sur le serveur (à déterminer en §13).
- Routes : `POST /api/connexion`, `GET /api/progression`, `PUT /api/progression`, `GET /api/defi/semaine`, `POST /api/defi/resultat`, `GET /api/parent/statistiques` (réservée au rôle parent).
- **Stockage** : `data/<compte>.json`, un fichier par compte, écriture atomique (fichier temporaire puis renommage).
- **Comptes** : deux au départ (élève, parent), définis dans un fichier de configuration **hors dépôt**, mots de passe **hachés** (bcrypt ou argon2, jamais en clair). Session par cookie `HttpOnly`, `Secure`, `SameSite=Strict`.
- Servi **derrière le reverse proxy existant en HTTPS**, dans un sous-chemin ou un sous-domaine à définir avec Jérôme.
- Si le site de formation existant possède déjà des comptes, **réutiliser son mécanisme** plutôt que d'en créer un second.

---

## 10. Page parent

Accessible au compte parent seulement :
- par compétence : taux de réussite, fenêtre glissante, **répartition des erreurs par type** (c'est l'information la plus utile pour un prof) ;
- courbe de maîtrise dans le temps (SVG simple, pas de bibliothèque) ;
- temps de réponse médian par compétence (le temps n'est montré qu'ici et dans le mode défi) ;
- historique des sessions ;
- tableau du défi hebdomadaire ;
- bouton de réinitialisation d'une compétence ou de tout (avec confirmation).

---

## 11. Contraintes d'interface

- Mobile d'abord ; gouttière de 16 px ; pas de défilement horizontal ; champs numériques avec `inputmode="numeric"` et gestion du signe `−`.
- Affichage des expressions en HTML/CSS (`<sup>`), lisible et grand.
- Accessibilité de base : contrastes suffisants, focus visible, navigation clavier sur ordinateur, textes alternatifs sur la créature.
- Aucune police externe : la pile système suffit.
- Thème clair et sombre via `prefers-color-scheme`.

---

## 12. Ordre de livraison (chaque étape : exécutable, testée, commitée)

1. **Moteur symbolique** + tests unitaires (développements, formes canoniques, affichage).
2. **Gabarits et tables d'erreurs** pour les niveaux 1 à 4 + tests (chaque erreur connue doit être reconnue sur 100 tirages aléatoires).
3. **Page de jeu, mode calme, saisie à trous**, stockage `localStorage`, carte de progression. → première version jouable, à faire tester par l'élève.
4. **Tuiles** et **chasse l'erreur**.
5. **Engin adaptatif** complet avec `CONFIG`.
6. **Créature SVG** et ses stades d'évolution.
7. Gabarits des niveaux 5, 6 et BONUS.
8. **Mode défi** (monstre / nuage).
9. **Couche serveur** : inspection, questions (§13), puis service, comptes, bascule du stockage.
10. **Page parent** et **défi hebdomadaire**.
11. Déploiement derrière le reverse proxy, documentation d'installation et de sauvegarde des `data/*.json`.

Après l'étape 3, **arrête-toi et demande un retour** : la saisie à trous doit être validée sur téléphone par l'élève avant d'aller plus loin.

---

## 13. Avant la couche serveur : inspecte, puis demande

Inspecte (sans rien modifier) : les langages disponibles (`node`, `python3`, `php`…), le serveur web et sa configuration (nginx, Apache, Caddy), la présence de HTTPS, la façon dont le site de formation existant est servi (statique ou application), s'il possède des comptes utilisateurs, et les services `systemd` existants.

Puis pose exactement ces questions à Jérôme avant d'écrire une ligne de serveur :
1. Quel chemin ou sous-domaine pour l'application ?
2. Réutiliser l'authentification du site existant (si elle existe) ou en créer une minimale ?
3. Quel langage préfère-t-il pour le service, parmi ceux présents ?
4. Où stocker `data/` et à quelle fréquence le sauvegarder ?
5. Le nom de l'application (variable `NOM_APP` dans la config ; proposer que l'élève le choisisse).

---

## 14. Ce qu'il ne faut jamais faire

- Afficher un chrono ou un compte à rebours en mode calme.
- Faire perdre à l'élève quoi que ce soit (points, créature, niveau).
- Proposer un QCM simple.
- Charger une ressource externe (CDN, police, analytique).
- Appeler une IA à l'exécution.
- Écrire du code sans le commenter pour un débutant.
- Deviner un choix d'infrastructure au lieu de demander.
