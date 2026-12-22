# L'océan des notions appliquées (les sciences appliquées, le pro et la techno)

*Archipel science — 22/12/2026, par claude.ai, à la demande de Jérôme. Préparation pour plus tard : ce document dessine l'eau et les îles, il ne construit rien. Rien en ligne sans l'accord de Jérôme.*

> **Décision de Jérôme (22/12) : deux océans, pas une mer.** Ce qu'on appelait « la mer intérieure » devient un **océan à part entière**, pair de l'autre, comme l'Atlantique et le Pacifique :
> - **l'océan des notions fondamentales** — le programme général, ce que l'archipel couvre déjà (du primaire à la prépa) ;
> - **l'océan des notions appliquées** — la physique appliquée et la chimie des métiers (pro, techno, BTS), l'objet de ce document.
>
> Les noms sont **provisoires** (« on verra plus tard s'il faut renommer tout ça »). Conséquence de structure : les huit groupes du § 3, nommés ici « archipels », deviendront sans doute les **mers** de cet océan (chacune avec ses archipels et ses îles) au moment du nommage. Je garde l'étiquette « archipel » en attendant, pour ne pas renommer deux fois.

> Pourquoi un océan à part. PREMIERE.md § 4.5 : la première générale est couverte, mais **la pro et la techno n'ont aucun parcours**. Les deux audits du 15/12 (`AUDIT-FILIERES-TECHNIQUES.md`, `AUDIT-SCIENCES-APPLIQUEES.md`) ont fait entrer **~134 talons** de ces filières dans `talons.js` — électronique, automatisme, régulation, procédés, matériaux, génie climatique. Ils ont des clés, des domaines, des cycles, des filières. **Ce qu'il leur manque, c'est une maison : des îles.** Cet océan est leur maison.

## 1. L'idée : un océan où les disciplines se rencontrent

L'océan fondamental suit les disciplines (les maths, la physique, la chimie, l'informatique). L'océan appliqué les **mélange** : on y entre par un phénomène du métier, et la même île sert l'électrotechnicien, le chimiste et le technicien de maintenance, parce qu'au fond c'est la même physique. Ses côtes sont les **filières** (électrotechnique, chimie, maintenance, bâtiment, génie climatique) — mais la règle de toujours tient : **la filière est une information, jamais un filtre, jamais une porte.**

Son eau est **la physique appliquée et la chimie** ; ses ports, les métiers ; ses courants, les **ponts** vers l'océan fondamental (le PID qui est la dérivée dans un boîtier, Fresnel qui est le nombre complexe, le bilan-matière qui est Lavoisier à l'échelle d'une usine). Deux océans, un même monde : on passe de l'un à l'autre par ces ponts.

## 2. Comment il s'emboîte dans l'existant

- **océan → mers → archipels → îles → étapes** (une île : `{ nom, arch, sym, sous, etapes:[[titre, notion, niveau]] }` dans `iles-physique.js` / `iles-chimie.js`).
- **Les notions existent déjà** : ce sont les talons des deux audits, dans `talons.js` (clé jamais renommée). Donner une île à un talon, c'est lui **dessiner une étape** (comme P6 pour la première générale), pas créer une notion.
- **Le grain grossit avec le niveau.** Cet océan s'étend de la **1re/Tle pro et techno** (grafcet, fonctions logiques, contrainte-déformation, transmissions mécaniques, le sinusoïdal, la protection électrique) jusqu'au **BTS (U1/U2)** (régulation PID, opérations unitaires, RDM, formulation). Le cycle de chaque étape vient des audits.
- **Le niveau, c'est où l'on coupe.** Une même île se joue au bac pro avec presque tout admis, et en BTS avec tout démontré.

## 3. Les archipels (futures mers) et leurs îles

Huit groupes. Les clés entre `code` sont les talons réels (déjà dans `talons.js`). Chaque île a une **idée** (la porte phénoménologique) et une **histoire** (pour le mode film, tirée des audits).

### 3.1 Le courant — l'électricité du métier (sym ⌁) — **on commence par là (décidé le 22/12)**

