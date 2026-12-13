# Le testeur : un élève de 15 ans qui joue les îles avant Côme — 12/12/2026

**Statut :** décidé (le principe, par Jérôme ; les tranches T1 à T6 et les ajustements ci-dessous,
validés par Jérôme le 13/12) ; réalisé : T1, le sac (branche locale `testeur-sac`)
**Participants :** Jérôme (décision), Claude sur claude.ai (le document), Claude Code (la lecture)

## Le besoin

Depuis le 09/12, ce qui limite la plateforme est la validation, pas la production. Jérôme veut un
agent testeur, indépendant du concepteur, qui joue l'île de la semaine **sur le site en ligne avec le
compte `test`** avant Côme, et écrit un rapport court de pré-validation. Le document :
`/opt/algebre/docs/reflexion/TESTEUR-ELEVE.md` (rédigé sur claude.ai après relecture du dépôt à
`a86142a`, hors du dépôt pour l'instant).

## Ce qui est décidé

- **Un testeur qui ne voit que ce qu'un élève voit** : le jeu en ligne à la taille d'un téléphone,
  un « sac » de notions fabriqué à partir de la carte (profil `fin-de-3e` d'abord), un carnet de ce
  que les pages lui apprennent. **Pourquoi** : retirer du travail à Jérôme, qui lit un rapport au lieu
  de rejouer chaque étape.
- **Il ne valide jamais et ne corrige jamais** : seul Jérôme valide une carte. **Pourquoi** : son
  rapport est une pré-validation ; il en sait trop pour remplacer un vrai élève.
- **Jamais un compte d'enfant ; aucun mot de passe dans le dépôt.**

## Ce que la lecture de Claude Code a vérifié ou ajusté (validé par Jérôme le 13/12)

- Vérifié dans le dépôt : `notions.js` porte bien `cycle` (le sac `fin-de-3e` compterait 276
  notions : 7 en C2, 85 en C3, 184 en C4) ; `outils/compte.js remettre-a-neuf test` existe, demande
  de retaper l'identifiant, et **garde les appareils de confiance**.
- **L'appareil du testeur doit être autorisé une fois** : un élève n'entre que par un appareil de
  confiance, et un Chrome neuf est un appareil inconnu (code d'autorisation de dix minutes). Le banc
  garde donc un profil de navigateur à lui (le cookie dure 400 jours), et vide seulement le stockage
  du jeu entre deux élèves. Arrêt pour Jérôme en T2 : poser la variable **et** donner un code.
- **Le banc doit être interactif**, pas une variante de `commun.py` : un navigateur qui reste ouvert
  entre deux commandes (lire, toucher, taper, glisser, photographier), qui se connecte seul (le mot
  de passe ne passe jamais par l'agent).
- **L'indépendance n'est pas garantie par la liste d'outils** : avec Bash et Read, un sous-agent peut
  lire le dépôt. Proposé : un contexte neuf, son dossier comme lieu de travail, et un contrôle après
  chaque passage de ce qu'il a ouvert. Plus fort, si Jérôme le veut : un utilisateur Unix à part.
- **Le distrait, sur les îles** : les erreurs typées du brief valent pour « Ma séance » (expressions
  algébriques), pas pour les défis du moule (nombres, choix, glissières). Sur une île, il commet des
  erreurs classiques qu'il invente et vérifie si le message est propre à son erreur.
- **La définition de l'agent** doit être installée là où Claude Code la lit (`/root/.claude/agents/`,
  les séances partent de `/opt/algebre`), avec une copie versionnée dans le dépôt.
- **Premier passage** : La boîte noire, que Côme joue cette semaine, devient un **étalonnage**
  (comparer le rapport à la grille de Jérôme) ; le premier vrai passage « avant Côme » serait la
  semaine 2. Commencer par l'appliqué seul, puis ajouter le pressé et le distrait s'il est utile : un
  passage à trois élèves coûte cher.

## Questions ouvertes

- **Les questions du § 11 du document** (serveur ou PC, remise à neuf par élève, rapport commité,
  profil `fin-de-4e`) : Claude Code est d'accord avec les réponses proposées. — Jérôme.

## T1, le sac (13/12/2026)

- **Validé par Jérôme le 13/12** : « valide T1 à T6, commence T1 ».
- **Fait** : `jeu-physique/src/testeur/sac.js` (la logique, sans disque), l'outil
  `jeu-physique/outils/testeur/sac.mjs` (`npm run sac -- fin-de-3e <dossier>` écrit
  `sac-fin-de-3e.json` dans le dossier du testeur), 16 essais (`src/testeur/sac.test.js`).
  `TESTEUR-ELEVE.md` est à la racine du dépôt.
- **Ce que contient le sac** : pour chaque notion, son nom, sa discipline et son domaine en toutes
  lettres, son cycle ; une consigne (la question du § 4). **Jamais** la clé, les liens (« avant »),
  la sorte de brique ni les étapes : un essai le vérifie. Deux sacs fabriqués à partir de la même
  carte sont identiques (aucune date dedans).
- **Les talons entrent dans le sac** (2 au collège). **Pourquoi** : un élève les a apprises en
  classe, que le jeu en parle ou non.
- **Deux profils** : `fin-de-3e` (276 notions : 7 en C2, 85 en C3, 184 en C4) et `fin-de-2de` (378,
  dont 102 de seconde), qui ne coûtait rien de plus. `fin-de-4e` est refusé avec sa raison : la carte
  ne distingue pas encore la 5e, la 4e et la 3e.
- **Deux limites à garder en tête pour T4** : le sac vaut ce que vaut la carte (une notion de seconde
  rangée au cycle 4 serait crue connue) ; et les noms des notions sont écrits dans la voix du jeu,
  certains reprennent un titre de carte (« le marteau et la plume ») : le testeur sait parfois le nom
  de ce qu'il va rencontrer, sans la réponse.

## Suite

- T2, le banc en ligne : le dossier du testeur (`/home/molina/testeur-eleve/`, hors du dépôt), son
  sac, et le banc interactif qui se connecte au site en ligne avec le compte `test`. **Arrêt pour
  Jérôme** : poser la variable `ARCHIPEL_TEST_MDP` et donner un code d'autorisation d'appareil.
