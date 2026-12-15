# La carte des notions

> 4 décembre 2026, au soir. Premier chantier décidé le même soir (`COLLEGE-ET-LYCEE.md`, § 6).
> État : **écrite, vérifiée par les essais, pas encore validée par Jérôme, et rien dans le jeu
> ne la lit encore.** Ce document dit ce qu'elle est, où elle est, comment on la lit et ce
> qu'il reste à faire.

## 1. Ce que c'est

Le jeu est fait d'îles et d'étapes. Jusqu'ici, une étape disait sa notion dans une phrase
libre (« les fractions égales »), et les liens entre étapes étaient dessinés à la main sur la
carte, pour vingt îles seulement. Le 4 décembre, Jérôme a tranché : **trois couches
séparées**.

| Couche | Ce que c'est | Où |
|---|---|---|
| **Les notions** | Une liste de notions, chacune avec sa discipline, son domaine, le cycle où le programme la place, et les notions à avoir rencontrées avant. | `jeu-physique/src/notions/` |
| **Les étapes** | Chaque étape déclare les notions qu'elle touche. Les liens entre étapes **se déduisent** : même notion, notion qui en prépare une autre, pont. On ne les écrit plus à la main. | `src/notions/etapes.js` |
| **Le parcours d'un enfant** | Il part d'une question ou de l'endroit où l'enfant en est. Le niveau n'est qu'un point de départ, jamais une barrière. | pas encore écrit (journal de l'enfant, `REGISTRE-ET-JOURNAL.md`) |

La carte **n'a pas de limite** : du cycle 2 à bac + 3, et jusqu'aux premiers calculs de la
physique moderne. Elle s'écrit **en anneaux** :

| Anneau | Cycles | Ce qu'on attend | État au 4 décembre |
|---|---|---|---|
| 1 | C2, C3, C4 | complet, accroché aux étapes du jeu | **fait** : 273 notions, toutes touchées par une étape (sauf le socle du cycle 2 : lire, additionner, multiplier) |
| 2 | 2de, 1re, Tle, maths expertes | complet, accroché aux étapes du jeu ou de l'ébauche | **fait** : 270 notions, toutes touchées par une étape sur la carte ou dans la brume |
| 3 | bac + 1 à bac + 3 | un horizon : les grandes idées, peu de détail, pour que les ponts existent déjà | **esquissé** : 216 notions, une par étape du grand large de l'ébauche |

Au total, le 4 décembre : 759 notions, 87 ponts, 374 étapes sur la carte du jeu et 430 dans la
brume de l'ébauche, toutes accrochées. **Le 11 décembre : 947 notions, dont 157 talons** (des notions
des programmes sans étape, § 3 règle 8), 92 ponts, 540 étapes sur la carte et 297 dans la brume ; les
anneaux 1 et 2 sont accrochés, talons exceptés. L'outil donne le compte à jour (§ 4).

## 2. Où c'est écrit

Tout est dans `jeu-physique/src/notions/`. Rien n'y touche à l'écran.

