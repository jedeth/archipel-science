# Audit des filières techniques : bac pro, STI2D, BTS

Fait le 15/12/2026 par Claude (claude.ai), sur le dépôt à `a86142a`, à la demande de Jérôme.
**Décidé par Jérôme le 15/12/2026** : la carte reste unique ; c'est le chemin qui compte, pas la filière ; les programmes sont lus pour outiller la conception des îles, et la filière n'est qu'une information donnée à l'élève s'il la demande. Périmètre : bac et BTS.

## 0. Les textes lus, à la source

| Filière | Texte |
|---|---|
| Bac pro, physique-chimie | programmes de première et de terminale, octobre 2019 (`education.gouv.fr/media/592` et `598`), avec l'annexe des six groupements de spécialités |
| Bac pro, mathématiques | programmes de première et de terminale, 2019 (`media/591` et `597`), groupements A, B, C |
| STI2D | physique-chimie et mathématiques de première (`media/11447`) et de terminale (`eduscol.education.fr/document/24922`), 2019 |
| BTS Électrotechnique | référentiel de 2020, première session 2022 (`sti.eduscol.education.fr/…/12188-referentiel-bts-electrotechnique.pdf`) |
| BTS Fluides, énergies, domotique | référentiel (`…/16678-bts-fluidesenergiesdomotique.pdf`), options GCF, FCA, DBC |
| BTS Bâtiment | **référentiel rénové**, arrêté du 21 novembre 2025, première session 2028 ; programme de physique-chimie présenté au plan national de formation du 14 janvier 2026 (`…/18886-4a-physique-chimie-presentation.pdf`) |

Non lus : les référentiels des bacs pro eux-mêmes (MELEC, TMSEC, TISEC, bâtiment), qui décrivent les compétences de métier et non les sciences ; le BTS Travaux publics ; le BTS Maintenance des systèmes ; la STL. Ce sont les prochains.

## 1. Ce que les textes apprennent, et qui change la façon de concevoir

**Le bac pro n'a pas un programme, il en a six.** La physique-chimie est découpée en six groupements de spécialités, avec un tronc transversal (mesures et incertitudes, sécurité) et des modules par groupement. Pour les métiers qui intéressent Jérôme :

