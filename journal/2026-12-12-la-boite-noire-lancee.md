# La découverte commence : la boîte noire — 12/12/2026

**Statut :** réalisé : les dix corrections et la scène gelée, PR #58 fusionnée par Jérôme (`520b339`) et en ligne le 12/12 (build du jeu)
**Participants :** Jérôme (décision), Claude Code (relecture, propositions)

## Le besoin

Le pilote de l'entraînement ne demande rien pendant une semaine : Côme joue « Ma séance ». Jérôme lance
en même temps la découverte, phase 1 (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, § 5) : « on lance
la boîte noire ». Côme joue une île par semaine, Jérôme la valide, et le registre des cartes validées
se remplit pour la première fois.

## Ce qui est décidé

- **La découverte, phase 1, commence avec « La boîte noire »**, en même temps que l'arrêt du pilote.
  C'était la proposition de Claude dans l'entrée précédente ; Jérôme l'a confirmée le 12/12.
  **Pourquoi** : le pilote ne demande rien de ce côté pendant une semaine, et les deux chantiers ne se
  mêlent pas (les vecteurs d'un côté, les fonctions de l'autre).
- **Une île, un fichier** : `decouverte/la-boite-noire.md`, la liste de ce qui reste « à vérifier »,
  tenue par Claude Code. Elle dit comment Côme doit jouer pour que la page du parent le voie, ce que
  la relecture a vérifié, ce qu'il reste à trancher, une grille d'observation, et comment valider.
- **La branche locale `apres-e4` devient `decouverte-boite-noire`** (dossier
  `/home/molina/archipel-suite`), comme prévu dans l'entrée précédente : elle porte déjà les documents
  d'après E4 et ce journal, et les corrections de l'île partiront avec eux.

## Ce que la relecture a trouvé (accepté par Jérôme le 12/12 : « 1 à 10 ok, option A, rythme ok »)

- Les calculs sont tous justes, et chaque défi d'atelier peut être réussi.
- Trois points touchent le **fond** (ce que gèle la validation) et sont à trancher avant de valider :
  le freinage de `boite9` (d = v² ÷ 100 n'est pas une distance de freinage sur route sèche ; trois
  réparations possibles, A proposée : la route devient mouillée, aucun nombre ne change) ; la phrase de
  `boite9` (« le carré a gagné ») ; la phrase de `boite5` (le saut de Super Mario n'est pas une seule
  parabole).
- Sept corrections **hors du fond** (pastilles et un geste) : les trois « (à vérifier) » (Leibniz,
  le tableau à flèches, Euler), Kepler (l'ellipse, pas la parabole), Boyle (un tube en J, pas une
  seringue), la double barre « habitude française » (sans source), et une phrase ambiguë sur −3.

## Décidé ensuite (12/12)

- Jérôme : « 1 à 10 ok, option A, rythme ok ». Les dix corrections telles que proposées, l'option A
  pour le freinage (la route devient mouillée, aucun nombre ne change), et le rythme de trois séances
  de trois étapes. Faites le même jour sur la branche, essais du jeu au vert (3 453). Quatre textes
  ont été resserrés pour tenir dans les limites des essais (pastille ≤ 190 signes, résumé < 260) :
  le détail est dans `decouverte/la-boite-noire.md` § 4. Les notes des parcours qui redisaient
  « chaque saut est une parabole » sont alignées.

## Proposé par Claude, puis décidé par Jérôme (12/12 : « oui, garde-le, pousse et ouvre la PR »)

- Jérôme a répondu « continue plutôt » à la proposition de pousser : on ne pousse pas encore, on
  poursuit la tranche.
- **Le registre gèle la scène des ateliers du monde des fonctions.** Une figure d'atelier nomme une
  scène (« la machine 1 ») que décrit le fichier du monde ; le fond n'en gardait que le nom, si bien
  que la recette 2x + 1 pouvait changer sans que le registre le voie. Le fond garde maintenant ce
  que dit le compteur à chaque cran, pour chaque réglage proposé (`MONDES_GELES = ["fonctions"]`,
  dans `src/registre/defis-du-moule.js`). **Pourquoi maintenant** : le registre est vide ; après la
  première validation, changer la définition du fond obligerait à réviser chaque carte validée.
  **Pourquoi seulement les fonctions** : les autres mondes entreront dans la liste quand leur île
  viendra à la validation, une fois vérifié que leur compteur ne dépend pas du hasard et que leur
  curseur va par crans. Le prix : environ 300 lignes par carte dans `cartes-validees.json`.
- Les neuf étapes jouées par le script d'essai, dans Chromium : aucune étape fautive. Documents
  d'état à jour (`ETAT-DE-LA-PLATEFORME.md`, `CHANTIERS-…`, `REGISTRE-ET-JOURNAL.md`).

## Ce qui a été écarté

- **Geler la scène de tous les mondes d'un coup.** **Pourquoi** : certains mondes ont du hasard ou un
  curseur sans crans ; on les vérifie un à un, au rythme de la validation.
- **Ne garder qu'une empreinte de la scène**, plus courte. **Pourquoi** : le registre doit dire ce
  qui a changé (quelle carte, quel cran), pas seulement que quelque chose a changé.
- **Valider des cartes avant que Côme ait joué.** **Pourquoi** : la phase 1 dit « valider en
  jouant » ; la relecture de Claude prépare la validation, elle ne la remplace pas.
- **Pour le freinage, B** (route sèche, v² ÷ 200). **Pourquoi** : tous les nombres de la fiche
  changeaient. **Et C** (« distance d'arrêt »). **Pourquoi** : elle contredit arrêt = réaction +
  freinage, et la phrase de la carte.

## Questions ouvertes

- Supprimer la branche `decouverte-boite-noire` sur GitHub (fusionnée). — Jérôme.

## Suite

- Fait le 12/12 : PR #58 ouverte, fusionnée par Jérôme, mise en ligne (`git pull` et `npm run build`
  dans le clone servi ; l'appli n'a pas changé). Les documents qui le disent sont sur la branche
  locale `apres-boite-noire` (dossier `/home/molina/archipel-suite`), départ de la tranche suivante.
- Côme joue, Jérôme remplit la grille (§ 5 du fichier de l'île), puis valide carte par carte.
