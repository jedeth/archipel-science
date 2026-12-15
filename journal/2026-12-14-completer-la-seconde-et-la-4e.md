# Compléter la seconde et la 4e : les cartes, les fiches, les parcours et les îles qui manquent — 14/12/2026

**Statut :** décidé par Jérôme (le chantier) ; réalisé : PR #65 fusionnée (`54552c7`) et en ligne le 15/12, à la demande de Jérôme ; rien n'est validé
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

## La 4e : l'audit et les deux parcours (14/12, commit 68a9157)

- **Le programme qui s'applique** : en 2026-2027, la 4e suit encore les programmes du cycle 4 de
  2020 (BO n° 31 du 30/07/2020). En maths, les repères annuels de 2019 (BOEN n° 22 du 29/05/2019)
  disent ce qui est en 4e ; le nouveau programme de maths du cycle 4 (BO n° 10 du 05/03/2026)
  n'arrive en 4e qu'à la rentrée 2027. En physique-chimie, pas de repères annuels officiels : le
  partage 5e, 4e, 3e suit l'outil de planification de l'académie de Bordeaux (2020), une
  proposition. **Pourquoi** : c'est ce que Saul a en classe cette année ; à relire en 2027.
- **Deux parcours de 4e** : `src/parcours/quatrieme-maths.js` (14 chapitres, 54 étapes du
  collège sur 15 îles, 6 routes) et `quatrieme-physique-chimie.js` (10 chapitres, 33 étapes sur
  15 îles, 6 routes), chaque chapitre avec son anecdote datée et ses refs, comme en seconde. Ils
  apparaissent sur la page des chapitres, après ceux de seconde.
- **La promesse d'une année du collège est écrite à la main** : la carte des notions range le
  collège par cycle (C4 = 5e, 4e et 3e), pas par année. Un parcours de 4e porte donc sa liste
  « notions » (45 en maths, 31 en physique-chimie), lue par `notionsPromises` ; les parcours de
  seconde gardent la règle de leur cycle. **Pourquoi** : sans liste, la promesse d'un parcours de
  4e serait vide (aucune notion n'a le cycle « 4e ») ; donner un cycle par année aux notions du
  collège aurait touché toute la carte.
- **Une étape du lycée dans le parcours de 4e** : circuit12 (les lois des nœuds et des mailles),
  parce que le programme de 4e demande déjà l'additivité des tensions et des intensités.
- **Ce que la carte n'avait pas du tout** (ni notion ni étape), et ce qui est fait :
  - trois étapes neuves en maths, au bout d'îles existantes : geants9 (les préfixes, de nano à
    giga), des12 (l'événement contraire), compas13 (les cas d'égalité des triangles) ;
  - trois en physique-chimie : tri12 (les tests du dioxygène, du dioxyde de carbone et de l'eau :
    le talon `tests-chimiques` reçoit son étape), ciel12 (l'année-lumière), chaud14 (les formes
    de l'énergie et leurs conversions, et le dispositif qui rejette du dioxyde de carbone) ;
  - « Représenter l'espace » (le repérage dans un pavé droit, le patron et la perspective d'une
    pyramide ou d'un cône, puis en 3e les sections et les vues) n'a pas d'île : c'est l'île qui
    manque, à faire ;
  - la notion d'identité (calcul littéral de 4e) reste sans étape : elle vivrait sur l'île des
    parenthèses, une des premières îles, qui ne se joue pas par le moule.

## Les fiches de l'étape 1, fusionnées (14/12, fin de matinée)

Quatre branches de rédacteurs sont fusionnées dans `completer-seconde-4e`, chacune relue sur son
rapport, puis les comptes des essais additionnés à la main (3 553 essais verts après la troisième) :

- les cartes des lots 4 et 6 du lycée (seize cartes, `lycee-4.js`, `lycee-6.js`) ;
- sondage6, sondage7 et roue1 (deux modes neufs du monde du hasard) ;
- python2 à python6 et robot8 (deux modes neufs du monde du python) ;
- tresor4, tresor5, tresor6 et compas10 (quatre modes neufs du monde du repère).

Le parcours de maths de seconde est désormais **entièrement jouable** (ses 75 étapes). Les treize
étapes neuves ont été jouées de bout en bout dans Chrome (`essais/jouer_moule.py`, build fait dans
`archipel-contenu`, jamais dans la production) : aucune étape fautive, aucune erreur ; les photos
ont été relues.

Corrections faites par Claude Code à la relecture (commits `1aaf4d3`, `45dd88b`, `a4ee1c5`) :
le résumé de sondage6 suit sa carte (les notes de 10 à 14) ; le résumé de roue1 ne nomme plus le
sinus (MOULE § 5) ; la carte de la nacelle écrit « −1 » ; la carte « Si… sinon » dit que seule la
**première** branche vraie s'exécute ; le panneau de la carte « La pente du toit » dit 50 %, comme
la pente 0,5 dessinée à côté (il disait 10 %) ; le résumé de python4 dit « en quelques lignes » ;
une étiquette de robot8 tient dans son rond.

## Questions ouvertes

- Relire et essayer ce que le chantier produit, puis décider de la fusion et de la mise en
  ligne. — Jérôme.
- douzaine3 et douzaine4 (masse molaire, concentration en mol/L) sont plutôt du programme de
  première (2019) ; la carte des notions les met en seconde et le parcours de seconde les
  traverse. Les garder dans le parcours de seconde ? — Jérôme.
- La carte « Le cercle voit tout » (compas10) attribue la découverte à Thalès : c'est l'usage
  historique, mais en France « le théorème de Thalès » en désigne un autre ; la fiche ne cite pas
  Thalès. Ajouter une phrase à la carte ? — Jérôme.
- Les programmes de la tortue (python4) ont été rejoués avec une tortue d'essai (pas de tkinter
  sur le serveur) : à faire tourner une fois avec le vrai module turtle. — Jérôme, sur son PC.