| Île | Étapes (notions) | Idée · histoire |
|---|---|---|
| **Le courant qui tourne** | `grandeur-sinusoidale`, `valeur-efficace`, `puissance-active-reactive`, `representation-de-fresnel`, `lineariser-combiner-sinusoides` | 230 V n'est pas la crête ; la facture compte des kVA ; la flèche qui tourne (Fresnel) **est** le nombre complexe. · La guerre des courants, Edison contre Tesla–Westinghouse (1888-1893). |
| **Le fer qui aimante** | `loi-de-lenz`, `transformateur`, `moteur-asynchrone`, `reseau-triphase` | Le moteur de presque toutes les usines (Tesla, 1888) ; trois sinusoïdes à un tiers de tour. · Faraday 1831 ; les tôles feuilletées contre Foucault. |
| **L'interrupteur électronique** | `redresseur`, `onduleur-hacheur` | Transformer le continu en alternatif et l'inverse, sans pièce qui bouge. · L'électronique de puissance des trains et des panneaux solaires. |
| **Les plombs** (instrument) | `protection-electrique` | Fusible, disjoncteur, différentiel, terre : **chaque règle est un accident qu'on ne veut plus revoir**. · La NF C 15-100 ; le différentiel (années 1950). |

### 3.2 Le signal — décrire, numériser, transmettre (sym ∿)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **La forme d'un signal** | `decibels-signal`, `fonction-de-transfert`, `systeme-premier-ordre`, `systeme-second-ordre`, `analogies-electrique-thermique-mecanique`, `gabarit-de-filtre`, `amplificateur-operationnel`, `bruit-et-densite-spectrale` | Un circuit RC, une tasse qui refroidit, un amortisseur : **la même équation du premier ordre**. · Bode (1940). Pont : `equation-y-prime-ay-b` (Tle). |
| **Le signal en chiffres** | `echantillonnage` (Shannon), `convertisseurs-can-cna`, `filtre-numerique`, `image-numerique` | Pourquoi les roues tournent à l'envers au cinéma : la fréquence d'images est un échantillonnage. |
| **La parole qui voyage** | `modulation`, `modulations-numeriques`, `transmission-bande-de-base`, `codes-correcteurs`, `ligne-de-transmission`, `antenne`, `fibre-optique-modes`, `compatibilite-electromagnetique` | Le diagramme de constellation est un plan complexe : les maths de Tle lisent la 4G. · Hertz 1887 ; Hamming 1950 ; Kao 1966 (la fibre). |
| **La couleur mesurée** | `composants-optoelectroniques`, `colorimetrie` | La LED, la cellule, le pixel : la lumière devient un nombre. |

### 3.3 La commande — automatisme & régulation (sym ⟳)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **La machine qui se corrige** | `boucle-de-regulation`, `actions-p-i-d`, `stabilite-boucle-fermee`, `compromis-stabilite-precision-rapidite`, `identification-d-un-procede`, `regulations-complexes` | Le P, le I et le D : **la proportionnalité du collège, l'intégrale et la dérivée de Tle, dans un boîtier qu'on achète**. · Le régulateur à boules de Watt (1788) ; Minorsky (1922). |
| **L'ordre des opérations** | `fonctions-logiques-industrielles`, `numeration-binaire-hexadecimale`, `grafcet`, `automate-programmable`, `reseaux-industriels`, `supervision-industrielle` | Une usine est une suite d'étapes et de transitions. · Le GRAFCET, norme née en France (1977) ; Modicon (1969) ; le bus CAN (1986). |
| **Les capteurs** (instruments) | `capteurs-industriels`, `pont-de-wheatstone-jauge`, `thermocouple-sonde-platine`, `mesure-de-pression-niveau`, `debitmetres`, `vanne-de-reglage`, `analyseurs-industriels` | Le débitmètre électromagnétique, c'est **la loi de Faraday dans un tuyau**. · Seebeck (1821) et le thermocouple. |
| **Quand ça lâche** | `surete-de-fonctionnement`, `analyse-des-risques-hazop-sil` | La loi exponentielle de la panne est celle de la désintégration : un roulement et un noyau meurent de la même loi. · Seveso 1976, Bhopal 1984 — **sans humour**. |