| Fichier | Contenu |
|---|---|
| `vocabulaire.js` | Les mots permis : six disciplines (dont le vivant et la Terre, **réservées, vides**), les domaines de chacune, les dix cycles, les anneaux. |
| `maths.js`, `physique.js`, `chimie.js`, `informatique.js` | Les notions, une par ligne : `[clé, nom, domaine, cycle, avant]`. |
| `ponts.js` | Les ponts entre disciplines : `[clé, clé, phrase]`. La phrase dit pourquoi c'est la même idée vue d'une autre île. |
| `etapes.js` | Les étapes dessinées sur la carte du jeu (540 le 11 décembre), et les notions que chacune touche (une à quatre, la principale d'abord). |
| `etapes-en-brume.js` | Les étapes des îles encore dans la brume (297 le 11 décembre) (lues dans l'ébauche par `etapesDeLEbauche()` de `outils/ocean/fabriquer.mjs`). Le jour où une île sort de la brume, ses lignes passent dans `etapes.js` telles quelles. |
| `talons.js` | Les **talons** (11/12/2026) : 157 notions des programmes qui n'ont pas encore d'étape, trouvées par les audits (`audits/`), au même format que les fichiers de disciplines. Y être, c'est être un talon. |
| `sortes.js` | La **sorte** de brique de chaque notion, talons compris (11/12/2026) : objet, opération, loi ou instrument (`CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`, phase 0). Une table à part : aucune ligne des autres fichiers n'en porte. |
| `notions.js` | L'assemblage et les fonctions : `notionsDeLEtape`, `etapesDeLaNotion`, `voisinesDeLEtape`, `avantTout`, `pontsDeLaNotion`, `controler`, `avertir`. Chaque notion porte `sorte` et `talon`. |
| `notions.test.js`, `sortes.test.js` | Les essais : aucun défaut, toutes les étapes déclarées et aucune en trop, les talons, les niveaux changés le 11/12, la liste exacte des inversions de niveau, les sortes, les fonctions sur des exemples relisibles. |

Et l'outil : `jeu-physique/outils/notions/notions.mjs`, lancé par `npm run notions`.

## 3. Les règles

1. **Une clé est pour toujours.** Minuscules, chiffres et tirets (`fraction-part`,
   `loi-d-ohm`). On ajoute, on ne renomme pas : le jour où le journal d'un enfant dira
   « a rencontré `fraction-part` », la clé devra encore vouloir dire la même chose.
2. **Le cycle vise le programme, il ne ferme rien.** `suite-arithmetique` est en 1re parce que
   le programme la nomme en 1re ; le jeu la fait jouer en CM2 (« Toujours la même marche »),
   et c'est voulu. Le niveau d'une étape (P, C, L) et le cycle d'une notion sont deux
   choses.
3. **« Avant » est une aide, pas un verrou.** Zéro à trois notions par ligne, celles qu'il
   vaut mieux avoir croisées d'abord. Le contrôle refuse les boucles (A avant B et B avant A).
   Une notion peut citer une notion d'une autre discipline : la proportionnalité avant la loi
   de Hooke, la décroissance exponentielle avant la demi-vie.
4. **Un pont relie deux disciplines, ou deux domaines**, jamais deux notions d'un même
   rayon. Sa phrase est relue comme une carte : un nombre cité est vérifié (le voyageur de
   commerce : 19!/2 tournées pour vingt villes, soixante millions de milliards).
5. **Une étape touche une à quatre notions**, la principale d'abord. Elle ne redit pas les
   « avant » de ses notions.
6. **Les anneaux 1 et 2 sont accrochés** : chaque notion y est touchée par une étape, sur la
   carte ou dans la brume. Le socle du cycle 2 en est dispensé, et les talons aussi. L'anneau 3
   est un horizon : ses notions peuvent attendre.
7. **Le contrôle est la règle.** `controler()` rend la liste des défauts ; l'essai exige
   qu'elle soit vide. Ce qu'il vérifie : clés bien formées et uniques, domaine et cycle du
   vocabulaire, « avant » connus et sans boucle, ponts bien formés et jamais doublés, étapes
   avec des notions connues, aucune étape à la fois sur la carte et dans la brume, anneaux 1
   et 2 accrochés ; depuis le 11/12 : une sorte permise pour chaque notion et aucune clé
   inconnue dans `sortes.js`, aucun talon touché par une étape de la carte.
8. **Un talon n'est jamais montré à un enfant** (11/12/2026). C'est une notion des programmes
   sans étape jouable, écrite dans `talons.js`. La recherche du jeu ne le propose pas ; les
   parcours ne le comptent pas parmi les notions promises, ils le listent à part comme un trou
   à combler (`trousDuParcours`). Le jour où une étape de la carte le touche, sa ligne passe
   dans le fichier de sa discipline (le contrôle le rappelle).
9. **Chaque notion a sa sorte** dans `sortes.js` : objet (une chose qu'on manipule), opération
   (un geste qui transforme), loi (une relation, un théorème, un phénomène) ou instrument (ce
   qui produit une valeur lue, et les expériences historiques qui tranchent).
10. **Les avertissements ne bloquent rien, mais se voient** (11/12/2026). `avertir()` rend les
   inversions de niveau : une notion qui suppose une notion d'un cycle plus avancé qu'elle (la
   température, C2, suppose les nombres négatifs, C3). Il en reste 33 ; l'essai connaît leur
   liste exacte, si bien qu'une nouvelle se voit aussitôt. Elles seront corrigées en phase 3 de
   la cartographie (les liens), chacune avec Jérôme.

## 4. Lire la carte depuis le terminal

Depuis `jeu-physique/` (Node 24, comme pour les essais) :

    npm run notions                        le bilan, par discipline et par cycle, et ce qui manque
    npm run notions -- etape air1          ce qu'une étape touche, et ses voisines déduites
    npm run notions -- notion logarithme   une notion : ses « avant », ce qu'elle ouvre, ses étapes, ses ponts
    npm run notions -- cherche pression    les notions dont le nom ou la clé contient un mot
    npm run notions -- controle            les défauts (rien = tout va bien), puis les avertissements
    npm run notions -- talons              les talons, trous à combler, par cycle ; et ceux des parcours

Chaque notion s'affiche avec sa sorte et, si c'en est un, la marque `[talon]`.

Les voisines d'une étape disent pourquoi elles le sont : *même notion*, *ouvre sur* (une
notion de l'étape prépare une notion de l'autre), *s'appuie sur* (l'inverse), *pont vers*.
Exemple : `air1` (le verre retourné) n'a sa notion qu'à elle, mais `air2` et `air7` s'appuient
dessus ; `coeur2` (mille dés, la demi-vie) a un pont vers `circuit10` (le condensateur qui
se vide) : même courbe.

## 5. Ce que Jérôme est invité à relire

- **Les ponts** (`ponts.js`, 87 phrases) : c'est là qu'est son pari (« des notions d'après le
  bac se relient bien plus tôt »). Chaque phrase se lit seule ; en retirer, en demander.
- **Les cycles** des notions que le jeu fait jouer tôt : suites (1re), vecteurs (2de), inertie
  (2de), pression dans un liquide (1re), capacité thermique (1re). Ils sont justes au regard
  des programmes ; la question est de savoir si on veut les afficher à l'enfant.
- **L'horizon** (anneau 3) : 216 notions, une par étape du grand large de l'ébauche. Il peut
  rester tel quel longtemps.
- **Les deux disciplines vides** : le vivant, la Terre et l'Univers. Leur place est réservée
  dans le vocabulaire ; aucune notion n'y est écrite. Elles viendront.

## 6. Ce qui vient ensuite

Note du 6 décembre 2026 : la **troisième couche** a son premier fichier, `jeu-physique/src/parcours/`
(le parcours de la seconde en maths, `SECONDE.md`). Dix-huit notions de seconde ajoutées à `maths.js`,
trois cycles corrigés (`ensembles`, `quantificateurs` en seconde ; `tangente` en première).

Note du 7 décembre 2026 : deuxième parcours, la seconde en physique-chimie (deux disciplines pour un
programme : `disciplines`). Treize notions de physique ajoutées (le vecteur vitesse, l'énergie de
changement d'état, le son en six notions, l'œil, les lois des nœuds et des mailles, la caractéristique),
quatre cycles de chimie et d'optique corrigés vers la seconde (`construire-une-image`, `dosage-par-la-couleur`,
`fission`, `fusion`), quatre ponts. Chaque chapitre d'un parcours porte désormais `histoire` et `refs`
(`SECONDE.md` § 8).

