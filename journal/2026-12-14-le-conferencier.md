# Le conférencier : le film d'un chapitre, prototype sur la seconde en maths — 14/12/2026

**Statut :** prototype réalisé sur la branche locale `conferencier` (pas poussée, rien en ligne) ; les choix de conception restent proposés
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

## Ce qui est proposé (Claude Code), appliqué au prototype, à confirmer par Jérôme

Jérôme n'a pas répondu aux quatre questions de la proposition. Le prototype suit les
recommandations de Claude Code :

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
5. **Du texte et des figures, pas de voix** : c'est la réponse proposée au § 6 du brief.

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

- **Les quatre choix ci-dessus** (histoire seule, textes de « Réviser », ordre du parcours, pas
  encore de bateau), et la voix plus tard. — Jérôme.
- **Pousser la branche, ouvrir la PR, mettre en ligne** : seulement sur demande. — Jérôme.

## Suite

- Jérôme regarde le prototype (en local ou, s'il le demande, en ligne) et tranche les quatre choix.
