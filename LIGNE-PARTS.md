# L'île « Les parts du gâteau »

Ce document complète `OCEAN.md`, `CARTE.md` et `CARTE-MAQUETTE.md`.
Version 1 du 2 décembre 2026. Branche `ile-parts-du-gateau`.
État : **les cinq étapes du primaire se jouent. Les trois étapes du collège sont en construction.** Le scénario a été montré à Jérôme et validé avant le code. Les choix de Claude sont listés en section 7.

---

## 1. D'où vient cette île

Elle vient de l'océan des notions : archipel « Les Nombres », île des fractions. Elle était dessinée sur la carte depuis le 2 décembre, avec ses huit étapes grises.

Jérôme a demandé de compléter les îles qui portent des cartes du primaire, pour proposer des activités à Lélio, en CM2. Celle-ci est la première : c'est **le moule**. Lélio l'essaie, on corrige, puis les autres îles suivent, une par une.

Le sujet : la fraction comme une part. On coupe, on compare, on pose l'une sur l'autre, on range sur une bande. Aucune règle de calcul n'est donnée d'avance : chacune sort d'un geste.

## 2. Les huit étapes

| N° | Titre sur la carte | L'idée | État |
|---|---|---|---|
| 1 | La dernière part | partager en parts égales, nommer une part | **se joue** |
| 2 | Deux pizzas, la même faim | deux écritures, une seule quantité | **se joue** |
| 3 | Le plus gros morceau | comparer deux fractions | **se joue** |
| 4 | Entre zéro et un | une fraction est un nombre, il a sa place sur la droite | **se joue** |
| 5 | Trois quarts de la classe | prendre une fraction d'un nombre | **se joue** |
| 6 | Les restes du frigo | additionner des fractions | en construction |
| 7 | La moitié du tiers | multiplier des fractions | en construction |
| 8 | Combien de verres dans la bouteille ? | diviser par une fraction | en construction |

Les titres et les résumés sont dans `jeu-physique/src/carte/lignes-des-nombres.js`. Les cartes à gagner sont celles de l'océan (`jeu-physique/src/ocean/cartes.js`), mot pour mot.

## 3. Le moule : cinq moments par étape

Chaque étape suit le même chemin. C'est `jeu-physique/src/episodes/parts/Etape.svelte` qui le déroule.

1. **La scène.** Une situation, un pari, puis un geste qui tranche. Le joueur parie avant de savoir.
2. **Les défis.** Trois défis, le troisième est un piège. Un défi raté se rejoue tout de suite : pas de bouton « suivant » tant que la réponse est fausse. Aucun point, aucun chronomètre.
3. **La trouvaille.** La règle en une phrase, puis deux ou trois encadrés. Le mot savant n'arrive qu'ici.
4. **La carte.** La carte de l'océan, gagnée, à retourner. L'étape est notée « traversée » à ce moment-là.
5. **La porte.** L'accroche de l'étape suivante. Après l'étape 5, la porte dit que la suite se joue au collège et nomme les trois étapes à venir.

## 4. Les cinq étapes, écran par écran

### Étape 1, « La dernière part »

- **La scène.** Un gâteau, six invités. Le joueur donne six coups de couteau à la main : les morceaux sont inégaux, le plus petit est entouré, son invité fait la tête. Il prend alors le coupe-gâteau, qui coupe en parts égales, et choisit le nombre de parts. Avec 6, cinq invités sont servis et il reste une part. Pari : quel nom lui donner ? Un cinquième, un sixième, une demie.
- **Les défis.** Servir un quart de tarte. Servir trois huitièmes de pizza. Le piège : un gâteau coupé en quatre morceaux inégaux, « le morceau entouré est-il un quart ? ».
- **La trouvaille.** Le nombre du bas, le nombre du haut, des parts égales. Puis l'origine des trois mots : fraction, dénominateur, numérateur.

### Étape 2, « Deux pizzas, la même faim »

- **La scène.** Deux pizzas pareilles, l'une coupée en 4, l'autre en 8. Tu manges 2 parts de la première, ta voisine 4 parts de la seconde. Pari : qui a le plus mangé ? Le joueur fait glisser ses deux parts sur celles de la voisine : elles les couvrent exactement. Puis il recoupe une demi-pizza deux fois : 1/2 = 2/4 = 4/8.
- **Les défis.** Trouver la jumelle de 1/3 parmi 2/6, 2/5 et 3/6. Recouper 3/4 en huitièmes. Le piège : 2/4 et 3/8, est-ce la même quantité ?

