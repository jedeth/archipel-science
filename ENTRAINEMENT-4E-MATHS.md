# L'entraînement de maths de 4e : le plan complet

*Écrit par claude.ai le 23/12/2026 depuis `main` à `62a163a`, mis à jour le même jour avec les décisions de Jérôme et le cours de Saul (§ 8). Le brief du lot 1 est la `PROCHAINE-TRANCHE.md` du 23/12. Rien en ligne sans l'accord de Jérôme.*

## 1. Où en est la 4e

- **La découverte est faite** : `parcours/quatrieme-maths.js` a 15 chapitres et 52 notions, et aucune n'est sans étape.
- **L'entraînement est commencé** : 14 gabarits (`olympiade/quatrieme.js`, 20/12) sur les puissances, le calcul littéral, les équations, Pythagore et la proportionnalité.
- **Le trou** : 7 notions sur 52 sont le sujet déclaré d'un gabarit. En comptant ce que les gabarits travaillent sans le déclarer (la distributivité, l'inconnue des deux côtés, le produit en croix, les exposants négatifs), on arrive à 11. Rien sur les relatifs, les fractions, la racine carrée, les nombres premiers, les statistiques, les probabilités, Thalès, le cosinus, les volumes, l'espace, les transformations, l'algorithmique.
- **Aucune figure** : les 14 gabarits ont `figure: null`, même Pythagore.

**Le programme qui compte** : celui du cycle 4 de 2020, avec les attendus de fin de 4e. Le nouveau (BO n° 10 du 5 mars 2026) n'arrive en 4e qu'à la rentrée 2027 : Saul ne le verra pas.

## 2. La règle qui commande tout : un chapitre à la fois

L'engin déclare une compétence maîtrisée après 10 essais, dont 8 justes et aucune erreur nommée dans les 5 derniers. J'ai simulé son tirage (200 parties par ligne, séances de 10 exercices) :

