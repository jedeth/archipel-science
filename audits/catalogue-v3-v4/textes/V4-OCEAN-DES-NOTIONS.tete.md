# L'océan des notions de la V4 : de la terminale à la licence

*Écrit par claude.ai dans la nuit du 23 au 24 décembre 2026, à la demande de Jérôme : « préparer la V4, c'est-à-dire toutes les notions de mathématiques, physique, chimie, depuis la terminale, toutes options scientifiques, jusqu'à la licence, bac + 3 », pour « un socle de notions imbriquées les unes avec les autres dans une logique de construction de savoir ». Fait sans lui ; les choix pris seul sont au § 9. **Ce document dessine l'eau : il ne construit aucune île.***

## 1. En bref

- La carte avait déjà {{N_AVANT}} notions d'après-bac en maths, physique et chimie, venues des audits de la prépa et des BTS.
- Ce catalogue en ajoute **{{NC}}**, surtout en troisième année, que rien ne couvrait.
- Chaque notion dit ce qu'elle suppose : c'est ce qui fait le socle. Sur les liens du lot, **{{CROISES}} traversent les disciplines** ; les ponts en ajoutent.
- Tout est en talons, sur l'anneau de l'après-bac : rien n'est montré comme un parcours.

Ce que la carte contient, déjà là + **ajouté** :

{{TABLEAU}}

## 2. Le périmètre, et d'où viennent les notions

**Le point de départ : la terminale, toutes options scientifiques.** La spécialité de maths, les maths expertes, les maths complémentaires, la spécialité de physique-chimie et l'enseignement scientifique sont complétés par le catalogue de la V3 (`V3-CATALOGUE-DES-NOTIONS.md`, § 4). La V4 s'appuie dessus.

**Bac + 1 et bac + 2.** La référence reste celle des audits : les programmes des classes préparatoires scientifiques de 2021 (`AUDIT-PREPA.md`). Ils sont nationaux, précis et publics. Ce lot comble leurs manques.

**Bac + 3 : il n'existe pas de programme national de licence.** Chaque université écrit sa maquette. J'ai donc catalogué le tronc que partagent les licences de mathématiques, de physique et de chimie, de ma connaissance de ces cursus. **C'est la partie la moins sourcée du catalogue.** Pour la recouper, il faut choisir une ou deux maquettes réelles : c'est une décision pour Jérôme (§ 10).

**Les repères d'histoire** viennent de ma mémoire. Rien n'entre dans une carte avant vérification (`CADRAGE.md`).

## 3. Les mers et les îles proposées

La carte range déjà chaque notion dans un domaine. Les îles de la V4 peuvent suivre ces domaines : vingt et un groupes, soit une trentaine d'îles une fois les plus gros découpés par année.

{{ILES_V4}}

**Un changement d'échelle.** Jusqu'à la terminale, une île compte de 6 à 12 étapes et une étape tient en une séance. Après le bac, une notion est un chapitre de plusieurs semaines. Deux façons de faire :

- **des îles plus grosses**, où une étape est un chapitre et sa carte un résumé avec ses exercices ;
- **des îles plus nombreuses**, où chaque notion du catalogue devient une île, et ses théorèmes des étapes.

Mon avis : la première, pour ouvrir vite un socle complet ; la seconde, île par île, quand un des garçons y arrive.

## 4. Un socle imbriqué : ce que montrent les liens

Chaque notion nomme jusqu'à trois notions qu'elle suppose. Sur les liens de ce lot, {{CROISES}} vont d'une discipline à une autre :

{{PAIRES}}.

C'est peu, et c'est une limite de la carte : avec trois prérequis au plus, une notion nomme d'abord ceux de sa discipline. L'interdisciplinarité passe donc surtout par les ponts, et par les promenades de `V3-VISION.md` (pilier 1), qui restent à écrire à ce niveau.

**Les notions qui s'appuient déjà sur une île existante.** Pour {{N_ACCUEIL}} notions du lot, un prérequis au moins se joue déjà sur une île. Ce sont les entrées naturelles de la V4 :

{{ILES_C}}

**Les ponts.** Un pont dit en une phrase ce que deux notions de domaines différents ont en commun. Les 29 du catalogue (V3 et V4) :

{{PONTS}}

## 5. Ce que Giac sait juger à ce niveau

Essayé le 24/12 sur le Giac du dépôt, hors ligne :