### Étape 3, « Le plus gros morceau »

- **La scène.** Une tarte aux pommes. Pari : un tiers ou un quart ? Le joueur pose le tiers sur le quart : il dépasse. Puis il règle le nombre de parts et regarde la part rapetisser.
- **Les défis.** Ranger 1/8, 1/2 et 1/4 de la plus petite à la plus grosse. Choisir entre 2/6 et 5/6. Le piège : 3/8 ou 1/2, sans dessin ; les dessins n'arrivent qu'après la réponse.

### Étape 4, « Entre zéro et un »

- **La scène.** La croûte de la pizza se déroule en une bande, de 0 à 1. Pari : le joueur touche la bande là où il pense que 3/4 habite. Il plie la bande en deux, puis encore en deux, et pose 3/4 sur le bon trait. Le jeu relit alors sa marque du début.
- **Les défis.** Poser 1/4, 1/2 et 3/4 sur une bande pliée en quatre. Poser 2/3 sur une bande pliée en trois. Le piège : trois étiquettes sont déjà posées, il faut poser 2/4 ; sa place est déjà prise par 1/2. Un bouton « Il n'y a plus de place » est offert, et il a tort.
- **Pour finir, la loupe.** Le joueur plie encore et encore le morceau entre 0 et la plus petite fraction. Au bout de dix plis : 1/1024. On s'approche de 0 sans y arriver.

### Étape 5, « Trois quarts de la classe »

- **La scène.** Vingt-quatre élèves dans la cour, les trois quarts veulent jouer au ballon. Pari : combien de dossards ? 6, 18 ou 21. Le joueur range la classe en quatre équipes, à la main ou d'un coup de sifflet, puis donne un dossard à trois équipes : 18.
- **Les défis.** Prendre les 2/3 de 12 œufs. Prendre les 3/5 de 20 billes. Le piège : les 3/4 de 10 élèves. On ne peut pas : il reste 2 élèves, et on ne coupe pas un élève en deux. Avec 10 pizzas, on peut : 7 pizzas et demie.

## 5. Les nombres

Toutes les fractions du jeu sont calculées par `jeu-physique/src/lib/parts.js`, en nombres entiers : un haut, un bas, jamais de nombre à virgule. Deux fractions sont comparées par le produit en croix. Aucune réponse n'est écrite à la main dans les écrans : elles sont dans `jeu-physique/src/episodes/parts/donnees.js`, et `donnees.test.js` vérifie que chaque défi a une seule bonne réponse et que chaque texte dit le bon nombre.

| Étape | Ce que le jeu affirme | Vérification |
|---|---|---|
| 1 | six parts égales, une part : 1/6 | 6 fois 1/6 font 1 |
| 2 | 2/4 = 4/8 ; 1/2 = 2/4 = 4/8 ; 1/3 = 2/6 ; 3/4 = 6/8 | produits en croix égaux |
| 2 | 2/4 et 3/8 ne sont pas égales | 2/4 = 4/8, un huitième de plus |
| 3 | 1/3 est plus grand que 1/4 ; 5/6 que 2/6 ; 1/2 que 3/8 | 4 > 3 ; 5 > 2 ; 4/8 > 3/8 |
| 3 | 1/8, puis 1/4, puis 1/2 | ordre croissant |
| 4 | dix plis en deux : 1/1024 | 2 puissance 10 = 1024 |
| 5 | les 3/4 de 24 : 18 | 24 : 4 = 6, 3 fois 6 = 18 |
| 5 | les 2/3 de 12 : 8 ; les 3/5 de 20 : 12 | 12 : 3 = 4, 2 fois 4 ; 20 : 5 = 4, 3 fois 4 |
| 5 | 10 élèves en 4 équipes : il en reste 2 | 4 fois 2 = 8 |
| 5 | les 3/4 de 10 pizzas : 7 et demie | 10 : 4 = 2,5 ; 3 fois 2,5 = 7,5 |

### Ce que l'île admet, et le dit au joueur

- Une fraction n'existe que si les parts sont égales. Le piège de l'étape 1 est là pour cela.
- Jusqu'à l'étape 5, toutes les fractions sont entre 0 et 1. Les fractions plus grandes que 1 arrivent à l'étape 6, au collège.
- À l'étape 5, le partage doit tomber juste. Le piège montre le cas où il ne tombe pas juste, et ce qui change quand l'objet se coupe.