### 3.4 L'usine — procédés & chimie industrielle (sym ⚗)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **L'usine en gestes** | `operations-unitaires`, `rectification-azeotrope`, `extraction-industrielle`, `filtration-separation-solides`, `sechage-evaporation`, `cristallisation`, `broyage-melange`, `reacteurs-continus`, `echange-d-ions-membranes` | Une usine est une suite de gestes simples : séparer, chauffer, mélanger, réagir. · Little (1915). Pourquoi l'alcool s'arrête à 96 % : l'azéotrope. |
| **Ce qui entre, ce qui sort** | `bilan-matiere`, `bilan-energie-procede`, `echangeur-de-chaleur`, `loi-de-poiseuille`, `loi-de-jurin`, `pompes-npsh-cavitation` | **Lavoisier à l'échelle d'une usine** : `conservation-de-la-masse` et `tableau-d-avancement` suffisent à ouvrir la porte. · Poiseuille (1840) et le sang dans les capillaires. |
| **Le diagramme de la vapeur** | `diagramme-de-clapeyron`, `diagrammes-thermodynamiques`, `diagramme-d-ostwald` | Le travail d'un gaz est **une aire** : l'intégrale de Tle dessinée sur une machine à vapeur. · Clapeyron (1834) dessine ce que Carnot n'avait pas dessiné. |
| **L'eau qu'on rend** | `qualite-de-l-eau`, `station-d-epuration`, `cycle-de-l-azote` | La station d'épuration est **une usine à l'envers** : elle défait ce que la ville a fait. |

### 3.5 La formulation — matières molles & analyse (sym ◍)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **La mayonnaise** | `tensioactifs-emulsions`, `colloides-stabilite`, `rheologie`, `mouillage-young-dupre` | La chimie de la mayonnaise, de la peinture, de la crème, du béton. · Le ketchup coule quand on le secoue (rhéofluidifiant) ; Young (1805) et l'angle d'une goutte. |
| **Les grandes molécules** | `polymerisation`, `transition-vitreuse-polymeres`, `stereochimie-industrielle`, `activations-de-reaction`, `nanomateriaux-cycle-de-vie` | Le plastique qui durcit, le verre qui coule au ralenti. · Baekeland (1907), la bakélite ; la thalidomide et les deux mains d'une molécule. |
| **Lire une trace** (analyse) | `spectroscopie-uv-visible`, `absorption-emission-atomiques`, `chromatographies-instrumentales`, `titrages-complexometriques`, `validation-de-methode`, `cartes-de-controle` | La couleur dose (UV-visible s'appuie sur `beer-lambert`, déjà sur `douzaine9`). · Tswett (1903), la chromatographie sur des pigments ; Shewhart (1924), la carte de contrôle. |

### 3.6 Les matériaux — résistance & maintenance (sym ⊿)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **Ce qui plie et ce qui casse** | `contrainte-deformation`, `module-d-young`, `traction-flexion-torsion`, `flambement`, `fatigue-des-materiaux`, `essais-mecaniques` | La contrainte, c'est **le pascal d'un solide** (un cran au-dessus de `pression-force-surface`) ; le flambement, c'est la bille en haut de la colline. · Wöhler (1860), les essieux ; le Comet (1954). |
| **La machine qui s'use** | `vibrations-des-machines`, `lubrification-tribologie`, `transmissions-mecaniques`, `hydraulique-pneumatique`, `thermographie-infrarouge`, `controles-non-destructifs`, `maintenance-preventive-predictive` | La caméra thermique voit l'armoire qui chauffe : **la loi de Wien dans les mains du technicien**. |
| **La mécanique du métier** | `moment-d-une-force`, `vitesse-angulaire`, `moteur-charge`, `point-de-fonctionnement` | La clé qui serre ; la plaque du moteur qui dit 1 450 tr/min ; deux courbes qui se croisent. |

### 3.7 La chaleur et le froid — thermodynamique & génie climatique (sym ♨) — **le vrai sujet d'après (Jérôme, 22/12)**

Jérôme : *« les machines réfrigérantes sont au centre de beaucoup de filières, avec les pompes à chaleur — c'est un vrai sujet. »* Oui : la **pompe à chaleur** est la machine de la transition énergétique, et c'est **le moteur de Carnot tourné à l'envers**. Cet archipel mérite d'être pensé autour d'elle, comme l'électricité autour du sinusoïdal. Un fil possible, de la sensation au cycle :

| Île | Étapes | Idée · histoire |
|---|---|---|
| **Le froid qu'on fabrique** (le cœur) | `machine-frigorifique` (le COP), `air-humide`, et le cycle (en appui sur `diagramme-de-clapeyron`, `echangeur-de-chaleur`, `pompes-npsh-cavitation` de l'usine) | La pompe à chaleur **déplace** la chaleur au lieu de la produire : un COP de 4, c'est 1 kWh payé pour 4 kWh de chaud. Le frigo est **le moteur retourné**. · Carnot (1824) et le rendement maximal ; Carré (1859), le froid par absorption ; le partisan du calorique qui croyait la chaleur un fluide. |
| **La paroi qui garde la chaleur** | `conductance-thermique-paroi`, `perte-de-charge` | Le lambda du sac de laine de verre ; la PAC ne sert à rien dans une passoire thermique. |
| **Le feu** | `pouvoir-calorifique`, `combustion-incomplete`, `durete-de-l-eau` | La chaudière qu'on remplace, le monoxyde de carbone, le tartre. · Lavoisier et Laplace (1783), le calorimètre à glace. |
| **Le béton et le son** (bâtiment) | `ciment-et-beton`, `attenuation-acoustique`, `reverberation` | Les décibels se soustraient, pas les pressions. · Vicat (1817), le Panthéon de Rome ; Sabine (1898). |