| Groupement | Spécialités | Ce que la physique y privilégie |
|---|---|---|
| 1 | maintenance (équipements, véhicules, matériels), aéronautique, **TMSEC et TISEC (génie climatique)**, froid, usinage, chaudronnerie | puissance consommée en sinusoïdal, redressement, moteurs, fluides (Pascal, débit), corrosion, son |
| 2 | **MELEC (électricité)**, systèmes numériques | **le groupement le plus riche** : sinusoïdal, triphasé, induction et Lenz, moteurs, redressement et onduleur, stockage, fibre optique |
| 3 | **bâtiment** : gros œuvre, aménagement-finition, bois, métallerie, études du bâtiment | conductance thermique d'une paroi, transport de l'énergie, acoustique (affaiblissement d'une paroi), sources lumineuses, corrosion |
| 6 | **travaux publics**, géomètre-topographe, technicien gaz, pierre | Archimède, transport de l'énergie, pH, corrosion, fibre optique |

Les maths du bac pro sont en trois groupements A, B, C ; A et B ont les vecteurs et la trigonométrie, A seul a Fresnel et la résolution de sin(ωt + φ) = c. Le programme ne dit pas quelles spécialités sont dans A, B ou C : il renvoie à une liste publiée à part par le ministère, à retrouver.

**Chaque programme de bac pro a une section « poursuite d'études »** : Bernoulli, la résonance, la force de Laplace, le haut-parleur, Wien, l'imagerie thermique, la réverbération. Ce sont exactement des portes de curiosité : des notions que la plateforme peut offrir au-delà de l'exigible.

**La STI2D est la filière la plus proche de la carte.** Son programme de maths (complexes, forme exponentielle, Al-Kashi, Euler, équations différentielles, intégrales) est presque celui de la spécialité générale, orienté vers l'électricité : la linéarisation a cos ωt + b sin ωt = A cos(ωt + φ) y est au programme, et c'est le calcul que Fresnel dessine.

**Le BTS Bâtiment vient d'être rénové, et son programme de physique est neuf.** Six domaines, dont « mesures et incertitudes » qui n'existait pas, et à chaque partie des « applications métiers » : le béton, le chantier, la base vie. La chimie du ciment, le béton bas carbone, l'air humide, la tension superficielle, la réverbération, la photométrie y entrent. C'est le programme le plus proche de ce que Jérôme veut faire : des sciences contextualisées par le métier, sans rabais.

**La mesure est partout, du bac pro au BTS**, et c'est le socle des briques « instrument » : variabilité, incertitude-type, incertitude composée, écart normalisé, chaîne de mesure. Le talon `variabilite-mesure` du lycée général est réclamé par les huit filières.

## 2. Le verdict

La carte est déjà bien outillée pour ces filières : 202 notions de la carte ou des talons sont citées par au moins une filière (`filieres.js`), de 54 pour le BTS Bâtiment à 116 pour la STI2D.

**Il manque 44 briques**, dans `talons-metiers.js` : 33 de physique, 6 de chimie, 5 de maths. Vérifié avec tous les talons précédents : aucun doublon, tous les prérequis existent, aucun prérequis d'un niveau plus avancé que la notion, aucun cycle. **Carte et talons réunis : 991 notions, 1 470 liens.**

## 3. Les trouvailles qui comptent

| Talon | Pourquoi |
|---|---|
| `valeur-efficace`, `puissance-active-reactive`, `reseau-triphase`, `representation-de-fresnel` | le cœur de l'électricité du métier, absent de la carte : les 230 V ne sont pas la crête, la facture compte des kVA, le triphasé est trois sinusoïdes à un tiers de tour. Fresnel est **le pont vers les complexes** : la flèche qui tourne est le nombre complexe de la STI2D et de la prépa |
| `loi-de-lenz`, `moteur-asynchrone` | le moteur de presque toutes les usines (Tesla, 1888) n'existait pas sur la carte |
| `protection-electrique` | fusible, disjoncteur, différentiel, terre : dans le tronc transversal de tous les bacs pro. Une brique « instrument » dont **chaque règle est un accident qu'on ne veut plus revoir** |
| `pouvoir-calorifique`, `combustion-incomplete` | la chaudière, et le monoxyde de carbone : dans tous les groupements |
| `conductance-thermique-paroi`, `air-humide`, `machine-frigorifique`, `perte-de-charge`, `durete-de-l-eau` | le génie climatique au complet : le lambda du sac de laine de verre, le diagramme de l'air humide, le frigo retourné (Carnot, 1824), la pompe qui pousse plus que la hauteur, le tartre dans la chaudière |
| `ciment-et-beton` | Vicat (1817), et pourquoi le ciment pèse 8 % du CO₂ mondial ; au programme du BTS Bâtiment 2026 |
| `attenuation-acoustique`, `reverberation` | les décibels se soustraient, pas les pressions ; Sabine (1898) |
| `moment-d-une-force`, `vitesse-angulaire`, `moteur-charge`, `point-de-fonctionnement` | la mécanique du métier : la clé qui serre, la plaque du moteur qui dit 1 450 tr/min, deux courbes qui se croisent |
| `grandeur-sinusoidale`, `lineariser-combiner-sinusoides` | la même brique en maths et en électricité ; la STI2D fait démontrer ce que Fresnel dessine |

## 4. Ce que le métier révèle sur la carte

**Le métier utilise avant de démontrer.** Quatorze talons s'appuyaient d'abord sur des notions que la carte place plus haut qu'eux : la loi de Faraday (U2) sous Lenz (Tle), la viscosité et Reynolds (U2) sous la perte de charge (U1), le transistor (U3) sous l'onduleur (U1), le PID (U3) sous la régulation (U1). Ils ont été réécrits sur des prérequis plus simples. Mais la tension est réelle, et elle a une solution que la plateforme connaît déjà : **la brique admise**. Un élève de BTS admet l'interrupteur électronique, et la carte le dit. C'est la même situation que la quantique de prépa (`AUDIT-PREPA.md`, § 4).

Les déplacements de niveau déjà proposés (viscosité, Reynolds, régression, diagramme de phases, Bernoulli, débit) rendraient plusieurs de ces chaînes naturelles. **Les décisions de niveau en attente des trois audits précédents comptent aussi pour les métiers.**

**Les instruments arrivent enfin.** Sur 44 talons, 5 sont des instruments (protection, chaîne de mesure, thermomètres, photométrie, dureté de l'eau), et une dizaine de notions existantes deviennent concrètes par le métier : le multimètre mesure une valeur efficace, la pince ampèremétrique mesure sans couper, le luxmètre, le manomètre, le débitmètre, le niveau laser, le testeur d'isolement. **Une liste d'instruments de métier, à faire avec Jérôme**, enrichirait la carte plus que n'importe quel programme.

## 5. L'histoire des techniques, matière pour les îles

| Brique | Histoire à raconter | Savant entêté possible |
|---|---|---|
| le triphasé, le moteur asynchrone | la guerre des courants, 1888-1893 : Edison pour le continu, Tesla et Westinghouse pour l'alternatif ; l'exposition de Chicago | **Edison**, qui électrocutait des animaux pour prouver le danger de l'alternatif ; l'élève le convainc avec l'effet Joule en ligne : le transport exige la haute tension, donc l'alternatif et le transformateur |
| le transformateur, l'induction | Faraday, 1831 ; Gaulard et Gibbs, 1884 ; les tôles feuilletées contre Foucault | |
| la machine frigorifique, le COP | Carnot, 1824, et le rendement maximal ; Perkins, 1834 ; Carré, 1859 | un partisan du **calorique** : la chaleur est-elle un fluide ? |
| la protection électrique | chaque article de la NF C 15-100 ; le différentiel, années 1950 | |
| le ciment | Vicat, 1817 ; Aspdin, 1824 ; le Panthéon de Rome qui tient depuis dix-neuf siècles | |
| la réverbération | Sabine et la salle de Boston, 1898 : une formule trouvée avec des coussins | |
| la perte de charge, Reynolds | Reynolds, 1883, et le filet d'encre dans le tube | |
| le pouvoir calorifique | Lavoisier et Laplace, 1783, le calorimètre à glace | |
| la limite de Betz | Betz, 1919 ; les moulins hollandais avant lui | |
| la mesure | le mètre de Delambre et Méchain, déjà talon ; le Bureau international des poids et mesures, 1875 | |

## 6. L'humour métier : la règle

Jérôme demande de l'humour métier. La règle proposée, à écrire dans le document de conception des îles :

- **La blague qui marche vient du métier lui-même** : l'erreur que tout apprenti a faite une fois, le disjoncteur qui saute à la première mise sous tension, le tube pris pour un autre, le niveau posé à l'envers, le manomètre lu dans la mauvaise unité, « c'est pas la bonne phase ». Les élèves la reconnaissent, et elle fait apprendre, parce qu'elle nomme l'erreur typée.
- **La blague qui ne marche jamais rit du métier ou de ceux qui le font.** Ils l'ont trop entendue. Interdite.
- **Les expressions du métier sont de l'humour prêt à l'emploi** : « ça tire » (un circuit qui consomme), « faire sauter les plombs », « mettre à la terre », « le compteur tourne », « ça chauffe ». Chacune est une notion de physique déguisée en expression, et c'est l'île qui la déguise à l'envers.
- **Les personnages** : le chef de chantier qui a tout vu, le client qui a « regardé sur Internet », l'apprenti qui a raison contre l'habitude. Jamais le cancre.

## 7. Ce que l'audit n'a pas fait

- Les référentiels de métier des bacs pro (MELEC, TMSEC, TISEC, bâtiment) : ils donnent les gestes et les instruments, pas les sciences. À lire pour la liste d'instruments du § 4.
- La liste officielle des spécialités par groupement A, B, C en maths.
- Le BTS Travaux publics, le BTS Maintenance des systèmes, le BTS Électrotechnique au-delà de la page 200 du référentiel (les savoirs STI détaillés), la STL.
- Comme pour les autres audits, les textes ont été lus à travers un outil qui résume.

## 8. Ce que Claude Code fait ensuite

1. **`filieres.js`** entre dans `jeu-physique/src/notions/`, avec un essai qui vérifie que chaque clé existe dans la carte ou dans un talon (le script de vérification du 15/12 en est le modèle). Rien dans le jeu ne le lit encore : c'est de l'information en réserve, comme les parcours.
2. **Les 44 talons** entrent après ceux du lycée et de la prépa, chacun dans la section de son domaine ; les sortes dans `sortes.js` ; `npm test`.
3. **Les talons restent invisibles aux enfants** jusqu'à validation. Le gel tient.
4. Avec Jérôme : **la liste des instruments de métier**, et la règle de l'humour métier dans le document de conception des îles.