### Les sources

Relues le 2 décembre 2026, citées dans `jeu-physique/src/episodes/parts/histoire.js` et montrées au joueur qui les demande :

- Trésor de la langue française informatisé (CNRTL), étymologie de « fraction » : vers 1187, « action de rompre (le pain) » ; 1273, « partie d'un tout ».
- Même source, « numérateur » et « dénominateur » : 1484, Nicolas Chuquet, le « Triparty ».

Rien d'autre n'est historique dans ces cinq étapes : pas de savant, pas de légende.

## 6. Les fichiers

Tout est dans `jeu-physique/src/episodes/parts/`.

| Fichier | Son rôle |
|---|---|
| `EpisodeParts1.svelte` à `EpisodeParts5.svelte` | une étape : elle nomme sa scène et ses défis, et les confie à `Etape.svelte` |
| `Etape.svelte` | les cinq moments, dans l'ordre |
| `Scene1.svelte` à `Scene5.svelte` | la scène de chaque étape |
| `Defis1.svelte` à `Defis5.svelte` | les trois défis de chaque étape |
| `CadreDeDefi.svelte` | l'habillage commun d'un défi : son rang, sa consigne, son verdict, son bouton |
| `Trouvaille.svelte`, `CarteGagnee.svelte`, `Porte.svelte` | les trois derniers moments |
| `Plat.svelte`, `Disque.svelte`, `Fraction.svelte`, `Coupe.svelte`, `Bande.svelte`, `Partage.svelte` | les dessins : le plat coupé, sa miniature, l'écriture d'une fraction, le réglage du nombre de parts, la bande graduée, le partage en groupes |
| `glisser.js` | le geste de glisser, au doigt ou à la souris |
| `donnees.js`, `histoire.js` | tous les textes, les défis, les verdicts, les sources |

**Pour une autre île du primaire**, on reprend `Etape.svelte`, `CadreDeDefi.svelte`, `Trouvaille.svelte`, `CarteGagnee.svelte` et `Porte.svelte`, et on écrit ses scènes, ses défis et ses données. Ces cinq fichiers sont encore dans le dossier `parts` : ils en sortiront le jour où une deuxième île s'en servira.

**Pour ouvrir une étape** : coder son épisode, l'enregistrer dans `App.svelte`, ajouter son nom dans `ETAPES_CONSTRUITES` (`jeu-physique/src/carte/chantiers.js`).

## 7. Choix faits sans validation

Le scénario publié a été validé. Ce qui suit a été décidé en codant.

1. Les cinq étapes s'ouvrent l'une après l'autre sur la carte. Dans la liste, toutes sont jouables, comme les autres épisodes.
2. À l'étape 1, le plus petit des six morceaux coupés à la main est entouré, et un seul invité fait la tête.
3. Les gestes de glisser ont tous un bouton de secours : « Poser mes parts sur les siennes », « Poser le tiers sur le quart », « Coup de sifflet ».
4. À l'étape 5, les trois équipes sont reconnues dès qu'elles ont leur dossard, sans bouton « Valider ». Les défis, eux, ont leur bouton.
5. La loupe de l'étape 4 s'arrête à dix plis, et laisse continuer dès le quatrième.
6. Les couleurs des plats : chocolat pour le gâteau, orangé pour la pizza, doré pour la tarte.
7. Le parcours reste rangé dans le navigateur de l'appareil, comme pour les autres épisodes. Si Lélio change d'appareil, il repart du début.

## 8. Ce qui est vérifié, et ce qui ne l'est pas

- Sur ordinateur : les tests de `npm test`, dont ceux de `parts.js` et de `donnees.js` ; `essais/jouer_parts.py`, qui joue les cinq étapes dans Chrome à la taille d'un téléphone, avec de vrais gestes et une erreur exprès à chaque défi ; `essais/jouer_nombres.py`, `jouer_formes.py`, `jouer_carte.py` et `jouer_ocean.py`, rejoués avec les nouveaux comptes.
- Les photos d'écran des cinq étapes ont été relues une par une.
- **Pas vérifié** : un vrai téléphone, une vraie tablette, l'APK, et surtout un enfant qui joue. C'est l'essai de Lélio qui dira si les consignes se comprennent et si les gestes tombent sous le doigt.