*Note : le cycle thermo (Clapeyron, échangeur) est partagé avec l'archipel de l'usine (§ 3.4) ; c'est un pont interne à l'océan appliqué, pas un doublon. À trancher au moment de bâtir : la PAC vit-elle ici, ou son cœur thermo dans « l'usine » avec un renvoi ?*

### 3.8 La mesure — le phare de l'océan (sym ±)

| Île | Étapes | Idée · histoire |
|---|---|---|
| **La bonne mesure** | `variabilite-mesure`, `incertitude-type`, `incertitude-composee`, `ecart-normalise`, `chaine-de-mesure` | **La mesure est partout, du bac pro au BTS** : le socle des briques « instrument ». · Delambre et Méchain et le mètre ; le BIPM (1875). |

## 4. Les courants : les ponts entre les deux océans

- `representation-de-fresnel` ↔ les **nombres complexes** (STI2D, prépa).
- `actions-p-i-d` ↔ la **dérivée** et l'**intégrale**.
- `systeme-premier-ordre` ↔ `equation-y-prime-ay-b` (Tle) ; il relie électricité, thermique et mécanique.
- `bilan-matiere` ↔ `conservation-de-la-masse` (C4) et `tableau-d-avancement` (2de) : **Lavoisier**.
- `machine-frigorifique` ↔ le cycle de **Carnot** et `diagramme-de-clapeyron` (l'aire = l'intégrale).
- `spectroscopie-uv-visible` ↔ `beer-lambert` ; `contrainte-deformation` ↔ `pression-force-surface` ; `thermographie-infrarouge` ↔ `loi-de-wien` ; `surete-de-fonctionnement` ↔ `demi-vie-hasard`.

## 5. Décisions (22/12) et ce qui reste

**Prises :**
1. **Deux océans** — fondamental / appliqué (noms provisoires). Les huit archipels deviendront sans doute les **mers** de l'océan appliqué.
2. **On commence par l'archipel du courant** (§ 3.1).
3. **La thermodynamique / les pompes à chaleur** (§ 3.7) est le **sujet d'après**, à penser pour de vrai, autour de la PAC comme machine de la transition.
4. **La liste d'instruments de métier** : validée, à faire ensemble (analyseur de fumées, caméra thermique, débitmètre, jauge de contrainte, chromatographe, pince ampèremétrique, luxmètre, niveau laser…).
5. **L'humour métier** validé : le trait vient du métier, jamais de l'élève — « faire sauter les plombs », « c'est pas la bonne phase », « ça tire » sont des notions déguisées en expressions (règle du § 6 de `AUDIT-FILIERES-TECHNIQUES`).

**En attente :**
6. **Les déplacements de niveau** (viscosité, échantillonnage, quantification, amplificateur, régression…) : pas encore tranchés. Les audits les réclament en U1 ; ils rendraient plusieurs chaînes naturelles.
7. **Le nommage** des deux océans et des mers : plus tard.

## 6. Les règles (rappel)

Rien en ligne sans l'accord de Jérôme. Les talons ont déjà leurs clés : **on ajoute une étape, on ne renomme jamais**. La filière reste une information. Pas de score, de verrou, de chrono. Giac vérifie le calcul. Les cartes au **nouveau moule de la brique**. Commentaires en français. Dates par `git log`. Les talons restent invisibles aux enfants tant qu'ils ne sont pas validés : cet océan se dessine, il ne s'ouvre aux enfants qu'île par île, au rythme de la relecture.
