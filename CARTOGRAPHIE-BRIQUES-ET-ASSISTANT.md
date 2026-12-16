# La cartographie complète, les briques et l'assistant

Rédigé le 10/12/2026 par Claude (claude.ai, projet « Archipel science »), à la demande de Jérôme, au terme d'une journée de conception.
**Troisième brief pour l'instance de Claude Code.** Il vient après `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (le recadrage et le pilote de Côme) et `JEUX-DE-CALCUL-CUBE-ET-ECHECS.md` (l'arcade). Il décrit l'horizon : il ne passe pas avant le pilote de Côme.

> **Mise à jour du 11/12/2026, après relecture du dépôt à `a86142a`.**
> - **Les niveaux du supérieur gardent les noms de la carte : U1, U2, U3** (U1 = 1re année de prépa ou L1-L2, U2 = 2e année ou L3, U3 = master et au-delà). Ce brief écrivait S1, S2, S3 : remplacés partout par U1, U2, U3 le 11/12, en le rangeant dans le dépôt. Aucun niveau nouveau n'est à créer.
> - **La carte était plus avancée que ce brief ne le supposait** : 311 notions de lycée et 205 du supérieur, pas 190 et 0. Le chiffrage du § 2.2 est donc trop haut ; les audits l'ont remplacé.
> - **La phase 0 est faite** : `sortes.js` et son essai, entrés dans le dépôt le 11/12 (`jeu-physique/src/notions/`).
> - **Les audits contre les programmes officiels sont faits** pour les maths et la physique-chimie du lycée et pour la prépa (rapports dans `audits/`) : 157 talons au total, entrés dans la carte le 11/12 (`jeu-physique/src/notions/talons.js`). L'informatique reste à auditer.

