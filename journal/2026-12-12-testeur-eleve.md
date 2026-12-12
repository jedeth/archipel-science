# Le testeur : un élève de 15 ans qui joue les îles avant Côme — 12/12/2026

**Statut :** décidé (le principe, par Jérôme) ; proposé (les tranches T1 à T6, et les ajustements de
Claude Code ci-dessous)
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

## Ce que la lecture de Claude Code a vérifié ou ajusté (à valider par Jérôme)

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

- **Valider les tranches T1 à T6 et ces ajustements**, puis lancer T1 (le sac). — Jérôme.
- **Les questions du § 11 du document** (serveur ou PC, remise à neuf par élève, rapport commité,
  profil `fin-de-4e`) : Claude Code est d'accord avec les réponses proposées. — Jérôme.

## Suite

- Sur l'accord de Jérôme : ramener `TESTEUR-ELEVE.md` dans le dépôt avec T1, sur une branche à part.
