# Vue d'ensemble — le jeu, épisode par épisode

> **Périmé depuis le 07/12/2026.** Ce document décrit l'état du 19/11. La carte d'entrée à jour est `ETAT-DE-LA-PLATEFORME.md`.

Rédigée le 19 novembre 2026 par Claude, à la demande de Jérôme (« j'ai besoin d'avoir une vue d'ensemble dès que possible »). Ce document est une **carte des documents** : il ne remplace aucun d'eux, il dit où chaque chose est écrite et ce qui reste à trancher.

État : l'épisode 3b est **écrit en code** (branche `episode-3b`) ; tout le reste de ce document est **proposition, à valider par Jérôme**. Aucun autre code n'est écrit.

---

## 1. Où en est chaque épisode

### La zone du ressort (l'oscillateur harmonique)

| Épisode | Titre | Accroche | Ce que le joueur découvre | État | Où c'est écrit |
|---|---|---|---|---|---|
| 1 | Le message codé | Londres, 1676 | $F = k\,x$, la raideur | **codé, validé** sur le téléphone | `CADRAGE.md`, `jeu-physique/` |
| 2 | Le lustre de Pise | Pise, 1583 | la période ne dépend pas de l'amplitude | codé, essayé | idem |
| 3a | Le jeu de masses | — | $T^2$ proportionnel à $m$ | codé, à essayer | idem |
| **3b** | **Peser un astronaute** | Skylab, 1973 | $T = 2\pi\sqrt{m/k}$, par les unités puis les mesures | **codé le 19/11**, à essayer | `jeu-physique/LISEZ-MOI.md` |
| 4 | Les lunes de Jupiter | Padoue, 1610 | l'oscillation est l'ombre d'un cercle ; le cosinus | scénario détaillé | `EPISODES-4-5.md`, partie I |
| 5 | Les deux jauges | Leyde, 1722 | $\tfrac12 m v^2 + \tfrac12 k x^2$ ne change pas | scénario détaillé | `EPISODES-4-5.md`, partie II |
| 6a | L'horloge qui retarde | Cayenne, 1672 | $T = 2\pi\sqrt{L/g}$ ; on **mesure** $g$ | **codé** (20/11), à essayer | `EPISODES-6-7.md` |
| 6b | Le clou de Galilée | 1638 | $m\,g\,h$, puis $v = \sqrt{2gh}$ | **codé** (20/11), à essayer | `EPISODES-6-7.md` |
| 7a | La liaison-ressort | Herschel, 1800 | une liaison chimique est un ressort (H–Cl, 495 N/m) | **codé** (20/11), à essayer | `EPISODES-6-7.md` |
| 7b | L'hydrogène lourd | Imes, 1919 | effet isotopique, liaison qui casse, « oscillateur harmonique » | **codé** (20/11), à essayer | `EPISODES-6-7.md` |

### La ligne de la mesure (les mathématiques)

| Épisode | Titre | Accroche | Pouvoir nouveau | État | Où |
|---|---|---|---|---|---|
| M1 | Le carré de la diagonale | Plimpton 322, vers 1800 av. J.-C. | calculer une longueur qu'on ne peut pas mesurer | **détaillé, prêt à coder** (pour Saul) | `LIGNE-MESURE.md`, § 3 |
| M2 | L'ombre de la pyramide | Thalès, vers 600 av. J.-C. | trouver une quatrième valeur | scénario | § 4 |
| M3 | La figure qui prouve | Euclide, vers 300 av. J.-C. | affirmer sans mesurer | scénario | § 5 |
| M4 | Le cône coupé | Apollonius, vers 200 av. J.-C. | nommer et tracer une courbe | scénario | § 6 |
| M5 | La table des cordes | Hipparque, vers 140 av. J.-C. | atteindre l'inaccessible avec un angle | scénario | § 7 |
| M6 | La machine à prévoir | Euler, 1748, et la corde vibrante | prévoir une valeur jamais mesurée | scénario | § 8 |

### La ligne du courant (l'électricité)

| Épisode | Titre | Accroche | État | Où |
|---|---|---|---|---|
| É1 | Le pari de Franklin | 1747 | scénario validé | `ZONE-ELECTRICITE.md` |
| É2 | La pile de Volta | 1800 | complété | `LIGNES-COURANT-EAU-SCENARIOS.md`, § 4 |
| É3 | La flèche d'Ampère | 1820 | écrit (proposition) | § 5 |
| É4 | Les chemins de Faraday | 1834 | écrit (proposition) | § 6 |
| É5 | Le porteur démasqué | 1897 | écrit (proposition) | § 7 |
| É6 | La tension comme hauteur | Ohm, 1827 (proposé) | écrit, **à placer entre É3 et É4** | § 8 |

### La ligne de l'eau (la chimie)

| Épisode | Titre | Accroche | État | Où |
|---|---|---|---|---|
| C1 | Défaire l'eau | 1800 | **codé** (20/11), paillasse 3D, à essayer | `LIGNES-COURANT-EAU-SCENARIOS.md`, § 9 |
| C2 | Refaire l'eau | 1783 | **codé** (20/11), à essayer | § 10 |
| C3 | La flamme qui fabrique de l'eau | Volta et l'air des marais, 1776 | **codé** (22/11), à essayer | § 11 |
| C4 | Pourquoi $\mathrm{H_2O}$ et pas $\mathrm{HO}$ ? | 1808 | **codé** (22/11), enquête, à essayer | § 12 |

Vingt-cinq épisodes sur la carte ; quatre sont codés, tous les autres ont maintenant un scénario.

## 2. Les fils qui traversent tout

Les documents de ce jour font apparaître des liens que la carte annonçait sans les avoir vérifiés :

- **Le nombre 2π** naît au 3b (on le trouve en divisant des mesures), s'explique au 4 (l'ombre du cercle), sert au 5 (le portrait de phase redevient le cercle) et au 6a (le pendule).
- **Pythagore** : M1 le démontre ; le 5 le retrouve au niveau « prouver » (l'énergie conservée est un Pythagore sur le cercle de l'épisode 4).
- **« Le carré caché »** : le 3a redresse $T^2$, le 6a redresse $T^2$ en fonction de $L$, le 6b trouve $v^2$ en fonction de $h$, le 7 prévoit l'effet isotopique avec la loi du 3a.
- **L'origine d'une valeur change d'un épisode à l'autre** : $g$ est admise au 1, mesurée au 6a ; la masse est lue sur une balance au 1, calculée par une période au 3b.
- **L'année 1800** : la pile de Volta, l'électrolyse de l'eau (Nicholson et Carlisle), et l'infrarouge d'Herschel, accroche proposée pour l'épisode 7.
- **1676** : le message codé de Hooke et la vitesse de la lumière de Rømer (épisode 4).
- **Le ressort mène à la chimie** : l'épisode 7 fait d'une liaison un ressort, et sa porte (la raie de pliage de l'eau, qu'aucune molécule à deux atomes ne produit) ouvre C4.