- Dans le jeu, l'espace avant « ; » est une espace ordinaire dans presque toutes les fiches : un
  « ; » peut donc commencer une ligne (vu sur python6). Une espace insécable posée au rendu
  réglerait toutes les fiches d'un coup ; ce n'est pas du contenu, Claude Code n'y a pas touché. —
  Jérôme.

- `jouer_ocean.py` attend la carte en entrée, le jeu s'ouvre sur l'accueil : le script échoue dès
  sa première vérification. Le réparer (ouvrir « Explorer ») ? — Jérôme ou Claude Code.
- tri14 (collège) vient après tri13 (seconde) sur le sentier du « Grand tri » : l'inversion
  convient-elle, ou faut-il renuméroter l'île ? — Jérôme.

## La reprise de l'après-midi (14/12, après la limite d'usage)

La séance du matin s'est arrêtée sur la limite d'usage, cinq rédacteurs interrompus. À la reprise,
Claude Code travaille seul, sans rédacteur, directement dans `completer-seconde-4e` (plus de
fusions à résoudre) :

- `etapes-4e-maths` fusionnée (geants9, des12, compas13 ; `965a88d`) ;
- `etapes-4e-pc` : le travail du rédacteur était complet, essais verts ; relu (les nombres
  recalculés), committé sur sa branche puis fusionné (tri12, ciel12, chaud14 ; `0fae15d`). Les six
  notions de 4e qui manquaient ont leur étape ;
- circuit12 (`ae7587f`), seule fiche finie du rédacteur des six fiches de lycée, avec deux modes
  neufs de l'atelier du circuit ;
- abandonnés, sans rien en garder pour l'instant : `ile-maquette`, `contenu-son` (rien d'écrit),
  `contenu-tableau` (un monde `atome.js` commencé, non relu).

## Suite

- Le collège d'abord (des dessins, pas d'atelier) : les fiches qui manquent au parcours de 4e
  (compas7 à 9, plein7 à 9, compas11 ; rouille1 à 5, vite2, carbone1), puis celles du collège du
  parcours de seconde en physique-chimie (tableau1 à 6, douzaine1, tambour1, tambour6).
- Puis le lycée de la physique-chimie de seconde, à l'atelier : chute11, circuit13, chaud13,
  coeur9, coeur10, le son (tambour2 à 5 et 7), le rayon (9, 10, 11, 14), le tableau (7 à 10), la
  mole (douzaine2 à 6 et 9).
- Puis l'île de l'espace (« La maquette ») et les talons de seconde.
- Les briefs de la matinée (`brief-*.md`) sont copiés dans le scratchpad de la séance.

## Les deux parcours de 4e se jouent en entier (14/12, le soir)

- `86f87e2` : compas7, compas8, compas9, plein7 et plein9, les cinq étapes des Formes qui
  manquaient au parcours de maths de 4e (57 sur 57).
- `83fabd2` : tableau3, rouille5, tambour1 et tambour6, les quatre qui manquaient au parcours de
  physique-chimie de 4e (36 sur 36). Ce sont les premières fiches de trois îles (« Le grand
  tableau », « La rouille et la pile », « Le tambour »), qui s'ouvrent sur la carte. Tout en
  dessins, films et tableaux, sans atelier ; « à refaire » de rouille5 sans rien allumer.
