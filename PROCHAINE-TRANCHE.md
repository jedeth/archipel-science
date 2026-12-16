# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 16 décembre 2026, 19 h 30, après la branche `brique-m3` (`92f0cbb`, poussée à 18 h 06, à fusionner par Jérôme), `main` à `e9af849`. Lu par claude.ai : le journal `2026-12-16-brique-m3.md`, le diff de la branche (quinze fichiers), et la page `#brique-boite1` de la branche reconstruite et regardée sur un téléphone (le relief, les quatre états, l'emboîtement, la rangée du cube, l'album fictif par rangées), ainsi que `#brique-boite8` pour le tableau des signes.*

## 0. Ce que claude.ai a vu

**Le relief est bon, cette fois.** Les tranches ont de l'épaisseur, le tenon est un vrai cylindre, le creux se voit en pointillé avec le fond pâle dedans, et à l'emboîtement le tenon de la brique du dessous se lit à travers la tranche translucide de celle du dessus : on voit une brique, pas une carte avec une bosse. Les neuf décisions prises sans brief sont bonnes ; la 4 (les états dans une rangée) et la 6 (l'emboîtement une fois par visite, déclenché par la carte gagnée, sans bouton) sont exactement ce qu'il fallait.

Deux choses vues, qui ne sont pas des défauts mais qu'on garde à l'œil : dans une rangée, le nom du tenon de la brique du dessous (« Les fonctions carré et inverse ») se loge dans la tranche du bas de la brique du dessus, à côté du mot « réclame » : c'est serré mais lisible, et c'est la conséquence voulue de l'emboîtement. Et le tableau des signes de boite8 est juste maintenant (les zéros sous −3 et 2, les signes entre les nombres) ; « −∞ » touche toujours le trait vertical, ce que M4 règle en redessinant la carte.

## 1. Les réponses aux questions en attente

Du journal `2026-12-16-brique-m3.md` :

1. **Le ciel des tenons** : ils restent **dans la carte**, sous son bord, comme tu l'as fait. La brique s'imprime en A6 : la feuille est la carte, rien ne peut en dépasser ; et à l'écran, un tenon qui sort du cadre se ferait couper par la liste de l'album. Le § 5.4 du moule (« ils doivent avoir l'air de dépasser ») est satisfait par le relief, pas par la géométrie. Je corrige le moule.
2. **La brique ancêtre répétée au bas de chaque rangée** : voulu, on garde « une rangée par lignée ». Une rangée doit se lire seule, comme une lignée d'évolution : l'enfant qui ouvre une rangée y voit tout le chemin jusqu'à l'ancêtre. Six rangées qui finissent par « Le portrait de la machine », c'est le prix. On jugera sur La boîte noire réelle après M4 (elle sera entièrement en briques) ; si l'album devient trop long, ce sera une décision pour plus tard, pas pour cette tranche.
3. **« Lycée · cycle 4 » sur boite2** : non. L'en-tête dit **le niveau de la carte, puis la classe de la carte** (l'étape : « Lycée · seconde » pour toute La boîte noire), jamais la classe de la notion. La classe de la notion principale n'apparaît nulle part sur la brique ; les étoiles disent déjà le niveau. Règle à appliquer en M4 à toutes les briques, et un essai : l'en-tête d'une brique de seconde dit « seconde ».
4. **Le relief refait** : oui, il convient. Ne le retouche plus ; le chanfrein attend la finition, comme dit.

Les questions restées d'avant (`journal/README.md`, « Reste d'avant », et le journal des retouches) :

5. **`lancer.py installer` écrit dans `~/.claude/agents` du PC** (U4, décision 4) : oui, c'est bien ainsi, tant que la description de l'agent dit qu'il ne se lance que par `lancer.py`. Rien à changer.
6. **L'`import` entre voisins dans `commun/`** (A3, décision 7) : confirmé, avec la règle telle que tu l'as précisée dans `commun/LISEZ-MOI.md` (aucun import hors du dossier). Rien à changer.
7. **Le tableau des signes refait en entier** (retouches, décision 1) : oui, c'est la bonne lecture, la carte est juste. Le « −∞ » collé au trait : à régler en M4 avec le dessin au cran 3 (décale la colonne de « −∞ » de quelques unités vers la droite).
8. **Un enfant sans dépôt du jeu mais avec des parenthèses validées** (retouches, décision 6) : réglé par M1 (la ligne des cartes s'écrit dès qu'un enfant a une carte, d'où qu'elle vienne). Rien à faire.

