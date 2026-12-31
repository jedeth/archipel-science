# L'établi des modèles, première tranche : les noyaux et leurs essais — 31 décembre 2026

Branche `noyaux-de-l-etabli`, partie de `main` à `d2a6a59` (après la tranche des retouches, PR #130). Brief
de claude.ai `TRANCHE-NOYAUX-DE-L-ETABLI.md`, décidé par Jérôme le 31/12. **Ni fusionnée ni en ligne. Rien à
montrer : aucun écran ne change.**

Noté aussi, faute de l'avoir été ailleurs : **`d2a6a59` (PR #130, les retouches) est en ligne depuis le
31/12 à 18 h 42, heure de Paris**, à la demande de Jérôme. Jeu seul, conteneur non recréé. Retour arrière :
`f205c0f`, image `algebre-algebre:avant-2026-12-31-1742-retouches-cartes-de-notion`, données
`/root/algebre-data-avant-2026-12-31-1742-retouches-cartes-de-notion` sur le serveur.

## Ce qui entre

Un dossier neuf, `jeu-physique/src/physique/`, quatre modules sans écran :

| Module | Ce qu'il porte |
|---|---|
| `pas-a-pas.js` | `unPas(loi, etat, h, t)` : le seul calcul pas à pas (Runge-Kutta d'ordre 4) |
| `canon.js` | le canon sur la montagne : quatre modèles (sol plat ou rond, pesanteur constante ou en 1/r²) |
| `onde.js` | de l'oscillateur à l'onde : la chaîne de masses, la corde continue, le vibreur |
| `electrons.js` | des électrons à Schrödinger : deux fentes, le cristal, l'onde de matière sur une chaîne de cases |

Et cinq fichiers d'essais, **74 essais**. Aucun écran du jeu n'importe ces modules ; un essai le vérifie.

## Ce que j'ai décidé

- **Les noms** : le dossier `physique/` proposé par le brief ; un module par établi, au nom du phénomène
  (`canon`, `onde`, `electrons`), sans autre découpage. Les prototypes sont entrés **tels quels** : mêmes
  fonctions, mêmes noms, mêmes commentaires « Reçoit / Renvoie ». Seuls ont changé les `export` (plus de
  `globalThis`) et le calcul pas à pas. `SEUIL` (1 %) est exporté par `canon.js` et par `onde.js`.
  Deux fonctions de plus sont exportées : `loi` du canon (elle n'existait pas à part) et `normaliser` des
  électrons.
- **Un seul pas à pas vaut pour les trois, tel quel.** `unPas` fabrique ses tableaux avec le constructeur
  de l'état reçu : un tableau ordinaire rend un tableau ordinaire, un `Float64Array` rend un `Float64Array`.
  Mesuré contre les prototypes (Node 24, le meilleur de cinq passes, trois séries) :

  | Calcul | Prototype | Module | Résultats |
  |---|---|---|---|
  | canon : un tour à 9 000 m/s, 10 422 points | 12 à 14 ms | 11 à 12 ms | identiques au bit près |
  | onde : 40 masses, 0,25 s | 25 à 28 ms | 13 à 15 ms | identiques au bit près |
  | électrons : 320 cases, 5,5 fs | 17 à 20 ms | 17 à 27 ms | identiques au bit près |

  Rien n'est ralenti au-delà du bruit de la mesure ; l'onde va deux fois plus vite (le prototype passait par
  `map`).
- **La frontière** : un noyau n'importe que `./…` du même dossier, et ne nomme ni `window`, ni `document`,
  ni `globalThis`. Les fichiers d'essais font exception pour vitest, Node et `lib/giac-pour-les-essais.js` :
  le brief demande Giac en direct, et ce chargeur est hors du dossier.
- **Les bornes** : celles du brief, **aucune élargie, aucune resserrée**. Mes mesures sont souvent bien en
  dessous (voir le tableau) ; je n'ai pas resserré parce qu'un autre processeur ou une autre version de
  Node peut déplacer le dernier chiffre.
- **Le brief et les trois prototypes ne sont pas entrés dans le dépôt** : la tranche est faite, elle les
  aurait retirés aussitôt. Le zip est resté sur le serveur, hors du dépôt.

## Trois réglages que le brief ne donnait pas

Pour la scène 3 des électrons, le brief dit « 320 cases, barrière de 12 cases » sans l'écart des cases ni
les places. Retrouvés par le calcul :

- **des cases de 0,025 nm** : c'est avec 12 × 0,025 = 0,3 nm que la formule exacte rend les 86,04 %, 27,65 %
  et 2,46 % du brief ;
- **une bosse partie de 1,5 nm** : son centre attendu après 3,5 fs est alors 4,436 nm, comme au brief ;
- **la barrière, je l'ai posée de 3,5 à 3,8 nm : c'est un choix.** J'y mesure 85,47 %, 27,37 % et 2,46 % ;
  claude.ai avait 85,44 % pour le premier. L'écart (0,03 point) tient dans la borne du brief (0,05), et
  l'essai compare aux nombres du brief. Si le prototype de page posait la barrière ailleurs, le dire.

## Le tableau des preuves, tel que je l'ai mesuré

Mesuré le 31/12 sur le serveur, Node 24, sur les modules du dépôt.

### Le canon

| Essai | Mesuré | Borne de l'essai |
|---|---|---|
| Sol plat, pesanteur constante, 400 km, 3 000 m/s : portée contre la parabole (856,706 km) | écart 7 × 10⁻¹⁰ m | 10⁻⁶ m |
| Même tir : durée contre √(2h/g) (285,5686 s) | écart 2 × 10⁻¹³ s | 10⁻⁶ s |
| Terre ronde, 1/r², 400 km, 7 668,6 m/s : un tour contre Kepler (92,463 min) | écart 2 × 10⁻¹¹ s | 10⁻⁶ s |
| Même modèle, 9 000 m/s : un tour en 188,205 min | écart 2 × 10⁻⁹ s | 10⁻⁶ s |
| Énergie par kilogramme, sur 28 tirs (les quatre modèles, sept réglages) | écart relatif au plus 3 × 10⁻¹⁴ | 10⁻¹¹ |
| Grandeur gardée par la symétrie, mêmes tirs | au plus 1,4 × 10⁻¹⁴ | 10⁻¹¹ |
| Repères à 400 km | 7 668,59 m/s ; 10 845,03 m/s ; 88,534 % | 0,1 m/s ; 0,01 point |
| Repère à 8,8 km | 7 900,21 m/s | 0,1 m/s |
| 400 km, 10 900 m/s, modèle complet | fin « loin » | exact |
| Terre ronde, pesanteur constante, 400 km, 9 000 m/s | trois tours, fin « tour », 91,2314 min | 0,01 min |
| Sol plat, pesanteur qui faiblit, 400 km, 3 000 m/s : portée | 901 447,9 m | 1 m |
| Modèle complet, même tir : portée | 960 583,0 m | 1 m |
| « Sol plat », 8,8 km : 1 000 puis 1 200 m/s | 0,759 % puis 1,115 % | 0,01 point ; le seuil de 1 % est entre les deux |
| « Pesanteur constante », 8,8 km, 1 000 m/s | 0,117 % | 0,01 point |

### L'onde

| Essai | Mesuré | Borne de l'essai |
|---|---|---|
| Premier mode, 1, 2, 3, 8, 20, 40 masses | 4,50158 ; 4,77465 ; 4,87248 ; 4,97465 ; 4,99534 ; 4,99878 Hz | 10⁻⁴ Hz |
| Note la plus aiguë de 40 masses | 130,411 Hz | 0,01 Hz |
| Mouvement libre contre la somme des modes, 0,25 s, 108 cas | au plus 9 × 10⁻⁸ de l'amplitude | 10⁻⁶ |
| Énergie sans amortissement, 0,25 s | écart relatif au plus 2 × 10⁻⁹ | 10⁻⁷ |
| D'Alembert : retour après 0,2 s ; murs | 2 × 10⁻¹⁷ m ; 4 × 10⁻¹⁷ m | 10⁻¹² m |
| Fourier (150 modes) contre d'Alembert : bosse, corde pincée | 7 × 10⁻⁷ m ; 5,4 × 10⁻⁵ m | 10⁻⁶ m ; 10⁻⁴ m |
| Ralentissement, corde pincée : 1, 2, 8, 40 masses | 9,968 % ; 4,507 % ; 1,152 % ; 0,231 % | 0,01 point |
| Ralentissement, la bosse : 8, 20, 40 masses | 9,597 % ; 2,114 % ; 0,584 % | 0,01 point |
| Ralentissement, mode 1 sur 40 masses | 0,0245 % | 0,001 point |
| Vibreur, 20 masses, 5 Hz : gain de la chaîne, de la corde | 4,9692 ; 4,9993 | 0,001 |
| Régime établi contre pas à pas, 6 s (20 masses à 5 Hz, 8 masses à 12 Hz) | au plus 3 × 10⁻⁵ de l'amplitude du vibreur | 2 × 10⁻³ |
| Quatre premiers pics de résonance, 20 masses | 5,00 ; 9,95 ; 14,85 ; 19,70 Hz | 0,05 Hz |
| Sous la coupure, 40 masses retenues, 5 Hz : masses 1, 5, 10, 20 | 0,9087 ; 0,6194 ; 0,3833 ; 0,1450 | 0,001 |
| L'exponentielle attendue à la masse 10 | 0,3840 | la masse 10 en est à 0,001 (borne 0,005) |
| Écart avec la corde : 8 masses à 12 Hz ; 1 masse à 4,5 Hz | « avance », 3,084 % ; « avance », 9,960 % | 0,01 point |
| Corde pincée, 8 masses, amortissement faible : énergie restante | 37,349 % | 0,01 point |

Deux de mes mesures sont moins bonnes que celles de claude.ai, sans sortir des bornes : le mouvement libre
(9 × 10⁻⁸ contre 2,4 × 10⁻⁸) parce que j'essaie plus de cas, dont l'amortissement fort ; Fourier sur la
bosse (7 × 10⁻⁷ contre 3,8 × 10⁻⁷) parce que je lis à d'autres instants. Le régime établi est meilleur
(3 × 10⁻⁵ contre 4,4 × 10⁻⁴) : je ne sais pas quel cas claude.ai avait pris.

### Les électrons

| Essai | Mesuré | Borne de l'essai |
|---|---|---|
| 54 V : longueur d'onde, angle ; 30 V | 0,166895 nm ; 50,919° ; aucun maximum | 10⁻⁵ nm ; 0,01° ; exact |
| h tiré du point de 1927 (54 V, 50°) | 6,53889 × 10⁻³⁴ J·s | 10⁻³⁸ |
| Maximum lu au degré, 40 à 150 V ; h | 64°, 50°, 44°, 37°, 31°, 28° ; 6,61903 × 10⁻³⁴ J·s | exact ; 10⁻³⁸ |
| Puits de 1 nm, niveau 1 ; nombre d'onde et vitesse à 2 eV | 0,37603 eV ; 7,2453 nm⁻¹ ; 0,83877 nm/fs | 10⁻⁴ ; 10⁻³ ; 10⁻⁴ |
| Onde pure de 5 eV, barrière de 6 eV et 0,3 nm | 10,150 % | 0,01 point |
| Bosse de 2 eV, barrière de 12 cases, 5,5 fs : part passée pour 1 ; 2,6 ; 5 eV | 85,47 % ; 27,37 % ; 2,46 % | 0,05 point autour de 85,44 ; 27,37 ; 2,46 |
| Même cas, formule exacte moyennée | 86,04 % ; 27,65 % ; 2,46 % | le pas à pas en est à moins de 1 point |
| Bosse libre, 3,5 fs : centre ; largeur | 4,4187 nm (attendu 4,4357) ; 0,6386 nm (formule 0,6454) | 0,001 nm ; 2 % |
| Puits de 39 cases : niveaux 1, 2, 3 | 0,37584 ; 1,50103 ; 3,36864 eV | 10⁻⁴ eV |
| Un état d'un seul niveau, 5 fs | densité inchangée à 5 × 10⁻¹⁵ près | 10⁻⁵ |
| Somme de \|ψ\|² après 5,5 fs | écart 2 × 10⁻⁶ | 10⁻⁵ |

### Le calcul pas à pas

Sur un ressort (réponse exacte : un cosinus), un pas deux fois plus petit donne une erreur 16 fois plus
petite, à 1 près : la méthode est bien d'ordre 4.

## Giac, redemandé en direct

Les 17 commandes du brief sont redemandées au vrai Giac par les essais, et rendent ce que le brief annonce.
On compare des quantités : une différence que Giac simplifie en « 0 », ou un nombre à sa tolérance.
En plus du brief :

- **les quatre lois du canon** : Giac dérive chaque énergie potentielle, et ses nombres sont comparés à
  `acceleration()` en trois points. C'est ce que l'en-tête du prototype disait avoir fait à la main ;
- **les constantes des électrons** : ħ et ħ²/2m de Giac contre celles du noyau.

Trois façons de faire, pour qui reprendra :

- `series(…)` d'une fonction inconnue `u` s'écrit avec les mots de Giac (`function_diff`). L'essai le lit,
  puis vérifie la même chose sur `x⁶`, où la différence se simplifie en 0.
- `series(sqrt(wc^2+c^2*k^2),k=0,4)` rend des `abs(wc)` : il faut `assume(wc>0)` avant, et `purge(wc)` après,
  dans une commande à part.
- `3_m+2_s` ne lève pas d'erreur : Giac **rend** le texte `GIAC_ERROR: Incompatible units…`, et l'écrit aussi
  sur la sortie d'erreur (une ligne « Incompatible units » paraît donc dans le compte rendu des essais :
  elle est attendue). Les essais rattrapent quand même toute erreur, comme le brief le demande.

## Ce que cette tranche ne fait pas

Aucun écran, aucun composant, aucune entrée de menu, aucune vue en relief, aucune fiche de modèle, rien
dans les notions, les cartes ni les parcours, aucune dépendance nouvelle. Rien en ligne.

## Les essais

`npm test` vert le 31/12 : commun 110, appli 840, jeu **5 205** (74 de plus, en 2 s). Aucun banc du
navigateur relancé : rien ne change à l'écran, et un essai vérifie qu'aucun écran n'importe le dossier.

## À relire par Jérôme et claude.ai

- La place de la barrière (ci-dessus).
- `electrons.js` garde la note du prototype sur l'écart des rangées du nickel, 0,215 nm, « donné de
  mémoire » : à confirmer avant qu'un écran ne l'affiche.
- Ensuite, pour mémoire (brief § 8) : le gabarit d'un établi et le canon relié à l'étape `ciel5` ; puis
  l'onde et les électrons.
