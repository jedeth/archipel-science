# L'archipel du courant, et l'île « Le courant qui tourne » — 22/12/2026

**Statut :** fait sur la branche `archipel-courant` (partie de `main` à `2e8dfa5`). `npm test` vert ; `jouer_moule.py` joue les cinq étapes de bout en bout ; captures regardées et corrigées. Pas en ligne. L'île est **gelée** pour les enfants : Jérôme la voit, eux non, tant qu'il ne l'a pas validée.
**Participants :** Jérôme et Claude sur claude.ai (`OCEAN-APPLIQUE-COURANT.md` et `MER-INTERIEURE-PRO-TECHNO.md`, 22/12), Claude Code sur le PC.

## Ce qu'on m'a demandé, et ce que j'ai fait

Jérôme : « lis `OCEAN-APPLIQUE-COURANT.md` et fais-le ». Le brief prépare les quatre îles de l'archipel du courant, le premier archipel de l'océan des notions appliquées : l'histoire, les références, les erreurs typées, les ateliers et les ponts.

Deux choses manquaient pour démarrer, et Jérôme les a tranchées en début de séance :
- **`MER-INTERIEURE-PRO-TECHNO.md`**, que le brief cite, n'était pas dans le clone. Jérôme l'a déposé. Il dit : **deux océans**, pas une mer (le fondamental et l'appliqué, noms provisoires).
- **La portée.** Une île comme « Les charges » a demandé une tranche entière, et le brief en décrit quatre. Jérôme a choisi : **dessiner l'archipel entier sur l'océan, et construire la seule île 1**. Les îles 2 à 4 viennent ensuite, dans l'ordre du brief : le fer, les plombs, puis l'interrupteur.

Les deux documents de claude.ai entrent dans le dépôt avec cette branche.

## A. L'océan des notions appliquées, et l'archipel du courant

**Dans les sources de l'océan :**
- `fabriquer.mjs` : une cinquième « mer », **`appliquee`**, « L'océan des notions appliquées », marquée `ocean: "applique"`.
  - Elle tient lieu d'océan en attendant le nommage. Le document le prévoit : ses archipels (le courant, le signal, la commande…) deviendront ses mers.
  - Je n'ai pas créé de niveau « océan » au-dessus des mers. Cela aurait fait refaire le fil d'Ariane et l'écran, pour des noms qui vont encore changer.
- `monde.js` : l'archipel **`courant`**, « Le Courant », couleur `#c8551f`, placé dans cette mer ; et la place de ses quatre îles.
- `large-1.js` mettait **tous** les archipels déclarés avant lui dans la mer d'école, ce qui écrasait celle du Courant. Désormais, un archipel qui dit déjà sa mer la garde (`a.mer ??= "ecole"`).
- `iles-physique.js` : les quatre îles, avec les textes du brief. Les étapes sont les siennes. Les clés d'île sont de moi :

| Île | Clé | Étapes | État |
|---|---|---|---|
| Le courant qui tourne | `alternatif` | 5 (L) | **construite**, gelée |
| Le fer qui aimante | `fer` | 4 (L) | en préparation |
| L'interrupteur électronique | `interrupteur` | 2 (L, U1) | en préparation |
| Les plombs | `plombs` | 1 (L) | en préparation |

**À l'écran :**
- L'océan montre « Les quatre mers », puis, en dessous, « L'autre océan » : les notions appliquées, la même physique vue depuis les métiers.
- Le bouton d'une mer est devenu un snippet, servi aux deux océans.
- La carte du jeu gagne une région, « Le Courant », avec la seule île 1. Les îles 2 à 4 restent dans l'océan, pour l'instant.

**Les écarts au brief sur les clés de notions** (aucune n'est renommée ; on ajoute) :
- **`redresseur` n'existe pas.** La notion est `redressement-filtrage`, et c'est elle que touche `interrupteur1`.
- **`transformateur` n'est pas un talon.** C'est une notion déjà jouée, l'étape `aimant9` de l'aimant. `fer2` touche `transformateur` et le talon `transport-haute-tension` (la haute tension, que le brief met dans la même étape).
- **Les îles 2 à 4 ne sont pas sur la carte du jeu.** Leurs étapes sont donc dans `etapes-en-brume.js`, et leurs notions restent des talons.

## B. L'île « Le courant qui tourne » : cinq étapes construites

| Étape | Titre | Notion (talon sorti) | Défi d'atelier |
|---|---|---|---|
| `alternatif1` | La prise qui respire | `grandeur-sinusoidale` (+ `signal-periodique`) | à 60 Hz, arrêter la flèche à la première crête, 4,17 ms |
| `alternatif2` | 230, ce n'est pas la crête | `valeur-efficace` | l'instant où u = 230 V (45°) |
| `alternatif3` | Ce que paie l'usine | `puissance-active-reactive` | cos φ = 0,5 (60°) |
| `alternatif4` | La flèche qui tourne | `representation-de-fresnel` | avance de 90°, u₂ à sa crête |
| `alternatif5` | Deux vagues font une vague | `lineariser-combiner-sinusoides` | a = 1, b = √3 : la crête 2, à 60° |

**Le monde de la sinusoïde** (`src/ateliers/mondes/sinusoide.js`, fichier neuf) **dérive** du monde de la roue, comme le brief le demande, au lieu de le recopier :
- il reprend la même roue (centre, rayon), le même curseur à 24 crans, le même repère à droite et les mêmes outils de trait ;
- `roue.js` exporte ces outils. Ce sont des `export` ajoutés : rien n'est renommé et rien ne change pour la roue ;
- la nacelle devient la pointe du vecteur de Fresnel, et un tour de roue devient une période, 20 ms à 50 Hz.

Ses cinq modes, un par étape :

| Mode | Étape | Ce qu'il montre |
|---|---|---|
| `oscillo` | alternatif1 | la tension de la prise, sa période et sa fréquence |
| `efficace` | alternatif2 | la tension, son carré, et la moyenne du carré, Û²/2 |
| `puissance` | alternatif3 | le courant à plat, la tension en avance de φ, le triangle P, Q, S |
| `fresnel` | alternatif4 | deux flèches qui tournent ensemble |
| `somme` | alternatif5 | deux flèches à angle droit et leur diagonale |

**Giac** vérifie la somme, comme pour la roue :
- il donne l'amplitude exacte : 5, √2 et 2 ;
- il confirme l'identité `a cos t + b sin t − A cos(t − atan(b/a))`, qui se simplifie en 0 ;
- `sinusoide.test.js` le vérifie avec le vrai Giac.

Quatre réglages neufs, chacun avec une clé à lui (une clé de réglage est commune à tous les mondes) : `prise`, `frequence`, `avance`, `coefs`.

**Les fiches** (`contenus/alternatif.js`) suivent le moule du lycée : une scène, un pari, trois gestes, trois défis (le troisième est un piège), la trouvaille. **Les erreurs typées du brief** sont devenues les pièges et les indices des défis :

| Erreur typée | Où elle sert |
|---|---|
| crête et efficace confondues | le condensateur « 250 V maximum » sur la prise |
| le √2 oublié | 24 V efficaces : 34 V de crête, pas 24 ni 17 ; le 48 de qui double |
| deux tensions additionnées sans la phase | 3 et 4 font 5, pas 7 ; deux phases à 120° font 400 V, pas 460 |
| W et VA confondus | 2 300 au lieu de 1 840 |
| S = P + Q | Pythagore, 2 300 VA |
| la période lue d'un zéro au suivant | le piège de l'oscilloscope |

**L'humour métier** vient du métier, jamais de l'élève :
- « ça tire » : la phrase de la carte 3, et la trouvaille ;
- « c'est pas la bonne phase » : le piège du triphasé ;
- « faire sauter les plombs » et « mettre à la terre » attendent l'île 4.

**Les cinq cartes** (`lycee-16.js`) sont directement au moule de la brique. Elles ont un résumé, une adresse, une formule et un dessin au cran 3. Leurs formes d'humour : question (avec la seule réf de l'île, « The Current War »), chiffre, pince, voix, annonce. Il y a deux noms courts de tenon de plus : « Puissances P, Q et S » et « Deux sinusoïdes en une ».

**Les pastilles, recoupées avant d'entrer** (règle du brief) :

| Date | Ce que dit la pastille | Sources | Écart au brief |
|---|---|---|---|
| 1893 | l'éclairage de la foire de Chicago, Westinghouse 399 000 $ contre 554 000 $ | energy.gov, Tesla Science Center | le nombre de lampes (100 000) n'est **pas** repris : les sources disent 100 000, 160 000 ou 200 000 |
| 1983 | la norme CEI 38 fixe 230 V ; les réseaux avaient jusqu'en 2003 | IEC 60038:1983, Schneider Electric | celle-ci n'est pas dans le brief : je l'ai ajoutée pour la valeur efficace |
| 1888 | le compteur de Shallenberger pour l'alternatif | brevets du 14 août 1888 ; The Henry Ford | pas dans le brief : ajoutée pour les puissances |
| 1818 | Fresnel compose deux vibrations comme deux forces | sa note du 15 janvier 1818 ; Bibnum | pas dans le brief : ajoutée pour le vecteur de Fresnel |
| 1893 | Steinmetz, « Complex Quantities », au Congrès de Chicago | Wikipedia, la préface de son livre | le brief la mettait sur le vecteur de Fresnel ; elle passe sur la somme |

**Les notions.** Cinq talons quittent `talons.js`, leurs clés inchangées :
- `grandeur-sinusoidale` et `lineariser-combiner-sinusoides` vont dans `maths.js` ;
- les trois autres vont dans `physique.js` ;
- il reste **272** talons.

## C. Le gel : l'île est cachée aux enfants jusqu'à ce que Jérôme la valide

Le document le dit : « cet océan se dessine, il ne s'ouvre aux enfants qu'île par île ». J'ai réutilisé le mécanisme des étapes de première (« en préparation ») au lieu d'en inventer un.

**Le mécanisme** (`chantiers.js`) :
- les étapes construites de l'océan appliqué entrent dans `ETAPES_EN_PREPARATION` ;
- pour un enfant, elles sont « en construction » : grises, et ni la séance ni la recherche ne les proposent ;
- le parent les voit et peut les jouer ;
- la case « montrer les étapes en préparation » du parent les ouvre aussi à un enfant ;
- le jour où Jérôme valide l'île, on ajoute `"alternatif"` à **`ILES_APPLIQUEES_VALIDEES`**. Ce tableau est vide aujourd'hui.

**Ce qui se cache aussi, pour qu'un enfant ne voie pas d'île vide** :
- la région « Le Courant » de la carte du jeu (`Carte.svelte`) ;
- « L'autre océan » sur l'écran de l'océan (`merMontree`, `ocean.js`).

**Une conséquence dans les parcours.** `valeur-efficace` est une notion « 1re ». Une fois sortie des talons, le parcours de la première générale la réclamait comme non couverte. Or c'est la première STI2D et le bac pro, pas la générale. Règle ajoutée dans `parcours.js` : un parcours de la voie générale ne promet pas une notion que **seules** les îles de l'océan appliqué jouent (`estDesMetiersSeulement`). Un talon sans étape reste promis comme avant.

## Les comptes

**588 étapes dessinées, 412 jouables pour le parent, 391 cartes, 98 au moule de la brique, 56 îles sur la carte, 59 dans l'océan, 272 talons.**

Pour un enfant, rien ne change tant que l'île n'est pas validée : les mêmes étapes que la veille.

## Les essais

- **`npm test`** est vert : `commun` 58 ; appli 842, dont 7 sautés sous Windows ; jeu 4 605. Les essais neufs :
  - `sinusoide.test.js` : 13 essais, dont un contre le vrai Giac ;
  - dans `chantiers.test.js`, le gel : caché à l'enfant, visible du parent, l'autre océan masqué, la promesse des parcours.
- **`jouer_moule.py alternatif`** joue les cinq étapes de bout en bout (pari, gestes, trois défis avec une erreur exprès à chacun, carte, porte). Aucune étape fautive, aucune erreur.
- **`brique.py`** apprend les cinq briques : 25 feuilles A6 au lieu de 24, et l'en-tête « Lycée · terminale » (ou « première » pour la valeur efficace). Le résultat est dans le message de la PR.

## Ce que les captures ont fait corriger

- Dans le mode `efficace`, la légende « moyenne de u² » chevauchait l'étiquette « u² » et le pointillé de la flèche. Elle est passée sous l'axe, à droite.
- Sur la carte 4, le « φ » était posé sur la pointe de la flèche. La flèche est levée à 40°, et l'angle a la place de son nom.

Le banc des briques (`brique.py`) a fait corriger trois cartes. Une sonde a dit, pour chacune, quel élément sortait :

| Carte | Ce qui sortait | La correction |
|---|---|---|
| 3 | la vignette : la formule à trois morceaux était trop large | la formule se réduit à P = UI cos φ ; Q et S restent dans la règle |
| 4 | les trois tenons « réclame » passaient sur une deuxième ligne, sous la carte | le nom court de la puissance devient « Puissances P, Q et S » ; la formule se réduit à la forme complexe |
| 5 | le verso et la vignette | le résumé, la règle et la formule sont raccourcis |

Avant les captures, les essais ont fait corriger :
- le réglage de l'avance au geste 2 de `alternatif4` partait de 60°, alors que le moule veut qu'un réglage parte de la valeur de la donnée ;
- deux cartes avaient la même forme d'humour sur l'île ;
- les cinq pastilles dépassaient 190 signes ;
- les pictogrammes de la carte ne connaissent que des remplissages : les accents sont redessinés en formes pleines.

## Ce qui n'est pas fait (et pourquoi)

- **Les îles 2, 3 et 4** : la portée choisie par Jérôme. Elles sont dessinées, prêtes pour les tranches suivantes. Elles demandent deux ateliers neufs : le champ tournant (le monde de l'aimant, étendu) et le découpage (redresseur, MLI).
- **Les gabarits d'entraînement** tirés des erreurs typées (le lien avec V2-E, point 4 du brief). Branchés aujourd'hui, ils montreraient l'île aux enfants par « Ma séance » avant la validation. À écrire au moule de `gabarits.js` dès que l'île est validée.
- **Les images sourcées** des cartes : la chaîne de V2-G, au choix de Jérôme.
- **Le testeur-élève** n'est pas passé : environ 7 $ et 15 minutes par île. Je ne le lance que si Jérôme le demande.

## Questions à Jérôme

1. **Valider l'île**, ou la faire reprendre :
   - joue `#alternatif1` à `#alternatif5` depuis ton compte de parent ;
   - regarde les cartes à `#brique-alternatif1` à `#brique-alternatif5`.
   Si elle te va, on ajoute `"alternatif"` à `ILES_APPLIQUEES_VALIDEES`, et elle s'ouvre aux garçons.
2. **Les noms provisoires** :
   - « L'océan des notions appliquées » est le nom de la mer ;
   - « L'autre océan » est le titre de l'écran de l'océan ;
   - le fil d'Ariane écrit « L'océan › L'océan des notions appliquées › Le Courant ».
   À renommer quand tu décideras du nommage des deux océans (décision 7 du document).
3. **L'en-tête des cartes** dit « Lycée · terminale » (« première » pour la valeur efficace), d'après le cycle des notions. Faut-il plutôt nommer la filière (« STI2D, bac pro ») pour les cartes de cet océan ?

## La validation (22/12, 20 h 50)

Jérôme a joué l'île depuis la version locale et l'a validée : « l'île me va ». Branche `valider-alternatif`, partie de `main` (`b42fb2a`, PR #106 fusionnée) :

- `ILES_APPLIQUEES_VALIDEES = ["alternatif"]` dans `carte/chantiers.js` : les cinq étapes ne sont plus « en préparation » ;
- pour un enfant, la région « Le Courant » de la carte et la section « L'autre océan » apparaissent ; le fer, l'interrupteur et les plombs restent en préparation (rien à y jouer) ;
- `chantiers.test.js` dit désormais qu'une île validée se joue pour l'enfant comme pour le parent ;
- `npm test` vert (58, 842 et 7 sautés, 4 605).

Les garçons la verront à la prochaine mise en ligne, que Jérôme demandera. Les questions 2 et 3 ci-dessous restent ouvertes. La suite possible : les gabarits d'entraînement des erreurs typées, qui n'attendaient que cette validation.

## Pour claude.ai

- **Le brief citait des clés qui ne sont pas des talons** : `redresseur` (c'est `redressement-filtrage`) et `transformateur` (une notion déjà jouée sur `aimant9`). Voir A.
- **La pastille de Steinmetz** a quitté le vecteur de Fresnel pour la somme des sinusoïdes, et **le nombre de lampes de Chicago** est écarté. Voir B.
- **La structure de l'océan appliqué** est une mer `appliquee` marquée `ocean: "applique"`, pas encore un niveau « océan ». C'est un pas qu'on peut défaire, en attendant le nommage.