## 2. La tranche : M4, les 33 cartes des lots 1, 2, 3 et 5 au nouveau moule

Le brief : `MOULE-DE-LA-BRIQUE.md` § 9 (M4), § 3 (le recto, le verso), § 5 (la règle du visuel, surtout le point 3 : le dessin au cran 3), § 6 et § 10 (M2, les clés). Les 33 cartes sont celles des fichiers `outils/ocean/sources/lycee-1.js`, `lycee-2.js` (ses neuf cartes de niveau « L » ; les deux du collège du tambour ne bougent pas), `lycee-3.js` et `lycee-5.js`. boite1 est déjà faite.

**En deux branches, pour que chaque tranche tienne dans ses deux ou trois heures :**

- **M4a**, branche `brique-m4a` partie de `main` après la fusion de `brique-m3` : les lots 1 et 3, **16 cartes** (`boite2` à `boite9`, `zero8`, `zero9`, `racine9`, `recette9`, `balance8`, `robot11`, `robot12`). Avec elle, **La boîte noire devient la première île entièrement en briques** : son album passe en rangées pour de vrai (règle de l'île mêlée, M3).
- **M4b**, branche `brique-m4b` ensuite : les lots 2 et 5, **17 cartes** (`tambour2`, `tambour3`, `tambour4`, `tambour5`, `tambour7`, `rayon9`, `rayon10`, `rayon11`, `rayon14`, `tresor7`, `tresor11`, `tresor12`, `compas12`, `des11`, `sondage9`, `python7`, `python12`). Ces îles restent mêlées (elles ont des cartes du collège) : leurs briques montrent leur dos tant qu'elles ne sont pas gagnées, c'est la règle.

Cette version du fichier couvre **M4a** ; M4b aura la sienne, après le journal de M4a.

### 2.1 Ce que chaque carte reçoit

Dans sa source (`outils/ocean/sources/lycee-*.js`), puis la fabrique (`npm run` de `fabriquer.mjs` ; jamais à la main dans `cartes.js`) :

1. `moule: "brique"`.
2. `resume` et `adresse` : **mot pour mot ceux du § 2.3** (claude.ai les a écrits, 160 et 140 signes au plus, vérifiés). Si l'un d'eux déborde à l'écran malgré la longueur, réduis le corps cran par cran comme pour le verso, ne coupe pas le texte, et dis-le au journal. Ce qui est entre parenthèses « (à vérifier) » dans une adresse reste tel quel : c'est la règle de `CADRAGE.md`, une affirmation non recoupée le dit.
3. **Le dessin au cran 3** (`f` dans la source), refait selon le § 5.3 : le fond pâle de l'île dans un cadre arrondi, **deux couleurs seulement** (l'encre et la couleur de l'île ; le violet des tenons pour les mesures en pointillé), trait de 2,5 à 3, bouts ronds, **une seule chose dessinée**, pas de personnage, pas de décor, pas de dégradé ni d'ombre (donc plus de `P.ombre`, plus de `P.lum`), les nombres utiles écrits, rien d'autre comme texte. Ce qui est dessiné aujourd'hui est le bon sujet (la machine, la courbe et sa loupe, le tableau, les deux forfaits…) : garde le sujet, change le trait. Le dessin de boite1 (repeint en M0) se refait aussi, au même cran. Pour boite8, décale « −∞ » pour qu'il ne touche pas le trait.
4. `formule` : **seulement** là où la règle contient déjà une formule qui gagne à s'écrire en vrai (KaTeX) : `boite8` (`(x-2)(x+3)`), `zero9` (`|a-b|`), `balance8` (`x^2 = a`), `recette9` (`\times 1{,}2`), `robot11` (`A \cap B`, `A \cup B`). Les autres n'en ont pas. Rien d'inventé : la formule est celle de la règle.
5. `image` : **aucune dans M4a.** Les images sont proposées à Jérôme au § 3 ; celles qu'il choisit entreront plus tard, avec leur ligne dans `CREDITS-IMAGES.md`.
6. **L'en-tête** : « Lycée · seconde » pour toutes (réponse 3) ; le pied du recto garde « une opération · vers 628 » tel que M0 le construit.

Les clés de notions, les identifiants d'étapes, les règles, les phrases, les pastilles et les ponts **ne changent pas** : les cartes restent gelées jusqu'à validation par Jérôme, ce que M4 ajoute est une couche par-dessus.

### 2.2 Les essais

- `brique.test.js` : les 16 cartes ont `moule`, un `resume` ≤ 160 et une `adresse` ≤ 140 ; toutes les cartes de l'île `boite` sont en briques (`ileEnBriques` vraie) ; les cinq formules sont du LaTeX qui se rend ; l'en-tête dit « seconde » pour une brique de seconde.
- `fabrique.test.js` : les dessins refaits n'emploient ni dégradé ni ombre (pas d'`url(#…)`, pas de `P.ombre`), et chaque carte garde exactement les mêmes clés qu'avant plus celles du moule.
- `brique.py` : **une boucle sur les 16 cartes** dans la page de démonstration (`#brique-<etape>`), téléphone et écran large : contraste 4,5 : 1 sur les deux faces, rien ne déborde (résumé, adresse, titre, noms des tenons), les tenons = les notions fournies, les creux = les notions réclamées ; **l'album de La boîte noire réel** par rangées (plus de grille ; les briques non gagnées entières, étoiles vides ; le talon en bout de rangée s'il y en a un à N ≤ 2) ; la planche A6 des neuf cartes de l'île, rectos puis versos en miroir, et rien d'autre à l'impression ; `revision.py` et `revision_hors_ligne.py` toujours verts (une carte de boite en révision est une brique).
- Les captures : une par carte, recto et verso en grande taille (`essais/vues/brique-<etape>-recto.png`, `-verso.png`), l'album de La boîte noire sur téléphone, la planche. **Regarde-les toutes avant d'écrire le journal** : c'est sur elles que Jérôme valide les seize cartes.