> **Décisions de Jérôme du 11/12/2026, et ce qui est fait** (tranche « carte des notions », branche
> `carte-des-notions` ; conception `olympiade/docs/superpowers/specs/2026-12-11-carte-des-notions-design.md`).
> - **Les sortes** : les quatre propositions de claude.ai sont acceptées (quatre sortes ; une expérience historique
>   reste un instrument, notée « expérience » en commentaire ; un phénomène est une loi ; un raisonnement est une
>   opération ; les notions de gestion restent comme elles sont). La table est à part :
>   `jeu-physique/src/notions/sortes.js` ; chaque notion porte son champ `sorte`.
> - **Les 157 talons** sont dans la carte, dans un fichier à part, `jeu-physique/src/notions/talons.js` (y être,
>   c'est être un talon). Ils sont invisibles aux enfants. Le `statut` du § 2.1 n'a encore qu'une valeur utile,
>   `talon` ; les autres viendront avec la validation par le jeu.
> - **Un domaine « mesure »** en physique, pour les six talons des incertitudes.
> - **27 changements de niveau** (ceux des audits, sauf `niveaux-d-energie`, gardé en terminale avec le photon).
> - **Les parcours** : « toute notion de seconde est jouée », talons exceptés ; les talons sont listés à part comme
>   trous à combler (`trousDuParcours`, `npm run notions -- talons`).
> - **Les 33 inversions de niveau** restantes (une notion qui suppose une notion plus avancée) : listées comme
>   avertissements par `avertir()`, l'essai connaît leur liste exacte ; à corriger en phase 3, chacune avec Jérôme.

> **Mise à jour du 15/12/2026, décisions de Jérôme.**
> - **Les filières techniques sont auditées** (`AUDIT-FILIERES-TECHNIQUES.md`, `AUDIT-SCIENCES-APPLIQUEES.md`) : 134 talons de plus, treize filières dans `filieres.js`. La carte reste unique ; **la filière est une information, jamais une priorité ni un filtre.** Après décisions : 1 081 notions, 1 725 liens.
> - **Trois domaines nouveaux** dans `vocabulaire.js` : `mesure`, `materiaux` (physique), `procedes` (chimie). Cinq déplacements de cycle (`decisions-15-12.js`).
> - **La carte (le moule « Pokédex ») est à refaire en profondeur.** Elle est trop petite pour ce qu'une brique porte désormais : nom, sorte, tenons (unités), prérequis, histoire (date, savant, instrument), conditions expérimentales, filières où on la retrouve. La règle de création du visuel et/ou de l'animation doit donner quelque chose de **plus riche visuellement et interactif**. Exigence : du beau travail. Ce chantier se discute avant de se construire ; il n'entre pas dans le gel des cartes jouables tant que le moule n'est pas validé.
> - **Le ton change de public** : l'humour passe au second plan, les **références à la culture populaire** (film, BD, manga, animé, jeu vidéo) prennent la place, pour un public un peu plus âgé que les garçons aujourd'hui (lycée, BTS, prépa). L'humour métier du § 6 de l'audit des filières reste admis, il n'est plus une priorité.
> - **Deux réservoirs de références** (Jérôme, 17 h 06) : les œuvres que les garçons vont rencontrer (Interstellar, Dr Stone, Steins;Gate, Le Problème à trois corps…), et la **culture scientifique réelle, du quotidien et de la recherche** : CNRS, NASA, ESA, CERN, NSA, missions et instruments en service (JWST, Gaia, LHC, ITER…). La seconde est la plus proche de l'esprit des briques : une loi ou un instrument de la carte renvoie à l'endroit où il sert aujourd'hui.

Décisions de Jérôme le 10/12/2026 : l'informatique est la quatrième discipline ; la ludification va jusqu'au lycée ; la cartographie va du primaire à bac+5 ; les vingt grandes questions, l'assistant « prof de colle » et le mode « film » sont retenus. Le reste est proposition.

---

## 1. L'image qui organise tout : la carte est une brique

Une carte de l'océan devient une brique de construction. Une brique seule ne sert à rien ; elle a des connecteurs, et c'est ce qui donne envie de l'emboîter.

- **Dessus, ce qu'elle fournit** : ce que la notion établit.
- **Dessous, ce qu'elle réclame** : ce qu'elle suppose.
- **La forme des tenons, c'est l'unité.** Une brique qui sort des newtons ne s'emboîte que sur une brique qui attend des newtons. Giac le vérifie (`mksa`).
- **L'origine des valeurs** (`CADRAGE.md`) donne sa couleur à la brique : lue, calculée, admise, démontrée.

### Quatre sortes de briques

| Sorte | Ce que c'est | Exemples | Connecteurs |
|---|---|---|---|
| objet | une chose qu'on manipule | le nombre entier, le vecteur, la molécule, la fonction, la liste | aucun sens privilégié |
| opération | transforme un objet en un autre | additionner, dériver, faire réagir, trier, appeler une fonction | une entrée, une sortie |
| loi | relie des objets | F = kx, la conservation de l'énergie, la loi d'Ohm, 2GM/c² | plusieurs, sans sens |
| instrument | produit une valeur **lue**, avec ses conditions expérimentales | la balance, le chronomètre, la balance de torsion, le spectroscope, le capteur | une sortie, et une précision |

Les lois et les instruments portent toujours leur histoire (date, nom, source) et leurs conditions expérimentales. C'est une exigence de Jérôme, au même rang que l'histoire des sciences.

### Une brique évolue

La même notion existe à plusieurs stades, et l'enfant garde sa carte : la proportionnalité (P) devient la fonction linéaire (C), puis la dérivée (L). Le nombre entier devient le relatif, le rationnel, le réel, le complexe : à chaque fois, c'est une construction qui refuse de tenir qui force l'évolution. Le ressort de l'épisode 1 devient la période, l'énergie, la liaison H–Cl, puis l'oscillateur quantique.

### Trois gestes, ceux du Lego

1. **La notice** : un but est donné (« peser un astronaute »), l'enfant trouve les briques et les emboîte.
2. **La construction libre** : il emboîte ce qu'il a, et le système calcule ce que ça fait.
3. **La construction cassée** : une construction avec une brique de travers, à trouver.

### Le niveau, c'est l'endroit où l'on coupe

La liste de matériel d'une question est la même pour tout le monde. **Le niveau est l'endroit où l'on pose les briques « admises ».** À 8 ans, presque tout est admis, et dit comme tel ; à bac+5, tout est démontré. Ça respecte la règle de toujours : ce qui est admis est dit.

## 2. Chantier A : la cartographie complète

### 2.1 Le schéma d'une carte talon

Un talon est une notion qui existe sur la carte sans étape jouable. Les 31 îles « dans la brume » en sont déjà. Un talon porte dès sa création tout ce que la brique aura besoin, pour ne jamais y revenir.

```js
// src/notions/<discipline>.js — une notion, telle qu'elle devra être écrite
{
  cle: "vitesse-liberation",          // jamais renommée
  nom: "La vitesse de libération",
  discipline: "physique",             // maths | physique | chimie | informatique
  niveau: "L",                        // P | C | L | U1 | U2 | U3 (noms de la carte)
  sorte: "loi",                       // objet | opération | loi | instrument
  suppose: ["energie-cinetique", "energie-potentielle-gravitation", "racine-carree"],
  etablit: ["v = sqrt(2GM/r)"],       // ou une clé de notion pour une opération
  unites: { entree: ["kg", "m"], sortie: "m/s" },   // les tenons ; vérifiés par Giac
  histoire: { date: 1783, qui: "John Michell", quoi: "les étoiles noires", source: "…" },
  experience: null,                   // pour un instrument : { appareil, mesure, precision, conditions }
  ponts: ["chute-libre", "trou-noir"],
  statut: "talon",                    // talon | esquissée | jouable | validée
}
```

- `niveau` garde, pour le supérieur, les noms de la carte : **U1**, **U2**, **U3** (voir la mise à jour en tête). Les clés existantes ne changent pas.
- `sorte` est le champ nouveau. **Phase 0 : reclasser les 790 notions existantes dans les quatre sortes.**
- `statut` remplace la brume : un talon n'est jamais montré jouable à un enfant. **Le gel des cartes jouables (`CHANTIERS-…` § 3) tient : ce chantier remplit la carte, il n'ajoute pas d'étapes.**
- L'outil `controlerLesParcours()` s'étend en un **contrôle de la carte** : cycles, notions orphelines, connecteurs vers le vide, unités incompatibles, et **liste de matériel** d'une cible (toutes les briques en amont, avec la coupe par niveau).

### 2.2 Le grain, et les nombres visés

Le grain grossit avec le niveau : un geste au primaire et au collège, un chapitre dans le supérieur.

| Bande | Maths | Physique | Chimie | Informatique | Total | Aujourd'hui |
|---|---|---|---|---|---|---|
| P et C | 350 | 220 | 130 | 120 | 820 | ≈ 600 |
| L | 250 | 200 | 150 | 130 | 730 | ≈ 190 |
| U1 à U3 | 400 | 300 | 200 | 250 | 1 150 | 0 |
| **Total** | 1 000 | 720 | 480 | 500 | **≈ 2 700** | 790 |

Environ trois connecteurs par notion : **8 000 liens**, dont quelques centaines de ponts entre disciplines. Ce sont les liens qui coûtent.

### 2.3 Les sources à lire, à la source

Dates à vérifier au moment de lire ; ne jamais citer un programme de mémoire.

| Bande | Sources |
|---|---|
| Primaire | programmes des cycles 2 et 3 en vigueur (Éduscol), repères annuels |
| Collège | mathématiques : cycle 4 de 2020 pour Saul cette année, **nouveau programme du BO n° 10 du 5 mars 2026** pour la suite ; physique-chimie cycle 4 (BO de 2020) ; technologie et SNT pour l'informatique |
| Lycée | seconde, première et terminale (programmes de 2019) : maths, physique-chimie, NSI, enseignement scientifique |
| U1 | programmes des CPGE (MPSI, MP, PCSI, PC, MP2I), qui sont nationaux et précis ; maquettes de L1 et L2 de deux ou trois universités |
| U2, U3 | maquettes de L3, M1 et M2 ; pour le supérieur, Jérôme tranche le grain |

### 2.4 Le devis

Une séance : une bande et une discipline, les programmes lus, les notions écrites avec leurs connecteurs, le contrôle qui tourne à la fin.

| Phase | Contenu | Séances | Jérôme valide |
|---|---|---|---|
| 0 | le schéma, le champ `sorte`, l'échelle U1 à U3, le statut ; reclasser les 790 notions | 2 | le schéma |
| 1 | compléter P, C et L dans les quatre disciplines | 8 | une discipline par semaine, par échantillon |
| 2 | le supérieur, au grain chapitre | 8 | une discipline par quinzaine |
| 3 | les liens, les ponts, le contrôle complet | 6 | **les ponts** : c'est là que se cachent les erreurs |
| 4 | les vingt grandes questions, avec leurs briques cibles et leurs coupes | 3 | les questions, avec les enfants |
| **Total** | | **≈ 27** | |

À une séance validée par semaine : six à sept mois. À deux : trois à quatre. **Jamais plus vite que la relecture.**

## 3. Chantier B : la ludification, jusqu'au lycée

Tout découle de l'image des briques :
- les quatre sortes, les connecteurs typés par l'unité, Giac qui vérifie ;
- les trois gestes ;
- la carte qui évolue à travers les niveaux ;
- **la distance à la question** : « tu es à sept briques du trou noir », en guise de progression, à la place des points ;
- les grandes questions comme quêtes ;
- **le savant entêté** : un personnage historique qui tient une idée fausse réelle, et que l'enfant convainc par une mesure, jamais par insistance (Galvani contre Volta, le phlogistique, le calorique, Whitehouse contre Kelvin sur le câble de 1858) ;
- la salle d'arcade pour l'entraînement technique (`JEUX-DE-CALCUL-…`) ;
- le journal des constructions, sur le compte de l'enfant ;
- les frères : une construction se partage, une brique se prête ;
- les règles qui ne bougent pas : rien ne se perd, pas de chrono visible, les records en moyennes.

**L'informatique** est la discipline où la brique est littéralement exécutable : une brique « opération » est une fonction, une construction est un programme. C'est là que la métaphore cesse d'en être une, et la porte vers les vrais capteurs (Mindstorms) si Jérôme le décide un jour.

| Phase | Contenu | Séances |
|---|---|---|
| A | le document de conception : briques, gestes, évolution, questions, règles ; les décisions à choix | 2 |
| B | le moteur d'assemblage, prototype sur l'île du ressort : dix briques, les trois gestes, le but « peser un astronaute » | 4 |
| C | l'étendre à l'océan, dès que la phase 0 du chantier A a donné sa sorte à chaque notion | 3 |
| D | les grandes questions jouables, une à la fois | 2 par question |

## 4. Chantier C : l'assistant « prof de colle » et le mode « film »

C'est l'interface de la cartographie. Sans lui, la carte reste fermée ; sans la carte, il inventerait.

### 4.1 Le prof de colle ne répond pas, il demande

1. L'enfant pose une question libre : « c'est quoi l'horizon d'un trou noir ? On m'a dit que pour la Terre ce serait une tête d'épingle. »
2. **La traduction** : la question devient des briques cibles (`rayon-schwarzschild`). C'est le seul endroit où une IA intervient.
3. **Le chemin** : le contrôle de la carte calcule la liste de matériel, coupe au niveau de l'enfant, et la compare à ce qu'il possède déjà (ses cartes gagnées).
4. **La colle** : l'assistant tend la première brique qui manque. « Tu as les puissances de 10 et l'énergie ; il te manque la gravitation de Newton. On y va ? » Chaque brique se gagne en la jouant.
5. **La vérification** : Giac calcule 2GM/c² pour la Terre : environ 9 mm. Pas une tête d'épingle : une bille. L'enfant repart avec un nombre qu'il a fabriqué, qui corrige la rumeur.

Dans l'autre sens, la plateforme pose aussi la question du soir : une grande question par semaine dans « Ma séance ».

### 4.2 Le mode film

Même chemin, autre mise en scène : le conférencier raconte, sans questions. Comme chaque brique porte sa date, son savant et son instrument, **le film se fabrique sans IA** : l'histoire des sciences lue dans l'ordre des briques, de Rømer (1676) à Schwarzschild (1916), avec les figures et les cartes qui défilent. Un conférencier déterministe, qui ne se trompe jamais sur une date parce que Jérôme les a validées.

### 4.3 La règle « aucune IA à l'exécution » se casse à un seul endroit

- **L'IA traduit** une phrase d'enfant en briques cibles. Rien d'autre.
- **Le chemin, c'est le graphe. Les nombres, c'est Giac. Les dates, c'est Jérôme.**
- Sans IA disponible, la plateforme retombe sur le catalogue des vingt questions, et tout continue de marcher.
- À régler avant d'ouvrir : le coût, la confidentialité (des mineurs parlent à un modèle), le journal des questions posées, visible par le parent.

### 4.4 Les vingt grandes questions, premières candidates

Le trou noir (l'horizon de la Terre, du Soleil, de Sagittarius A*) · pourquoi le ciel est noir la nuit · l'âge de l'univers · la température au cœur du Soleil · pourquoi le ciel est bleu · combien pèse la Terre · la distance de la Lune · pourquoi la glace flotte · d'où vient l'oxygène de l'air · combien de positions a un Rubik's Cube · pourquoi on ne peut pas tourner un seul coin · le code génétique, 4 lettres et 64 mots · pourquoi 0,999… = 1 · combien y a-t-il de nombres premiers · peut-on tout calculer (la machine de Turing) · pourquoi le courant ne s'use pas dans l'ampoule · pourquoi une liaison chimique est un ressort · qu'est-ce qui fait tic-tac dans une horloge atomique · pourquoi le message de la reine Victoria a mis seize heures · l'intrication, et pourquoi compter des cartes dans trois tiroirs ne donne pas le résultat attendu.

Chaque question : ses briques cibles, ses coupes par niveau (P, C, L, U), les briques admises à chaque coupe, et le nombre que Giac calcule à la fin.

## 5. L'ordre

1. Le pilote de Côme (`CHANTIERS-…`), qui ne bouge pas.
2. **La phase 0 de la cartographie**, deux séances : elle débloque tout.
3. En parallèle, au rythme de la relecture : la cartographie bande par bande (A), et le prototype du moteur sur le ressort (B).
4. La première grande question jouable, le trou noir, avec l'assistant en mode catalogue (sans IA) puis en mode colle.

## 6. Questions ouvertes, avec la réponse proposée

1. Le grain du supérieur : chapitre, ou plus fin ? → *Chapitre.*
2. Le nombre de niveaux du supérieur : U1 à U3, ou L1 à M2 ? → *U1 à U3, trois suffisent.*
3. Reclasser les 790 notions : Claude propose, Jérôme relit en une passe ? → *Oui.*
4. Les programmes de CPGE comme colonne vertébrale de U1 ? → *Oui, ils sont nationaux et précis.*
5. L'IA de traduction : laquelle, et où tourne-t-elle ? → *À décider avant la phase 4 ; d'abord le catalogue, sans IA.*
6. Le mode film : du texte et des figures d'abord, la voix plus tard ? → *Oui.*

## 7. Règles qui ne changent pas

Celles de `ETAT-DE-LA-PLATEFORME.md` § 10 et des deux briefs précédents : rien en ligne sans l'accord de Jérôme ; clés et identifiants : on ajoute, on ne renomme jamais ; commentaires en français ; dater avec `git log` ; **les talons restent invisibles aux enfants tant qu'ils ne sont pas validés.**