## 3. Pour Côme et pour Saul

- **Saul (4e)** suit encore les programmes de 2020 cette année : le nouveau programme de mathématiques du cycle 4 (BO du 5 mars 2026) n'arrive en 4e qu'en 2027-2028.
  - **M1** est écrit pour lui : Pythagore, sa réciproque et sa contraposée sur une vraie tablette, Plimpton 322, avec une erreur de copie du scribe à démasquer.
  - En physique-chimie, les plus utiles : É3 et É6 (le circuit), É2, puis C1, C3 et C4 (les atomes qui se redistribuent).
  - Les triangles semblables du 6a arrivent avant qu'il voie Thalès en 3e : à essayer avec lui.
- **Côme (2nde)** a presque tout l'épisode 7 dans son programme de seconde, et le 3b, le 4 et le 5 sont à sa portée. Dans l'appli des enfants, le geste « isoler sous un carré » est exactement le défi du 3b.

## 4. Les corrections que les sources apportent au cadrage

Relevées dans les sources primaires ou savantes ; **à valider par Jérôme** avant de corriger `CADRAGE.md` :

1. Le 7 janvier 1610, Galilée voit **trois** points près de Jupiter, pas quatre (`EPISODES-4-5.md`).
2. Dans ses *Institutions de physique* (1740), Émilie du Châtelet ne fait pas des billes de 's Gravesande son argument décisif ; ses arguments forts comptent des ressorts fermés, ce qui sert mieux encore l'épisode 5.
3. Le « 2 min 28 s » de Richer est bien chez Newton (*Principia*, livre III, prop. XX) ; mais la physique d'aujourd'hui prévoit environ 128 s par jour, pas 148. Le scénario propose de montrer l'écart.
4. Lavoisier annonce 82/18 et 86/14 en 1785 (pas 85/15) ; Dalton donne 7 et non 8 à l'oxygène ; Berzelius écrit l'eau « 2H + O ».
5. « Anode », « cathode » et « ion » sont de Whewell, proposés à Faraday ; Ørsted voit l'aiguille bouger en avril 1820, son pamphlet est de juillet.
6. La corde vibrante : d'Alembert envoie son mémoire en 1746 ; le volume est daté de 1747 et imprimé en 1749.