Note du 11 décembre 2026 : **la carte devient la boîte de briques** (`CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md`,
phase 0, et les trois audits des programmes, `audits/`). Chaque notion a sa sorte (`sortes.js`) ; 157 talons
entrent (`talons.js`), dont dix de seconde (six en maths, quatre en physique-chimie) ; un domaine « mesure »
en physique ; 27 niveaux corrigés ; les inversions de niveau deviennent des avertissements (33). La carte
compte **947 notions**, dont 157 talons. Rien ne change pour les enfants.

Note du 14 décembre 2026 : trois étapes neuves de 4e en physique-chimie, pour des notions du programme
que la carte n'avait pas (`tri12`, `ciel12`, `chaud14`). Le talon `tests-chimiques` reçoit son étape et
déménage dans `chimie.js`, sa clé inchangée ; deux notions neuves en physique, `annee-lumiere` et
`formes-conversions-energie` ; deux ponts. La carte compte **949 notions**, dont 156 talons, et 94 ponts.

Note du même jour, plus tard : le dernier talon du cycle 4, `corps-pur-melange`, reçoit son étape, `tri14`
« Pur ou mélangé ? », au bout du « Grand tri » ; sa ligne déménage dans `chimie.js`, sa clé inchangée. Il
ne reste plus de talon au collège ; 145 talons en tout.