| Demande | Réponse de Giac |
|---|---|
| le développement limité de sin x à l'ordre 5 | x − x³/6 + x⁵/120 |
| résoudre y″ + 2y′ + 5y = 0 | e⁻ˣ (c₀ cos 2x + c₁ sin 2x) |
| la transformée de Laplace de e⁻²ᵗ sin 3t | 3 / (s² + 4s + 13) |
| la transformée inverse de 1 / (s² + 3s + 2) | e⁻ᵗ − e⁻²ᵗ |
| les valeurs propres de [[2,1],[1,2]] | 3 et 1 |
| la réduction de Jordan de [[2,1],[0,2]] | la matrice de passage et le bloc |
| échelonner une matrice | [[1,0,−1],[0,1,2]] |
| l'intégrale de 1/(1+x²) sur ℝ | π |
| la somme des 1/n² | π²/6 |
| la limite de (1 + 1/n)ⁿ | e |
| orthonormaliser deux vecteurs | la base de Gram-Schmidt |
| la divergence et le rotationnel d'un champ | 2x + 2y + 2z ; (0, 0, −2) |
| factoriser x² + 1 sur ℂ | (x + i)(x − i) |
| le polynôme de Hermite d'ordre 3 | 8x³ − 12x |
| 1 kg × 9,81 m/s² × 2 m | 19,62 J |

Giac reste donc le juge exact jusqu'en licence pour le calcul : développements limités, équations différentielles, algèbre linéaire, intégrales, séries, analyse vectorielle, transformées.

**Ce qu'il ne juge pas** : une démonstration. Or la licence de maths est faite de démonstrations. Le pilier 3 de la V3 (vérifier chaque ligne d'un raisonnement) n'y suffit pas : il vérifie un calcul, pas un argument. C'est la vraie question de la V4 (§ 10).

## 6. Les autres outils, comme dans le reste du jeu

- **L'atelier** : à ce niveau, l'expérience devient une simulation numérique que l'élève règle. Un pendule aux grands angles, une corde, une marche au hasard, un puits quantique, une cinétique.
- **Le modèle contre la mesure** (pilier 3, étape 4) prend ici tout son sens : ajuster, calculer un écart, propager une incertitude.
- **L'histoire** : chaque notion du lot a un repère quand j'en avais un sûr. La période change : du XVIIIᵉ siècle d'Euler au XXᵉ de la mécanique quantique.
- **Les instruments** : le spectromètre, l'interféromètre, le diffractomètre, le calorimètre, le potentiostat ont leur brique « instrument ».
- **Python** : la carte a déjà une île. Les méthodes numériques du lot (résoudre, intégrer, approcher) s'y accrochent.

## 7. Ce que la V4 demande à l'application

1. **L'anneau de l'après-bac est aujourd'hui « en horizon »** : on le voit, on n'y joue pas. La V4 l'ouvre.
2. **Le moule de la brique** tient, mais le résumé d'un chapitre de licence ne tient pas sur un tenon de 32 signes : il faut une carte longue.
3. **La saisie** : une matrice, une intégrale, un vecteur. La calculatrice et la réponse par expression de la V2 sont le début.
4. **Le public** : les garçons n'y sont pas. Côme y sera dans trois ans. D'ici là, la V4 sert un adulte curieux ou un étudiant, et rien ne peut être essayé par son vrai public.

## 8. La perspective de la V5 : la maîtrise

La carte s'arrête à bac + 3. Pour la V5, il faudra :

- **deux niveaux de plus** dans le vocabulaire de la carte (bac + 4 et bac + 5), et sans doute des domaines neufs ;
- **un choix de parcours**, car après la licence les cursus se séparent. Les grands blocs :
  - *maths* : analyse fonctionnelle, équations aux dérivées partielles, géométrie différentielle, théorie de Galois et algèbre commutative, martingales et processus, statistique mathématique, optimisation, théorie des nombres ;
  - *physique* : mécanique quantique avancée, théorie des champs, physique statistique hors d'équilibre, matière condensée, relativité générale, particules, astrophysique, plasmas, optique quantique ;
  - *chimie* : chimie quantique, organométallique et catalyse, polymères, chimie du solide, spectroscopies avancées, chimie analytique, biochimie.

Je n'ai rien catalogué à ce niveau : ce n'était pas demandé, et sans maquette de référence ce serait une liste de mémoire.

## 9. Les choix que j'ai pris seul

1. **Le grain** : une notion = un chapitre d'un cours, pas un théorème.
2. **Le tronc commun** d'une licence, avec une ouverture par domaine (les étoiles, l'Univers, la chimie du vivant), sans les parcours spécialisés.
3. **Trois prérequis au plus** par notion : c'est la règle de la carte. Certains chapitres en supposent davantage.
4. **Pas de doublon** avec les {{N_AVANT}} notions d'après-bac déjà là.
5. **Les ponts** : je n'ai gardé que ceux dont la phrase est exacte sans nuance.

## 10. Ce que j'attends de Jérôme

1. **Une ou deux maquettes de licence** pour recouper la troisième année. Une université précise, ou la préparation à un concours ?
2. **La maîtrise** : bac + 4, ou jusqu'au master, bac + 5 ? La description du projet dit bac + 5.
3. **Les démonstrations** : la V4 doit-elle les faire travailler, ou seulement les calculs et les modèles ?
4. **Le public de la V4** : qui l'essaie ?

## 11. Les {{NC}} notions

Pour chacune : sa clé, son année, sa nature de brique ; ce qu'elle suppose ; sa source ; un repère d'histoire quand j'en ai un.
{{LISTE_C}}