- Décision de Claude Code : les étapes du collège hors parcours (rouille1 à 4, compas11, plein8)
  passent après celles du parcours de seconde ; elles ne manquent à aucun parcours.

Question ouverte :

- Dans les fiches anciennes (tri.js, des.js, aimant.js), des textes de dessin portent un
  attribut `font-size` que le style du jeu écrase (13 points pour tous) : ces lettres, voulues
  grandes, sortent petites. Les fiches neuves grossissent un texte par une mise à l'échelle
  (`transform`). Corriger les anciennes, ou faire respecter `font-size` par le style ? — Jérôme.

## Le collège du parcours de seconde en physique-chimie (14/12, la nuit)

- `6ceb282` : tableau1, 2, 4, 5 et 6, « Le grand tableau » jusqu'au bout du collège.
- `94e512d` : douzaine1 (« Compter en pesant »), vite2 (« Chaud ou froid dans la main ») et
  carbone1 (« Quatre bras »). Deux îles de plus s'ouvrent (« La douzaine du chimiste », « Les
  chaînes de carbone ») : quarante-cinq îles jouables. Objet neuf : des cure-dents.
- Toutes les étapes du collège que traverse le parcours de physique-chimie de seconde se jouent ;
  restent celles du lycée, toutes à l'atelier.

Questions ouvertes :

- La carte tableau5 dit que, dans chaque famille, la réaction est « de plus en plus forte en
  descendant » : vrai pour les alcalins, faux pour les halogènes (le fluor est le plus réactif).
  La fiche ne parle que des alcalins. Corriger la carte ? — Jérôme.
- carbone1 montre déjà les deux molécules de formule C₂H₆O, sans les nommer ; carbone3 (lycée)
  les nommera isomères : un peu de recouvrement, voulu. — Jérôme, à la relecture.

## Le lycée du parcours de seconde en physique-chimie, à l'atelier (14/12, la nuit)

Chaque étape a au moins une figure atelier et un défi atelier ; un monde neuf ou un mode neuf
quand il le faut, chacun avec ses essais et sa ligne dans ATELIER.md (§ 3 undecies).