Note de la nuit du 14 décembre 2026 : l'audit du parcours de 3e trouve une notion du programme que la carte
n'avait pas, l'effet de serre (« transfert d'énergie par rayonnement, absorption par les gaz à effet de serre »).
Une notion neuve en physique, `effet-de-serre` (C4, thermique), et son étape, `chaud15` « Les gaz qui tiennent
chaud », au bout du « Chaud et le froid ». La carte compte **950 notions**, dont 145 talons.

Note de la même nuit : l'audit du parcours de 5e trouve trois notions de géométrie des repères de 2019 que la
carte n'avait pas. Trois notions neuves en maths, `parallelogramme`, `angles-paralleles` et `hauteurs-triangle` (C4,
géométrie), et leurs étapes, `compas14` à `compas16`, au bout de « Règle et compas ». La carte compte **953 notions**.

Note de la même nuit : le même audit, en physique-chimie, trouve trois notions de la colonne « 5e » de l'outil de
Bordeaux que la carte n'avait pas. Trois notions neuves en physique (C4) : `eclipses` (gravitation),
`actions-contact-distance` (forces : la 5e en parle sans le mot « force », que la 4e apporte) et
`sources-objets-diffusants` (optique). Leurs étapes : `ciel13` « L'ombre de la Lune », `pousser12` « Sans toucher »
et `rayon15` « Voir dans le noir », chacune au bout de son île. La carte compte **956 notions**.

Note du 15 décembre 2026, au matin : le parcours de 6e en maths (programme du cycle 3 de 2025) trouve quatre
notions sans étape à leur niveau. Trois existaient déjà, `decimaux`, `division-euclidienne` et `entiers`, touchées
seulement de loin (par des étapes de seconde, ou en notion secondaire) ; une est neuve, `fraction-quotient` (C3,
nombres : a/b, le nombre qui, multiplié par b, donne a). Leurs étapes : `parts9` « Dix parts, cent parts »,
`parts10` « Sept tiers », `briques9` « Deux cents minutes » et `geants11` « Huit milliards », chacune au bout de
son île. La carte compte **957 notions**.

Le même matin, le parcours de 6e en physique-chimie (programme du cycle 3, colonne « fin de sixième ») trouve
cinq notions que la carte n'a pas. Trois naissent avec leurs étapes, au bout de leur île : `rotation-revolution`
(physique, C3, gravitation : le jour, l'année), avec `ciel14` « Un tour, un jour » ; `proprietes-des-materiaux`
(chimie, C3, matière : trier les matériaux, et ce que la nature en fait), avec `tri15` « Ce que l'aimant attrape » ;
`pictogrammes-de-danger` (chimie, C3, acides et bases : les produits ménagers), avec `chou12` « Les losanges
rouges ». La carte compte **960 notions**. Puis les deux dernières, le même matin : `ressources-energie` (physique,
C3, énergie : renouvelables ou non, à l'échelle d'une vie), avec `chaud16` « Ce qui ne s'épuise pas » ; `signaux-information`
(physique, C3, signal : sonore, lumineux, électrique), avec `tambour8` « Trois courts, trois longs ». La carte compte
**962 notions**.

Le même jour, le dernier manque de l'audit de la 4e : `identite` (maths, C4, calcul littéral : une égalité vraie pour
toutes les valeurs de la lettre, réfutée par un contre-exemple), avec `balance12` « Quel que soit le sac », sur l'île de
la balance (celle des parenthèses s'ouvre dans l'appli de la famille). La carte compte **963 notions**.

