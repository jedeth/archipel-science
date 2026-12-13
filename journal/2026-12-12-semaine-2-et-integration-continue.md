# L'intégration continue fusionnée ; la semaine 2 de la découverte préparée — 12/12/2026

**Statut :** réalisé pour l'intégration continue (PR #59, `1978af1`) ; décidé puis réalisé pour la
semaine 2 : les treize corrections et le rythme, acceptés par Jérôme, et le gel des trois mondes
(branche `decouverte-semaine-2`, l'ancienne `apres-boite-noire`, PR #60 fusionnée par Jérôme le 12/12,
`55eff86` ; **en ligne le 13/12**)
**Participants :** Jérôme (décisions), Claude (relecture, propositions)

## Le besoin

En attendant que Côme joue La boîte noire, Jérôme demande « fusionne ci-essais puis prépare la
semaine 2 ». Après la boîte noire, aucune île n'est entièrement de seconde : il faut choisir ce que
Côme jouera la semaine suivante, et le préparer comme la boîte noire.

## Ce qui est décidé

- **L'intégration continue est en place.** `ci-essais` a d'abord reçu `main` (93 commits de retard,
  sans conflit), puis la PR #59 a été ouverte. Les trois suites ont passé sur GitHub (42 + 771 +
  3 459 essais), et Claude l'a fusionnée à la demande de Jérôme. **Pourquoi** : décidé le 09/12, prêt
  depuis le 10/12 ; désormais chaque PR montre si le dépôt se suffit à lui-même. La fusion ne met rien
  en ligne : le `dist` du jeu n'est pas suivi par git.
- **La semaine 2 : les sept étapes de maths de seconde du 09/12** (zero8, zero9, racine9,
  recette9, balance8, robot11, robot12), choisies par Jérôme. **Pourquoi** : notées « à faire essayer
  à Côme » quand elles ont été écrites ; elles sont de son niveau.
- **Les réels, la balance et la logique sont gelés dans le registre**, comme les fonctions.
  **Pourquoi** : c'est la règle du 12/12 (un monde se gèle quand sa première île vient à la
  validation) ; leurs compteurs n'ont ni hasard ni horloge et leur curseur va par crans, vérifié sur
  toutes leurs fiches (deux calculs identiques, 39 Ko de scènes). Trois essais de plus ; les trois
  suites passent (4 275). Le registre n'entre pas dans le jeu construit : le gel ne coûte rien à Côme.
- **Les treize corrections et le rythme** (trois séances : 3, 2 et 2 étapes), acceptés par Jérôme
  (« 1 à 13 ok, rythme ok »). **Pourquoi** : le fond d'une carte se gèle à la validation, donc il se
  corrige avant ; et les pastilles « (à vérifier) » s'affichaient telles quelles. Faites le même jour,
  mot pour mot comme proposées (`decouverte/les-sept-de-seconde.md` § 4) ; un essai interdit
  désormais « à vérifier » dans ces sept pastilles.

## Ce qui a été écarté

- **Le lot 5 pour la semaine 2** (huit étapes, sa relecture faite en même temps). **Pourquoi** :
  Jérôme a préféré les sept étapes du 09/12.
- **Une île du collège entière** (par exemple La balance). **Pourquoi** : en dessous du niveau de
  Côme ; elle ne dirait pas si un élève de collège comprend les accroches.
- **Garder une date pour Bourbaki et ]a ; b[.** **Pourquoi** : aucune source consultée ne la donne ;
  mieux vaut une pastille sans année qu'une date fausse.

## Questions ouvertes

- **Les sept étapes jouées par Côme**, après La boîte noire, la grille remplie, puis la validation
  carte par carte. — Jérôme.

## Suite

- Fait le 12/12 : les sept cartes corrigées (`outils/ocean/sources/lycee-3.js`, puis la fabrique),
  les fiches et la lanterne de balance8 ; essais et script de jeu au vert.
- Fait le 12/12, sur la demande de Jérôme : `apres-boite-noire` renommée `decouverte-semaine-2`,
  poussée, sa PR ouverte. Reste : la fusion (Jérôme), puis la mise en ligne. La semaine 2 commence
  quand Côme a fini la boîte noire.
- Fait le 13/12, sur la demande de Jérôme : **la semaine 2 en ligne**. Clone servi tiré à `00db025`
  (avec la PR #61), `npm ci` dans `jeu-physique/` (Svelte 5.59.2 et Vite 8.4.1, la mise à jour de la
  PR #39), build du jeu seul : l'appli n'a pas changé (seul un de ses essais), son conteneur n'est
  pas reconstruit. Les sept étapes rejouées dans Chrome sur le jeu construit : aucune fautive.
  L'ancien jeu est gardé dans `/home/molina/dist-jeu-avant-semaine-2`. La semaine 2 commence quand
  Côme a fini La boîte noire.
- Fait le 13/12, sur la demande de Jérôme : les cinq branches fusionnées (`ci-essais`,
  `couverture-seconde`, `decouverte-boite-noire`, `decouverte-semaine-2`, `figures-blender`)
  supprimées sur GitHub et en local, avec les dossiers `archipel-ci`, `archipel-couverture` et
  `archipel-blender`, vérifiés propres avant.