## 5. Les décisions les plus urgentes

Chaque document finit par ses propres décisions, en questions à choix, avec une recommandation (près de soixante-dix au total). Voici celles qui bloquent le prochain code :

1. **Essayer 3a et 3b sur le téléphone**, et mesurer leur durée. Les scénarios 4 à 7 annoncent tous plus de dix minutes : la règle des dix minutes va devoir couper (recommandation : réserver le portrait de phase du 5, la masse réduite du 7, au niveau « prouver »).
2. **Quel épisode coder ensuite** : le 4, qui suit le 3b et explique son 2π ; ou M1, pour Saul, qui vient de faire Pythagore dans l'appli. Recommandation : M1 d'abord si Saul est disponible pour l'essayer, sinon le 4.
3. **Une cinquième origine, « démontrée »** (`CARTE.md`, décision 2) : M1 en a besoin dès sa première phase « prouver ».
4. **É6 déplacé entre É3 et É4**, avec Ohm (1827) pour accroche (`LIGNES-COURANT-EAU-SCENARIOS.md`, § 8).
5. **Un épisode « nombres relatifs »**, appelé par É1, É2, É4 et É6, et un épisode « al-jabr » (825) entre M5 et M6 : la carte relevait que l'algèbre n'avait pas d'épisode.
6. **La mémoire entre épisodes** (décision 5 du parcours, « pas encore ») : plusieurs scénarios gagneraient à recevoir le carnet du précédent (M1 vers O5, 3a vers 3b, 6a vers 6b).

## 6. Ce qui reste à vérifier

Chaque document a sa liste « à vérifier ». Les plus importantes pour une prochaine séance :

- les licences des images proposées (sauf le *Sidereus Nuncius* de la Smithsonian, CC0, et la photo NASA du 3b, domaine public) ;
- le nombre de croquis de Galilée (44, 64 ou 65 selon les sources) ;
- la tension d'un couple de Volta sur une source primaire ;
- l'aplatissement de 1/578 attribué à Huygens.

## 7. Comment ces documents ont été faits

Le 19 novembre 2026, pendant que Jérôme était hors ligne : quatre rédactions en parallèle (épisodes 4-5, 6-7, la ligne de la mesure, les lignes du courant et de l'eau), chacune avec ses sources lues en ligne, ses nombres calculés avec python3, et ses gestes algébriques passés au Giac du projet (giac 1.9.0, chargé dans Node). Claude a relu les plans, recalculé une partie des chiffres (raideur de H–Cl, effet isotopique, énergies de l'épisode 5, pendule équivalent), et écrit ce document. Les textes n'ont pas encore été relus ligne à ligne par Jérôme : ce sont des propositions.

## Les documents du 15 et du 16 décembre 2026 (claude.ai, projet « Archipel science »)

| Document | Ce qu'il porte |
|---|---|
| `HISTOIRE.md` | l'histoire de la conception, une ligne par jalon ; la source du diaporama ; à tenir à jour à chaque séance |
| `V2-PLAN-DE-REFONTE.md` | la V2 : une seule application, un seul monde, un seul fil (Aujourd'hui, le monde, mon album) ; les chantiers A à I ; les quinze jours du 16 au 31/12 |
| `PREMIERE.md` | l'audit des îles du lycée et le plan de la première (P0 fait : les parcours en préparation) |
| `MOULE-DE-LA-BRIQUE.md` | la carte refaite : les tenons sur les bords, A6, deux tailles, les six décisions du 16/12, les tranches M0 à M5 |
| `USINE-A-CONTENU.md` | l'usine à contenu sur le PC : le site en local, Blender en batch, Playwright comme yeux ; le prompt U0 |
| `audits/AUDIT-FILIERES-TECHNIQUES.md`, `audits/AUDIT-SCIENCES-APPLIQUEES.md` | les deux audits du 15/12 (133 talons, 13 filières dans `filieres.js`) |
| `AGENT-BLENDER.md` § 3 bis | trois niveaux d'une même source : image fixe, clip, manipulation (Three.js + Rapier) |