- `624ee2f` : circuit13 (la caractéristique d'un dipôle) : mode `caracteristique` du circuit,
  résistance, lampe, thermistance dans l'air, la main ou l'eau chaude.
- `4ab763b` : chute11 (la vitesse sur une chronophotographie) : monde neuf `mouvement`, mode
  `chrono` ; Δv de 0,98 m/s vers le bas à chaque image.
- `71c641b` : chaud13 (le palier de changement d'état) : mode `palier` de la matière ; 334 J et
  2 260 J par gramme.
- `82125ca` : coeur9 (la fission, la réaction en chaîne) et coeur10 (la fusion) : modes
  `fission` et `fusion` de la matière. Objet neuf : des dominos.
- Décision de Claude Code : la fusion a un seuil net (15 millions de degrés, pression énorme),
  comme le dit la carte ; c'est un modèle, et ATELIER.md le dit.
- `3428a9a` : le son, tambour2 (la période), tambour3 (la vitesse du son), tambour4 (les décibels), tambour5
  (le timbre, le spectre) et tambour7 (infrasons et ultrasons) : monde neuf `son`, un mode par
  étape. « Le tambour » se joue en entier. Objets neufs : application d'analyse du son, de
  sonomètre, générateur de sons (volume bas, sans casque), planchettes, métronome, aspirateur.
- Décisions de Claude Code : les spectres sont simplifiés (justes dans l'allure, pas mesurés) ;
  les bandes d'audition des animaux sont arrondies et dites « environ » (chien 65 à 45 000 Hz,
  éléphant 16 à 10 000 Hz) ; à 60 ans, 12 000 Hz environ. — à relire par Jérôme.
- `3486af1` : la lumière, rayon9 (Snell-Descartes), rayon10 (la réflexion totale, la fibre), rayon14 (l'œil)
  et rayon11 (les raies des étoiles) : quatre modes du lycée de l'optique, écrits à part
  (`optique-lycee.js`) et branchés sans changer les modes du collège. Objets neufs : une boîte
  transparente, du lait.
- Décisions de Claude Code : l'œil est un modèle (rétine plane à 17 mm, netteté à 0,05 mm près,
  écarts grossis huit fois dans le dessin) ; le « Soleil » de l'atelier n'a que les raies de
  l'hydrogène et du sodium, et la fiche dit pourquoi l'hélium n'y paraît pas. — à relire.
- `ad14b00` : l'intérieur de l'atome, tableau7 (les couches, la configuration), tableau8 (l'ion, l'octet et le
  duet), tableau9 (le sel, la formule d'un solide ionique), tableau10 (les isotopes) : un monde neuf,
  `atome.js`, quatre modes. Résumé du sel accordé à sa fiche (« combien d'ions chlorure pour un ion
  sodium ? »). Objet neuf : une bouteille d'eau minérale, pour son étiquette.
- Décisions de Claude Code : la règle de l'octet appliquée telle quelle (N³⁻, P³⁻, Be²⁺) ; le bore,
  le carbone et le silicium « partagent plutôt » ; H⁺ sans modèle ; les parts et demi-vies des
  isotopes arrondies (C14 : 5 730 ans ; Cl36 : 300 000 ans) ; « à refaire » de tableau10 : des pièces
  sur la balance de la cuisine (tableau2 a déjà le noyau en boutons et pâtes). — à relire.
- `b580db2` : la mole, douzaine2 (le paquet géant), douzaine3 (la masse molaire), douzaine4 (la concentration
  en mol/L), douzaine5 (ajuster une équation), douzaine6 (le réactif limitant), douzaine9 (la gamme
  de teintes) : un monde neuf, `mole.js`, six modes. Le résumé de douzaine2 accordé à sa fiche (« combien
  de molécules bois-tu dans un verre ? » au lieu de la mole de gorgées, que la fiche ne traite pas).
- Décisions de Claude Code : douzaine3 et douzaine4 suivent leur carte sans se dire de seconde (la
  masse molaire et la concentration en mol/L sont surtout de première, l'en-tête de douzaine.js le
  dit) ; l'équation s'écrit avec « donne », la flèche est seulement dessinée ; « à refaire » de
  douzaine6 avec un adulte (bicarbonate et vinaigre, au-dessus de l'évier), les autres à la cuisine
  sans produit. — à relire.

## L'espace de 4e : une île neuve, « La maquette » (14/12, la nuit)

L'audit disait : le repérage dans un pavé droit, le patron et la perspective cavalière d'une
pyramide ou d'un cône n'ont ni notion ni étape, et le chapitre « Représenter l'espace » du
parcours de 4e attend les siennes. `e3fce33` les lui donne.

- Six étapes : maquette1 « Le dé à plat » (le patron du cube et du pavé, du primaire), maquette2
  « La boîte qui penche » (la perspective cavalière), maquette3 « La mouche dans la boîte » (se
  repérer dans un pavé), maquette4 « Le cornet déplié » (le patron d'une pyramide et d'un cône),
  maquette5 « Trancher le fromage » (les sections planes), maquette6 « Vu du ciel » (les vues d'un
  solide). Six notions neuves, six cartes (`college-17.js`), six fiches dessinées, chacune avec son
  « à refaire » sans adulte (carton, boîte à chaussures, compas, pâte à modeler, entonnoir).
- Le parcours de 4e en maths a son quinzième chapitre, « Représenter l'espace » (maquette1 à 4) ;
  anecdote : Dürer, l'« Instruction sur la mesure » de 1525, les premiers patrons imprimés.
  Il ne manque plus à la 4e que la notion d'identité.
- Comptes : 54 îles, 552 étapes, 322 cartes, 802 notions, 46 îles où l'on joue ; 3 742 essais
  au vert, les six étapes passent `jouer_moule.py`.
- Décisions de Claude Code, à relire par Jérôme :
  - l'île est dans l'**archipel des Formes**, posée à la main sur sa carte (portrait et paysage),
    à côté de « Règle et compas », du « Plein et le creux » et de « La carte au trésor », et pas
    dans l'océan des îles neuves ; **pourquoi** : c'est de la géométrie, et les Formes ont leurs
    dispositions écrites à la main ;
  - maquette1 est du primaire (le patron du cube est au cycle 3) : sa carte la fait jouer d'office ;
    maquette5 et maquette6 restent hors du chapitre du parcours : les repères de 4e ne nomment ni
    les sections planes (de 3e) ni les vues d'un solide ;
  - **pas d'atelier** pour l'île : des dessins calculés suffisent au collège ; un monde de l'espace
    (tourner un solide) serait un chantier à lui ;
  - la mouche est en (3 ; 1 ; 2) depuis le coin du fond : en (4 ; 3 ; 2), elle tombait sur une
    arête dans le dessin.
- Trouvé en passant, et pas réparé : `essais/jouer_ocean.py` casse dès sa première étape (il ne
  trouve plus `header.barre h1`), avant tout compte ; ses comptes d'îles et de cartes sont accordés
  quand même (85 prévues, 54, 54, 46 ; 322 cartes).


## Six talons de maths de seconde reçoivent leur étape (14/12, la nuit)

Le parcours de seconde en maths gardait six trous : des notions du programme sans étape (des
talons). `e0fbdd2` en donne une à chacune, au bout de son île, avec sa fiche à l'atelier et sa carte.

- balance10 « Changer de vedette » (isoler une variable : U = R × I, d = v × t, P = U × I, m = ρ × V) ;
  balance11 « Le sens qui se retourne » (additionner et multiplier une inégalité) ; geants10 « Les
  chiffres qui comptent » (arrondir, encadrer, les chiffres significatifs) ; sondage10 « Les notes
  qui pèsent plus » (la moyenne pondérée, la linéarité de la moyenne) ; robot13 « Un cas, puis
  l'autre » (la disjonction des cas) ; tresor13 « Le parallélogramme écrasé » (le déterminant).
- Un monde neuf, l'**ardoise** (`ardoise.js`, six modes, 16 essais), décrit dans ATELIER.md (§ 3 duodecies).
  Les six cartes sont dans `lycee-7.js`, chacune avec une pastille datée et recoupée (Ohm 1827,
  Harriot 1631, Archimède, Laspeyres 1871, Appel et Haken 1976, Seki 1683 et Leibniz 1693).
- Le parcours de seconde en maths n'a plus de trou : 81 étapes. Il reste 150 talons, dont 50 en maths
  (aucun de seconde) ; 558 étapes, 328 cartes, 808 notions ; 3 772 essais au vert, les six étapes
  passent `jouer_moule.py`, le build passe, `notions controle` ne dit aucun défaut.
- Décisions de Claude Code, à relire par Jérôme :
  - un **seul monde pour six notions** sans lien entre elles plutôt que six modes dispersés dans
    des mondes gelés (balance, logique) : on pouvait y ajouter des modes, mais un monde à part
    garde les anciens intacts et n'a qu'un fichier d'essais ;
  - la carte du sondage a la forme « question » : sur ses neuf cartes, c'était la seule forme
    d'humour encore libre (la « voix » était prise) ;
  - pas d'« à refaire » pour sondage10 : une règle en équilibre sur un crayon serait fausse (le poids
    de la règle déplace l'équilibre) ; celui de geants10 est la trousse mesurée à la règle puis
    divisée par 3 à la calculatrice ;
  - le compteur de geants10 colore les premiers chiffres de la valeur exacte (2,99… pour c) et écrit
    l'arrondi à côté (3,0 × 10⁸) : l'écart entre les deux montre l'arrondi au-dessus.

## Quatre talons de physique-chimie de seconde reçoivent leur étape (14/12, la nuit)

Le parcours de seconde en physique-chimie gardait quatre trous. `22c3102` en donne une à chacun, au
bout de son île, avec sa fiche à l'atelier et sa carte (lot 8, `lycee-8.js`).

- chute12 « Dix lâchers, dix temps » (vingt temps d'une même chute, l'histogramme, la moyenne,
  l'écart-type ; au chronomètre, puis à la vidéo) ; circuit14 « La courbe qui donne la
  température » (étalonner la thermistance de circuit13, puis lire la courbe à l'envers) ; tri13
  « Allonger le sirop » (la pipette, la fiole jaugée, le facteur de dilution) ; carbone12 « Des
  points et des traits » (le schéma de Lewis de l'eau, de l'ammoniac, du méthane et du CO₂).
- Pas de monde neuf : quatre **modes neufs** dans quatre mondes existants (`dix` du mouvement,
  `etalonnage` du circuit, `dilution` de la mole, `lewis` de l'atome), chacun avec son fichier
  d'essais (30 essais en tout), décrits dans ATELIER.md (§ 3 undecies). Les anciens modes ne bougent pas.
- Les pastilles sont recoupées : Gauss et Cérès (1801, la loi des erreurs en 1809), Faraday et le
  sulfure d'argent (1833), Mohr et son manuel des dosages (1855), Lewis et la paire d'électrons (1916).
- Le parcours de seconde en physique-chimie n'a plus de trou : 88 étapes. Il reste 146 talons (50 en
  maths, 60 en physique, 36 en chimie, aucun de seconde) ; 562 étapes, 332 cartes, 812 notions ;
  3 814 essais au vert, les quatre étapes passent `jouer_moule.py`, le build passe, `notions
  controle` ne dit aucun défaut. Les photos ont montré deux étiquettes qui touchaient un texte
  (le volume de la pipette, la température du bécher) et deux sur la carte du circuit : déplacées.
- Décisions de Claude Code, à relire par Jérôme :
  - les **deux notions de la mesure** jouées (variabilité, étalonnage) restent dans le domaine
    « mesure » de la physique : il ne contient plus seulement des talons ;
  - la thermistance de circuit14 est celle de circuit13 (150 Ω à 20 °C, 50 Ω à 60 °C) : une même
    pièce, son portrait puis son étalonnage ;
  - les temps de chute sont écrits à la main, pas tirés au hasard : la septième mesure au
    chronomètre (0,78 s) est la ratée que le défi fait trouver ;
  - carbone12 se joue dans le monde de l'atome, pas dans un constructeur de molécules : l'île des
    chaînes de carbone attend toujours son jeu propre (« un constructeur de molécules ») ;
  - pas d'« à refaire » pour circuit14 : une thermistance et un ohmmètre ne sont pas dans la maison.

## Le collège entier, hors informatique (14/12, la nuit, après un changement de compte)

Jérôme a changé de compte Claude au milieu du lot rouille1-4 et redit la consigne : finir le
travail en cours, puis préparer les parcours, les îles et les cartes qui manquent **jusqu'à la
seconde incluse** ; à la limite d'usage, attendre et reprendre. Huit commits, sans rédacteur :

- `8a30a78` rouille1 à rouille4, compas11, plein8 (le lot interrompu, fini) ; `e43f85d` chou3 à
  chou6 ; `15db4d2` boule2 à boule4 ; `8bf52b8` escaliers6, et un autre piège pour boule3 (il
  redisait le nénuphar d'escaliers4) ; `86b0aca` pente1 et pente2 : « La pente » s'ouvre, première
  île sans primaire hors informatique à se jouer ; `0e44407` robot6, robot7, tresor3.
- `70724d9` tri14 « Pur ou mélangé ? » : une étape **neuve** (carte au lot 18, fiche), au bout du
  « Grand tri », pour le dernier talon du cycle 4, `corps-pur-melange`. Il n'y a plus de talon au
  collège ; 145 talons en tout.
- Le collège est donc complet en maths et en physique-chimie : toutes ses étapes ont leur fiche,
  sauf celles des îles de l'informatique, hors champ (34 étapes). 563 étapes, 333 cartes,
  3 836 essais au vert ; chaque lot passe `jouer_moule.py`, le build et `notions controle`.
- Nombres recalculés ou simulés par Claude Code : les intérêts de boule2 (1 744,94 € en 30 ans),
  les mille pièces de boule3 (graine 2026), les comparaisons des deux tris de robot6 (pour mille
  cartes, 250 218 contre 8 703 en moyenne), la tangente de pente2, les échanges du tri par
  insertion (14).
- Décisions de Claude Code, à relire par Jérôme :
  - le résumé de pente1 disait que le compteur n'avait « jamais affiché 60 » : il y passe en
    accélérant ; il ne s'y est « jamais arrêté » ;
  - la carte de robot7 disait que personne n'avait « jamais joué » le niveau 256 de Pac-Man : des
    joueurs l'ont atteint, personne ne l'a fini ; la phrase le dit (source et `cartes.js`) ;
  - tri14 vient après tri13, de seconde : une inversion de niveau sur le sentier (un
    avertissement, comme décidé le 11/12), plutôt que de renuméroter l'île ;
  - la phrase de la carte de tri14 est au pince-sans-rire : les autres formes d'humour du collège
    de l'île étaient prises (un essai l'exige) ;
  - les essais qui prenaient robot6 pour « une étape du collège sans fiche » prennent cadenas2.
- `jouer_ocean.py` échoue dès sa première vérification : le jeu s'ouvre sur l'accueil (« Ma
  séance », « Explorer », « S'entraîner ») et le script attend la carte. C'est antérieur à ces
  lots ; ses comptes sont tout de même à jour (333 cartes, 47 îles où l'on joue). À réparer.
- Ensuite : les parcours de 3e et de 5e (auditer le programme contre la carte, créer ce qui
  manque), puis la notion d'identité (calcul littéral de 4e), qui n'a pas d'étape.

## Les parcours de 3e et de 5e, et l'effet de serre (14/12, la nuit)

Trois commits, sans rédacteur, sur le modèle des parcours de 4e (promesse écrite à la main,
anecdote datée avec un nombre, refs, routes vérifiées par les essais) :

- `12bf0dc` les deux parcours de 3e. Maths : dix chapitres, 39 étapes, d'après la colonne « 3e »
  des repères annuels de 2019 (BOEN n° 22), relue dans le texte officiel. Physique-chimie : sept
  chapitres, d'après l'outil de planification de Bordeaux (2020), comme la 4e. Sept étapes dont la
  notion principale est rangée en seconde, que le programme de 3e demande déjà, sont dans les
  parcours et nommées une à une par les essais : balance8 (x² = a), boite1 (image, antécédent),
  tresor6 (fonction affine), sondage6 (étendue), python12 (simulation), python5 (bloc nommé),
  tambour7 (infrasons, ultrasons). Elles ne sont pas dans la promesse.
- `476ae52` chaud15 « Les gaz qui tiennent chaud » : l'audit de la 3e a trouvé une notion du
  programme sans notion ni étape, l'effet de serre. Notion neuve `effet-de-serre` (C4), étape neuve
  au bout du « Chaud et le froid » (carte au lot 19, fiche avec un film en quatre temps), entrée
  dans le parcours de 3e. 564 étapes, 334 cartes, 950 notions.
- `c35d6c8` les deux parcours de 5e : onze chapitres en maths (colonne « 5e » des mêmes repères),
  huit en physique-chimie (colonne « 5e » de Bordeaux). Aucune étape du lycée.
- Le nouveau programme de maths du cycle 4 (BO n° 10 du 5 mars 2026) entre en 5e à la rentrée
  2026, en 3e en 2028 : les parcours suivent encore les repères de 2019, à relire avec lui.
- Manques de la carte pour la 5e, notés en tête des parcours : en maths, le parallélogramme, les
  angles alternes-internes et correspondants, les hauteurs ; en physique-chimie, les éclipses, les
  actions de contact et à distance, voir un objet (source primaire ou objet diffusant). La suite :
  les faire naître, comme l'effet de serre ; puis le parcours de 6e ; puis la notion d'identité.

## La 5e complétée, les parcours de 6e, les derniers manques (14/12 la nuit, 15/12)

Consigne de Jérôme, après un changement de compte : « préparer les parcours, les îles et les cartes
manquantes jusqu'au programme de seconde inclus », et reprendre après chaque limite d'usage. Dix
commits, sans rédacteur, chacun avec ses essais au vert, ses étapes jouées dans Chromium et ses
cartes regardées en image :

- `34a44fc` compas14 à compas16 (le parallélogramme, les angles des parallèles, les hauteurs) et
  `d4e74d2` ciel13, pousser12, rayon15 (les éclipses, les actions de contact et à distance, les
  sources et les objets diffusants) : les six manques nommés en tête des parcours de 5e (lots 20, 21).
- `0e91d69` le parcours de 6e en maths, d'après le programme du cycle 3 de 2025 (BO n° 16 du
  17 avril 2025), partagé selon l'exemple de progression de Bordeaux ; puis `9063a06` ses quatre
  manques, parts9, parts10 (fraction-quotient, notion neuve), briques9, geants11 (lot 22) :
  14 chapitres, 35 étapes, 40 notions promises.
- `df8b4da` le parcours de 6e en physique-chimie, d'après l'ancien programme du cycle 3 (BO n° 31 de
  2020, modifié en 2023), colonne « fin de sixième » : le nouveau (BO n° 24 du 11 juin 2026) n'arrive
  en 6e qu'en 2027. Puis ses cinq manques, chacun avec sa notion neuve : `c4ceeb2` ciel14 (rotation
  et révolution), tri15 (propriétés des matériaux), chou12 (pictogrammes de danger) ; `1c86422`
  chaud16 (ressources en énergie), tambour8 (des signaux pour transmettre) (lots 23, 24) :
  12 chapitres, 25 étapes, 23 notions promises.
- `170a0c8` balance12 « Quel que soit le sac », la notion d'identité de 4e (notion neuve `identite`,
  lot 25). L'île des parenthèses, où vit le calcul littéral, s'ouvre dans l'appli de la famille et ne
  se joue pas par le moule : l'étape naît sur la balance, l'île des égalités.
- `3b1d87e` l'audit des étapes sans carte. Dans les dix parcours, seules les étapes des six premières
  îles (ressort, eau, mesure, vague, labo, parenthèses) n'ont pas de carte : elles n'en ont jamais eu.
  Dans l'océan, jusqu'à la seconde et hors informatique, il restait robot10 et chute9 : robot10
  « La recette nommée » reçoit sa carte (`lycee-9.js`), sans fiche, puisque sa notion se joue déjà
  avec python5 ; chute9 « Le singe et le chasseur » est classée C4 par sa première notion, mais sa
  source la range au lycée (la trajectoire parabolique, de terminale) : laissée.
- `bd1c1d4` sondage11 « Des classes de même largeur » (notion neuve `histogramme`) et chou13 « Le
  compte des ions » (notion neuve `ions-h-ho`), les deux manques encore nommés en tête des parcours
  de 3e (lot 26).

État à la fin : les dix parcours, de la 6e à la seconde, n'ont ni trou ni notion non couverte, et
aucun en-tête ne nomme plus de manque. 582 étapes, 374 à jouer, 353 cartes (107 du primaire, 186 du
collège, 60 du lycée), 965 notions dans `NOTIONS.md`, 3 888 essais au vert. Rien n'est poussé, rien
n'est validé.

Choix faits en route, à relire :

- chaque étape neuve est au bout de son île ; quand l'île finissait au lycée (chaud16, tambour8,
  balance12, sondage11, chou13), le sentier fait une inversion de niveau : un avertissement, comme
  décidé le 11/12, plutôt que de renuméroter ;
- les sentiers neufs ne font pas grandir leur île, sauf la balance (24 pixels de plus en hauteur) ;
- la 6e en physique-chimie suit l'ancien programme du cycle 3, puisque c'est lui qui s'applique en
  2026-2027 ; à refaire en 2027 avec le nouveau ;
- les flèches sont interdites dans les textes des fiches : « H⁺ + HO⁻ donnent H₂O ».

Questions laissées à Jérôme :

- des cartes pour les six premières îles, dont les étapes sont dans les parcours sans carte ?
- robot10 : une fiche (un mode « fonction » du monde du python), ou la laisser à python5 ? chute9 :
  la jouer (il faudrait un tir dans l'atelier vu de côté, que seul le monde d'un astre connaît) ?
- `jouer_ocean.py` reste cassé depuis l'accueil (ses comptes sont à jour : 353 cartes).
- les parcours de maths de 5e, 4e et 3e suivent les repères de 2019 : à relire avec le nouveau
  programme du cycle 4 (BO n° 10 du 5 mars 2026), qui entre en 5e à la rentrée 2026.

## Fusion et mise en ligne (15/12)

Sur les demandes de Jérôme, dans l'ordre : « pousse completer-seconde-4e et ouvre la PR » (PR #65,
69 commits, dont les 4 du conférencier) ; « fusionne la PR #63 puis la #65 et mets en ligne » ;
« supprime les branches et leurs dossiers ».

- Les deux PR avaient leurs essais GitHub au vert. #63 fusionnée (`b883062`), puis #65
  (`54552c7`).
- Le clone servi tiré ; `npm test` à la racine au vert (42 essais de `commun`, 774 de l'appli,
  3 888 du jeu) ; le jeu recompilé (en ligne aussitôt) ; les données sauvegardées
  (`/root/sauvegardes-olympiade/2026-12-15`) ; l'image d'avant gardée sous
  `algebre-algebre:avant-completer` ; le conteneur reconstruit, parce que
  `commun/titres-du-jeu.js` est copié dans l'image. Vérifié : conteneur sain, cinq comptes, titres
  neufs dans le conteneur, empreinte du jeu identique dedans et dehors.
- Le ménage : `completer-seconde-4e` et `conferencier` (locales et GitHub), et les branches de
  travail locales fusionnées dedans (`contenu-ajouts-lycee`, `ile-maquette`, `etapes-4e-maths`,
  `etapes-4e-pc`, `contenu-son`, `contenu-tableau`, puis `contenu-cartes-4-6`, `contenu-formes`,
  `contenu-python-robot`, `contenu-sondage-roue`, `testeur-suite`, `testeur-sac`), avec leurs huit
  dossiers. Avant chaque suppression : branche contenue dans `main`, fichiers hors commit comparés à
  toutes les versions de `main`. Un seul fichier n'y était pas : un premier état du monde de
  l'atome (14/12 au matin, cinq modes, dont « reussite » pour tableau3, les cartes des éléments de
  1869), gardé dans `/home/molina/brouillons-gardes/` avec un `LISEZ-MOI.md`. Les captures d'essai
  sont recopiées dans `jeu-physique/essais/vues/` du clone servi.
- Gardée, à la demande de Jérôme (« c'est pour plus tard ») : la branche locale `essai-3d`
  (modèles moléculaires avec three.js, 18/11), qui n'est pas dans `main`.
- Les quatre questions de la section précédente restent ouvertes.
