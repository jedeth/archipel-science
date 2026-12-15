# Le conférencier : le film d'un chapitre, prototype sur la seconde en maths — 14/12/2026

**Statut :** réalisé : PR #63 fusionnée (`b883062`) et en ligne le 15/12, à la demande de Jérôme ; les quatre choix de conception décidés par Jérôme le 14/12
**Participants :** Jérôme (demande), Claude Code (proposition, prototype)

## Le besoin

Le 13/12, Jérôme demande de retrouver dans le briefing « le conférencier », la façon de se déplacer
dans les îles en suivant un parcours. C'est le mode « film » du troisième brief
(`CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`, § 4.2), retenu par Jérôme le 10/12 : « le conférencier
raconte, sans questions […] un conférencier déterministe, qui ne se trompe jamais sur une date
parce que Jérôme les a validées ». Puis : « propose-moi un conférencier sur le parcours de seconde
en maths », et, sur la proposition de Claude Code, le 14/12 : « oui, fais le prototype sur une
branche ».

## Ce qui est décidé

- **Un prototype sur une branche, pas en ligne.** — Jérôme, le 14/12.
- **Les quatre choix ci-dessous, après avoir vu le film par un tunnel** (« oui pour les quatre choix »). — Jérôme, le 14/12.

## Les choix de conception (proposés par Claude Code, décidés par Jérôme le 14/12)

Le prototype a d'abord suivi les recommandations de Claude Code, faute de réponse ; Jérôme les a
validées toutes les quatre après avoir vu le film :

1. **Le film raconte l'histoire seule** : l'anecdote du chapitre, les pastilles datées des cartes,
   les phrases des routes. Ni la règle ni la phrase drôle des cartes. **Pourquoi** : le conférencier
   raconte, l'île enseigne, la carte se gagne en jouant ; « Réviser » donne déjà les règles.
2. **Il lit les mêmes textes que « Réviser » montre déjà aux enfants**, sauf ceux marqués « à
   vérifier », qu'il tait (le plan reste, sans son texte). **Pourquoi** : aucune date n'est validée
   (le registre est vide) ; ne lire que les textes validés donnerait un film vide aujourd'hui. Deux
   anecdotes se taisent : l'arithmétique (le plus grand nombre premier connu) et les repères (la
   mouche de Descartes).
3. **L'ordre du parcours**, chapitre par chapitre. La frise par dates viendrait plus tard, comme un
   second montage. **Pourquoi** : le film suit l'année de l'élève.
4. **Le déplacement se lit en haut de l'écran** : les escales du chapitre, l'île où l'on est en
   couleur. Le bateau sur la carte de l'océan viendrait plus tard.
5. **Du texte et des figures, pas de voix** pour l'instant : la réponse proposée au § 6 du brief,
   comprise dans le quatrième choix.

## Ce que fait le prototype

- `jeu-physique/src/conferencier/film.js` (logique pure) et `film.test.js` (10 essais) : le film
  d'un chapitre est une liste de plans (ouverture, escale, histoire, aparté). Le champ « texte » est
  toujours une copie exacte d'une donnée du dépôt ; les seuls mots du conférencier sont les
  intitulés. Les essais vérifient l'ordre, l'absence de « à vérifier », de règle et de phrase.
- `Conferencier.svelte` : un plan par écran, qui défile au rythme de la lecture (14 signes par
  seconde, 5 s au moins), avec pause, retour et suivant ; au clavier ←, →, espace, Échap. À la fin :
  le chapitre suivant, revoir, revenir.
- La page d'un chapitre de la seconde en maths porte le bouton « Le conférencier » sous son
  intitulé. L'adresse `#film-seconde-maths/les-fonctions` ouvre un chapitre sur son film.
- Le parcours entier : 72 plans, environ un quart d'heure. Très inégal : Les fonctions 16 plans
  (environ 4 min), L'arithmétique 2 plans (13 s), parce que seules les cartes du lycée ont une
  pastille. Les 11 étapes des premières îles (Les parenthèses, La mesure) n'ont pas de carte : le
  film ne dit que leur titre, dans l'escale. Aucune carte n'est ajoutée (recadrage du 10/12).
- Essayé dans un vrai navigateur, servi en local (téléphone et ordinateur) : défilement,
  escales, apartés, chapitre suivant, Échap. Les 3 494 essais du jeu passent.
- Le film fait entendre les répétitions : l'anecdote des fonctions et la pastille de la première
  carte racontent toutes deux Euler (1748) et Dirichlet (1837).

## Ce qui a été écarté

- **Coder le chantier entier (le parcours d'un enfant, le prof de colle).** **Pourquoi** : hors de
  la demande ; le brief les place après le pilote de Côme.

## Questions ouvertes

- ~~Pousser la branche, ouvrir la PR~~ : fait le 14/12 sur sa demande (PR #63). **Fusionner, mettre
  en ligne** : seulement sur demande. — Jérôme.

## Suite

- Fait le 14/12 : Jérôme a vu le film par un tunnel SSH (serveur d'essai sur le port 4791 du
  serveur, limité à 127.0.0.1, ouvert par `ssh -N -L 4791:127.0.0.1:4791 scw-zealous-molina`) et
  validé les quatre choix. Le serveur d'essai est arrêté le même jour, à sa demande.
- Prochaine étape annoncée par Jérôme le 14/12 : pousser la branche et ouvrir la PR (dans une
  séance neuve). La fusion et la mise en ligne restent à sa demande.
- Fait le 14/12, sur « oui, pousse et ouvre la PR, arrête le serveur » : la branche `conferencier`
  est poussée, **PR #63** ouverte (https://github.com/jedeth/archipel-science/pull/63) ; le serveur
  d'essai était déjà arrêté (rien n'écoutait sur le port 4791).
- Fait le 15/12, sur « fusionne la PR #63 puis la #65 et mets en ligne » : PR #63 fusionnée
  (`b883062`), puis la PR #65 du chantier « compléter la seconde et la 4e », qui la contenait ; mise
  en ligne commune (voir `2026-12-14-completer-la-seconde-et-la-4e.md`, « Fusion et mise en
  ligne »). Le même jour, à sa demande, la branche `conferencier` (locale et GitHub) et son dossier
  `/home/molina/archipel-suite` sont supprimés ; ce dossier a été recréé pour la branche suivante,
  `apres-le-15-12`.
