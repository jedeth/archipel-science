# Compléter la seconde et la 4e : les cartes, les fiches, les parcours et les îles qui manquent — 14/12/2026

**Statut :** décidé par Jérôme (le chantier) ; en cours (branche locale `completer-seconde-4e`)
**Participants :** Jérôme (demande), Claude Code (audit, plan, rédaction)

## Le besoin

Le 14/12, après la PR du conférencier, Jérôme part travailler sur un autre sujet et laisse Claude
Code seul « un certain temps » : « travailler sur la création de toutes les cartes, toutes les
fiches, tous les parcours pour compléter le niveau 2nde en maths et en physique, ainsi que, si ce
n'est pas encore fait, le programme de collège, en particulier pour tous ceux qui concernent le
programme de 4e. Je te laisse auditer, fabriquer les cartes qui manquent, les parcours qui
manquent, les îles qui manquent. Je ferai les tests moi-même ensuite. Tu avances au maximum. »

## Ce qui est décidé

- **Le gel des créations est levé pour ce chantier** (Jérôme, 14/12). Le recadrage du 10/12
  (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` § 3 : plus de nouvelles cartes ni d'îles avant la
  phase 3) cède devant cette demande, pour la seconde (maths, physique-chimie) et le collège
  (la 4e d'abord). **Pourquoi** : c'est la demande expresse de Jérôme ; il testera lui-même.
- Rien n'est validé par ce chantier : le registre des cartes validées ne bouge pas ; toute carte
  et toute fiche neuves restent « à valider par Jérôme ». Rien n'est poussé ni mis en ligne sans
  sa demande.

## Le point de départ (audit du 14/12, calculé sur le code de la branche)

- **Seconde en maths : 62 étapes jouables sur 75.** Les 13 qui manquent sont toutes du collège et
  ont déjà leur carte : tresor4, tresor5, tresor6 (La carte au trésor), compas10 (Règle et
  compas), roue1 (La grande roue), sondage6, sondage7 (Le sondage), python2 à python6 (Le
  python), robot8 (Le robot). Il leur manque la fiche.
- **Seconde en physique-chimie : 48 sur 84.** 36 manquent : 11 du collège avec leur carte
  (tableau1 à 6, carbone1, douzaine1, vite2, tambour1, tambour6), 9 du lycée avec leur carte
  (tambour2, 3, 4, 5, 7 ; rayon9, 10, 11, 14), et 16 du lycée sans carte, les lots 4 et 6 de
  `CARTES-POKEMON.md` § 6 (tableau7 à 10, douzaine2 à 6 et douzaine9, coeur9, coeur10 ; chute11,
  chaud13, circuit12, circuit13).
- **Les dix talons de seconde** (des notions du programme sans étape, 11/12) restent des trous :
  isoler-une-variable, operations-sur-inegalites, arrondir-chiffres-significatifs,
  moyenne-ponderee, disjonction-des-cas, determinant-deux-vecteurs, variabilite-mesure,
  capteur-etalonnage, dilution, schema-de-lewis.
- **Collège : 72 étapes jouables, 83 ont leur carte et pas de fiche.** Hors du champ de ce
  chantier : les îles de l'informatique (Le Fil, les Machines, les applications, Le plus court
  chemin, le mBot, l'IA), mises de côté par Jérôme (la SNT, le mBot2). Restent 42 étapes de
  maths et de physique-chimie.
- **Aucun parcours de 4e** n'existe : les seuls parcours sont ceux de la seconde. La carte des
  notions range le collège en un seul cycle (C4), sans dire la classe.

## Le plan (proposé par Claude Code, appliqué pendant l'absence de Jérôme)

1. Les 13 fiches qui manquent au parcours de maths de seconde (Côme est en seconde).
2. La physique-chimie de seconde : les cartes des lots 4 et 6 (16 cartes, pastilles recoupées
   sur des sources ou marquées « à vérifier »), puis les 36 fiches (ateliers au lycée).
3. La 4e : l'audit du programme de 4e (maths, physique-chimie) contre la carte, les deux parcours
   de 4e (sur le modèle de ceux de seconde), puis les fiches des étapes du collège qu'ils
   traversent.
4. Les trous : les talons de seconde, et les notions de 4e sans étape, avec les cartes et les
   îles qui manquent.

Méthode : un dossier de travail par groupe d'îles, un rédacteur par groupe (deux ou trois îles,
la leçon du 04/12 sur la limite d'usage), une relecture et l'intégration par Claude Code, les
essais au vert à chaque commit.

## Questions ouvertes

- Relire et essayer ce que le chantier produit, puis décider de la fusion et de la mise en
  ligne. — Jérôme.

## Suite

- Les rédacteurs de l'étape 1 (Les Formes ; Le sondage et La grande roue ; Le python et Le robot).