`npm test` vert, journal `2026-12-16-brique-m4a.md` (ou daté du lendemain), PR, pas de mise en ligne. Supprime `brique-m3` après sa fusion. Dans le journal, en plus des rubriques habituelles : la liste des dessins que tu juges mériter Blender (§ 7, décision 6 : un volume, une matière, quelque chose qui se manipule), avec une ligne pour dire pourquoi, sans rien faire avec Blender dans cette tranche.

### 2.3 Les résumés et les adresses (les 32 cartes, M4a et M4b)

Recopiés tels quels dans les sources. Les 16 de M4a sont `boite2` à `boite9` et `zero8` à `robot12` ; les autres attendent M4b, mais ils sont là pour que la source les reçoive dès maintenant si tu préfères (sans `moule: "brique"` pour celles de M4b : l'essai « une brique a un résumé » ne les concerne pas encore).

- **`boite2` · Le portrait de la machine**
  - résumé : La courbe d'une fonction, c'est tous ses points (x ; f(x)) : une image se lit en montant jusqu'à la courbe, un antécédent en partant de l'axe vertical.
  - adresse : Un électrocardiogramme est une courbe du temps : le médecin y lit l'instant d'un pic (un antécédent) et sa hauteur (une image).
- **`boite3` · Là où les courbes se croisent**
  - résumé : Résoudre f(x) = k ou f(x) < g(x) avec les courbes : on cherche où elles croisent la droite d'ordonnée k, ou bien où l'une passe sous l'autre.
  - adresse : Le seuil de rentabilité d'une entreprise : le point où la courbe des recettes croise celle des coûts. Avant, elle perd ; après, elle gagne.
- **`boite4` · Ça monte, ça descend**
  - résumé : Croissante quand la courbe monte vers la droite, décroissante quand elle descend ; le tableau de variations résume tout : des flèches, les valeurs aux bouts.
  - adresse : La courbe de température d'un bulletin météo monte jusqu'au milieu de l'après-midi, puis redescend : un tableau de variations sans le nom.
- **`boite5` · La parabole et l'hyperbole**
  - résumé : x² dessine une parabole, un bol posé sur l'origine ; 1/x dessine une hyperbole, deux branches qui s'approchent des axes sans jamais les toucher.
  - adresse : Une antenne parabolique, un phare de voiture : la forme de x² tournée sur elle-même. Ce qui arrive parallèle à l'axe se concentre au foyer.
- **`boite6` · Le cube et la racine**
  - résumé : x³ monte partout, en traversant l'origine à plat ; √x n'existe qu'à partir de 0 et monte de moins en moins vite. Entre 0 et 1, l'ordre des courbes s'inverse.
  - adresse : Près de la plage, une vague avance à la racine carrée de la profondeur : c'est √x qui dit pourquoi les vagues ralentissent en arrivant.
- **`boite7` · La courbe dans le miroir**
  - résumé : Paire : f(−x) = f(x), un miroir vertical, comme x². Impaire : f(−x) = −f(x), un demi-tour la remet en place, comme x³. La plupart n'ont ni l'un ni l'autre.
  - adresse : L'énergie d'un ressort est paire en x : étirer ou comprimer coûte pareil. Sa force de rappel est impaire : elle change de sens avec x.
- **`boite8` · Le tableau des signes**
  - résumé : Le signe d'un produit : une ligne par facteur, un signe par intervalle, un zéro sous chaque valeur qui annule, puis la règle des signes colonne par colonne.
  - adresse : Giac, le calculateur du jeu, résout une inéquation en cherchant d'abord où chaque facteur s'annule : un tableau de signes par la machine.
- **`boite9` · La courbe qui raconte**
  - résumé : Modéliser, c'est choisir la fonction qui colle aux mesures et la faire parler : elle prévoit juste à côté de ce qu'on a mesuré, et ne garantit rien loin de là.
  - adresse : Les distances d'arrêt du code de la route sortent d'un modèle en v² : de 50 à 100 km/h, pas deux fois plus de freinage, quatre.
- **`tambour2` · Le tic-tac**
  - résumé : Un signal périodique répète un motif. Sa période T : la durée du motif ; sa fréquence f = 1/T, en hertz : les motifs par seconde. Plus f monte, plus c'est aigu.
  - adresse : Le courant de la prise alterne à 50 Hz, période 20 ms. Le processeur d'un téléphone bat à 3 GHz : trois milliards de motifs par seconde.
- **`tambour3` · Le coup de pistolet**
  - résumé : Le son voyage à environ 340 m/s dans l'air. Deux micros, un bruit sec, le retard entre les deux : v = d ÷ Δt. La lumière, elle, arrive tout de suite.
  - adresse : Le capteur de recul d'une voiture envoie un ultrason et chronomètre l'écho : à 340 m/s, six millièmes de seconde aller-retour font un mètre.
- **`tambour4` · Le mur du bruit**
  - résumé : Le décibel compte les zéros : + 10 dB, dix fois plus de puissance ; + 30 dB, mille fois. Deux sources identiques : + 3 dB seulement. 0 dB, le plus faible son.
  - adresse : Au travail, en France, dès 80 dB sur huit heures l'employeur fournit des protections ; à 85, les porter devient obligatoire (à vérifier).
- **`tambour5` · La même note, deux voix**
  - résumé : Même note, même fondamentale, donc même hauteur. Ce qui change d'un instrument à l'autre, c'est le timbre : le dosage des harmoniques, que le spectre dessine.
  - adresse : Shazam reconnaît une chanson à son spectre : les pics d'harmoniques de quelques secondes, comparés à ceux de sa base. Une empreinte sonore.
- **`tambour7` · Ce que l'oreille n'entend pas**
  - résumé : L'oreille entend de 20 Hz à 20 kHz, et le plafond baisse avec l'âge. En dessous, les infrasons ; au-dessus, les ultrasons : chien, chauve-souris, échographie.
  - adresse : L'échographie d'un bébé avant sa naissance : des ultrasons de plusieurs mégahertz, renvoyés en écho, dessinent une image sans rien ouvrir.
- **`rayon9` · La loi du verre**
  - résumé : De l'air au verre, la lumière se rapproche de la normale : n₁ sin i₁ = n₂ sin i₂, l'indice de chaque milieu, l'angle avec la normale. La paille cassée, mesurée.
  - adresse : Chaque lentille d'un objectif photo dévie la lumière selon cette loi ; le logiciel du fabricant empile les surfaces jusqu'à l'image nette.
- **`rayon10` · Le rayon prisonnier**
  - résumé : Du verre vers l'air, au-delà d'un angle limite, rien ne sort : tout est réfléchi. La fibre optique en vit : le rayon rebondit dans le fil sur des kilomètres.
  - adresse : Les câbles sous-marins qui portent Internet entre les continents sont des fibres : la lumière y rebondit sur des milliers de kilomètres.
- **`rayon11` · Le code-barres des étoiles**
  - résumé : La lumière d'une étoile, étalée par un prisme, est striée de raies noires : chaque élément absorbe ses couleurs. Lire les raies, c'est lire l'étoile.
  - adresse : Le télescope James Webb lit l'atmosphère des exoplanètes dans les raies de la lumière de leur étoile qui la traverse : eau, CO₂, méthane.
- **`rayon14` · L'œil, un appareil photo**
  - résumé : Le cristallin est une lentille, la pupille un diaphragme, la rétine un écran où l'image se forme à l'envers. Pour voir net de près, le cristallin accommode.
  - adresse : La chirurgie de la myopie au laser rabote la cornée de quelques dizaines de micromètres, pour ramener l'image exactement sur la rétine.
- **`zero8` · Entre deux crochets**
  - résumé : Un intervalle est un morceau de la droite des nombres : [−2 ; 3[ va de −2 compris à 3 exclu. Le crochet tourné vers le dedans prend le bord ; l'infini, jamais.
  - adresse : La plage « 100–240 V » d'un chargeur est un intervalle fermé ; en Python, range(0, 10) est un intervalle d'entiers : 0 compris, 10 exclu.
- **`zero9` · La distance, sans le signe**
  - résumé : La valeur absolue oublie le signe : |−3| = 3. Plus largement, |a − b| est la distance entre a et b. Dire |x − 5| ≤ 2, c'est dire que x est à moins de 2 de 5.
  - adresse : Les tolérances d'usinage : une pièce « 20 mm ± 0,05 » est bonne si |mesure − 20| ≤ 0,05. Le contrôle en usine calcule exactement cela.
- **`racine9` · Un tiers n'a pas de virgule**
  - résumé : ℕ, ℤ, 𝔻, ℚ, ℝ : les entiers, puis avec le signe, puis la virgule qui s'arrête, puis toutes les fractions, puis toute la droite. Chacun contient le précédent.
  - adresse : Un ordinateur calcule en binaire avec des décimaux finis, et 0,1 n'en est pas un : en Python, 0.1 + 0.2 donne 0.30000000000000004.
- **`recette9` · Le chemin du retour**
  - résumé : Augmenter de 20 %, c'est multiplier par 1,2 ; revenir, c'est diviser par 1,2, pas retirer 20 %. Deux hausses de 10 % font + 21 %, pas + 20 %.
  - adresse : Aux soldes, « −30 % puis −20 % » ne font pas −50 % : 0,7 × 0,8 = 0,56, soit −44 %. L'inflation se compose de même, année après année.
- **`balance8` · Deux solutions, une ou zéro**
  - résumé : x² = a : deux solutions si a > 0, √a et −√a ; une si a = 0 ; aucune si a < 0, un carré n'est jamais négatif. Une horizontale coupe la parabole 2, 1 ou 0 fois.
  - adresse : La vitesse d'un objet lâché d'une hauteur h vaut √(2gh) : une seule réponse positive par hauteur, la racine négative n'est pas une vitesse.
- **`robot11` · Dedans ou dehors**
  - résumé : Un ensemble est un sac : x ∈ E, dedans. A ⊂ B : A est inclus dans B. A ∩ B : dans les deux ; A ∪ B : dans l'un ou l'autre. Les sacs se dessinent en ronds.
  - adresse : Une recherche dans une base ou un moteur : « chat ET noir » est une intersection, « chat OU chien » une réunion, « SAUF » un complémentaire.
- **`robot12` · Pour tous, ou pour un seul**
  - résumé : « Pour tout » demande une démonstration et tombe d'un seul contre-exemple ; « il existe » se prouve d'un seul exemple. Un million d'essais ne prouvent rien.
  - adresse : Les tests d'un logiciel vérifient des exemples ; la preuve formelle établit un « pour tout » : ainsi fut vérifié le pilotage de la ligne 14.
- **`tresor7` · Les rails**
  - résumé : Deux vecteurs sont colinéaires quand l'un est un multiple de l'autre. Un calcul le dit, le déterminant : xy′ − x′y = 0. Parallèles, alignés : même test.
  - adresse : Un GPS teste avec ce déterminant si un point est sur une route : zéro, il est dessus ; sinon, le signe dit de quel côté il se trouve.
- **`tresor11` · La flèche étirée**
  - résumé : Multiplier un vecteur par un nombre multiplie ses deux coordonnées ; −1 le retourne. Sa longueur, la norme, sort de Pythagore : √(3² + 2²) = √13.
  - adresse : Dans un jeu vidéo, la vitesse du personnage est un vecteur : « courir » le multiplie par 2, et sa norme est ce que le compteur affiche.
- **`tresor12` · La droite en trois nombres**
  - résumé : Toute droite a une équation ax + by + c = 0 : un point est dessus quand l'égalité tient, et (−b ; a) la dirige. Pas unique ; la verticale a la sienne.
  - adresse : Quand un logiciel recadre une image, chaque bord du cadre est une équation ax + by + c = 0, et son signe dit de quel côté est chaque pixel.
- **`compas12` · L'ombre au pied du mur**
  - résumé : Le projeté orthogonal de A sur la droite d est le pied H de la perpendiculaire : le point de d le plus proche de A. La distance de A à d, c'est AH.
  - adresse : L'appli de randonnée mesure ton écart au sentier en projetant ta position sur le tracé : la distance au sentier, c'est AH.
- **`des11` · Ou bien, et aussi**
  - résumé : « A ou B », la réunion ; « A et B », l'intersection. P(A ∪ B) = P(A) + P(B) − P(A ∩ B) : on retire ce qu'on a compté deux fois. Le contraire de A : 1 − P(A).
  - adresse : Un avion à deux moteurs : la panne des deux, c'est P(A ∩ B), minuscule ; « au moins un moteur qui tourne », son contraire, 1 − P(A ∩ B).
- **`sondage9` · Cent pièces, cent résultats**
  - résumé : D'un échantillon à l'autre, la fréquence change : la fluctuation. Plus l'échantillon est grand, moins elle s'écarte de p : au plus 1/√n, dans 95 % des cas.
  - adresse : Un sondage sur 1 000 personnes est donné « à 3 points près » : 1/√1 000 ≈ 0,03. Diviser l'erreur par deux demande quatre fois plus de gens.
- **`python7` · La liste**
  - résumé : Une liste range plusieurs valeurs dans une seule variable ; chaque élément a un indice, à partir de 0 ; len() compte, for parcourt, append() ajoute au bout.
  - adresse : Une liste de lecture est une liste : la chanson d'indice 0 démarre, « suivante » passe à l'indice d'après, l'ajout arrive au bout.
- **`python12` · Le dé dans la machine**
  - résumé : randint(1, 6) imite un dé ; une boucle en lance mille, un compteur garde les six. Le résultat bouge autour de 167 : la fluctuation. Mille gestes, une boucle.
  - adresse : La météo à dix jours : des milliers de simulations lancées avec de petits hasards au départ ; « 70 % de pluie » compte celles où il pleut.
## 3. Ce qui attend la décision de Jérôme

- **Fusionner `brique-m3`** (PR ouverte depuis 18 h 06), après avoir regardé sur son PC `http://localhost:5173/#brique-boite1` : le relief et l'album fictif par rangées.
- **Les images sourcées des pastilles**, à choisir carte par carte (elles entreront après M4, avec le registre des crédits ; toutes « à vérifier » tant que la source et la licence ne sont pas recoupées) : `boite2` une page de la *Géométrie* de Descartes (1637, domaine public) ; `boite9` le portrait d'Émilie du Châtelet par Marianne Loir (domaine public) ; `tambour5` un résonateur de Helmholtz en verre (photo de musée, Wikimedia Commons, licence à vérifier) ; `rayon10` la fontaine lumineuse de Colladon, gravure de *La Nature* (1884, domaine public) ; `rayon11` le spectre solaire aux raies de Fraunhofer (planche de 1814, domaine public) ; `rayon14` l'œil et son image renversée, gravure de Descartes (*Dioptrique*, 1637) ou de Scheiner ; `balance8` la tablette YBC 7289 (photo Yale, Wikimedia Commons, licence à vérifier) ; `robot11` les ronds d'Euler, *Lettres à une princesse d'Allemagne* (1768, domaine public) ; `robot12` une page de la *Begriffsschrift* de Frege (1879, domaine public) ; `sondage9` le portrait de Buffon par Drouais (domaine public). Les autres cartes : pas d'image, l'anecdote suffit.
- **Blender** : la liste que Claude Code proposera au journal de M4a (§ 2.2) ; Jérôme choisit, et une tranche à part s'ouvre avec `AGENT-BLENDER.md`.
- **H2** (l'installation et l'icône du site installable) : avant la prochaine mise en ligne, sur une branche à part ; Jérôme dit quand.
- **La mise en ligne de `main`** : dans plusieurs jours, depuis le serveur, à sa demande (`UN-SEUL-DEPOT.md`). Pas avant que Jérôme ait vu La boîte noire entière en briques sur son PC.
- **A5** : une révision réussie allume-t-elle la route ? (`REVISION.md` § 7, décision 2.)
- **La longueur de l'album par rangées** (réponse 2) : à juger sur La boîte noire réelle, après M4a.

## 4. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, et dans le journal une rubrique « Questions à Jérôme » : claude.ai y répondra dans la prochaine version de ce fichier, qui portera M4b.