Puis les deux derniers manques nommés en tête des parcours de 3e : `histogramme` (maths, C4, statistiques : des classes
de même amplitude, des barres collées), avec `sondage11` « Des classes de même largeur » ; `ions-h-ho` (chimie, C4,
acides-bases : plus de H⁺, acide ; plus de HO⁻, basique), avec `chou13` « Le compte des ions ». La carte compte
**965 notions**.

1. ~~Le catalogue du matériel des expériences~~ : **fait le même soir**, voir `MATERIEL.md`
   (98 expériences, 94 objets, `npm run materiel`).
2. ~~**Le jeu lit la carte** : sur la carte, les liens entre îles tirés des ponts à la place des
   liens écrits à la main~~ : **fait le 7 décembre 2026**, `src/carte/liens-de-l-ocean.js` :
   les lanternes des îles de l'océan se déduisent (les routes des parcours, puis les ponts, puis
   les voisines pour les îles oubliées ; 91 liens déduits, les 28 écrits à la main gardés ; au
   plus quatre lanternes par étape ; aucune île de l'océan sans lanterne, un essai l'exige).
   Reste : la fiche d'une île qui montre ses étapes voisines.
3. **Le journal de l'enfant** note les notions rencontrées, pas seulement les étapes : la
   troisième couche.
4. **L'outil « on arrive avec une question, un parcours est proposé »** : une recherche dans
   la carte (`cherche`, puis `avantTout`), avec ou sans IA pour lire la question. Plus tard.
   **7 décembre 2026, Jérôme : « il faut un moteur de recherche interne à cette appli ».** Premier
   pas **fait le soir même** : `RECHERCHE.md`, `src/recherche/` (titres, résumés, notions, cartes,
   îles, archipels ; sans serveur ni IA). L'outil de la question en sera la suite.
5. Les cartes du **collège** : archipel par archipel, un par semaine, en commençant par celui
   que Jérôme choisit. Les étapes du collège ont maintenant leurs notions : c'est ce qui dit
   lesquelles vont ensemble.

## 7. Comment ajouter

- **Une notion** : une ligne dans le fichier de sa discipline, dans le bon rayon ; une clé
  neuve ; au plus trois « avant », pas plus avancés qu'elle ; **sa sorte dans `sortes.js`** ;
  puis `npm run notions -- controle` (aucun défaut, aucun avertissement nouveau).
- **Un talon** : la même ligne, mais dans `talons.js`, avec en commentaire sa sorte et la ligne
  du programme qui la justifie.
- **Un talon qui reçoit son étape** : déplacer sa ligne (et son commentaire) de `talons.js` vers
  le fichier de sa discipline, puis déclarer l'étape dans `etapes.js`. La clé ne change pas.
  S'il était un trou d'un parcours, l'essai des parcours le rappellera.
- **Une étape** : sa ligne dans `etapes.js` dès qu'elle est dessinée sur la carte (l'essai
  échoue tant qu'elle manque). Si elle sort de la brume, déplacer sa ligne depuis
  `etapes-en-brume.js`.
- **Un pont** : `[clé, clé, phrase]` dans `ponts.js`, entre deux disciplines ou deux domaines,
  phrase de 20 à 220 caractères, chaque nombre vérifié.
- **Une discipline** (le vivant, la Terre) : ses domaines dans `vocabulaire.js`, son fichier,
  sa ligne dans `LIGNES` de `notions.js`.