| Compétences mêlées | Essais par compétence en 10 séances | Séances pour tout maîtriser (80 % puis 90 % de réussite) |
|---|---|---|
| 6 | 16,7 | 16 puis 10 |
| 14 (aujourd'hui) | 7,1 | 38 puis 25 |
| 30 | 3,3 | 92 puis 63 |
| 60 | 1,7 | 202 puis 142 |

Ajouter 74 gabarits au programme `quatrieme` noierait donc Saul. À la place :

- **dix programmes, un par chapitre** (§ 3), de 3 à 13 gabarits en comptant les anciens ;
- **un chapitre du moment**, choisi par Jérôme sur la page du parent d'après la classe de Saul ; sans choix, le programme `quatrieme` d'aujourd'hui, inchangé ;
- **une séance = 7 exercices du chapitre + 3 rappels** des chapitres déjà travaillés, tirés par l'engin ;
- le chapitre choisi par le parent est **ouvert en entier**, même si les étapes de l'océan ne sont pas traversées : la classe l'a enseigné ;
- sur une erreur qui revient, le bilan propose **l'étape qui l'explique** (« revoir zero7 »), sans jamais l'imposer.

À ce rythme, un chapitre de 7 compétences reçoit 10 essais par compétence en 10 séances environ : deux à trois semaines à quatre séances par semaine.

**Dans le code** : `quatrieme` garde sa clé et ses 14 compétences, et la 3e continue de s'en servir. Pour la 4e, les chapitres reprennent aussi ces 14 gabarits (les `pui-*` dans B, les `lit-*` dans D, les `eq-*` dans E, les `prop-*` dans F, les `pyth-*` dans H). Une compétence sera alors dans deux programmes : `TOUTES_LES_COMPETENCES` devra retirer les doublons, et `programmeDuGabarit` ne pourra plus se contenter du premier trouvé.

## 3. Le catalogue : 74 gabarits neufs

Avec les 14 existants, les 52 notions du parcours ont chacune au moins un gabarit (contrôlé par script ; aucun identifiant n'existe déjà). Les réponses et les erreurs chiffrées des exemples ont été recalculées. « Case » : la saisie au clavier mathématique d'aujourd'hui. G1 à G8 et R1 à R3 sont expliqués aux § 4 et 5.

### A. Relatifs et fractions

Programme `4e-relatifs-fractions`, étapes : zero5 à zero7, parts2, parts6 à parts8.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `rel-somme` | soustraction-relatifs (reprise de 5e) | −7 + 12 − (−3) → **8** | −(−3) lu −3 : 2 | case |
| `rel-produit` | regle-des-signes | (−6) × (−7) → **42** | signe : −42 | case |
| `rel-quotient` | regle-des-signes | −45 ÷ 9 → **−5** | signe : 5 | case |
| `rel-signe` | regle-des-signes | (−1) × 2 × (−5) × (−3) → **−30** | nombre de « moins » mal compté : 30 | case |
| `rel-priorites` | regle-des-signes | −3 + 4 × (−5) → **−23** | de gauche à droite : −5 ; signe : 17 | case |
| `frac-placer` | fractions-egales | Place −5/4 sur la droite → **le point** | du mauvais côté de zéro ; 4/5 au lieu de 5/4 | G1 droite |
| `frac-simplifier` | fractions-egales | 84/126, irréductible → **2/3** | 42/63 : égal, mais pas fini | case, règle R1 |
| `frac-somme` | addition-fractions | 5/6 − 3/4 → **1/12** | hauts et bas soustraits : 1 ; hauts seuls : 1/6 | case |
| `frac-produit` | multiplication-fractions | −4/9 × 15/8 → **−5/6** | signe : 5/6 ; produit en croix : −32/135 | case |
| `frac-quotient` | division-fractions | 3/5 ÷ 9/10 → **2/3** | sans inverser : 27/50 ; la mauvaise inversée : 3/2 | case |
| `frac-reste` | multiplication-fractions | 2/3 du réservoir partis, puis 3/4 du reste. Que reste-t-il ? → **1/12** | la part partie au lieu du reste : 1/4 | case + G1 |

### B. Puissances

Programme `4e-puissances`, étapes : geants2 à geants9 (geants6 est à ajouter au parcours de 4e). Refait d'après le cours de Saul ; le détail est dans la `PROCHAINE-TRANCHE.md` du 23/12.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `pui-base-negative` | notation-puissance | (−2)⁵ → **−32** ; −3⁴ → **−81** | le signe ; −3⁴ lu (−3)⁴ | case |
| `pui-petits-exposants` | exposants-negatifs | 7⁰ → **1** ; 2⁻³ → **1/8** | 7⁰ pris pour 0 ; 2⁻³ pris pour −8 | case |
| `pui-puissance` | regles-puissances | (10²)³ = 10^☐ → **6** | exposants ajoutés : 5 | case |
| `pui-prefixe` | prefixes-unites | 1 µg = 10^☐ g → **−6** | signe : 6 ; milli pour micro : −3 | case |
| `pui-sci-ecrire` | ecriture-scientifique | 45 000 = ☐ × 10^☐ → **4,5 et 4** | égal mais pas scientifique : 45 et 3 | deux cases + la virgule qui glisse |
| `pui-meme-base` (plus tard) | regles-puissances | 2³ × 2⁴ = 2^☐ → **7** | exposants multipliés : 12 | case |
| `pui-ordre` (plus tard) | ordres-de-grandeur | Range atome, bactérie, piscine, Terre-Lune → **l'ordre** | puissance négative lue comme grande | G2 échelle |
| `pui-combien-de-fois` (plus tard) | estimation | 6 × 10⁸ est combien de fois 3 × 10⁵ ? → **2 000** | exposants ajoutés : 2 × 10¹³ | case |

### C. Racine carrée et nombres premiers

Programme `4e-racine-premiers`, étapes : racine2 à racine4, briques2, briques3, briques5.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `rac-parfaite` | carres-parfaits | √121 → **11** | moitié : 60,5 | case |
| `rac-cote` | racine-carree | Un carré d'aire 81 cm², son côté ? → **9** | divisé par 4 : 20,25 | case |
| `rac-encadrer` | encadrer-racine | Entre quels entiers est √70 ? → **8 et 9** | les entiers autour de 70 : 69 et 71 | deux cases, puis G1 |
| `prem-diviseur` | nombres-premiers | Plus petit diviseur de 91, autre que 1 → **7** | 91 cru premier : 91 | case |
| `prem-crible` | crible-eratosthene | Raye les multiples de 7 qui restent → **49, 77, 91** | un multiple déjà rayé, un oublié | G3 crible |
| `prem-arbre` | decomposition-facteurs-premiers | 180 → **2² × 3² × 5** | un facteur non premier laissé | G3 arbre |
| `prem-bouquets` | decomposition-facteurs-premiers | 84 roses et 126 tulipes, bouquets identiques, le plus possible → **42** | le multiple commun : 252 | case |

### D. Calcul littéral

Programme `4e-litteral`, étapes : p1, p2, p4, balance12.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `lit-distribuer` | distributivite | 3(4x − 2) → **12x − 6** | second terme oublié : 12x − 2 | deux cases, tuiles, arcade |
| `lit-distribuer-x` | distributivite | 2x(3x − 4) → **6x² − 8x** | second terme oublié : 6x² − 4x | deux cases (écriture ax² + bx) |
| `lit-factoriser` | factoriser | 6x + 15 = 3(☐x + ☐) → **2 et 5** | un seul terme divisé : 2 et 15 | deux cases, tuiles |
| `lit-factoriser-x` | factoriser | 4x² + 7x = x(☐x + ☐) → **4 et 7** | x gardé en double | deux cases, tuiles |
| `lit-moins-parenthese` | moins-devant-parenthese | 5x − (2x − 7) → **3x + 7** | signe du second : 3x − 7 | deux cases (en bonus, § 6) |
| `lit-programme` | expression-litterale | Choisis x, ajoute 5, double, retire 3 → **2x + 7** | parenthèse oubliée : x + 7 | deux cases + G7 blocs |
| `lit-contre-exemple` | identite | « (x + 3)² = x² + 9 pour tout x. » Casse-le → **tout x non nul** | 0 : le seul qui marche | case, règle R2 |

### E. Équations

Programme `4e-equations`, étapes : balance1 à balance4.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `eq-tester` | nombre-inconnu | Pour x = 4, 5x − 7 et 2x + 5 valent → **13 et 13** | 5x lu 54 | deux cases |
| `eq-pas-a-pas` | equation-premier-degre, inconnue-des-deux-cotes | 2x + 5 = −x − 4 → **x = −3, ligne par ligne** | une opération faite d'un seul côté | G4 balance |
| `eq-probleme` | mise-en-equation | Le triple d'un nombre, plus 5, vaut 32 → **9** | 5 ajouté au lieu d'être retiré : 37/3 | cases : l'équation, puis x |

### F. Proportionnalité et graphiques

Programme `4e-proportions`, étapes : recette4, recette5, recette7, recette8.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `prop-graphique` | produit-en-croix | La droite passe par (4 ; 10). Prix pour 1 ? → **2,5** | rapport à l'envers : 0,4 | case + G5 repère |
| `prop-trouver-taux` | pourcentage | 18 élèves sur 24, en % → **75** | l'effectif lu en % : 18 | case |
| `gra-vitesse` | grandeur-quotient | 150 km en 1 h 15 min, en km/h → **120** | 1 h 15 lu 1,15 h ; 150 × 1,25 : 187,5 | case (km/h) |
| `gra-kmh-ms` | grandeur-quotient | 72 km/h en m/s → **20** | × 3,6 : 259,2 | case (m/s) |
| `gra-debit` | grandeur-quotient | 0,002 m³/s en L/min → **120** | les secondes oubliées : 2 | case (L/min) |
| `fonc-lire` | courbe-d-une-fonction | À quelle minute le four atteint-il 150 °C ? → **le point** | les deux axes échangés | G5 repère |
| `fonc-formule` | courbe-d-une-fonction | Carré de côté 10, on ôte un carré de côté x = 3. Aire ? → **91** | périmètre retiré : 88 | case + G5 |

### G. Statistiques et probabilités

Programme `4e-donnees`, étapes : sondage3 à sondage5, des1, des2, des4, des12.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `sta-mediane-impaire` | mediane | 9 ; 4 ; 12 ; 5 ; 7 → **7** | liste non rangée : 12 | G2 ranger, puis case |
| `sta-mediane-paire` | mediane | 3 ; 8 ; 5 ; 10 ; 6 ; 15 → **7** | liste non rangée : 7,5 ; un seul des deux du milieu : 6 ou 8 | G2 ranger, puis case |
| `sta-mediane-effectifs` | mediane | Notes 8 (3 fois), 10 (5), 12 (4), 15 (1) → **10** | milieu des valeurs, sans les effectifs : 11 | case |
| `sta-moyenne-mediane` | moyenne-ou-mediane | 1 200, 1 300, 1 400, 1 500 et 9 600 € → **moyenne 3 000, médiane 1 400** | les deux échangées | deux cases |
| `sta-circulaire` | mediane (à défaut, § 5) | 9 élèves sur 24 : l'angle du secteur → **135°** | le % au lieu de l'angle : 37,5 | case (°) |
| `pro-simple` | equiprobabilite | 3 rouges, 5 vertes, 4 bleues : P(rouge) → **1/4** | rouges sur les autres : 1/3 | case |
| `pro-cible` | equiprobabilite | Cible de côté 10, centre carré de côté 4 → **4/25** | longueurs au lieu des aires : 2/5 | case |
| `pro-contraire` | evenement-contraire | P(gagner) = 2/7. P(perdre) ? → **5/7** | la fraction renversée : 7/2 | case |

### H. Pythagore, Thalès, cosinus

Programme `4e-triangles`, étapes : racine1, m1, racine8, m2, compas10, m3, roue1, compas13.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `pyth-reconnaitre` | theoreme-pythagore | Avant de calculer : touche l'hypoténuse, puis écris l'égalité | un côté de l'angle droit pris pour hypoténuse | G6 triangle |
| `pyth-reciproque` | theoreme-pythagore | 6, 8 et 11 : les deux membres → **121 et 100**, donc pas rectangle | longueurs ajoutées : 11 et 14 | deux cases, puis conclusion |
| `tha-longueur` | theoreme-thales | AM = 4, AB = 10, BC = 15, (MN) // (BC). MN ? → **6** | écart au lieu du rapport : 9 ; à l'envers : 37,5 | G6 triangle, puis case |
| `tha-reciproque` | theoreme-thales | AM/AB et AN/AC sont-ils égaux ? → **les deux fractions** | MB pris pour AB | deux cases, puis conclusion |
| `cos-ecrire` | cosinus-sinus-triangle | Côté adjacent 6, hypoténuse 10 : cos → **3/5** | renversé : 5/3 | G6 triangle, puis case |
| `cos-longueur` | cosinus-sinus-triangle | Hypoténuse 12, angle 35° : l'adjacent, au dixième → **9,8** | divisé au lieu de multiplié : 14,6 | case, règle R3 |
| `cos-angle` | cosinus-sinus-triangle | cos = 0,6 : l'angle, au degré → **53** | 0,6 donné comme angle | case (°), règle R3 |
| `cercle-rayon` | triangle-rectangle-cercle | Rectangle, hypoténuse 13 : rayon du cercle → **6,5** | le diamètre : 13 | case |
| `tri-egaux` | cas-egalite-triangles | Quelles trois mesures suffisent ? Construis le triangle | trois angles : le triangle glisse | G6 triangle |
| `preuve-ordre` | demonstration-geometrique | Range : je sais que, or, donc | la réciproque citée pour le théorème | G2 ranger |

### I. Volumes, espace, transformations

Programme `4e-espace`, étapes : plein5 à plein7, plein9, maquette1 à maquette4, compas7 à compas9.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `vol-pyramide` | volume-cone-pyramide | Base carrée de côté 6, hauteur 10 → **120 cm³** | le tiers oublié : 360 | case (cm³) |
| `vol-cone` | volume-cone-pyramide | Rayon 3, hauteur 7 → **21 π cm³** | le tiers oublié : 63 ; rayon non carré : 7 | case « ☐ π cm³ » |
| `agr-aire` | effet-agrandissement | Longueurs × 3, aire de 5 cm² → **45** | × 3 au lieu de × 9 : 15 | case (cm²) |
| `agr-volume` | effet-agrandissement | Longueurs × 3, volume de 4 cm³ → **108** | × 3 : 12 ; × 9 : 36 | case (cm³) |
| `esp-pave` | reperage-pave | Place le point (3 ; 2 ; 4) dans le pavé | ordonnée et altitude échangées | G8 pavé |
| `esp-perspective` | perspective-cavaliere | Touche les arêtes cachées | une arête visible en pointillés | G8 pavé |
| `esp-patron` | patron-pyramide-cone | Quel bord se colle à celui-ci ? | le bord d'en face | G8 patron |
| `tra-translation` | translation-rotation | E(−3 ; 1) va en F(1 ; 3). Où va A(2 ; −1) ? → **(6 ; 1)** | dans l'autre sens : (−2 ; −3) | G5 repère |
| `tra-demi-tour` | symetrie-centrale | A(2 ; 3), centre (−1 ; 1) → **(−4 ; −1)** | symétrie d'axe au lieu du demi-tour | G5 repère |
| `tra-frise` | pavages | Quel glissement recopie le motif ? | un demi-tour pris pour un glissement | G5 repère |

### J. Algorithmique

Programme `4e-algo`, étapes : robot2 à robot5.

| Gabarit | Notion | Exemple → réponse | Erreurs nommées | Geste |
|---|---|---|---|---|
| `algo-variable` | variables | x vaut 3. Répéter 4 fois : x ← 2x − 1 → **33** | un tour de moins : 17 ; un seul tour : 5 | case + G7 pas à pas |
| `algo-polygone` | boucles | Hexagone régulier : tourner de ☐° → **60** | l'angle intérieur : 120 | case + G7, la figure se trace |
| `algo-condition` | conditions | Complète le « si » pour que le script trie pair et impair | la condition à l'envers | G7 blocs |

## 4. Les gestes interactifs

La plupart se répondent aux cases, sans geste neuf (trois demandent une petite écriture de plus : « ax² + bx », « ☐ π » et « ☐ × 10^☐ »). Pour les autres, huit gestes, chacun un composant réutilisable :

| | Le geste | Ce qu'on fait | On part de | Correction |
|---|---|---|---|---|
| **G1** | La droite graduée | poser un nombre sur la droite | monde `nombres` | la graduation exacte |
| **G2** | Ranger | glisser des étiquettes dans l'ordre | `Tuiles.svelte` | la suite attendue |
| **G3** | L'arbre et le crible | toucher un nombre pour le casser en deux facteurs, ou le rayer | monde `puissances`, mode `facteurs` | le produit, et chaque feuille première |
| **G4** | La balance pas à pas | écrire l'équation suivante, ligne par ligne | monde `balance`, mode `equation` | Giac : même solution qu'à la ligne d'avant |
| **G5** | Le repère à toucher | poser un point, lire une courbe, faire glisser une figure | `MiniRepere.svelte`, `repere/repere.js` | les coordonnées exactes |
| **G6** | Le triangle qui répond | toucher un côté, coder l'angle droit, étirer | à créer en SVG | le côté attendu, puis la case |
| **G7** | Les blocs pas à pas | compléter un script, le regarder s'exécuter | monde `python`, îles robot | le résultat de l'exécution |
| **G8** | Le solide | tourner un pavé, poser un point, replier un patron | îles maquette, Three.js | l'arête ou le point attendu |

**Le garde-fou contre le QCM** : toucher un côté parmi trois, c'est reconnaître, pas construire. Un geste de ce type est toujours la première moitié d'un exercice qui se termine par une réponse construite, et il ne compte pas seul dans la maîtrise. Trois gabarits sont limites et à revoir en les construisant : `esp-perspective`, `esp-patron`, `tra-frise`.

**Au clavier et au lecteur d'écran** : chaque geste a son équivalent aux flèches.

## 5. Ce que le moteur ne sait pas encore faire

- **R1, la forme irréductible.** Giac dit que 42/63 = 2/3 : la réponse passerait. Il faut un verdict « juste, mais simplifie encore », qui ne compte pas comme une faute.
- **R2, le contre-exemple.** Il y a une infinité de bonnes réponses. Giac remplace x dans les deux membres : s'ils diffèrent, c'est gagné. C'est l'exercice le plus « scientifique » du lot : une seule valeur suffit à faire tomber une affirmation.
- **R3, l'arrondi demandé.** Le jeu refuse aujourd'hui toute valeur approchée, ce qui est voulu. Le cosinus de 35° n'a pas d'écriture simple : il faut une réponse « arrondie au dixième », permise seulement quand l'énoncé la demande.
- **π** : la saisie refuse les lettres. On écrit « V = ☐ π cm³ », comme les unités de la physique.
- **Les tuiles** ne marchent qu'avec deux cases. Les gabarits à un seul nombre auront les cases et la chasse à l'erreur.
- **Le diagramme circulaire** est un attendu de 4e, mais la carte n'a pas de notion pour lui. Proposition : ajouter la notion `diagramme-circulaire` et son étape ; `sta-circulaire` attend jusque-là.

## 6. Les limites de la 4e à respecter

- **Thalès** : triangles emboîtés seulement ; le « papillon » est en 3e.
- **Trigonométrie** : le cosinus seul ; sinus et tangente sont en 3e.
- **Factoriser** : le facteur commun seulement ; pas d'identités remarquables ni d'équations produits.
- **Exposants négatifs** : pour les puissances de 10 seulement, selon le résumé du programme. Le cours de Saul va plus loin : a⁻ⁿ pour tout a, et (10ⁿ)ᵖ. **Quand la classe va plus loin que le programme, c'est la classe qu'on suit.**
- **Le moins devant une parenthèse** : le parcours le place en 4e, mais les attendus officiels citent ce type de réduction en fin de 3e. Je le garde en bonus, jamais bloquant.
- **Médiane** : 30 valeurs au plus.

## 7. L'ordre de construction

| Lot | Contenu | Neufs |
|---|---|---|
| **1** | le chapitre du moment et la séance 7 + 3 ; B (les puissances, cinq gabarits) ; `pyth-reciproque` pour le rappel | 6 |
| **2 à 5** | dans l'ordre de la classe de Saul : A et D avec G1, R1, R2 (18) ; H avec G6, G2, R3 (9) ; E et F avec G4 et G5 (10) ; C, G et la fin de B avec G2 et G3 (18) | 55 |
| **6** | I et J avec G7 et G8 | 13 |

Le lot qui suit est celui du prochain chapitre de la classe. La règle n'est pas « tout construire » : on fait un lot, Saul le joue une semaine, on corrige, on continue.

**Pour chaque lot, la vérification** : 600 tirages par gabarit (l'attendu recalculé, aucune erreur connue égale à la bonne réponse, les bornes du § 6 tenues) ; Giac sur des tirages ; le testeur-élève en profil « distrait », pour que chaque erreur reçoive son message ; captures à 390 px ; `npm test` vert. Il manque au testeur le profil `fin-de-4e`.

## 8. Décisions de Jérôme (23/12)

1. **Saul a fini Pythagore et commence les puissances.** Le lot 1 est donc les puissances, avec Pythagore en rappel. Le chapitre suivant n'est pas encore connu.
2. **Le parent choisit le chapitre du moment**, sur la page du parent.
3. **L'arrondi (R3) est accepté, pour le cosinus seulement.**
4. **`G_CARRES` attend** (PROCHAINE-TRANCHE.md du 23/12, 23 h 45, § 4) : le geste de l'appli « connaître les carrés parfaits de 1 à 144 et leurs racines carrées » n'est rangé par aucun gabarit du jeu (`pui-valeur` calcule des puissances, pas des racines). Il viendra avec les prochains chapitres de 4e, par `rac-parfaite` et `rac-cote` (§ 3 C, lot 5) : ces deux gabarits rangeront aussi `G_CARRES`, en forme nue, comme Pythagore range `G_PYTHA_*` depuis le 23/12.

Le cours du professeur sert à régler les gabarits. Le PDF et le nom du professeur n'entrent pas dans le dépôt, qui est public.

## Sources

- Attendus de fin d'année de 4e, éduscol : https://eduscol.education.fr/document/14056/download
- Attendus de fin d'année de 3e, éduscol : https://eduscol.education.fr/document/14068/download
- Calendrier du nouveau programme, éduscol : https://eduscol.education.gouv.fr/5736/ressources-d-accompagnement-du-programme-de-mathematiques-au-cycle-4
- Les limites 4e / 3e du § 6 : https://www.evaldiff.fr/programmes/maths-4e, une page qui se dit générée par IA. À confirmer sur les repères annuels (BOEN n° 22 du 29 mai 2019) avant de coder.
- Le dépôt à `62a163a` : `parcours/quatrieme-maths.js`, `olympiade/quatrieme.js`, `seance/`, `commun/adaptatif.js`.
